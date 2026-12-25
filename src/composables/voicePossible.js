// Voice needs three things from the browser: an audio context, an audio worklet and
// WebAssembly (the speech recognizer). An iPhone in Lockdown Mode has none of them, and
// one from before iOS 14.5 lacks some. The app used to stop there, on "Downloading
// Language Model" (ReferenceError: Can't find variable: AudioContext). Now it's touch
// only on such a browser, whatever Use Voice says (connectionStore getUseVoice), and says
// so once. The setting itself is kept, so voice is back when the browser has them again.
import { storage } from "@/composables/profileStorage.js"

export const VOICE_POSSIBLE = typeof AudioContext != "undefined" &&
  typeof AudioWorkletNode != "undefined" && typeof WebAssembly != "undefined"

const TOLD = "voiceMissingTold"

// true once for a player who wants voice, and again after they ask for voice again
export function tellVoiceMissing() {
  if (VOICE_POSSIBLE || storage.getItem("useVoice") == "no" || storage.getItem(TOLD) != null)
    return false
  storage.setItem(TOLD, "yes")
  return true
}
export function askedForVoice() {
  storage.removeItem(TOLD)
}
