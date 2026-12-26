import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'
import { fileURLToPath, URL } from 'node:url'

import honeybadgerRollupPlugin from '@honeybadger-io/rollup-plugin'
import { version } from './package.json'
import { existsSync, readFileSync, createReadStream } from 'node:fs'
import { SPEECH_MODELS } from './src/composables/speechModels.mjs'

// A regular expression that looks behind, (?<! or (?<=, can't be read by Safari before iOS 16.4:
// the whole file it's in fails, and in the main file that's a blank page. AG Charts has some,
// for the quotes in a key such as a['b'] (the app has none): the same without looking behind.
// Another library that brings one stops the build here, rather than those phones.
function olderIphones() {
  const LOOKS_BEHIND = /\(\?<[!=]/
  return {
    name : "older-iphones",
    transform(code, id) {
      if (!/ag-charts-core.*datumKeyPath/.test(id))
        return null
      return { map : null, code : code
        .replaceAll("[^']|(?<!\\\\)\\\\'", "[^'\\\\]|\\\\.")
        .replaceAll('[^"]|(?<!\\\\)\\\\"', '[^"\\\\]|\\\\.')
        .replaceAll("/(?<!\\\\)", "/") }
    },
    generateBundle(options, bundle) {
      for (const [name, file] of Object.entries(bundle))
        if (file.type == "chunk" && LOOKS_BEHIND.test(file.code))
          this.error(`${name} has a regular expression with a lookbehind, which iPhones before iOS 16.4 can't read: ` +
                     file.code.slice(Math.max(0, file.code.search(LOOKS_BEHIND) - 80)).slice(0, 160))
    }
  }
}

// For local development: a model that's in public/ is served from there;
// one that isn't is fetched from the live site, as before.
function modelProxies() {
  const proxies = {}
  for (const name of SPEECH_MODELS.map((m) => m.model + '.zip'))
    proxies['/' + name] = {
      target: 'https://www.verbalchess.fun',
      changeOrigin: true,
      secure: true,
      bypass: (req) => existsSync(fileURLToPath(new URL('./public/' + name, import.meta.url))) ? req.url : undefined,
    }
  return proxies
}

// Maia (src/composables/maiaEngine.js, preview): its model, from node_modules, as
// /maia/maia3_5m.onnx, so it always matches the installed maia3-js. Downloaded only
// when someone plays Maia (not precached). The ONNX runtime's .wasm is bundled by
// Vite itself (assets/ort-wasm-simd-threaded-*.wasm; kept out of the precache below).
const MAIA_FILES = {
  "maia/maia3_5m.onnx" : "node_modules/maia3-js/models/maia3_5m.onnx",
  // eSpeak-NG (GPL-3.0; src/composables/espeakVoice.js): the voice for a line the cloud
  // voices have no recording for. Its own files, served as /espeak/, loaded only when
  // needed (not precached, not bundled with the app): see public/espeak/README.md.
  "espeak/espeak-ng.js" : "node_modules/espeak-ng/dist/espeak-ng.js",
  "espeak/espeak-ng.wasm" : "node_modules/espeak-ng/dist/espeak-ng.wasm",
  "espeak/LICENSE" : "node_modules/espeak-ng/LICENSE",
}
const FILE_TYPES = { js : "text/javascript", wasm : "application/wasm" }
function maiaFiles() {
  const pathOf = (file) => fileURLToPath(new URL('./' + MAIA_FILES[file], import.meta.url))
  return {
    name : "maia-files",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const file = (req.url || "").split("?")[0].replace(/^\//, "")
        if (!MAIA_FILES[file])
          return next()
        res.setHeader("Content-Type", FILE_TYPES[file.split(".").pop()] || "application/octet-stream")
        createReadStream(pathOf(file)).pipe(res)
      })
    },
    generateBundle() {
      for (const file of Object.keys(MAIA_FILES))
        this.emitFile({ type : "asset", fileName : file, source : readFileSync(pathOf(file)) })
    }
  }
}


// Settings from the command line or from .env files (e.g. VITE_SERVER in
// .env.development.local); Vite doesn't put .env values in process.env
// while it reads this file, so they're loaded here.
export default defineConfig(({ mode, command }) => {
const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env }

// The free version is the default (Henry, Dec 26): what was called "standalone". A plain
// `npm run build` or `npm run dev` used to make Classic (the server version), and uploading
// that by accident would put Classic where the free version belongs. Classic is now only
// built or run on purpose: `npm run build:classic`, `npm run dev:classic` (BUILD_CLASSIC=yes).
// (process.env too: Vite reads the program's VITE_ values from it after this file.)
if (env.BUILD_CLASSIC == "yes") {
  if (env.VITE_STANDALONE == "yes" || env.VITE_FLAVOUR == "chessvis")
    throw new Error("BUILD_CLASSIC=yes can't go with VITE_STANDALONE=yes or the ChessVis build: Classic is the server version.")
}
else
  process.env.VITE_STANDALONE = env.VITE_STANDALONE = "yes"

// The standalone build is "Verbal Chess" (free, everything on the device), with the
// same artwork on a green tile; the server version is now "Verbal Chess Classic".
// The ChessVis build (npm run build:chessvis, Henry Dec 20): the free app under the
// ChessVis name and icon, for chessvis.com, starting with voice off. It's the standalone
// build with another identity; everything else is the same code.
const CHESSVIS = (env.VITE_FLAVOUR == "chessvis")
const STANDALONE = (env.VITE_STANDALONE == "yes") || CHESSVIS
const APP = CHESSVIS ? {
  name : "ChessVis", short_name : "ChessVis",
  description : "Train smarter. Prepare deeper. Play better.",
  icon192 : "/chessvis/icon_192.png", icon512 : "/chessvis/icon_512.png", appleIcon : "/chessvis/icon_180.png",
  appleTitle : "ChessVis", favicon : "/chessvis/favicon.png", themeColor : "#12122a"
} : STANDALONE ? {
  name : "Verbal Chess", short_name : "Verbal Chess",
  description : "Play chess entirely by voice. Free, and works offline.",
  icon192 : "/verbal_free_192.png", icon512 : "/verbal_free_512.png", appleIcon : "/verbal_free_180.png",
  appleTitle : "Verbal Chess", favicon : "/verbal_icon.png", themeColor : "#1a1a1a"
} : {
  name : "Verbal Chess Classic", short_name : "Verbal Classic",
  description : "Play chess entirely by voice",
  icon192 : "/verbal_chess_two_kings_black_web_192.png", icon512 : "/verbal_chess_two_kings_black_web_512.png",
  appleIcon : "/verbal_chess_two_kings_black_web_192.png",
  appleTitle : "Verbal Classic", favicon : "/verbal_icon.png", themeColor : "#1a1a1a"
}

// Search engines and link previews (free version only). Google's
// verification code, if one is set, comes from the GOOGLE_SITE_VERIFICATION
// Actions variable (see .github/workflows/publish.yml).
// VITE_SITE_URL: the address it's built for, when it isn't verbalchess.github.io (npm run build:fun)
const SITE_URL = CHESSVIS ? "https://www.chessvis.com/" : (env.VITE_SITE_URL || "https://verbalchess.github.io/")

// Source maps for Honeybadger (HONEYBADGER_UPLOAD=yes), so an error it reports shows the
// real file and line and not a column in a compressed file. They go with the address the
// build is for: verbalchess.github.io from the GitHub publish step (Henry, Dec 26: it's
// the center, and the phone apps load it), www.verbalchess.fun from build:fun and
// build:classic. The key is the project's public one, the same one the program reports
// errors with (src/main.js), so no secret is needed.
const hbOptions = {
  apiKey: 'hbp_Wko63RgGZzhwHwL2LbOKXl01ZUVhf01rXQyU',
  assetsUrl: STANDALONE ? SITE_URL : 'https://www.verbalchess.fun/',
  revision: version
}
// A failed upload (Honeybadger down, no network) is said in the build's output and doesn't
// stop the build: the site must still publish. (The plugin itself stops the build.)
function honeybadgerSourceMaps() {
  const plugin = honeybadgerRollupPlugin(hbOptions)
  const upload = plugin.writeBundle
  return { ...plugin, async writeBundle(...args) {
    try { await upload.apply(this, args) }
    catch (error) {
      console.warn("\n*** The source maps did not reach Honeybadger: " + String(error.message).split("\n")[0] +
                   "\n*** The build is fine. Errors from this version will show compressed locations.\n")
    }
  } }
}
const SEO_TITLE = CHESSVIS ? "ChessVis (free): visualization training, puzzles and openings"
                           : "Verbal Chess (free): play chess by voice"
const SEO_DESCRIPTION = CHESSVIS ?
    "Free chess training: 5 million puzzles, visualization tools like Who's Guarding Whom and "
  + "visualized puzzles, and opening preparation from games at your rating. Build and drill "
  + "your repertoire, play Stockfish or Lichess. No subscription, no cost, no account."
  : "Play chess entirely by voice, free. Say your moves and hear your "
  + "opponent's: play Stockfish or bots, practice blindfold chess, or play on Lichess. "
  + "Made for blind and visually impaired players and anyone who wants hands-free chess. "
  + "No account needed, and it works offline."
const SEO_APP = CHESSVIS ? "ChessVis" : "Verbal Chess"
const SEO_IMAGE = CHESSVIS ? "chessvis/icon_512.png" : "verbal_free_512.png"
const htmlAttr = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")
const SEO_HEAD = [
  `<meta name="description" content="${htmlAttr(SEO_DESCRIPTION)}" />`,
  `<link rel="canonical" href="${SITE_URL}" />`,
  `<meta property="og:type" content="website" />`,
  `<meta property="og:site_name" content="${SEO_APP}" />`,
  `<meta property="og:title" content="${htmlAttr(SEO_TITLE)}" />`,
  `<meta property="og:description" content="${htmlAttr(SEO_DESCRIPTION)}" />`,
  `<meta property="og:url" content="${SITE_URL}" />`,
  `<meta property="og:image" content="${SITE_URL}${SEO_IMAGE}" />`,
  `<meta name="twitter:card" content="summary" />`,
  env.GOOGLE_SITE_VERIFICATION
    ? `<meta name="google-site-verification" content="${htmlAttr(env.GOOGLE_SITE_VERIFICATION)}" />` : "",
  `<script type="application/ld+json">${JSON.stringify({
    "@context" : "https://schema.org", "@type" : "WebApplication",
    name : SEO_APP + " (free version)", url : SITE_URL,
    description : SEO_DESCRIPTION, applicationCategory : "GameApplication",
    operatingSystem : "Any (web browser)", isAccessibleForFree : true,
    offers : { "@type" : "Offer", price : "0", priceCurrency : "USD" },
    license : "https://opensource.org/licenses/MIT"
  })}</script>`
].filter((line) => line != "").map((line) => "  " + line).join("\n")
// Shown if scripts are off, and read by crawlers that don't run the app.
const SEO_NOSCRIPT = `<noscript><h1>${htmlAttr(SEO_TITLE)}</h1><p>${htmlAttr(SEO_DESCRIPTION)}</p>`
  + `<p>${SEO_APP} needs JavaScript turned on.</p></noscript>`

return {
  define: {
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(version)
  },
  server: {
    host: true,
    // extra host names allowed to reach the dev server (e.g. an ngrok tunnel for a
    // phone): VITE_ALLOWED_HOSTS=name1,name2 in .env.development.local
    allowedHosts: (env.VITE_ALLOWED_HOSTS || "").split(",").filter((h) => h != ""),
    proxy: {
      '/redirect.php': {
        target: env.VITE_SERVER || 'https://www.verbalchess.fun',
        changeOrigin: true,
        secure: false
      },
      '/prod/redirect.php': {
        target: 'https://www.verbalchess.fun',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/prod/, '')
      },
      // /vosk.js is in public/, so the dev server serves it itself
      // The speech models: from public/ when `npm run get-models` has put them
      // there, otherwise from the live site.
      ...modelProxies(),
    },
  },
  build: {
    outDir: CHESSVIS ? 'dist-chessvis' : 'dist',
    target: 'es2020',
    sourcemap: true,
    chunkSizeWarningLimit: 10000,
    rollupOptions: {
      // Source maps go to Honeybadger from the builds Henry uploads (npm run
      // build:fun, build:classic) and from the GitHub publish step, not from
      // every contributor's build (hbOptions, above).
      plugins: (env.HONEYBADGER_UPLOAD == "yes") ? [
        honeybadgerSourceMaps()  // ← here, not top level
      ] : []
    }
  },
  resolve: {
    alias: [
      { find : '@', replacement : fileURLToPath(new URL('./src', import.meta.url)) },
      // maia3-js asks for all of ONNX Runtime Web; Maia needs only its WebAssembly
      // part (no WebGPU: a 12 MB runtime file rather than 25 MB)
      { find : /^onnxruntime-web$/, replacement : 'onnxruntime-web/wasm' },
    ]
  },
  plugins: [
    vue(),
    maiaFiles(),
    olderIphones(),
    // the iPhone home screen takes its icon and name from index.html
    {
      name : "app-identity",
      transformIndexHtml : (html) => html
        .replace('<link rel="apple-touch-icon" href="/verbal_chess_two_kings_black_web_192.png" />',
                 `<link rel="apple-touch-icon" href="${APP.appleIcon}" />`)
        .replace('<title>Verbal Chess</title>', `<title>${APP.name}</title>`)
        .replace('<meta name="apple-mobile-web-app-title" content="Verbal Chess" />',
                 `<meta name="apple-mobile-web-app-title" content="${APP.appleTitle}" />`)
        .replace('<link rel="icon" href="/verbal_icon.png" />', `<link rel="icon" href="${APP.favicon}" />`)
        .replace('<meta name="theme-color" content="#1a1a1a" />', `<meta name="theme-color" content="${APP.themeColor}" />`)
    },
    // /vosk.js keeps its name (public/), so a CDN in front of the site (Cloudflare,
    // for verbalchess.fun) could keep handing out the old one after a deploy: the
    // version in its address makes each release a new file there. The service
    // worker ignores ?v= (workbox below), so its offline copy still answers.
    {
      name : "versioned-public-scripts",
      transformIndexHtml : (html) => html.replace('src="/vosk.js"', `src="/vosk.js?v=${version}"`)
    },
    // What search engines and link previews read, for the free version only
    // (the server build, verbalchess.fun, is left as it was).
    {
      name : "search-engines",
      apply : "build",
      transformIndexHtml : (html) => STANDALONE ? html
        .replace('<html lang="">', '<html lang="en">')
        .replace(`<title>${APP.name}</title>`, `<title>${SEO_TITLE}</title>`)
        .replace('</head>', SEO_HEAD + '\n</head>')
        .replace('<div id="app"></div>', '<div id="app"></div>\n    ' + SEO_NOSCRIPT) : html,
      generateBundle() {
        if (!STANDALONE || CHESSVIS)
          return
        this.emitFile({ type : "asset", fileName : "robots.txt",
          source : `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n` })
        this.emitFile({ type : "asset", fileName : "sitemap.xml",
          source : '<?xml version="1.0" encoding="UTF-8"?>\n'
            + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
            + `  <url><loc>${SITE_URL}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>\n`
            + '</urlset>\n' })
      }
    },
    VitePWA({
      // A new version waits, and src/composables/appUpdate.js switches to it on the main menu,
      // when the app is out of sight, or when it's next opened. 'autoUpdate' reloaded the page as
      // soon as it had downloaded, in the middle of whatever the person was doing.
      registerType: 'prompt',
      injectRegister: false,              // appUpdate.js registers it
      manifest: {
        name: APP.name,
        short_name: APP.short_name,
        description: APP.description,
        theme_color: APP.themeColor,
        background_color: APP.themeColor,
        display: 'standalone',
        start_url: '/index.html',
        scope: "/index.html",
        icons: [
          { src: APP.icon192, sizes: '192x192', type: 'image/png' },
          { src: APP.icon512, sizes: '512x512', type: 'image/png' }
        ]
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024, // 10MB
        // wasm: the in-browser Stockfish (public/stockfish/), so standalone play works offline
        // static_boards/: Static Board's positions (1.8 MB in all), so it works offline
        // assets/boards/: the Marble and Wood boards' textures (about 100 KB in all)
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,wasm}', 'static_boards/*.json', 'assets/boards/*.jpg'],
        // Maia's runtime (12 MB): downloaded only by those who play Maia (preview)
        globIgnores: ['**/ort-wasm-*.wasm', 'espeak/**', ...(CHESSVIS ? [] : ['chessvis/**'])],
        navigateFallback: '/index.html',
        // ?v=<version> on /vosk.js and recognizer-processor.js (see versioned-public-scripts):
        // the precached copy answers whatever the version in the address
        ignoreURLParametersMatching: [/^utm_/, /^fbclid$/, /^v$/],
        // The fallback answers page navigations with the cached app. Server pages
        // must reach the server instead: the Lichess OAuth callback
        // (lichess_prod_callback.php) was answered with index.html, so the PHP
        // never ran, the token was never saved, and the app showed "connect" again.
        // So must the privacy policy and the terms, which the stores link to: always the real page.
        navigateFallbackDenylist: [/\.php(\?|$)/, /^\/(privacy|tos)\.html/],
        cleanupOutdatedCaches: true,
        // (no skipWaiting / clientsClaim: the new version waits for appUpdate.js)
        // The Vosk speech models (model.tar.gz for English, vosk-model-small-*.zip
        // for the others, 30-50 MB each) are too big to download with the app, so
        // each is kept after its first download: later visits, and offline play,
        // use the copy on the device. A new model version needs a new file name
        // to be fetched again (model.tar.gz keeps its name, so give a new English
        // model a new name too).
        runtimeCaching: [
          {
            // eSpeak (about 18 MB): kept once it's been used, so it works offline after
            urlPattern: ({ url }) => /\/espeak\/espeak-ng\.(js|wasm)$/.test(url.pathname),
            handler: 'CacheFirst',
            options: { cacheName: 'espeak', expiration: { maxEntries: 2 }, cacheableResponse: { statuses: [200] } }
          },
          {
            // Move Following's games (about 9 MB in all): kept once fetched (one file at a time), refreshed in the background
            urlPattern: ({ url }) => /\/move_(games|random)\/\d+\.json$/.test(url.pathname),
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'move-following', expiration: { maxEntries: 40 } }
          },
          {
            // the opening book (standalone): from the cache, refreshed in the background
            urlPattern: ({ url }) => url.pathname == '/openings.json',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'opening-book', expiration: { maxEntries: 1 } }
          },
          {
            // the opening explorer (verbalchess.github.io/explorer/, or public/explorer_sample in
            // development): the index from the network when there is one, else the last copy kept
            urlPattern: ({ url }) => /\/explorer(_sample)?\/index\.json$/.test(url.pathname),
            handler: 'NetworkFirst',
            options: { cacheName: 'explorer-index', networkTimeoutSeconds: 5, expiration: { maxEntries: 2 },
                       cacheableResponse: { statuses: [200] } }
          },
          {
            // ... and each shard of positions kept once looked at (about 15 KB each; ?v= is the
            // build, so a new build is fetched fresh), so lines already explored work offline
            urlPattern: ({ url }) => /\/explorer(_sample)?\/(shards\/.+|openings)\.json$/.test(url.pathname),
            handler: 'CacheFirst',
            options: { cacheName: 'explorer-files', expiration: { maxEntries: 3000 },
                       cacheableResponse: { statuses: [200] } }
          },
          {
            // Puzzles (verbalchess.github.io/puzzles/, or public/puzzles_sample in development):
            // the index from the network when there is one, else the last copy kept
            urlPattern: ({ url }) => /\/puzzles(_sample)?\/index\.json$/.test(url.pathname),
            handler: 'NetworkFirst',
            options: { cacheName: 'puzzle-index', networkTimeoutSeconds: 5, expiration: { maxEntries: 2 },
                       cacheableResponse: { statuses: [200] } }
          },
          {
            // ... and every puzzle file kept once downloaded (about 750 KB each, a
            // band of 5,000 puzzles; ?v= is the build, so a new build's files are
            // fetched fresh and the old ones age out)
            urlPattern: ({ url }) => /\/(puzzles(_sample)?|exercises(_sample)?)\/.+\.json$/.test(url.pathname) && !url.pathname.endsWith('/index.json'),
            handler: 'CacheFirst',
            options: { cacheName: 'puzzle-files', expiration: { maxEntries: 300 },
                       cacheableResponse: { statuses: [200] } }
          },
          {
            urlPattern: ({ url }) => /\/(vosk-model-[^/]+\.zip|model\.tar\.gz)$/.test(url.pathname),
            handler: 'CacheFirst',
            options: {
              cacheName: 'vosk-models',
              expiration: { maxEntries: 6 },          // one per language
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      }
    })
  ]
}
})
