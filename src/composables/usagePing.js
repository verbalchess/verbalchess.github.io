// A daily "opened" count for the free app, which GitHub Pages can't count (Henry, Dec 20).
// Once a day, when the app starts or comes back to the front, it sends one ping to
// app_usage_ping.php (cook=2: the free app, in the server's platform numbering): the app, its
// version, where it runs (platform: web, or the android or ios app, Verbal Chess's or
// ChessVis's), language, whether voice is on, and the screens used since the last ping.
// No account, no name, no Lichess user, and nothing that says which device it is (below).
// It fails silently, and copies of the app on other sites (or on a development machine)
// don't send it. The ChessVis store apps do (chessvisApp).
//
// No number for the device (Henry, Dec 26: "I just want to know how many devices are using
// the program every day and what type. I have no interest in tracking to a person."). Until
// 4.1.67 a random id was made once and kept, so the server could tell that two days' pings
// came from one device. Now nothing is kept: the "id" field holds a new random number each
// time, only because the server's script won't take a ping without one, and its table has
// one row for each id and day. One device sends one ping a day, so the rows of a day are
// still the devices of that day. The kept id is removed from the device with the next ping.

import { CLOUD_VOICES_HOST } from '@/stores/connectionStore'
import { IS_CHESSVIS } from '@/composables/appFlavour.js'
import { nativeApp } from '@/composables/nativeBridge.js'
import { reportsOn } from '@/composables/reportsSetting.js'

const KEY = "usagePing"                       // { last : "YYYY-MM-DD", screens : [] }
const ENDPOINT = "https://www.chessvis.com/app_usage_ping.php"
const OUR_SITE = /^verbalchess\.github\.io$|^(www\.)?verbalchess\.fun$|^(www\.)?chessvis\.com$/   // the free app (two addresses); the ChessVis build
const MAX_SCREENS = 30

// The ChessVis store apps carry their own copy of the program, at capacitor://localhost
// (iPhone) or https://localhost (Android), so they aren't at one of our addresses. They
// are known by Capacitor, the framework they're built with: "android", "ios", or null.
// Without this they sent neither the daily count nor the report on the move of old data
// (Henry, Dec 26). The server accepts both addresses already (internal/bypass_cors.php).
function chessvisApp() {
  try {
    const capacitor = window.Capacitor
    if (!IS_CHESSVIS || !capacitor?.isNativePlatform?.())
      return null
    const platform = capacitor.getPlatform?.()
    return platform == "android" || platform == "ios" ? platform : null
  } catch (e) { return null }
}
// where it runs, as the server names it: web, android or ios
export const appPlatform = () => nativeApp() || chessvisApp() || "web"

// (nor when they're turned off in Preferences, on this device: reportsSetting.js)
export const pingsAllowed = () => reportsOn() &&
  ((OUR_SITE.test(location.hostname) && !!CLOUD_VOICES_HOST) || chessvisApp() != null)
function read() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) { return {} }
}
function write(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch (e) {}
}
// Henry's own devices (Dec 30): opened once with ?isme=yes, a device sends "henry" as its
// number, so his testing can be told from everyone else's use and left out of the counts
// (where install_id like 'henry%'). All his devices share it, so they are one row a day in
// app_usage. ?isme=no undoes it. The server wants 16 to 32 letters and digits, so the name
// is filled out with zeros. Kept on the device, outside the profiles.
const ME_KEY = "isMe"
const ME_NUMBER = "henry00000000000"
export function setIsMe(yes) {
  try { if (yes) localStorage.setItem(ME_KEY, "yes"); else localStorage.removeItem(ME_KEY) } catch (e) {}
}
const isMe = () => { try { return localStorage.getItem(ME_KEY) == "yes" } catch (e) { return false } }
// a random number, as the server wants it (16 to 32 letters and digits)
export function pingNumber() {
  if (isMe()) return ME_NUMBER
  const bytes = new Uint8Array(12)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")
}
const today = () => {
  const d = new Date()
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0")
}

// a screen opened ("/exercises" -> "exercises"), for the next ping
export function noteScreen(path) {
  const name = String(path || "").replace(/^\/+/, "").replace(/[^a-z0-9_-]/gi, "").toLowerCase().slice(0, 24)
  if (!name) return
  const state = read()
  const screens = state.screens || []
  if (!screens.includes(name) && screens.length < MAX_SCREENS) {
    screens.push(name)
    write({ last : state.last, screens })     // (not ...state: the id kept before 4.1.67 goes)
  }
}

// the day's ping, if it hasn't gone yet today
export function pingIfNewDay({ language = "en", voiceOn = false, standalone = true } = {}) {
  if (!pingsAllowed()) return
  const state = read()
  const day = today()
  if (state.last == day) return
  const fields = { id : pingNumber(), cook : "2", app : IS_CHESSVIS ? "chessvis" : "verbal", platform : appPlatform(), version : String(import.meta.env.VITE_APP_VERSION || "").slice(0, 16),
                   lang : String(language || "en").slice(0, 2), voice : voiceOn ? "1" : "0",
                   standalone : standalone ? "1" : "0", screens : (state.screens || []).join(",").slice(0, 400) }
  write({ last : day, screens : [] })         // (sent or not, once a day: a failed ping isn't retried. The id kept before 4.1.67 goes)
  try {
    fetch(ENDPOINT, { method : "POST", body : new URLSearchParams(fields), keepalive : true }).catch(() => {})
  } catch (e) {}
}
