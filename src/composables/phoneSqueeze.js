// The phone squeeze (components/phoneSqueeze.css): body.squeeze on a phone-size screen, upright or on its side.
// With ?preview=on for now (Henry, Jan 1).
import { ref } from 'vue'
import { storage } from '@/composables/profileStorage.js'

// true while squeezed: a screen can then put a line of its own into the top line
// (the lesson's name, First Steps' "1 / 9")
export const squeezed = ref(false)

const PHONE_WIDTH = 500
const previewOn = () => { try { return storage.getItem("preview") == "on" } catch (e) { return false } }
export function setPhoneSqueeze() {
  // a phone held either way: its short side is under 500 (Henry, Jan 1: landscape too)
  squeezed.value = previewOn() && Math.min(window.innerWidth, window.innerHeight) < PHONE_WIDTH
  document.body.classList.toggle("squeeze", squeezed.value)
}
export function watchPhoneSqueeze() {
  setPhoneSqueeze()
  window.addEventListener("resize", setPhoneSqueeze)
}
