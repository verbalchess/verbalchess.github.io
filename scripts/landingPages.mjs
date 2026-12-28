// Pages of plain text, written when the program is built (vite.config.js), for search
// engines, link previews and anyone else who reads a page without running it.
//
// Why: the program is one page that draws everything with script, so its landing pages
// have no text of their own until the script has run. And since December 28, 2026 there
// is one published copy for Verbal Chess, ChessVis and EyeGaze Chess, so the last two
// have no address of their own: these pages give them one.
//
//   /                the program. Its landing page's words are also in the page as plain
//                    text (verbalFallback, in a <noscript>), in English
//   /es/ /fr/ ...    Verbal Chess's landing page in the other five languages
//   /chessvis/       ChessVis, and /chessvis/es/ ...
//   /eyegaze/        EyeGaze Chess, and /eyegaze/es/ ...
//
// The words are the ones the landing pages in the program show (src/landing/*.js), put
// through the same translation table (src/composables/translationText.js). A page's
// button opens the program in its mode: ?a=chessvis (touch only), ?a=eyegaze.

import fs from "node:fs"
import * as verbal from "../src/landing/verbalText.js"
import * as chessvis from "../src/landing/chessvisText.js"
import * as eyegaze from "../src/landing/eyegazeText.js"

export const VERBAL_TITLE = "Verbal Chess (free): play chess by voice"
export const VERBAL_DESCRIPTION =
    "Play chess entirely by voice, free. Say your moves and hear your "
  + "opponent's: play Stockfish or bots, practice blindfold chess, or play on Lichess. "
  + "Made for blind and visually impaired players and anyone who wants hands-free chess. "
  + "No account needed, and it works offline."
const CHESSVIS_TITLE = "ChessVis (free): visualization training, puzzles and openings"
const CHESSVIS_DESCRIPTION =
    "Free chess training: 5 million puzzles, visualization tools like Who's Guarding Whom and "
  + "visualized puzzles, and opening preparation from games at your rating. Build and drill "
  + "your repertoire, play Stockfish or Lichess. No subscription, no cost, no account."
const EYEGAZE_TITLE = "EyeGaze Chess (free): play chess using only your eyes"
const EYEGAZE_DESCRIPTION =
    "Free chess for people who play with an eye tracker. Play the computer or anyone on "
  + "Lichess, and solve puzzles, using only your eyes. Big move buttons take the place of "
  + "small squares. It works with the Tobii PCEye and other trackers that click where you "
  + "look. No account needed."
const SAME_PROGRAM = "ChessVis is Verbal Chess played by touch: the same program, with the voice off."
const SOURCE = "https://github.com/verbalchess/verbalchess.github.io"

const LANGUAGES = [["en", "English"], ["es", "Español"], ["fr", "Français"], ["de", "Deutsch"],
                   ["it", "Italiano"], ["pt", "Português"]]
// the folders these pages are in, at the top of the site (for the sitemap and the offline cache)
export const LANDING_FOLDERS = ["chessvis", "eyegaze", ...LANGUAGES.slice(1).map(([lang]) => lang)]

// ---- the translation table, read the way scripts/check-translations.mjs reads it

let table = null
function phrases() {
  if (table)
    return table
  const src = fs.readFileSync(new URL("../src/composables/translationText.js", import.meta.url), "utf8")
  const open = src.indexOf("[", src.indexOf("const phraseJson ="))
  let depth = 0, i = open
  for (; i < src.length; i++) {
    if (src[i] == "[") depth++
    else if (src[i] == "]" && --depth == 0) break
  }
  table = new Map((0, eval)(src.slice(open, i + 1)).map((entry) => [entry.en, entry]))
  return table
}
const missing = new Set()
// T("phrase") in lang; English, and said once in the build's output, if the table lacks it
function translator(lang) {
  return (phrase) => {
    if (lang == "en")
      return phrase
    const found = phrases().get(phrase)?.[lang]
    if (!found && !missing.has(phrase)) {
      missing.add(phrase)
      console.warn("landing pages: no translation for \"" + phrase.slice(0, 60) + "\"")
    }
    return found || phrase
  }
}

// ---- the store buttons: only once a program's new apps are in the stores
//
// The same two switches as the landing pages in the program (src/composables/newApps.js),
// read from that file, so turning one on there is all there is to do: the next build
// puts the buttons on that program's pages here, in every language. Until then a store
// button would lead to the old app, which is not what these pages describe.
// To see them before: LANDING_APPS=new npm run build
const STORES = {
  verbal : { on : "VERBAL_CHESS_APPS_OUT",
             ios : "https://apps.apple.com/us/app/verbal-chess/id1602860192",
             android : "https://play.google.com/store/apps/details?id=com.conceptual.verbalchess" },
  chessvis : { on : "CHESSVIS_APPS_OUT",
               ios : "https://itunes.apple.com/us/app/chessvis/id1229226444",
               android : "https://play.google.com/store/apps/details?id=com.conceptual.chessvis" },
}
function appsOut(program) {
  if (process.env.LANDING_APPS == "new")
    return true
  const src = fs.readFileSync(new URL("../src/composables/newApps.js", import.meta.url), "utf8")
  const found = src.match(new RegExp("const " + STORES[program].on + "\\s*=\\s*(true|false)"))
  if (!found)
    console.warn("landing pages: " + STORES[program].on + " not found in newApps.js, so no store buttons")
  return found?.[1] == "true"
}
function storeButtons(program, T) {
  if (!appsOut(program))
    return ""
  return `<p class="everywhere">${text(T("Use it where you want: Android, iOS, web"))}</p>
    <p><a class="store" href="${STORES[program].ios}">App Store</a> <a class="store" href="${STORES[program].android}">Google Play</a></p>`
}

const text = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
const attr = (s) => text(s).replace(/"/g, "&quot;")

// ---- what every page shares

// name: "", "chessvis" or "eyegaze"; the page's address in lang
const pagePath = (name, lang) => (name ? name + "/" : "") + (lang == "en" ? "" : lang + "/")

function head({ siteUrl, name, lang, title, description, appName, image, icon, themeColor, css }) {
  const address = siteUrl + pagePath(name, lang)
  const structured = {
    "@context" : "https://schema.org", "@type" : "SoftwareApplication",
    name : appName, url : address, description, inLanguage : lang,
    applicationCategory : "GameApplication", operatingSystem : "Web, Android, iOS",
    offers : { "@type" : "Offer", price : "0", priceCurrency : "USD" },
    author : { "@type" : "Person", name : "Henry Feldman" },
    license : "https://opensource.org/license/mit",
  }
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${text(title)}</title>
<meta name="description" content="${attr(description)}">
<link rel="canonical" href="${address}">
${LANGUAGES.map(([l]) => `<link rel="alternate" hreflang="${l}" href="${siteUrl}${pagePath(name, l)}">`).join("\n")}
<link rel="alternate" hreflang="x-default" href="${siteUrl}${pagePath(name, "en")}">
<link rel="icon" href="${icon}">
<meta name="theme-color" content="${themeColor}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${attr(appName)}">
<meta property="og:title" content="${attr(title)}">
<meta property="og:description" content="${attr(description)}">
<meta property="og:url" content="${address}">
<meta property="og:image" content="${siteUrl}${image}">
<meta name="twitter:card" content="summary">
<script type="application/ld+json">${JSON.stringify(structured).replace(/</g, "\\u003c")}</script>
<style>
  * { box-sizing : border-box; }
  body { margin : 0; line-height : 1.6; font-family : system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  main { max-width : 46rem; margin : 0 auto; }
  section { padding : 2rem 1.5rem; }
  h2 { font-size : 1.5rem; text-align : center; margin : 0 0 1.2rem; text-wrap : balance; }
  h3 { font-size : 1.1rem; margin : 0 0 0.3rem; }
  p { margin : 0 0 0.8rem; }
  a { overflow-wrap : anywhere; }
  .center { text-align : center; }
  .grid { display : grid; grid-template-columns : repeat(auto-fit, minmax(14rem, 1fr)); gap : 0.8rem; }
  .box { border-radius : 0.8rem; padding : 1rem 1.1rem; }
  .box p:last-child { margin-bottom : 0; }
  .start { display : inline-block; font-weight : 700; text-decoration : none; border-radius : 0.7rem; margin : 0.6rem 0; }
  .everywhere { font-weight : 600; margin : 1rem 0 0.5rem; }
  .store { display : inline-block; text-decoration : none; font-weight : 600; border : 2px solid currentColor;
           border-radius : 0.6rem; padding : 0.6rem 1.3rem; margin : 0.2rem 0.3rem; }
  footer { padding : 1.5rem; text-align : center; font-size : 0.9rem; }
  footer p { margin : 0 0 0.5rem; }
${css}
</style>
</head>
`
}

function footer(siteUrl, name, lang, T) {
  const others = [["", "Verbal Chess"], ["chessvis", "ChessVis"], ["eyegaze", "EyeGaze Chess"]].filter(([n]) => n != name)
  return `<footer>
  <p>${LANGUAGES.map(([l, own]) => l == lang ? `<b>${own}</b>`
      : `<a href="${siteUrl}${pagePath(name, l)}" lang="${l}" hreflang="${l}">${own}</a>`).join(" · ")}</p>
  <p>${text(T("Also made by Henry Feldman:"))} ${others.map(([n, label]) => `<a href="${siteUrl}${pagePath(n, lang)}">${label}</a>`).join(" · ")}</p>
  <p><a href="${siteUrl}privacy.html">${text(T("Privacy"))}</a> · <a href="${siteUrl}tos.html">${text(T("Terms"))}</a> ·
  <a href="${SOURCE}">${text(T("Source code (MIT license)"))}</a></p>
</footer>
</body>
</html>
`
}

const pairs = (list, T, cls) => list.map(([title, body]) =>
  `<div class="box ${cls}"><h3>${text(T(title))}</h3><p>${text(T(body))}</p></div>`).join("\n      ")
const signed = `<p>Henry Feldman · <a href="mailto:henry@chessvis.com">henry@chessvis.com</a></p>`

// ---- Verbal Chess

// The landing page's words as plain markup: in the program's own page inside <noscript>,
// and as the body of the pages in the other languages
function verbalWords(T, startLink) {
  const V = verbal
  const start = (startLink ? `<p class="center"><a class="start" href="${attr(startLink)}">${text(T("Start Playing Now"))}</a></p>` : "")
    + storeButtons("verbal", T).replace(/<p/g, '<p class="center"').replace('class="center" class="everywhere"', 'class="center everywhere"')
  return `<section class="hero center">
    <h1>${text(T(V.HERO_HEADING))}</h1>
    <p class="tagline">${text(T(V.HERO_SUBHEADING))}</p>
    <p class="free">${text(T(V.HERO_FREE))}</p>
    ${start}
  </section>
  <section>
    <h2>${text(T(V.FACTS_HEADING))}</h2>
    <div class="grid">
      ${pairs(V.FACTS, T, "fact")}
    </div>
    <div class="box whyfree">
      <h3>${text(T(V.WHY_FREE_HEADING))}</h3>
      ${V.WHY_FREE.map((p) => `<p>${text(T(p))}</p>`).join("\n      ")}
      ${signed}
    </div>
  </section>
  <section>
    <h2>${text(T(V.WHAT_YOU_CAN_DO_HEADING))}</h2>
    <p class="center">${text(T(V.WHAT_YOU_CAN_DO_SUB_HEADING))}</p>
    <div class="grid">
      ${pairs(V.WHAT_YOU_CAN_DO, T, "fact")}
    </div>
  </section>
  <section>
    <h2>${text(T(V.PLAY_WHILE_HEADING))}</h2>
    <p>${text(T(V.PLAY_WHILE_ITEM_1))}</p>
    <ul>${[V.PLAY_WHILE_LI_1, V.PLAY_WHILE_LI_2, V.PLAY_WHILE_LI_3, V.PLAY_WHILE_LI_4].map((li) => `<li>${text(T(li))}</li>`).join("")}</ul>
  </section>
  <section>
    <h2>${text(T(V.CHESS_FOR_ALL_HEADING))}</h2>
    <p>${text(T(V.CHESS_FOR_ALL_SUBHEADING))}</p>
    <ul>${[V.CHESS_FOR_ALL_DETAIL_1, V.CHESS_FOR_ALL_DETAIL_2, V.CHESS_FOR_ALL_DETAIL_3, V.CHESS_FOR_ALL_DETAIL_4].map((li) => `<li>${text(T(li))}</li>`).join("")}</ul>
  </section>
  <section>
    <h2>${text(T(V.BLINDFOLD.heading))}</h2>
    <p>${text(T(V.BLINDFOLD.intro))}</p>
    <h3>${text(T(V.BLINDFOLD.stepsTitle))}</h3>
    <ol>${V.BLINDFOLD.steps.map(([step, what]) => `<li><b>${text(T(step))}</b>: ${text(T(what))}</li>`).join("")}</ol>
    <h3>${text(T(V.BLINDFOLD.waysTitle))}</h3>
    <ul>${V.BLINDFOLD.ways.map((way) => `<li>${text(T(way))}</li>`).join("")}</ul>
    <p>${text(T(V.BLINDFOLD.lost))} ${text(T(V.BLINDFOLD.voice))}</p>
  </section>
  <section>
    <h2>${text(T(V.WHY_UNIQUE_HEADING))}</h2>
    <p>${text(T(V.WHY_UNIQUE_SUBHEADING))}</p>
    ${start}
  </section>`
}

// For the program's own page (English): shown if scripts are off, and read by crawlers
// that don't run the program.
export function verbalFallback() {
  const T = translator("en")
  return `<noscript><h1>${text(VERBAL_TITLE)}</h1><p>${text(VERBAL_DESCRIPTION)}</p>`
    + `<p>Verbal Chess needs JavaScript turned on.</p>\n    ${verbalWords(T, "")}\n    `
    + `<p>${LANGUAGES.slice(1).map(([l, own]) => `<a href="/${l}/" lang="${l}" hreflang="${l}">${own}</a>`).join(" · ")}`
    + ` · <a href="/chessvis/">ChessVis</a> · <a href="/eyegaze/">EyeGaze Chess</a></p></noscript>`
}
// the links from the program's own page to its other languages
export function verbalAlternates(siteUrl) {
  return LANGUAGES.map(([l]) => `<link rel="alternate" hreflang="${l}" href="${siteUrl}${pagePath("", l)}" />`).join("\n    ")
    + `\n    <link rel="alternate" hreflang="x-default" href="${siteUrl}" />`
}

const VERBAL_CSS = `  body { background : #1a1a1a; color : #eee; }
  section { border-bottom : 1px solid #333; }
  h1 { font-size : 2.2rem; margin : 0.5rem 0; color : #fff; text-wrap : balance; }
  h2, h3 { color : #fff; }
  .hero { background : linear-gradient(135deg, #1f3a5f, #1a1a1a); }
  .hero img { width : 6rem; height : 6rem; border-radius : 1.2rem; }
  .tagline { font-size : 1.3rem; color : #fff; }
  .free { color : #8ecbff; font-weight : 600; }
  .start { background : #2d7dd2; color : #fff; font-size : 1.2rem; padding : 0.9rem 2.2rem; }
  .start:hover, .start:focus { background : #2468b0; }
  .box { background : #262626; }
  .box p, li { color : #ccc; }
  .whyfree { margin-top : 1rem; }
  a { color : #8ecbff; }
  footer { color : #999; }`

function verbalPage(siteUrl, lang) {
  const T = translator(lang)
  return head({ siteUrl, name : "", lang, title : T(VERBAL_TITLE), description : T(VERBAL_DESCRIPTION),
                appName : "Verbal Chess", image : "verbal_free_512.png", icon : "/verbal_icon.png",
                themeColor : "#1a1a1a", css : VERBAL_CSS })
    + `<body>\n<main>\n  ${verbalWords(T, siteUrl).replace('<h1>', '<img src="/verbal_free_192.png" alt="" width="96" height="96">\n    <h1>')}\n</main>\n`
    + footer(siteUrl, "", lang, T)
}

// ---- ChessVis

const CHESSVIS_CSS = `  body { background : #1a1a2e; color : #e8e8f0; }
  section { border-bottom : 1px solid #2a2a4a; }
  h1 { font-size : 2.6rem; margin : 0.5rem 0 0; color : #fff; }
  h1 em { font-style : normal; color : #9FE1CB; }
  h2, h3 { color : #fff; }
  .hero { background : linear-gradient(135deg, #085041, #3C3489); }
  .hero img { width : 7rem; height : 7rem; border-radius : 1.4rem; }
  .tagline { font-size : 1.35rem; font-weight : 600; color : #fff; margin-top : 1rem; }
  .free { color : #9FE1CB; font-weight : 600; }
  .same { color : #c9c6ee; font-size : 0.95rem; }
  .same a { color : #fff; }
  .start { background : #1D9E75; color : #fff; font-size : 1.2rem; padding : 0.9rem 2.2rem; }
  .start:hover, .start:focus { background : #168a64; }
  .origin { font-size : 1.05rem; color : #c9c6ee; }
  .origin em { color : #fff; }
  .box { background : #22223c; }
  .box p, .card li { color : #c9c6ee; font-size : 0.95rem; }
  .card { margin-bottom : 1rem; border-left : 4px solid #1D9E75; }
  .card.purple { border-left-color : #AFA9EC; }
  .card.ai { border-left-color : #e0b96a; }
  .step { font-size : 0.85rem; font-weight : 700; letter-spacing : 0.03em; color : #9FE1CB; margin : 0 0 0.3rem; }
  .card ul { margin : 0.4rem 0 0; padding-left : 1.2rem; }
  .why { margin-bottom : 0.8rem; }
  .whyfree { margin-top : 1rem; }
  .whyfree p { font-size : 1rem; color : #e8e8f0; }
  a { color : #AFA9EC; }
  footer { color : #9a98b8; }`

function chessvisPage(siteUrl, lang) {
  const T = translator(lang), C = chessvis
  const start = siteUrl + "?a=chessvis"
  const button = `<p><a class="start" href="${attr(start)}">${text(T(C.START))}</a></p>` + storeButtons("chessvis", T)
  const verbalLink = `<a href="${siteUrl}${pagePath("", lang)}">Verbal Chess</a>`
  return head({ siteUrl, name : "chessvis", lang, title : T(CHESSVIS_TITLE), description : T(CHESSVIS_DESCRIPTION),
                appName : "ChessVis", image : "chessvis/icon_512.png", icon : "/chessvis/favicon.png",
                themeColor : "#12122a", css : CHESSVIS_CSS })
    + `<body>
<main>
  <section class="hero center">
    <img src="/chessvis/hero.png" alt="" width="112" height="112">
    <h1>Chess<em>Vis</em></h1>
    <p class="tagline">${text(T(C.TAGLINE))}</p>
    <p>${text(T(C.PITCH))}</p>
    <p class="free">${text(T(C.FREE_LINE))}</p>
    ${button}
    <p class="same">${text(T(SAME_PROGRAM)).replace("Verbal Chess", verbalLink)}</p>
  </section>
  <section>
    <p class="origin">${T(C.ORIGIN)}</p>
  </section>
  <section>
    <h2>${text(T(C.FACTS_TITLE))}</h2>
    <div class="grid">
      ${pairs(C.FACTS, T, "fact")}
    </div>
    <div class="box whyfree">
      <h3>${text(T(C.WHY_FREE_TITLE))}</h3>
      ${C.WHY_FREE.map((p) => `<p>${text(T(p))}</p>`).join("\n      ")}
      ${signed}
    </div>
  </section>
  <section>
    <h2>${text(T(C.JOURNEY_TITLE))}</h2>${C.CARDS.map((c) => `
    <article class="box card ${attr(c.colour)}">
      <p class="step">${text(T(c.label))}</p>
      <h3>${text(T(c.title))}</h3>
      <p>${text(T(c.body))}</p>
      <ul>${c.features.map((f) => `<li>${text(T(f))}</li>`).join("")}</ul>
    </article>`).join("")}
  </section>
  <section>
    <h2>${text(T(C.WHYS_TITLE))}</h2>
    ${pairs(C.WHYS, T, "why")}
  </section>
  <section class="center">
    <h2>${text(T(C.FINAL_TITLE))}</h2>
    <p>${text(T(C.FINAL_TEXT))}</p>
    ${button}
  </section>
</main>
` + footer(siteUrl, "chessvis", lang, T)
}

// ---- EyeGaze Chess: the words are big, to read from a monitor, and the button is big, to hold with the eyes

const EYEGAZE_CSS = `  body { background : #0a0a1a; color : #e8e8f4; font-size : 1.25rem; }
  main { max-width : 54rem; }
  section { border-bottom : 1px solid #1a1a3a; }
  h1 { font-size : 3rem; margin : 0.5rem 0 0; color : #fff; }
  h2 { font-size : 1.9rem; color : #f5c542; }
  h3 { font-size : 1.3rem; color : #fff; }
  .hero img { width : 100%; max-width : 36rem; border-radius : 1rem; }
  .tagline { font-size : 1.6rem; font-weight : 600; color : #f5c542; }
  .note { color : #a8a8c8; }
  .start { background : #f5c542; color : #14142e; font-size : 1.8rem; padding : 1.6rem 3.5rem; border-radius : 1rem; }
  .start:hover, .start:focus { background : #ffd866; }
  .grid { grid-template-columns : repeat(auto-fit, minmax(17rem, 1fr)); }
  .box { background : #14142e; border : 1px solid #24244a; }
  .box.highlight { border-color : #f5c542; }
  .box p { color : #c8c8e0; }
  a { color : #f5c542; }
  footer { color : #a8a8c8; font-size : 1rem; }`

function eyegazePage(siteUrl, lang) {
  const T = translator(lang), E = eyegaze
  const button = `<p><a class="start" href="${attr(siteUrl + "?a=eyegaze")}">${text(T(E.START))}</a></p>`
  return head({ siteUrl, name : "eyegaze", lang, title : T(EYEGAZE_TITLE), description : T(EYEGAZE_DESCRIPTION),
                appName : "EyeGaze Chess", image : "eyegaze/hero.jpg", icon : "/verbal_icon.png",
                themeColor : "#0a0a1a", css : EYEGAZE_CSS })
    + `<body>
<main>
  <section class="hero center">
    <img src="/eyegaze/hero.jpg" alt="${attr(T(E.IMAGE_ALT))}">
    <h1>EyeGaze Chess</h1>
    <p class="tagline">${text(T(E.TAGLINE))}</p>
    <p>${text(T(E.PITCH))}</p>
    ${button}
    <p class="note">${text(T(E.TRACKER_NOTE))}</p>
  </section>
  <section>
    <h2>${text(T(E.MIND_TITLE))}</h2>
    ${E.MIND.map((p) => `<p>${text(T(p))}</p>`).join("\n    ")}
  </section>${E.PARTS.map((part) => `
  <section>
    <h2>${text(T(part.title))}</h2>
    <div class="grid">
      ${pairs(part.cards, T, part.highlight ? "highlight" : "")}
    </div>
  </section>`).join("")}
  <section class="center">
    <p>${text(T(E.PART_OF))}</p>
    <p>${text(T(E.OPEN_SOURCE))} <a href="${SOURCE}">${SOURCE.replace("https://", "")}</a></p>
  </section>
  <section>
    <div class="box">
      <h3>${text(T(E.CONTACT_TITLE))}</h3>
      <p>${text(T(E.CONTACT_TEXT))}</p>
      ${signed}
    </div>
  </section>
  <section class="center">
    <h2>${text(T(E.TAGLINE))}</h2>
    ${button}
  </section>
</main>
` + footer(siteUrl, "eyegaze", lang, T)
}

// ---- every page to write: [{ fileName, source }], and their addresses for the sitemap

export function landingFiles(siteUrl) {
  const files = []
  for (const [lang] of LANGUAGES) {
    if (lang != "en")                    // (in English, Verbal Chess's page is the program's own)
      files.push({ fileName : pagePath("", lang) + "index.html", source : verbalPage(siteUrl, lang) })
    files.push({ fileName : pagePath("chessvis", lang) + "index.html", source : chessvisPage(siteUrl, lang) })
    files.push({ fileName : pagePath("eyegaze", lang) + "index.html", source : eyegazePage(siteUrl, lang) })
  }
  return files
}
export function landingAddresses(siteUrl) {
  return landingFiles(siteUrl).map((file) => siteUrl + file.fileName.replace(/index\.html$/, ""))
}
