// EyeGaze Chess: for people who play with an eye tracker, which clicks the mouse wherever
// they look for long enough. Everything to click is big: the toolbar is twice as high and
// has Done (and Up / Down for a long list), lists are big blocks, menus are big tiles, and
// there is no voice. The plan is in handoffs/eyegaze-chess.md (verbalchess-docs).
//
// Turned on by ?a=eyegaze (or ?a=eyegazelanding, which also shows the landing page again),
// which is where www.eyegazechess.com sends people, and kept on this device from then on (Henry, Dec 26), so a bookmark or
// the installed program stays in it. The EyeGaze Chess setting in Preferences > Board &
// Pieces, which shows only while the mode is on, turns it off. Read once, when the program
// starts: changing the setting starts the program again.

const KEPT = "eyeGaze"             // localStorage: "yes" while it is on, on this device
const LINKS = ["eyegaze", "eyegazelanding"]

const read = () => { try { return localStorage.getItem(KEPT) } catch (e) { return null } }
const write = (value) => {
  try { value == null ? localStorage.removeItem(KEPT) : localStorage.setItem(KEPT, value) } catch (e) {}
}

// the link is read here, as the program loads, because App.vue clears the address
let asked = false
try { asked = LINKS.includes(new URLSearchParams(window.location.search).get("a")) } catch (e) {}
if (asked)
  write("yes")
// ?a=chessvis (App.vue: touch only, the whole program) turns this mode off on the device,
// so somebody who came by www.eyegazechess.com sees every menu again (Henry, Dec 26)
export const TOUCH_ONLY_LINK = "chessvis"
let touchAsked = false
try { touchAsked = new URLSearchParams(window.location.search).get("a") == TOUCH_ONLY_LINK } catch (e) {}
if (touchAsked)
  write(null)

// (asked: also where nothing can be kept, as in a private window)
const on = !touchAsked && (asked || read() == "yes")

export const isEyeGaze = () => on

// for the styles that only apply in this mode (css/eyegaze.css)
if (on)
  try { document.documentElement.classList.add("eyegaze") } catch (e) {}

// The landing page (views/EyeGazeLandingView.vue): the first time on this device, and
// every time with ?a=eyegazelanding. Start Playing marks it seen.
const SEEN = "seenEyeGazeLanding"
let forced = false
try { forced = new URLSearchParams(window.location.search).get("a") == "eyegazelanding" } catch (e) {}
let seen = false
try { seen = localStorage.getItem(SEEN) == "yes" } catch (e) {}
export const eyeGazeLandingDue = () => on && (forced || !seen)
export function eyeGazeLandingSeen() {
  forced = false
  seen = true
  try { localStorage.setItem(SEEN, "yes") } catch (e) {}
}

// the setting (Yes / No). true when it changed what is on now, so the program must start again
export function keepEyeGaze(yes) {
  write(yes ? "yes" : null)
  return yes != on
}

// how many times the usual height the toolbar is (the old ChessVis let this be 1 to 4)
export const EYEGAZE_TOOLBAR_SCALE = 2

// The browser tab shows the ChessVis icon in this mode, in the Verbal Chess build too
// (Henry, Dec 26): EyeGaze Chess has no icon of its own, and its address goes to ChessVis.
// (The ChessVis build has that icon already.)
// The tab's title is "EyeGaze Chess", in both builds.
if (on)
  try {
    document.querySelector('link[rel="icon"]')?.setAttribute("href", "/chessvis/favicon.png")
    document.title = "EyeGaze Chess"
  } catch (e) {}
