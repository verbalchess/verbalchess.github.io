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
