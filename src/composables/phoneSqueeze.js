// The phone squeeze (components/phoneSqueeze.css): body.squeeze on a phone-size screen, upright or on its side.
// With ?preview=on for now (Henry, Jan 1).
import { ref } from 'vue'
import { storage } from '@/composables/profileStorage.js'

// true while squeezed: a screen can then put a line of its own into the top line
// (the lesson's name, First Steps' "1 / 9")
export const squeezed = ref(false)

const PHONE_WIDTH = 500
const ROOM_WANTED = 300          // under the board; with less, the text is squeezed
const ROOM_ON_BIG = 380          // what a big upright screen leaves under its board ...
const BOARD_ENOUGH = 480         // ... as long as the board keeps this much
const BARS = 106                 // the top line and the toolbar
const previewOn = () => { try { return storage.getItem("preview") == "on" } catch (e) { return false } }

// Room for the text under the board on an upright screen (Henry, Jan 1: "agreed on leaving
// room for the text"). A screen asks for `base` (150 in Exercises, 246 in First Steps ...).
// A phone gets just that: its board needs the width. A big screen, an iPad upright, gets up
// to ROOM_ON_BIG, and the board is still BOARD_ENOUGH or more: before, its board took the
// whole width and left less under it than a phone does. free: the height between the top
// line and the toolbar. With ?preview=on for now.
export function roomUnderBoard(base, free) {
  if (!previewOn())
    return base
  return Math.max(base, Math.min(ROOM_ON_BIG, free - BOARD_ENOUGH))
}

export function setPhoneSqueeze() {
  // Squeezed: a phone held either way (its short side is under 500: Henry, Jan 1, landscape
  // too), and any upright screen that still has little under its board.
  const w = window.innerWidth, h = window.innerHeight
  const free = h - BARS
  const underBoard = Math.max(free - w, roomUnderBoard(150, free))
  squeezed.value = previewOn() && (Math.min(w, h) < PHONE_WIDTH || (h > w && underBoard < ROOM_WANTED))
  document.body.classList.toggle("squeeze", squeezed.value)
}
export function watchPhoneSqueeze() {
  setPhoneSqueeze()
  window.addEventListener("resize", setPhoneSqueeze)
}
