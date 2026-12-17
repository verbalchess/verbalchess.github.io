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

const LIST_KEY = "profiles"          // [{ id, name }], device-wide (profileStorage.js)
// every IndexedDB database a profile has (dbName in profileStorage.js)
const DATABASES = ["verbalchess", "verbalchess-data", "verbalchess-games"]

const defaultName = (n) => translateEnglishWords("Player") + " " + n

export function loadProfiles() {
  let list = []
  try { list = JSON.parse(localStorage.getItem(LIST_KEY)) || [] } catch (e) {}
  if (!Array.isArray(list))
    list = []
  list = list.filter((p) => p && typeof p.id == "string" && typeof p.name == "string")
  if (!list.some((p) => p.id == ""))
    list.unshift({ id : "", name : defaultName(1) })
  return list
}

function saveProfiles(list) {
  localStorage.setItem(LIST_KEY, JSON.stringify(list))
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
  const list = loadProfiles()
  let id
  do { id = Math.random().toString(36).slice(2, 8) } while (list.some((p) => p.id == id))
  let n = list.length + 1
  while (list.some((p) => p.name == defaultName(n)))
    n++
  const profile = { id, name : (name || "").trim() || defaultName(n) }
  list.push(profile)
  saveProfiles(list)
  copyStartingSettings(id)
  return profile
}

export function renameProfile(id, name) {
  name = (name || "").trim()
  if (name == "")
    return
  const list = loadProfiles()
  const p = list.find((x) => x.id == id)
  if (p) {
    p.name = name
    saveProfiles(list)
  }
}

// why a profile can't be deleted, or "" if it can
export function cantDelete(id) {
  if (id == "")
    return translatePhrase("The first profile can't be deleted.")
  if (id == activeProfile())
    return translatePhrase("The profile in use can't be deleted.")
  return ""
}

// deletes the profile and everything it has on this device
export async function deleteProfile(id) {
  if (cantDelete(id))
    return
  saveProfiles(loadProfiles().filter((p) => p.id != id))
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

// uses the profile from now on (read-only: only to look) and starts the app again
export function switchToProfile(id, onlyToLook = false) {
  chooseProfile(id, onlyToLook)
  window.location.replace(import.meta.env.BASE_URL || "/")
}
