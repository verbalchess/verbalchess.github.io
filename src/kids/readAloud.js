// The speaker button of the kids' versions: reads the words on the screen, only when it's tapped.
// With the device's own voice, also when the program's voice is off. In a browser it speaks at once,
// within the tap: an iPhone refuses speech that starts later.
import { inNativeApp } from '@/composables/nativeBridge.js'
import { speakWithDeviceVoice } from '@/composables/deviceVoices.js'

export function readAloud(text) {
  if (!text) return
  if (inNativeApp()) { speakWithDeviceVoice(text, "en-US", "", false); return }
  if (!("speechSynthesis" in window)) return
  try {
    speechSynthesis.cancel()
    const line = new SpeechSynthesisUtterance(text)
    line.lang = "en-US"
    line.rate = 0.95
    speechSynthesis.speak(line)
  } catch (e) {}
}
export function stopReading() {
  try { if (!inNativeApp()) speechSynthesis.cancel() } catch (e) {}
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
