// The speaker button of the kids' versions: reads the words on the screen, only when it's tapped.
// With the device's own voice, also when the program's voice is off. In a browser it speaks at once,
// within the tap: an iPhone refuses speech that starts later.
import { inNativeApp } from '@/composables/nativeBridge.js'
import { speakWithDeviceVoice, forgetQueuedSpeech } from '@/composables/deviceVoices.js'

//
// The ChessVis app on Android: its web view can't speak, so the app does, with the TextToSpeech
// plugin (chessvis_free). Only there: the iPhone app has no plugin, and its web view speaks by itself.
const appVoice = () => {
  try { return (window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins?.TextToSpeech) || null } catch (e) { return null }
}
const RATE = 0.95

// false: nothing here can speak, so there's no speaker button
export const canReadAloud = () => inNativeApp() || !!appVoice() || "speechSynthesis" in window

export function readAloud(text) {
  if (!text) return
  if (inNativeApp()) { forgetQueuedSpeech(); speakWithDeviceVoice(text, "en-US", "", false); return }
  const voice = appVoice()
  if (voice) {                                  // (a new line stops the one before)
    try { voice.speak({ text, lang : "en-US", rate : RATE })?.catch?.(() => {}) } catch (e) {}
    return
  }
  if (!("speechSynthesis" in window)) return
  try {
    forgetQueuedSpeech()
    speechSynthesis.cancel()
    const line = new SpeechSynthesisUtterance(text)
    line.lang = "en-US"
    line.rate = RATE
    speechSynthesis.speak(line)
  } catch (e) {}
}
export function stopReading() {
  forgetQueuedSpeech()
  if (inNativeApp()) return
  const voice = appVoice()
  try {
    if (voice) voice.stop()?.catch?.(() => {})
    else speechSynthesis.cancel()
  } catch (e) {}
}

// "Nxd5+" as it's said: "knight takes d5, check"
const PIECES = { K : "king", Q : "queen", R : "rook", B : "bishop", N : "knight" }
export function movesInWords(text) {
  const ending = (mark) => mark == "#" ? ", checkmate" : mark == "+" ? ", check" : ""
  return text.replace(/\bO-O(-O)?([+#]?)/g, (all, long, mark) => "castles" + ending(mark))
             .replace(/\b([KQRBN])([a-h]?[1-8]?)(x?)([a-h][1-8])([+#]?)/g, (all, piece, from, takes, to, mark) =>
                        [PIECES[piece], from, takes && "takes", to].filter(Boolean).join(" ") + ending(mark))
             .replace(/\b([a-h])x([a-h][1-8])(=([QRBN]))?([+#]?)/g, (all, from, to, x, made, mark) =>
                        from + " takes " + to + (made ? ", makes a " + PIECES[made] : "") + ending(mark))
             .replace(/\b([a-h][18])=([QRBN])([+#]?)/g, (all, to, made, mark) => to + ", makes a " + PIECES[made] + ending(mark))
             .replace(/\b([a-h][1-8])([+#])/g, (all, to, mark) => to + ending(mark))
}
