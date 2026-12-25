// The languages Verbal Chess listens in, and the Vosk speech model for each: the one
// place they are listed. Used by the web version (App.vue, Select Language), by the store
// apps through nativeBridge.js (they are told which model to use and where to get it, and
// know no languages themselves), and by scripts/get-models.mjs and vite.config.js.
// (.mjs so that Node reads it too.)
//
// To add a language: its small model from https://alphacephei.com/vosk/models (check the
// license) here, its translations in translationText.js, then run the "Speech models"
// workflow. A changed model needs a new name: phones keep the old one by name.
//
//   lang      two letters, as in translationText.js
//   english   the name in English: Select Language translates it, and it's the voice word
//   ownName   the name in the language itself, for someone who reads no other
//   bytes, sha256   of the zip in the speech-models release (sha256sum)

export const SPEECH_MODELS_URL = "https://github.com/verbalchess/verbalchess.github.io/releases/download/speech-models/"

export const SPEECH_MODELS = [
  { lang : "en", english : "English", ownName : "English", model : "vosk-model-small-en-us-0.15",
    bytes : 41205931, sha256 : "30f26242c4eb449f948e42cb302dd7a686cb29a3423a8367f99ff41780942498" },
  { lang : "es", english : "Spanish", ownName : "Español", model : "vosk-model-small-es-0.42",
    bytes : 39817833, sha256 : "09b239888f633ef2f0b4e09736e3d9936acfd810bc65d53fad45261762c6511f" },
  { lang : "fr", english : "French", ownName : "Français", model : "vosk-model-small-fr-0.22",
    bytes : 42233323, sha256 : "cabf6180e177eb9b3a9a9d43a437bd5e549f3a7d09525e5d69a3fed787be12ad" },
  { lang : "it", english : "Italian", ownName : "Italiano", model : "vosk-model-small-it-0.22",
    bytes : 49665141, sha256 : "9ec65e75861d1c6c2e457cccd932705340dcdf233f5b239f00733b4de0bf3267" },
  { lang : "de", english : "German", ownName : "Deutsch", model : "vosk-model-small-de-0.15",
    bytes : 46499967, sha256 : "b7e53c90b1f0a38456f4cd62b366ecd58803cd97cd42b06438e2c131713d5e43" },
  { lang : "pt", english : "Portuguese", ownName : "Português", model : "vosk-model-small-pt-0.3",
    bytes : 32453112, sha256 : "6e1ce909032e1afa7a88e68a3d628ecafff302bdf195befab308826c395e93b7" },
]

export function speechModel(lang) {
  return SPEECH_MODELS.find((m) => m.lang == lang) || null
}

// "es-MX", "pt_BR" -> the language if it's listed, otherwise English
export function supportedLanguage(locale) {
  const lang = String(locale || "").toLowerCase().split(/[-_]/)[0]
  return speechModel(lang) ? lang : "en"
}

export function modelMegabytes(lang) {
  return Math.round((speechModel(lang)?.bytes || 0) / 1e6)
}
