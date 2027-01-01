// Speaking with the device's own voices (the browser's speechSynthesis), for
// standalone mode, where the server's Google clips aren't available.
//
// A device voice is stored like a server voice (connectionStore player/opponent
// Mp3 name, lang, vendor), with vendor "device" and the voice's name. When none
// has been chosen, the player and opponent get the language's preferred voices
// (PREFERRED_VOICES) if the device has them; otherwise the first female voice
// for the player and the first male voice for the opponent, as the hosted
// defaults (Wavenet-C and -D), never one of Apple's novelty voices. Device
// voices don't say which they are, so deviceVoiceGenders.js tells by name;
// without a match it's the first voice and a different second one.

import { voiceAddMicrophoneSupport } from '@/composables/voicesSupport.js'
import { guessVoiceGender } from '@/composables/deviceVoiceGenders.js'
import { inNativeApp, nativeVoiceList, nativeSpeak } from '@/composables/nativeBridge.js'
import { storage } from '@/composables/profileStorage.js'

export const DEVICE_VENDOR = "device"

// In the Android app (nativeBridge.js) the device's voices are the app's own.
export function deviceVoicesAvailable() {
  return typeof window !== "undefined" && (inNativeApp() || "speechSynthesis" in window)
}

// The list fills in a moment after the page loads in some browsers.
function loadVoices() {
  if (inNativeApp())
    return nativeVoiceList()
  return new Promise((resolve) => {
    if (!deviceVoicesAvailable()) {
      resolve([])
      return
    }
    const voices = speechSynthesis.getVoices()
    if (voices.length > 0) {
      resolve(voices)
      return
    }
    const done = () => resolve(speechSynthesis.getVoices())
    speechSynthesis.addEventListener("voiceschanged", done, { once : true })
    setTimeout(done, 1500)
  })
}

// "en-US" matches "en-US" voices first, then any "en" voice.
function voicesForLanguage(voices, lang) {
  const exact = voices.filter((v) => v.lang.replace("_", "-") == lang)
  const prefix = lang.split("-")[0]
  const same = voices.filter((v) => v.lang.startsWith(prefix) && !exact.includes(v))
  return exact.concat(same)
}

// For Select Voices: the device's voices for a language ("en", "es", ...),
// in the shape the screen lists server voices.
export async function getDeviceVoices(languageInUse) {
  const voices = (await loadVoices()).filter((v) => v.lang.startsWith(languageInUse))
  return voices.map((v, index) => {
    const gender = guessVoiceGender(v.name)
    return {
      index : index,
      lang : v.lang.replace("_", "-"),
      name : v.name,
      vendor : DEVICE_VENDOR,
      displayName : "device: " + v.lang.replace("_", "-") + " " + v.name + (gender ? " (" + gender + ")" : "")
    }
  })
}

// Good default voices, by language: Apple's names (iPhone, iPad, Mac). An
// "Enhanced" or "Premium" download of the same voice is used if installed.
// Add a language as { player : [...], opponent : [...] }, best first.
const PREFERRED_VOICES = {
  en : { player : ["Samantha"], opponent : ["Daniel"] },
}

// Apple's novelty and robotic voices: listed in Select Voices, never a default.
const NOVELTY_VOICES = new Set(["albert", "bad news", "bahh", "bells", "boing", "bubbles", "cellos",
  "good news", "jester", "organ", "superstar", "trinoids", "whisper", "wobble", "zarvox",
  "junior", "ralph", "fred", "kathy"])

function baseName(voice) {
  return voice.name.replace(/\s*\(.*\)\s*$/, "").trim().toLowerCase()
}

// The best installed version of a named voice: Premium, then Enhanced, then plain.
function findNamedVoice(candidates, name) {
  const matches = candidates.filter((v) => baseName(v) == name.toLowerCase())
  return matches.find((v) => /premium/i.test(v.name)) ||
         matches.find((v) => /enhanced/i.test(v.name)) || matches[0]
}

function preferredVoice(candidates, forOpponent) {
  const lang = (candidates[0]?.lang || "").split(/[-_]/)[0]
  const names = PREFERRED_VOICES[lang]?.[forOpponent ? "opponent" : "player"] || []
  for (const name of names) {
    const voice = findNamedVoice(candidates, name)
    if (voice)
      return voice
  }
  return null
}

// The voice to use when none was chosen: the language's preferred voice; else
// the first female voice for the player, the first male for the opponent;
// failing that, the first voice for the player and a different one, if there
// is one, for the opponent.
function defaultVoice(allCandidates, forOpponent) {
  const preferred = preferredVoice(allCandidates, forOpponent)
  if (preferred)
    return preferred
  const ordinary = allCandidates.filter((v) => !NOVELTY_VOICES.has(baseName(v)))
  const candidates = (ordinary.length > 0) ? ordinary : allCandidates
  const female = candidates.find((v) => guessVoiceGender(v.name) == "f")
  const male = candidates.find((v) => guessVoiceGender(v.name) == "m")
  if (!forOpponent)
    return female || candidates[0]
  const playerVoice = female || candidates[0]
  return male || candidates.find((v) => v !== playerVoice) || candidates[0]
}

// Whether the browser lets the next line be heard: the main menu's welcome, tried before
// any tap (MainMenuView). callback(true) when speech starts, callback(false) when the
// browser refuses it ("not-allowed", which Chrome reports; Safari just stays silent, so
// no answer comes and the main menu's button stays).
let speechWatchers = []
export function watchNextDeviceSpeech(callback) {
  speechWatchers.push(callback)
}
function reportSpeech(allowed) {
  const watchers = speechWatchers
  speechWatchers = []
  watchers.forEach((callback) => callback(allowed))
}

// ---- Sentence pauses (Henry, Dec 31: "Resign? command yes, command no" and the Beginner's
// Guide's lines ran together). A device voice given a whole line makes little of its sentence
// ends, and nothing of one followed by a small letter. So a line is spoken a sentence at a
// time, with a pause we choose in between, and lines keep their order while one is part-way
// through. With ?preview=on for now. ?pause=600 sets the length on this device, in
// thousandths of a second, to tune by ear (?pause=0: the default again).
const SENTENCE_PAUSE_MS = 450
const PAUSE_KEY = "sentencePause"
const saved = (key) => { try { return storage.getItem(key) } catch (e) { return null } }
const sentencePausesOn = () => saved("preview") == "on"
export function setSentencePause(ms) {
  try {
    if (ms > 0) storage.setItem(PAUSE_KEY, String(Math.min(3000, Math.round(ms))))
    else storage.removeItem(PAUSE_KEY)
  } catch (e) {}
}
const sentencePause = () => Number(saved(PAUSE_KEY)) > 0 ? Number(saved(PAUSE_KEY)) : SENTENCE_PAUSE_MS

// "Resign? command yes, command no" -> ["Resign?", "command yes, command no"]. A full stop
// after a number or a single letter is not an end ("1. e4", "3. Kapitel", "z. B.").
export function sentences(text) {
  const out = []
  const end = /[.!?\u3002]+["'\u201d\u00bb)\]]*\s+/g
  let from = 0, found
  while ((found = end.exec(text)) != null) {
    const last = text.slice(from, found.index).trim().split(/\s+/).pop() || ""
    if (/^\d+$/.test(last) || /^\p{L}$/u.test(last) || last.includes("."))
      continue
    out.push(text.slice(from, found.index + found[0].length).trim())
    from = found.index + found[0].length
  }
  const rest = text.slice(from).trim()
  if (rest)
    out.push(rest)
  return out
}

let lineQueue = Promise.resolve()      // lines in turn, each a sentence at a time
let linesWaiting = 0
let stopCount = 0                      // forgetQueuedSpeech: what's waiting is dropped
// a line is waiting or part-way through, also in the pause between two sentences (speechState.js)
export const deviceSpeechWaiting = () => linesWaiting > 0
// with whatever stops the voice itself (speechSynthesis.cancel, nativeStopSpeaking)
export function forgetQueuedSpeech() {
  stopCount++
}
const wait = (ms) => new Promise((done) => setTimeout(done, ms))
// iOS doesn't always report that a sentence has ended: the browser no longer speaking, seen
// twice running, is taken as the end too (or the next sentence would wait for seconds)
function whenBrowserIsQuiet(done) {
  let quiet = 0
  const look = () => {
    quiet = (speechSynthesis.speaking || speechSynthesis.pending) ? 0 : quiet + 1
    if (quiet >= 2) done()
    else setTimeout(look, 150)
  }
  setTimeout(look, 600)
}

// Says `text`. `name` is a device voice's name, or "" to choose one for
// `lang`; `forOpponent` chooses the opponent's voice rather than the player's.
// onFinished (optional) is called once, when the speech ends, fails, or
// never reports back (iOS sometimes doesn't): App.vue reopens the microphone then.
export async function speakWithDeviceVoice(text, lang, name, forOpponent, onFinished) {
  if (!sentencePausesOn() || !deviceVoicesAvailable())
    return speakLine(text, lang, name, forOpponent, onFinished)
  const parts = sentences(text || "")
  const mine = stopCount
  linesWaiting++
  lineQueue = lineQueue.then(async () => {
    for (let i = 0; i < parts.length && mine == stopCount; i++) {
      await new Promise((done) => {
        speakLine(parts[i], lang, name, forOpponent, done)
        if (!inNativeApp())
          whenBrowserIsQuiet(done)
      })
      if (i < parts.length - 1 && mine == stopCount)
        await wait(sentencePause())
    }
  }).catch(() => {}).then(() => {
    linesWaiting--
    if (onFinished)
      onFinished()
  })
}

async function speakLine(text, lang, name, forOpponent, onFinished) {
  let finished = false
  const finish = () => {
    if (finished)
      return
    finished = true
    if (onFinished)
      onFinished()
  }
  if (!deviceVoicesAvailable()) {
    finish()
    return
  }
  const candidates = voicesForLanguage(await loadVoices(), lang)
  let voice = candidates.find((v) => v.name == name)
  if (voice == null)
    voice = defaultVoice(candidates, forOpponent)

  // the Android app speaks it, and stops listening while it does
  if (inNativeApp()) {
    nativeSpeak(text, voice?.lang || lang, voice?.name || "", () => reportSpeech(true), finish)
    return
  }

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = lang
  if (voice != null)
    utterance.voice = voice
  voiceAddMicrophoneSupport(utterance)     // the microphone is muted while it speaks
  utterance.addEventListener("start", () => reportSpeech(true))
  utterance.addEventListener("error", (e) => { if (e.error == "not-allowed") reportSpeech(false) })
  if (onFinished) {
    for (const event of ["onend", "onerror"]) {
      const before = utterance[event]
      utterance[event] = (e) => { if (before) before(e); finish() }
    }
    // a generous limit, in case neither event comes
    setTimeout(finish, Math.min(20000, 2500 + 150 * text.length))
  }
  speechSynthesis.speak(utterance)
}
