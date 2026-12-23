// The Verbal Chess store apps open this web version in their WebView and do the
// listening and speaking natively:
//   Android (verbal_chess_android_vosk_only): https://verbalchess.github.io/?a=android_vosk
//   iOS (verbal_chess_ios_vosk_only):         https://verbalchess.github.io/?a=ios_vosk
//
//   listening: the app's own Vosk recognizer, with the English model built in, so
//              the web version downloads no model and never opens the microphone
//   speaking:  the device's voices (TextToSpeech, AVSpeechSynthesizer: Android's
//              WebView has no speechSynthesis), listed in Select Voices as the system voices
//
// Messages to the app: on Android Android.AndroidMessage(key, value), on iOS
// webkit.messageHandlers.myHandler.postMessage({ key, value }):
//   LISTEN       value: the words to listen for, space-separated (already translated)
//   STOP_LISTEN  stop listening (the page is hidden)
//   SPEAK        value: JSON { id, text, lang, voice } (voice: a name from VOICES, or "")
//   STOP_SPEAK   stop speaking and drop anything queued
//   VOICES       ask for the voice list
//   DONE, RELOAD as before: close the app / load the web version again
// The app answers by calling:
//   window.nativeHeard(text)               what the recognizer heard
//   window.nativeSpeech(id, event)         "start", then "done" (or "error")
//   window.nativeVoices(json)              [{ name, lang, network }]
// While it speaks, the app stops listening by itself, so it never hears its own voice.
//
// The older store apps opened ?a=android and ?a=ios, which keep their old behaviour (App.vue).
// Other languages: the app has only the English model, so they listen with the
// browser recognizer as before; speaking still uses the app's voices.

export const NATIVE_ANDROID_ACTION = "android_vosk"
export const NATIVE_IOS_ACTION = "ios_vosk"
export const NATIVE_ACTIONS = [NATIVE_ANDROID_ACTION, NATIVE_IOS_ACTION]
const SESSION_KEY = "nativeApp"

// Read from the address as soon as this module loads, before App.vue clears it, and
// kept for the tab (a reload inside the app, after a profile switch say, has no ?a=).
try {
  const action = new URLSearchParams(location.search).get("a")
  if (NATIVE_ACTIONS.includes(action))
    sessionStorage.setItem(SESSION_KEY, action)
} catch (e) {}

// "android" or "ios" in the Verbal Chess apps, null in a browser
export function nativeApp() {
  let app = null
  try { app = sessionStorage.getItem(SESSION_KEY) } catch (e) {}
  if (app == NATIVE_ANDROID_ACTION && typeof window.Android != "undefined")
    return "android"
  if (app == NATIVE_IOS_ACTION && window.webkit?.messageHandlers?.myHandler)
    return "ios"
  return null
}

export function inNativeApp() {
  return nativeApp() != null
}

// Whether the app's recognizer does the listening: it has only the English model.
export function nativeListens(language) {
  return inNativeApp() && String(language || "en").startsWith("en")
}

function send(key, value) {
  value = (value == null) ? "" : String(value)
  try {
    if (nativeApp() == "ios")
      window.webkit.messageHandlers.myHandler.postMessage({ key, value })
    else
      window.Android.AndroidMessage(key, value)
  } catch (e) {
    console.warn("native bridge:", key, e)
  }
}

// load the web version again (the app opens it with its ?a=)
export function nativeReload() {
  send("RELOAD")
}

// ---- listening

let lastWords = null
export function nativeListen(words) {
  lastWords = words
  send("LISTEN", words)
}
export function nativeStopListening() {
  send("STOP_LISTEN")
}
// back in sight: listen again for the screen's words
export function nativeResumeListening() {
  if (lastWords != null)
    send("LISTEN", lastWords)
}

let heardHandler = null
export function onNativeHeard(handler) {
  heardHandler = handler
}
window.nativeHeard = (text) => {
  if (heardHandler && typeof text == "string")
    heardHandler(text)
}

// ---- speaking

let speechId = 0
const speaking = new Map()        // id -> { onStart, onDone }

window.nativeSpeech = (id, event) => {
  const entry = speaking.get(String(id))
  if (!entry)
    return
  if (event == "start") {
    entry.onStart?.()
    entry.onStart = null
    return
  }
  speaking.delete(String(id))
  entry.onDone?.()
}

// Says text with one of the app's voices. onDone is called once: when the app
// reports done or an error, or after a generous limit if no answer comes.
export function nativeSpeak(text, lang, voice, onStart, onDone) {
  const id = String(++speechId)
  let finished = false
  const done = () => {
    if (finished)
      return
    finished = true
    speaking.delete(id)
    onDone?.()
  }
  speaking.set(id, { onStart, onDone : done })
  setTimeout(done, Math.min(30000, 4000 + 150 * text.length))
  send("SPEAK", JSON.stringify({ id, text, lang : lang || "", voice : voice || "" }))
}

export function nativeStopSpeaking() {
  send("STOP_SPEAK")
  for (const [, entry] of speaking)
    entry.onDone?.()
  speaking.clear()
}

// ---- voices: in the shape of the browser's speechSynthesis voices ({ name, lang })

let voicesPromise = null
let voicesResolve = null
window.nativeVoices = (list) => {
  let voices = []
  try {
    voices = (typeof list == "string" ? JSON.parse(list) : list) || []
  } catch (e) {}
  // voices on the device before ones that need the internet
  voices = voices.filter((v) => v && v.name && v.lang)
                 .map((v) => ({ name : v.name, lang : String(v.lang).replace("_", "-"), network : !!v.network }))
                 .sort((a, b) => a.network - b.network)
  voicesResolve?.(voices)
  voicesResolve = null
}

export function nativeVoiceList() {
  if (!voicesPromise) {
    voicesPromise = new Promise((resolve) => {
      voicesResolve = resolve
      setTimeout(() => { if (voicesResolve) { voicesResolve([]); voicesResolve = null; voicesPromise = null } }, 3000)
    })
    send("VOICES")
  }
  return voicesPromise
}
