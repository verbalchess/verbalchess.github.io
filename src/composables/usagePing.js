// A daily "opened" count for the free app, which GitHub Pages can't count (Henry, Dec 20).
// Once a day, when the app starts or comes back to the front, it sends one ping to
// app_usage_ping.php (cook=2: the free app, in the server's platform numbering): an anonymous random id kept on this device, the app, version,
// where it runs (platform: web, or the android or ios app), language, whether voice is on, and the screens used since the last ping. Nothing else:
// no account, no name, no Lichess user. It fails silently, and copies of the app on other
// sites (or on a development machine) don't send it.
//
// Kept per device, not per profile and not synced: it counts installs, not people.

import { CLOUD_VOICES_HOST } from '@/stores/connectionStore'
import { IS_CHESSVIS } from '@/composables/appFlavour.js'
import { nativeApp } from '@/composables/nativeBridge.js'

const KEY = "usagePing"                       // { id, last : "YYYY-MM-DD", screens : [] }
const ENDPOINT = "https://www.chessvis.com/app_usage_ping.php"
const OUR_SITE = /^verbalchess\.github\.io$|^(www\.)?verbalchess\.fun$|^(www\.)?chessvis\.com$/   // the free app (two addresses); the ChessVis build
const MAX_SCREENS = 30

// (the import's report, importPing.js, carries the same random id)
// (never Classic, the server build, which was at verbalchess.fun)
export const pingsAllowed = () => import.meta.env.VITE_STANDALONE == "yes" && OUR_SITE.test(location.hostname) && !!CLOUD_VOICES_HOST
export function installId() {
  const state = read()
  if (!state.id)
    write({ ...state, id : newId() })
  return read().id || newId()
}

function read() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) { return {} }
}
function write(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch (e) {}
}
function newId() {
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
    write({ ...state, screens })
  }
}

// the day's ping, if it hasn't gone yet today
export function pingIfNewDay({ language = "en", voiceOn = false, standalone = true } = {}) {
  if (!pingsAllowed()) return
  const state = read()
  const day = today()
  if (state.last == day) return
  const id = state.id || newId()
  const fields = { id, cook : "2", app : IS_CHESSVIS ? "chessvis" : "verbal", platform : nativeApp() || "web", version : String(import.meta.env.VITE_APP_VERSION || "").slice(0, 16),
                   lang : String(language || "en").slice(0, 2), voice : voiceOn ? "1" : "0",
                   standalone : standalone ? "1" : "0", screens : (state.screens || []).join(",").slice(0, 400) }
  write({ id, last : day, screens : [] })     // (sent or not, once a day: a failed ping isn't retried)
  try {
    fetch(ENDPOINT, { method : "POST", body : new URLSearchParams(fields), keepalive : true }).catch(() => {})
  } catch (e) {}
}
