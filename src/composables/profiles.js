// Player profiles: several players sharing one device, each with their own
// puzzles, games, repertoires and settings (where each one's data is kept:
// profileStorage.js). The list itself is kept once per device.
//
// The first profile (id "") is the data the device had before profiles; it
// can be renamed but not deleted. A profile can be opened read-only, to look
// at it without changing it (a parent checking a child's puzzle history).
// Switching reloads the page, so that every screen starts from the new
// profile's data.

import { storage, activeProfile, isReadOnly, chooseProfile } from '@/composables/profileStorage.js'
import { translateEnglishWords, translatePhrase } from '@/composables/translation.js'

const LIST_KEY = "profiles"          // device-wide (profileStorage.js), deleted ones kept as markers:
                                     // [{ id, name, t, syncId?, synced?, deleted? }]
// every IndexedDB database a profile has (dbName in profileStorage.js)
const DATABASES = ["verbalchess", "verbalchess-data", "verbalchess-games", "verbalchess-engine"]

const defaultName = (n) => translateEnglishWords("Player") + " " + n

// everything kept, deleted markers included
function allEntries() {
  let list = []
  try { list = JSON.parse(localStorage.getItem(LIST_KEY)) || [] } catch (e) {}
  if (!Array.isArray(list))
    list = []
  list = list.filter((p) => p && typeof p.id == "string" && typeof p.name == "string")
  if (!list.some((p) => p.id == ""))
    list.unshift({ id : "", name : defaultName(1), t : 0 })
  return list
}

export function loadProfiles() {
  return allEntries().filter((p) => !p.deleted)
}

function saveProfiles(list) {
  localStorage.setItem(LIST_KEY, JSON.stringify(list))
}

function changeEntries(change) {
  const list = allEntries()
  change(list)
  saveProfiles(list)
}

export const profileCount = () => loadProfiles().length

export function activeProfileName() {
  const p = loadProfiles().find((x) => x.id == activeProfile())
  return p ? p.name : ""
}

// the name for the main menu ("Preferences: Sarah"), or "" with one profile
export function profileLabel() {
  if (profileCount() < 2)
    return ""
  return activeProfileName() + (isReadOnly() ? " (" + translatePhrase("Read-Only") + ")" : "")
}

// said at startup and after switching, with 2+ profiles: "Playing as Sarah"
export function playingAsText() {
  if (profileCount() < 2)
    return ""
  return translatePhrase("Playing as") + " " + activeProfileName() +
         (isReadOnly() ? ", " + translatePhrase("Read-Only") : "")
}

// a new profile starts with how the app is used here: voice or touch, the
// language, and the tour already seen (each can be changed afterwards)
const STARTING_KEYS = ["useVoice", "languageInUse", "languageIncludingSystem", "seenTour", "previouslySeenProgramVersion"]

function copyStartingSettings(toId) {
  for (const key of STARTING_KEYS) {
    const value = storage.getItem(key)
    if (value != null)
      localStorage.setItem("profile." + toId + "." + key, value)
  }
}

export function addProfile(name) {
  const list = allEntries()
  let id
  do { id = Math.random().toString(36).slice(2, 8) } while (list.some((p) => p.id == id || p.syncId == id))
  let n = loadProfiles().length + 1
  while (list.some((p) => !p.deleted && p.name == defaultName(n)))
    n++
  const profile = { id, name : (name || "").trim() || defaultName(n), t : Date.now() }
  list.push(profile)
  saveProfiles(list)
  copyStartingSettings(id)
  return profile
}

export function renameProfile(id, name) {
  name = (name || "").trim()
  if (name == "")
    return
  changeEntries((list) => {
    const p = list.find((x) => x.id == id && !x.deleted)
    if (p) {
      p.name = name
      p.t = Date.now()
    }
  })
}

// why a profile can't be deleted, or "" if it can
export function cantDelete(id) {
  if (id == "")
    return translatePhrase("The first profile can't be deleted.")
  if (id == activeProfile())
    return translatePhrase("The profile in use can't be deleted.")
  return ""
}

// deletes the profile and everything it has on this device (a marker stays,
// so the deletion reaches the household's other devices through Dropbox)
export async function deleteProfile(id) {
  if (cantDelete(id))
    return
  changeEntries((list) => {
    const p = list.find((x) => x.id == id)
    if (p) {
      p.deleted = true
      p.t = Date.now()
    }
  })
  await removeProfileData(id)
}

async function removeProfileData(id) {
  const prefix = "profile." + id + "."
  const keys = []
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key && key.startsWith(prefix))
      keys.push(key)
  }
  for (const key of keys)
    localStorage.removeItem(key)
  if (window.indexedDB)
    await Promise.all(DATABASES.map((name) => new Promise((resolve) => {
      const request = indexedDB.deleteDatabase(name + "-" + id)
      request.onsuccess = request.onerror = request.onblocked = () => resolve()
    })))
}

// ---- the household's profiles through Dropbox (dropboxSync.js)
//
// One Dropbox account holds the household's list of profiles, as a streaming
// service does: each device shows them all, and each profile's data is in its
// own folder. A profile's id there ("syncId") is the one it was made with on
// the first device; elsewhere it may have another local id. A profile made on
// a device before it was connected, with the name of one already in the
// account, becomes that one: their data is merged.

const syncIdOf = (p) => p.id == "" ? "" : (p.syncId || p.id)
const sameName = (a, b) => a.trim().toLowerCase() == b.trim().toLowerCase()

// the Dropbox folder of the profile in use: the first profile's is the one used before profiles
export function profileSyncFolder() {
  const p = allEntries().find((x) => x.id == activeProfile())
  const syncId = p ? syncIdOf(p) : ""
  return syncId == "" ? "/.sync/devices" : "/.sync/profiles/" + syncId + "/devices"
}

// a new Dropbox connection: profiles may match the new account's by name again
export function forgetProfileLinks() {
  changeEntries((list) => { for (const p of list) delete p.synced })
}

// Merges the account's list (profiles.json) into this device's and the other way.
// Resolves to the account's new list, or null if it needn't be written.
export async function mergeProfileList(remote) {
  remote = (Array.isArray(remote) ? remote : []).filter((r) => r && typeof r.id == "string" && typeof r.name == "string")
  const list = allEntries()
  const active = activeProfile()
  const byId = new Map(remote.map((r) => [r.id, r]))
  const removed = []

  // this device's new profiles: the account's of the same name, if any
  for (const p of list) {
    if (p.id == "" || p.deleted || p.synced || byId.has(syncIdOf(p)))
      continue
    const match = remote.find((r) => !r.deleted && r.id != "" && sameName(r.name, p.name) &&
                                     !list.some((x) => syncIdOf(x) == r.id))
    if (match)
      p.syncId = match.id
  }

  // the account's into this device's
  for (const r of remote) {
    const p = list.find((x) => syncIdOf(x) == r.id)
    if (!p) {
      if (!r.deleted) {
        const id = list.some((x) => x.id == r.id) ? r.id + Math.random().toString(36).slice(2, 4) : r.id
        list.push({ id, name : r.name, t : r.t || 0, syncId : r.id, synced : true })
      }
      continue
    }
    if ((r.t || 0) <= (p.t || 0))
      continue
    if (r.deleted && !p.deleted) {
      if (p.id == "" || p.id == active)          // not while it's in use here
        continue
      p.deleted = true
      removed.push(p.id)
    }
    p.name = r.name
    p.t = r.t
  }

  // this device's into the account's
  let changed = false
  for (const p of list) {
    p.synced = true
    const id = syncIdOf(p)
    const r = byId.get(id)
    if (!r) {
      byId.set(id, { id, name : p.name, t : p.t || 0, ...(p.deleted ? { deleted : true } : {}) })
      changed = true
    }
    else if ((p.t || 0) > (r.t || 0)) {
      r.name = p.name
      r.t = p.t
      if (p.deleted) r.deleted = true
      changed = true
    }
  }
  saveProfiles(list)
  for (const id of removed)
    await removeProfileData(id)
  return changed ? [...byId.values()] : null
}

// uses the profile from now on (read-only: only to look) and starts the app again
export function switchToProfile(id, onlyToLook = false) {
  chooseProfile(id, onlyToLook)
  window.location.replace(import.meta.env.BASE_URL || "/")
}
