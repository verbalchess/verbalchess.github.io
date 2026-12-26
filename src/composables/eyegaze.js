// EyeGaze Chess: for people who play with an eye tracker, which clicks the mouse wherever
// they look for long enough. Everything to click is big: the toolbar is twice as high and
// has Done (and Up / Down for a long list), lists are big blocks, menus are big tiles, and
// there is no voice. The plan is in handoffs/eyegaze-chess.md (verbalchess-docs).
//
// On for this visit with ?a=eyegaze (or ?a=eyegazelanding), which is where
// www.eyegazechess.com sends people; kept on this device with the EyeGaze Chess setting in
// Preferences > Board & Pieces, which shows only while the mode is on. Read once, when the
// program starts: changing the setting starts the program again.

const KEPT = "eyeGaze"             // localStorage: "yes" keeps it on this device
const VISIT = "eyeGazeVisit"       // sessionStorage: "yes" for this visit (it survives a reload)
const LINKS = ["eyegaze", "eyegazelanding"]

const read = (store, key) => { try { return store.getItem(key) } catch (e) { return null } }
const write = (store, key, value) => {
  try { value == null ? store.removeItem(key) : store.setItem(key, value) } catch (e) {}
}

// the link is read here, as the program loads, because App.vue clears the address
let asked = false
try { asked = LINKS.includes(new URLSearchParams(window.location.search).get("a")) } catch (e) {}
if (asked)
  write(sessionStorage, VISIT, "yes")

const kept = read(localStorage, KEPT) == "yes"
const on = kept || asked || read(sessionStorage, VISIT) == "yes"

export const isEyeGaze = () => on
// "yes": kept on this device; "visit": from the link, this visit only; "no"
export const eyeGazeSetting = () => kept ? "yes" : on ? "visit" : "no"

// the setting (Yes / No). true when it changed what is on now, so the program must start again
export function keepEyeGaze(yes) {
  write(localStorage, KEPT, yes ? "yes" : null)
  if (!yes)
    write(sessionStorage, VISIT, null)
  return yes != on
}

// how many times the usual height the toolbar is (the old ChessVis let this be 1 to 4)
export const EYEGAZE_TOOLBAR_SCALE = 2
