// Sync through the user's own Dropbox: each device's change log (userData.js)
// is kept as files in the app's folder, Dropbox/Apps/Verbal Chess, and each
// device reads the others' files. No Verbal Chess server is involved.
//
//   .sync/devices/<device id>/device.json     { name, synced }
//   .sync/devices/<device id>/<yyyy-mm>.jsonl that device's changes in that month, one per line
//   .sync/profiles.json                       the household's player profiles (profiles.js)
//   .sync/profiles/<profile>/devices/...      another profile's data, as above
//
// One connection per device serves every profile on it; the first profile's
// data stays in .sync/devices, where it was before profiles. A profile syncs
// while it is in use. Opened read-only, it receives (its own data from its
// other devices) but sends nothing.
//
// A device only ever writes its own folder, so two devices can't overwrite each
// other. (See the doc "Your data in one place you own".)
//
// Connecting is OAuth 2 with PKCE, like lichessLogin.js: no app secret, and
// Dropbox gives a refresh token ("offline" access), so a device stays connected
// until the user disconnects it. The tokens stay on this device; they aren't
// part of the synced data.

import { thisDevice, allChanges, mergeChanges, flushLog, onLocalChange, removeKeptSignIns, monthsToResend, monthsResent } from '@/composables/userData.js'
import { storage, isReadOnly, asReceived, removeFromAllProfiles } from '@/composables/profileStorage.js'
import { profileSyncFolder, mergeProfileList, forgetProfileLinks } from '@/composables/profiles.js'

const APP_KEY = "iquf8tldjfqspnn"
export const DROPBOX_RETURN_ACTION = "dropbox_connected"
const PENDING_KEY = "dropboxLoginPending"
const AUTH_KEY = "dropboxAuth"            // { refresh, access, expires, name }, device-wide
const SEEN_KEY = "dropboxSeen"            // path -> rev of other devices' files already merged
const SENT_KEY = "dropboxSent"            // month -> how many of this device's changes are uploaded
const LAST_SYNC_KEY = "dropboxLastSync"
const PENDING_MAX_AGE_MS = 30 * 60 * 1000
const PROFILES_FILE = "/.sync/profiles.json"
const UPLOAD_DELAY_MS = 20 * 1000         // after a change, wait for more before sending

function readJson(key, otherwise) {
  try {
    const value = JSON.parse(storage.getItem(key))
    return value == null ? otherwise : value
  } catch (e) {
    return otherwise
  }
}

function writeJson(key, value) {
  storage.setItem(key, JSON.stringify(value))
}

function base64url(bytes) {
  let text = ""
  for (const b of bytes)
    text += String.fromCharCode(b)
  return btoa(text).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

function redirectUri() {
  return window.location.origin + "/"
}

// ---- connecting

export function isDropboxConnected() {
  return !!readJson(AUTH_KEY, {}).refresh
}

export function dropboxAccountName() {
  return readJson(AUTH_KEY, {}).name || ""
}

export function lastSyncTime() {
  return parseInt(storage.getItem(LAST_SYNC_KEY)) || 0
}

// In the store apps made with Capacitor (ChessVis), Dropbox can't come back to the app: the
// app's address (capacitor://localhost, https://localhost) isn't one Dropbox knows, and the
// approval opens in the phone's browser. There Dropbox shows a code instead, which the
// person pastes into the app (Henry, Dec 21). The Verbal Chess apps show the website
// itself, so the usual way works in them.
export function dropboxUsesCode() {
  try { return !!window.Capacitor?.isNativePlatform?.() } catch (e) { return false }
}

// Sends this tab to Dropbox to approve; it comes back with ?code=...&state=...
// (dropboxUsesCode: Dropbox opens in the browser and shows a code for finishDropboxCodeConnect)
export async function startDropboxConnect() {
  const verifier = base64url(crypto.getRandomValues(new Uint8Array(32)))
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))
  const byCode = dropboxUsesCode()
  const state = "dbx" + base64url(crypto.getRandomValues(new Uint8Array(16)))
  storage.setItem(PENDING_KEY, JSON.stringify({ verifier, state, when : Date.now(), byCode }))
  const query = new URLSearchParams({
    client_id : APP_KEY,
    response_type : "code",
    code_challenge : base64url(new Uint8Array(digest)),
    code_challenge_method : "S256",
    token_access_type : "offline",
  })
  if (!byCode) {
    query.set("redirect_uri", redirectUri())
    query.set("state", state)
  }
  window.location.assign("https://www.dropbox.com/oauth2/authorize?" + query.toString())
}

// The code Dropbox showed (dropboxUsesCode). Resolves as finishDropboxConnect.
export async function finishDropboxCodeConnect(code) {
  const pending = readJson(PENDING_KEY, null)
  code = String(code || "").trim()
  if (!code)
    return { error : "Paste the code Dropbox showed you." }
  if (!pending || !pending.byCode || Date.now() - pending.when > PENDING_MAX_AGE_MS)
    return { error : "This connection didn't start here, or took too long. Please try again." }
  const result = await connectWithCode(code, pending.verifier, false)
  if (!result.error)
    storage.removeItem(PENDING_KEY)       // (after an error, a code typed wrong can be pasted again)
  return result
}

// True when this page load is the return from Dropbox (App.vue copies ?code and
// ?state into url_code / url_state). The state starts "dbx", and matches the
// one kept here, so it can't be mistaken for a Lichess return.
export function isReturnFromDropbox() {
  const pending = readJson(PENDING_KEY, null)
  const state = storage.getItem("url_state")
  return pending != null && state != null && state == pending.state &&
         (storage.getItem("url_code") != null || storage.getItem("url_error") != null)
}

function takeUrlValue(name) {
  const value = storage.getItem("url_" + name)
  storage.removeItem("url_" + name)
  return value
}

// Resolves to { name } or { error : "message for the user" }
export async function finishDropboxConnect() {
  const code = takeUrlValue("code")
  const state = takeUrlValue("state")
  const error = takeUrlValue("error")
  takeUrlValue("error_description")
  const pending = readJson(PENDING_KEY, null)
  storage.removeItem(PENDING_KEY)

  if (error)
    return { error : "Dropbox didn't give permission." }
  if (!code || !pending || pending.state != state || Date.now() - pending.when > PENDING_MAX_AGE_MS)
    return { error : "This connection didn't start here, or took too long. Please try again." }

  return connectWithCode(code, pending.verifier, true)
}

// Trades the approval's code for the connection; withRedirect: as the approval was asked
async function connectWithCode(code, verifier, withRedirect) {
  let json
  try {
    const fields = { code, grant_type : "authorization_code", code_verifier : verifier, client_id : APP_KEY }
    if (withRedirect)
      fields.redirect_uri = redirectUri()
    const response = await fetch("https://api.dropboxapi.com/oauth2/token", {
      method : "POST",
      headers : { "Content-Type" : "application/x-www-form-urlencoded" },
      body : new URLSearchParams(fields),
    })
    json = await response.json()
  } catch (e) {
    return { error : "Couldn't reach Dropbox to finish connecting." }
  }
  if (!json.refresh_token || !json.access_token)
    return { error : "Dropbox didn't finish connecting (" + (json.error_description || json.error || "no token") + ")." }
  writeJson(AUTH_KEY, { refresh : json.refresh_token, access : json.access_token,
                        expires : Date.now() + (json.expires_in || 3600) * 1000 - 60000 })
  // a new connection reads everything in the folders once, for every profile
  for (const key of [SEEN_KEY, SENT_KEY, LAST_SYNC_KEY])
    removeFromAllProfiles(key)
  forgetProfileLinks()

  let name = ""
  try {
    const account = await rpc("users/get_current_account", null)
    name = (account.name && account.name.display_name) || account.email || ""
  } catch (e) {}
  writeJson(AUTH_KEY, { ...readJson(AUTH_KEY, {}), name })
  return { name }
}

export async function disconnectDropbox() {
  try { await rpc("auth/token/revoke", null) } catch (e) {}
  for (const key of [AUTH_KEY, PENDING_KEY])
    storage.removeItem(key)
  for (const key of [SEEN_KEY, SENT_KEY, LAST_SYNC_KEY])
    removeFromAllProfiles(key)
}

// ---- calling Dropbox

class DropboxError extends Error {
  constructor(message, status, summary) {
    super(message)
    this.status = status
    this.summary = summary || ""
  }
}

async function accessToken(forceRefresh = false) {
  const auth = readJson(AUTH_KEY, {})
  if (!auth.refresh)
    throw new DropboxError("not connected", 0, "not_connected")
  if (!forceRefresh && auth.access && auth.expires > Date.now())
    return auth.access
  const response = await fetch("https://api.dropboxapi.com/oauth2/token", {
    method : "POST",
    headers : { "Content-Type" : "application/x-www-form-urlencoded" },
    body : new URLSearchParams({ grant_type : "refresh_token", refresh_token : auth.refresh, client_id : APP_KEY }),
  })
  const json = await response.json().catch(() => ({}))
  if (!json.access_token) {
    if (json.error == "invalid_grant") {             // the user removed the app in Dropbox
      storage.removeItem(AUTH_KEY)
      throw new DropboxError("disconnected", response.status, "disconnected")
    }
    throw new DropboxError("token", response.status)
  }
  writeJson(AUTH_KEY, { ...auth, access : json.access_token, expires : Date.now() + (json.expires_in || 3600) * 1000 - 60000 })
  return json.access_token
}

// one try, then a second with a fresh token if Dropbox said the token expired
async function call(makeRequest) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const token = await accessToken(attempt > 0)
    const response = await makeRequest(token)
    if (response.status == 401 && attempt == 0)
      continue
    if (!response.ok) {
      let summary = ""
      try { summary = (await response.json()).error_summary || "" } catch (e) {}
      throw new DropboxError("dropbox " + response.status, response.status, summary)
    }
    return response
  }
}

async function rpc(endpoint, args) {
  const response = await call((token) => fetch("https://api.dropboxapi.com/2/" + endpoint, {
    method : "POST",
    headers : { "Authorization" : "Bearer " + token, "Content-Type" : "application/json" },
    body : JSON.stringify(args),
  }))
  const text = await response.text()
  return text ? JSON.parse(text) : {}
}

// Dropbox-API-Arg is a header, so anything outside ASCII must be escaped
function apiArg(args) {
  return JSON.stringify(args).replace(/[\u007f-￿]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"))
}

async function upload(path, text) {
  await call((token) => fetch("https://content.dropboxapi.com/2/files/upload", {
    method : "POST",
    headers : { "Authorization" : "Bearer " + token, "Content-Type" : "application/octet-stream",
                "Dropbox-API-Arg" : apiArg({ path, mode : "overwrite", mute : true }) },
    body : new Blob([text]),
  }))
}

async function download(path) {
  const response = await call((token) => fetch("https://content.dropboxapi.com/2/files/download", {
    method : "POST",
    headers : { "Authorization" : "Bearer " + token, "Dropbox-API-Arg" : apiArg({ path }) },
  }))
  return response.text()
}

async function listAll(path) {
  let result
  try {
    result = await rpc("files/list_folder", { path, recursive : true })
  } catch (e) {
    if ((e?.summary || "").startsWith("path/not_found"))
      return []
    throw e
  }
  const entries = [...result.entries]
  while (result.has_more) {
    result = await rpc("files/list_folder/continue", { cursor : result.cursor })
    entries.push(...result.entries)
  }
  return entries.filter((e) => e[".tag"] == "file")
}

// ---- syncing

export const monthOf = (time) => new Date(time).toISOString().slice(0, 7)

let running = null

// Reads the other devices' changes and sends this device's.
// Resolves to { received, sent, settingsChanged } or { error : "message for the user" }.
// Only one runs at a time; a second call waits for the first.
export function syncNow() {
  if (!running)
    running = doSync().finally(() => { running = null })
  return running
}

async function doSync() {
  if (!isDropboxConnected())
    return { error : "Dropbox isn't connected on this device." }
  const device = thisDevice()
  try {
    await syncProfileList()
    const folder = profileSyncFolder()

    // theirs
    const seen = readJson(SEEN_KEY, {})
    const files = await listAll(folder)
    const incoming = []
    for (const file of files) {
      const parts = file.path_lower.slice(folder.length + 1).split("/")     // device id, file name
      if (parts.length != 2 || parts[0] == device.id || !parts[1].endsWith(".jsonl"))
        continue
      if (seen[file.path_lower] == file.rev)
        continue
      const text = await download(file.path_lower)
      for (const line of text.split("\n"))
        if (line.trim())
          try { incoming.push(JSON.parse(line)) } catch (e) {}
      seen[file.path_lower] = file.rev
    }
    const merged = incoming.length ? await mergeChanges(incoming) : { applied : 0, settingsChanged : false }
    asReceived(() => writeJson(SEEN_KEY, seen))

    if (isReadOnly())                     // only to look: nothing of this device's is sent
      return { received : merged.applied, sent : 0, settingsChanged : merged.settingsChanged }

    // ours: each month whose count of changes isn't what was last sent
    await flushLog()
    const sentCounts = readJson(SENT_KEY, {})
    // and the months that held a sign-in, sent again without it (userData.js removeKeptSignIns)
    await removeKeptSignIns()
    const again = monthsToResend()
    for (const month of again)
      delete sentCounts[month]
    const byMonth = {}
    for (const change of await allChanges())
      if (change.d == device.id)
        (byMonth[monthOf(change.t)] = byMonth[monthOf(change.t)] || []).push(change)
    let sent = 0
    for (const [month, changes] of Object.entries(byMonth)) {
      if (sentCounts[month] == changes.length)
        continue
      changes.sort((a, b) => a.n - b.n)
      await upload(folder + "/" + device.id + "/" + month + ".jsonl", changes.map((c) => JSON.stringify(c)).join("\n") + "\n")
      sent += changes.length - (sentCounts[month] || 0)
      sentCounts[month] = changes.length
      writeJson(SENT_KEY, sentCounts)
    }
    if (again.length)
      monthsResent()
    const now = Date.now()
    if (sent > 0 || !lastSyncTime())
      await upload(folder + "/" + device.id + "/device.json", JSON.stringify({ name : device.name, synced : new Date(now).toISOString() }))
    storage.setItem(LAST_SYNC_KEY, "" + now)
    return { received : merged.applied, sent, settingsChanged : merged.settingsChanged }
  } catch (e) {
    if (e?.summary == "disconnected")
      return { error : "Dropbox has disconnected this device. Connect again to keep syncing." }
    if (e instanceof DropboxError)
      return { error : "Dropbox didn't accept the sync (" + (e.summary || e.status) + "). It will try again later." }
    return { error : "Couldn't reach Dropbox. It will try again when you're online." }
  }
}

// The account's list of profiles and this device's, each brought up to date
async function syncProfileList() {
  let remote = []
  try {
    remote = JSON.parse(await download(PROFILES_FILE)).profiles
  } catch (e) {
    if (!(e instanceof SyntaxError) && !(e?.summary || "").startsWith("path/not_found"))
      throw e
  }
  const updated = await mergeProfileList(remote)
  if (updated)
    await upload(PROFILES_FILE, JSON.stringify({ profiles : updated }, null, 1))
}

// The names of the devices syncing this profile through this Dropbox, this one included.
export async function linkedDevices() {
  const names = []
  for (const file of await listAll(profileSyncFolder()))
    if (file.name == "device.json")
      try { names.push(JSON.parse(await download(file.path_lower)).name) } catch (e) {}
  return names
}

// Syncs at startup, when the app comes back to the foreground, as it goes to
// the background, and a little while after the user changes something.
let uploadTimer = null
let started = false

export function startAutoSync() {
  if (started)
    return
  started = true
  onLocalChange(() => {
    if (!isDropboxConnected())
      return
    clearTimeout(uploadTimer)
    uploadTimer = setTimeout(() => syncNow(), UPLOAD_DELAY_MS)
  })
  document.addEventListener("visibilitychange", () => {
    if (!isDropboxConnected())
      return
    clearTimeout(uploadTimer)
    syncNow()
  })
  window.addEventListener("online", () => { if (isDropboxConnected()) syncNow() })
  if (isDropboxConnected())
    syncNow()
}
