// eSpeak-NG, for a line the cloud voices have no recording for: it speaks through the
// page's audio player, like the recordings, instead of the device's own voice. On
// iPhone the device's voice releases the microphone for every line (App.vue), which
// with Bluetooth headphones switches them between music and call mode each time and
// can lose the microphone. eSpeak sounds robotic, but it's the same everywhere, in
// all six languages, and works offline once loaded.
//
// eSpeak-NG is GPL-3.0 and is kept apart from the app: its own files in /espeak/
// (public/espeak/README.md), loaded here only when first needed, run as a program
// with a command line, and its WAV read back. About 18 MB, all languages included;
// kept by the browser after the first time (vite.config.js runtimeCaching).

const BASE = import.meta.env.BASE_URL + "espeak/"
const VOICES = { en : "en-us", es : "es", fr : "fr-fr", de : "de", it : "it", pt : "pt" }

var loading = null            // the program and its compiled WebAssembly, once

function load() {
  if (loading == null) {
    loading = (async () => {
      const [program, compiled] = await Promise.all([
        import(/* @vite-ignore */ BASE + "espeak-ng.js"),
        WebAssembly.compileStreaming ? WebAssembly.compileStreaming(fetch(BASE + "espeak-ng.wasm"))
          : fetch(BASE + "espeak-ng.wasm").then((r) => r.arrayBuffer()).then((b) => WebAssembly.compile(b))
      ])
      return { ESpeakNg : program.default, compiled }
    })()
    loading.catch(() => { loading = null })      // a failed download can be tried again
  }
  return loading
}

// starts the download ahead of need (it takes a while on a phone)
export function preloadEspeak() {
  load().catch(() => {})
}

// The text as a WAV, as an object URL for the audio player (revoke it when played).
// lang: "en-US", "es-ES", ... (the first two letters pick the voice); the opponent's
// voice is pitched lower, so the two sides sound different, as with the other voices.
export async function espeakWavUrl(text, lang, forOpponent) {
  const { ESpeakNg, compiled } = await load()
  const voice = VOICES[(lang || "en").slice(0, 2).toLowerCase()] || "en-us"
  const espeak = await ESpeakNg({
    // the text is one argument; a leading space keeps a line starting with "-" from
    // being read as an option
    arguments : ["-v", voice, "-s", "155", "-p", forOpponent ? "35" : "55", "-w", "/line.wav", " " + text],
    // the WebAssembly is compiled once and started anew for each line
    instantiateWasm : (imports, done) => {
      WebAssembly.instantiate(compiled, imports).then((instance) => done(instance))
      return {}
    },
    print : () => {}, printErr : () => {},
  })
  const wav = espeak.FS.readFile("/line.wav")
  return URL.createObjectURL(new Blob([wav], { type : "audio/wav" }))
}
