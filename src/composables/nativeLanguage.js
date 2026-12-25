// Which language the store apps listen in (nativeBridge.js: apps opened with &models=1).
// The app downloads and switches speech models; this side decides which, and asks the
// player before anything is downloaded.

import { nativeLanguage, onNativeModel } from '@/composables/nativeBridge.js'
import { speechModel, SPEECH_MODELS_URL } from '@/composables/speechModels.mjs'
import { storage } from '@/composables/profileStorage.js'

const FIRST_ANSWER = 10000         // the app answers a request at once, whatever the answer
const NEXT_ANSWER = 90000          // while downloading or loading

let current = null                 // the request in progress: only the latest counts

// Asks the app to listen in lang. Resolves once, with { state, reason, mobileData }:
//   ready      it does
//   missing    the model isn't on this phone (only without download)
//   error      reason: offline, space, checksum, address, load, or timeout (no answer)
//   cancelled  another language was asked for meanwhile
// onProgress({ state, percent }) reports "downloading" and "loading" on the way.
export function requestNativeLanguage(lang, download = false, onProgress = null) {
  current?.finish({ state : "cancelled" })
  return new Promise((resolve) => {
    let timer = null
    const request = { lang }
    request.finish = (result) => {
      clearTimeout(timer)
      if (current === request)
        current = null
      resolve(result)
    }
    request.wait = (ms) => {
      clearTimeout(timer)
      timer = setTimeout(() => request.finish({ state : "error", reason : "timeout" }), ms)
    }
    request.answer = (message) => {
      if (message.state == "downloading" || message.state == "loading") {
        request.wait(NEXT_ANSWER)
        onProgress?.(message)
      }
      else if (["ready", "missing", "error"].includes(message.state))
        request.finish(message)
    }
    current = request
    request.wait(FIRST_ANSWER)
    const m = speechModel(lang)
    nativeLanguage({ lang, model : m.model, url : SPEECH_MODELS_URL + m.model + ".zip",
                     bytes : m.bytes, sha256 : m.sha256, download })
  })
}

onNativeModel((message) => {
  if (current && message.lang == current.lang)
    current.answer(message)
})

// "Continue in English" was chosen on this phone rather than downloading lang: don't ask
// again. Not saved as the language, which is synced to the player's other devices.
const DECLINED_KEY = "nativeLanguageDeclined"
export function languageDeclined(lang) {
  return storage.getItem(DECLINED_KEY) == lang
}
export function setLanguageDeclined(lang) {
  if (lang)
    storage.setItem(DECLINED_KEY, lang)
  else
    storage.removeItem(DECLINED_KEY)
}

// What to tell the player about an error (a phrase in translationText.js)
export function nativeLanguageError(reason) {
  if (reason == "offline")
    return "The download did not finish. Check your internet connection and try again."
  if (reason == "space")
    return "There is not enough free space on this phone for the language."
  return "The language could not be loaded. Please try again."
}
