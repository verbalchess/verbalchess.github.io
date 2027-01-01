// The phone squeeze (components/phoneSqueeze.css): body.squeeze on a phone-size screen, upright or on its side.
// With ?preview=on for now (Henry, Jan 1).
import { ref } from 'vue'
import { storage } from '@/composables/profileStorage.js'

// true while squeezed: a screen can then put a line of its own into the top line
// (the lesson's name, First Steps' "1 / 9")
export const squeezed = ref(false)

const PHONE_WIDTH = 500
const ROOM_WANTED = 300
const previewOn = () => { try { return storage.getItem("preview") == "on" } catch (e) { return false } }
export function setPhoneSqueeze() {
  // a phone held either way: its short side is under 500 (Henry, Jan 1: landscape too).
  // And any upright screen where the board, as wide as the screen, leaves little under it:
  // an 11 inch iPad upright has less room there than a phone (Henry, Jan 1: the verdict box
  // ran under the toolbar). 106: the top line and the toolbar.
  const w = window.innerWidth, h = window.innerHeight
  const underBoard = h - 106 - w
  squeezed.value = previewOn() && (Math.min(w, h) < PHONE_WIDTH || (h > w && underBoard < ROOM_WANTED))
  document.body.classList.toggle("squeeze", squeezed.value)
}
export function watchPhoneSqueeze() {
  setPhoneSqueeze()
  window.addEventListener("resize", setPhoneSqueeze)
}
