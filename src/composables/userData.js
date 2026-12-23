// The user's data as a change log, so it can move between devices with no
// server: each device records every change it makes (one line each), and
// merging two devices is applying each other's changes.
// (See the doc "Your data in one place you own".)
//
// A change is { d : device id, n : number on that device (1, 2, ...), t : time (ms),
//               op : "set" | "add", p : path or collection, id : item id (add), v : value }
//   set  a value where the latest change wins, e.g. "puzzle.rating.timed",
//        "option.boardColors". v = null removes it.
//   add  an item to a collection that only grows, e.g. a puzzle attempt or a game
//
// The storage code (puzzleData.js, visualizationProgress.js, ...) keeps its data
// as before and calls logSet / logAdd when it saves. dataRules.js says how a
// change from another device is applied (with logging turned off meanwhile).
// The log itself is kept in IndexedDB; without IndexedDB nothing is logged and
// the app works as before.

import { storage, dbName, isReadOnly, asReceived } from '@/composables/profileStorage.js'

const DB_NAME = "verbalchess-data"
const CHANGES = "changes"           // every change from every device, key [d, n]
const REGISTERS = "registers"       // per "set" path, the change now in force: { p, t, d, n }
const DEVICE_KEY = "dataDevice"     // { id, name } in localStorage
const SEQUENCE_KEY = "dataSequence" // the last n used on this device
export const FILE_FORMAT = "verbal-chess-data"

let dbPromise = null
let applying = false                // applying another device's change: don't log it again
let queue = Promise.resolve()       // writes to the log, in order

const setAppliers = []              // [prefix, apply(rest, value)]
const localChangeListeners = []     // told after this device records a change (sync uses it)
const addAppliers = {}              // collection -> apply(id, value)

// ---- this device

function randomId() {
  const bytes = new Uint8Array(8)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")
}

export function guessDeviceName(userAgent = navigator.userAgent) {
  if (/iPad/.test(userAgent)) return "iPad"
  if (/iPhone|iPod/.test(userAgent)) return "iPhone"
  if (/Android/.test(userAgent)) return /Mobile/.test(userAgent) ? "Android phone" : "Android tablet"
  if (/CrOS/.test(userAgent)) return "Chromebook"
  if (/Macintosh/.test(userAgent)) return navigator.maxTouchPoints > 1 ? "iPad" : "Mac"
  if (/Windows/.test(userAgent)) return "Windows computer"
  if (/Linux/.test(userAgent)) return "Linux computer"
  return "This device"
}

export function thisDevice() {
  try {
    const saved = JSON.parse(storage.getItem(DEVICE_KEY))
    if (saved && saved.id)
      return saved
  } catch (e) {}
  const device = { id : randomId(), name : guessDeviceName() }
  try { storage.setItem(DEVICE_KEY, JSON.stringify(device)) } catch (e) {}
  return device
}

export function setDeviceName(name) {
  const device = { ...thisDevice(), name : String(name).trim() || guessDeviceName() }
  try { storage.setItem(DEVICE_KEY, JSON.stringify(device)) } catch (e) {}
  return device
}

function nextNumber() {
  const n = (parseInt(storage.getItem(SEQUENCE_KEY)) || 0) + 1
  storage.setItem(SEQUENCE_KEY, "" + n)
  return n
}

// ---- the database

function openDb() {
  if (!dbPromise)
    dbPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error("no IndexedDB")); return }
      const request = indexedDB.open(dbName(DB_NAME), 1)
      request.onupgradeneeded = () => {
        request.result.createObjectStore(CHANGES, { keyPath : ["d", "n"] })
        request.result.createObjectStore(REGISTERS, { keyPath : "p" })
      }
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  return dbPromise
}

function requestPromise(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

function transactionDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = resolve
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error)
  })
}

// ---- recording this device's changes

function record(change) {
  if (applying || isReadOnly())       // a profile opened only to look: nothing goes in its log
    return
  let full
  try {
    full = { d : thisDevice().id, n : nextNumber(), t : Date.now(), ...change }
  } catch (e) {
    return                     // no localStorage: nothing to log against
  }
  queue = queue.then(async () => {
    const db = await openDb()
    const tx = db.transaction([CHANGES, REGISTERS], "readwrite")
    tx.objectStore(CHANGES).put(full)
    if (full.op == "set")
      tx.objectStore(REGISTERS).put({ p : full.p, t : full.t, d : full.d, n : full.n })
    await transactionDone(tx)
    for (const listener of localChangeListeners)
      try { listener(full) } catch (e) {}
  }).catch(() => {})
}

export function onLocalChange(listener) {
  localChangeListeners.push(listener)
}

// a value where the latest change wins (null: removed)
export function logSet(path, value) {
  record({ op : "set", p : path, v : value === undefined ? null : value })
}

// an item added to a collection
export function logAdd(collection, id, value) {
  record({ op : "add", p : collection, id : String(id), v : value })
}

// the "set" paths in the log that start with prefix, and when each was set: { path : time }
export async function loggedPaths(prefix) {
  await queue
  const store = (await openDb()).transaction(REGISTERS).objectStore(REGISTERS)
  const found = await requestPromise(store.getAll(IDBKeyRange.bound(prefix, prefix + "\uffff")))
  return Object.fromEntries(found.map((r) => [r.p, r.t]))
}

// Changes that came from other devices before this version had a rule for them were kept in
// the log but not applied: applies those now in force under prefix (dataRules.js)
export async function applyLogged(prefix) {
  await queue
  const db = await openDb(), me = thisDevice().id
  const range = IDBKeyRange.bound(prefix, prefix + "\uffff")
  for (const r of await requestPromise(db.transaction(REGISTERS).objectStore(REGISTERS).getAll(range))) {
    if (r.d == me || !Number.isInteger(r.n)) continue
    const change = await requestPromise(db.transaction(CHANGES).objectStore(CHANGES).get([r.d, r.n]))
    if (change) asReceived(() => applyOne(change))
  }
}

// waits for this device's changes to be written (before exporting, say)
export function flushLog() {
  return queue
}

// ---- applying other devices' changes

export function onSet(prefix, apply) {
  setAppliers.push([prefix, apply])
  setAppliers.sort((a, b) => b[0].length - a[0].length)     // the longest prefix first
}

export function onAdd(collection, apply) {
  addAppliers[collection] = apply
}

// something to get ready before other devices' changes are applied (dataRules.js: the
// puzzle history's keys, so an attempt already here isn't added twice)
const beforeMerge = []
export function onBeforeMerge(prepare) {
  beforeMerge.push(prepare)
}

// Is change a newer than register b? The time; in the same millisecond, the
// device id, and on the same device its number (a device often saves the
// same thing twice in one millisecond: the second must win everywhere).
// A register written before registers kept n counts as older.
export function isNewer(a, b) {
  if (!b)
    return true
  if (a.t != b.t)
    return a.t > b.t
  if (a.d != b.d)
    return a.d > b.d
  return a.n > (Number.isInteger(b.n) ? b.n : -1)
}

function applyOne(change) {
  applying = true
  try {
    if (change.op == "set") {
      const found = setAppliers.find(([prefix]) => change.p.startsWith(prefix))
      if (found)
        found[1](change.p.slice(found[0].length), change.v)
    }
    else
    if (change.op == "add" && addAppliers[change.p])
      addAppliers[change.p](change.id, change.v)
  }
  finally {
    applying = false
  }
}

// Applies changes made elsewhere (from a file now, from the sync folder later).
// Changes already here are skipped, so the same file can be loaded twice.
// Returns { applied, skipped, settingsChanged }: settingsChanged when an option or
// sign-in changed, which the app reads only when it starts.
// (Also when the profile is open read-only: these are its own changes from its
// other devices, so they are saved; see asReceived in profileStorage.js.)
export async function mergeChanges(changes) {
  await queue
  for (const prepare of beforeMerge)
    await prepare()
  const db = await openDb()
  const sorted = changes.filter(isChange).sort((a, b) => a.t - b.t || (a.d < b.d ? -1 : a.d > b.d ? 1 : a.n - b.n))
  let applied = 0, skipped = 0, settingsChanged = false
  for (const change of sorted) {
    const tx = db.transaction([CHANGES, REGISTERS], "readwrite")
    const changesStore = tx.objectStore(CHANGES), registers = tx.objectStore(REGISTERS)
    const known = await requestPromise(changesStore.get([change.d, change.n]))
    if (known) {
      skipped++
      await transactionDone(tx)
      continue
    }
    changesStore.put(change)
    let use = true
    if (change.op == "set") {
      const register = await requestPromise(registers.get(change.p))
      use = isNewer(change, register)
      if (use)
        registers.put({ p : change.p, t : change.t, d : change.d, n : change.n })
    }
    await transactionDone(tx)
    if (use) {
      asReceived(() => applyOne(change))
      if (change.op == "set" && (change.p.startsWith("option.") || change.p.startsWith("secret.")))
        settingsChanged = true
    }
    applied++
  }
  return { applied, skipped, settingsChanged }
}

function isChange(c) {
  return c && typeof c.d == "string" && Number.isInteger(c.n) && typeof c.t == "number" &&
         (c.op == "set" || c.op == "add") && typeof c.p == "string"
}

export async function allChanges() {
  await queue
  const db = await openDb()
  return requestPromise(db.transaction(CHANGES).objectStore(CHANGES).getAll())
}

// ---- the first time: the data already on the device goes into the log

const SEEDED_KEY = "dataSeeded"
const seeders = []

export function onSeed(seed) {
  seeders.push(seed)
}

export async function seedOnce() {
  if (isReadOnly() || storage.getItem(SEEDED_KEY))
    return
  try {
    await openDb()
  } catch (e) {
    return                     // no IndexedDB: nothing is logged
  }
  for (const seed of seeders)
    try { await seed() } catch (e) {}
  await queue
  storage.setItem(SEEDED_KEY, "" + Date.now())
}

// ---- a file with everything, for a backup or to move to another device

export async function exportFile() {
  await flushLog()
  const device = thisDevice()
  return {
    format : FILE_FORMAT,
    version : 1,
    saved : new Date().toISOString(),
    from : device.name,
    changes : await allChanges(),
  }
}

// throws an Error with a message for the user if it isn't a Verbal Chess data file
export async function importFile(text) {
  let data
  try {
    data = JSON.parse(text)
  } catch (e) {
    throw new Error("not a Verbal Chess data file")
  }
  if (!data || data.format != FILE_FORMAT || !Array.isArray(data.changes))
    throw new Error("not a Verbal Chess data file")
  return { from : data.from, saved : data.saved, ...(await mergeChanges(data.changes)) }
}

export const fileName = (date = new Date()) =>
  "verbal-chess-data-" + date.toISOString().slice(0, 10) + ".json"
