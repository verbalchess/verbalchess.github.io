// Keeps the app on the latest version without the player doing anything.
//
// The browser downloads a new version beside the one that's running (vite.config.js,
// VitePWA), and this decides when to look for one and when to switch, which reloads the page.
//
// Looking: the browser itself only looks when the page is loaded, and a phone can keep
// the app open for days. So it also looks when the app comes back in sight, on the main
// menu, and every half hour.
//
// Switching, once it's downloaded:
//   - on the main menu, where nothing is going on (also just after the app is opened)
//   - when the app goes out of sight, except on a screen where the reload would lose
//     something (a game, a lesson, a code being fetched from the email)
//   - on the way back after an hour away, whatever the screen
// If the app is closed first, the next time it's opened is the new version.
import { registerSW } from 'virtual:pwa-register'

const LOOK_GAP_MS = 5 * 60 * 1000
const LOOK_EVERY_MS = 30 * 60 * 1000
const LONG_AWAY_MS = 60 * 60 * 1000
const MENU_PAUSE_MS = 1000            // on the menu this long: not just passing through

let updateApp = null
let registration = null
let waiting = false
let switching = false
let lastLook = Date.now()             // (the page's own load looked)
let hiddenAt = null
let menuTimer = null
// what App.vue tells about the screen that's showing
let screen = { onMenu : () => false, busy : () => false }

function switchNow() {
  if (!waiting || switching)
    return
  switching = true
  updateApp()                         // the new version takes over; the page reloads
}

function switchOnMenu() {
  clearTimeout(menuTimer)
  if (waiting && screen.onMenu())
    menuTimer = setTimeout(() => { if (screen.onMenu()) switchNow() }, MENU_PAUSE_MS)
}

function look() {
  if (registration == null || waiting || Date.now() - lastLook < LOOK_GAP_MS)
    return
  lastLook = Date.now()
  registration.update().catch(() => {})       // no connection: the next time
}

export function startAppUpdates() {
  updateApp = registerSW({
    onNeedRefresh() {
      waiting = true
      if (document.visibilityState == 'hidden' && !screen.busy())
        switchNow()
      else
        switchOnMenu()
    },
    onRegisteredSW(url, r) {
      registration = r || null
    },
    onRegisterError(error) {
      console.warn('SW registration failed:', error)
    }
  })

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState == 'hidden') {
      hiddenAt = Date.now()
      if (!screen.busy())
        switchNow()
      return
    }
    if (hiddenAt != null && Date.now() - hiddenAt >= LONG_AWAY_MS)
      switchNow()
    hiddenAt = null
    look()
    switchOnMenu()
  })

  setInterval(() => { if (document.visibilityState == 'visible') look() }, LOOK_EVERY_MS)
}

// App.vue: how to tell whether the main menu is showing, and whether a reload would lose something
export function describeScreen(functions) {
  screen = functions
}

// App.vue: another screen is showing
export function screenChanged() {
  if (screen.onMenu())
    look()
  switchOnMenu()
}
