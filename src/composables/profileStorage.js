// Where the app keeps its data, so one device can hold several players' data
// ("profiles"). Everything goes through here instead of localStorage and
// indexedDB directly.
//
// Each profile has its own copy of every localStorage key, except the
// device-wide ones below (this device's hardware, layout and voices, the
// server sign-in, sign-in redirects in progress, and the profiles themselves).
// The first profile (id "") uses the keys as they have always been, so
// existing data needs no migration; another profile's keys are
// "profile.<id>.<key>". IndexedDB databases are named the same way
// ("verbalchess" for the first profile, "verbalchess-<id>" for another).
//
// Read-only: a profile can be opened only to look (a parent checking a child's
// puzzle history). Its localStorage changes then go to memory and are dropped
// when the page closes or another profile is chosen; nothing is written to
// IndexedDB, the change log or Dropbox (the callers check isReadOnly()).
// Device-wide keys are still saved.

const ACTIVE_KEY = "profileActive"         // the profile in use on this device ("" or missing: the first)
const READ_ONLY_KEY = "profileReadOnly"    // "yes" while it is open read-only

// kept once per device, whichever profile is in use
const DEVICE_KEYS = new Set([
  ACTIVE_KEY, READ_ONLY_KEY,
  "profiles",                              // the list of profiles (profiles.js)
  "dataDevice",                            // this device's id and name in the change log
  "deviceType", "toolbarHeight", "safariTipDismissed",
  "preview", "kidsLink", "espeakTest", "welcomeMp3URL",
  "sendReports",                           // the daily count and error reports: off on this device (reportsSetting.js)
  "startOnLandingPage", "runRequestFromLandingPage",
  "peerServer", "learnRelay",
  // the server sign-in (Classic)
  "cookie", "dummy", "email", "emailVerified", "isMe", "lastStartupCheckDate",
  // a sign-in redirect in progress
  "lichessLoginPending", "dropboxLoginPending",
  // one Dropbox connection for the device, whichever profile is in use (dropboxSync.js)
  "dropboxAuth",
])
// the voices: what this device has to offer (connectionStore.js; "...Standalone" in V4)
for (const name of ["playerMp3Name", "playerMp3Lang", "playerMp3Vendor", "opponentMp3Name", "opponentMp3Lang",
                    "opponentMp3Vendor", "systemPlayerName", "systemPlayerLang", "systemOpponentName",
                    "systemOpponentLang", "voiceSource", "speechSource"]) {
  DEVICE_KEYS.add(name)
  DEVICE_KEYS.add(name + "Standalone")
}
const DEVICE_PREFIXES = ["url_"]           // what the page was opened with (App.vue)

export function isDeviceKey(key) {
  return DEVICE_KEYS.has(key) || DEVICE_PREFIXES.some((p) => key.startsWith(p))
}

function readDevice(key) {
  try { return localStorage.getItem(key) } catch (e) { return null }
}

let active = readDevice(ACTIVE_KEY) || ""
let readOnly = readDevice(READ_ONLY_KEY) == "yes"
let receiving = 0                          // > 0: applying the profile's own data from Dropbox
const memory = new Map()                   // read-only changes: stored key -> value (null: removed)

export const activeProfile = () => active
export const isReadOnly = () => readOnly && receiving == 0

// The profile's own data from its other devices (Dropbox) is saved even when it
// is open read-only: it changes nothing, it only brings this device up to date.
// fn must be synchronous.
export function asReceived(fn) {
  receiving++
  try { return fn() } finally { receiving-- }
}

// Removes a key from every profile on this device (Dropbox's sync records when
// the connection changes).
export function removeFromAllProfiles(key) {
  const keys = []
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (k == key || (k && k.startsWith("profile.") && k.endsWith("." + key)))
      keys.push(k)
  }
  for (const k of keys)
    localStorage.removeItem(k)
  for (const k of [...memory.keys()])
    if (k == key || k.endsWith("." + key))
      memory.delete(k)
}

// the localStorage key that holds `key` for the profile in use
export function storedKey(key) {
  return active == "" || isDeviceKey(key) ? key : "profile." + active + "." + key
}

// the IndexedDB database that holds `name` for the profile in use
export function dbName(name) {
  return active == "" ? name : name + "-" + active
}

// Like localStorage (and throws where it would), for the profile in use.
export const storage = {
  getItem(key) {
    const k = storedKey(key)
    if (memory.has(k))
      return memory.get(k)
    return localStorage.getItem(k)
  },
  setItem(key, value) {
    const k = storedKey(key)
    if (isReadOnly() && !isDeviceKey(key))
      memory.set(k, String(value))
    else {
      memory.delete(k)
      localStorage.setItem(k, value)
    }
  },
  removeItem(key) {
    const k = storedKey(key)
    if (isReadOnly() && !isDeviceKey(key))
      memory.set(k, null)
    else {
      memory.delete(k)
      localStorage.removeItem(k)
    }
  },
}

// Choose the profile in use. The caller reloads the page afterwards, so that
// every module reads the new profile's data from the start.
export function chooseProfile(id, onlyToLook = false) {
  localStorage.setItem(ACTIVE_KEY, id || "")
  if (onlyToLook)
    localStorage.setItem(READ_ONLY_KEY, "yes")
  else
    localStorage.removeItem(READ_ONLY_KEY)
  active = id || ""
  readOnly = !!onlyToLook
  memory.clear()
}
