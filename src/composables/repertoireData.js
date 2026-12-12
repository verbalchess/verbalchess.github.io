// Opening repertoires, kept on the device and synced through the change log
// (userData.js, dataRules.js), as in ChessVis's opening_rep_info:
//
//   { id, name, color : "w" | "b", drill, locked, band, bandTo (the explorer's
//     rating bands, explorerData.js BANDS), percent (the target, e.g. 1 for 1%),
//     created, updated (ms) }
//
// Logged per repertoire as "repertoire.<id>.info"; deleting logs null. The
// moves (repertoire.<id>.pos.<position>) come with the repertoire builder.

import { logSet } from '@/composables/userData.js'

const KEY = "repertoires"

// How deep to build: the moves that come up in at least this share of games
// get an answer first. ("1 game in 100" is said with it.)
export const PERCENT_TARGETS = [0.1, 0.5, 1, 2, 5]
export const DEFAULT_PERCENT = 1

export function gamesInText(percent) {
  return Math.round(100 / percent).toLocaleString()
}

function readAll() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    return (saved && typeof saved == "object") ? saved : {}
  } catch (e) {
    return {}
  }
}

function writeAll(all) {
  try { localStorage.setItem(KEY, JSON.stringify(all)) } catch (e) {}
}

// White first, then by name, as ChessVis lists them
export function loadRepertoires() {
  return Object.values(readAll()).sort((a, b) =>
    (a.color == b.color) ? a.name.localeCompare(b.name) : (a.color == "w" ? -1 : 1))
}

// stores one repertoire (or removes it: info null); log false when the change came from another device
export function storeRepertoire(id, info, log = true) {
  const all = readAll()
  if (info == null)
    delete all[id]
  else
    all[id] = info
  writeAll(all)
  if (log)
    logSet("repertoire." + id + ".info", info)
}

export function saveRepertoire(info) {
  storeRepertoire(info.id, { ...info, updated : Date.now() })
}

export function deleteRepertoire(id) {
  storeRepertoire(id, null)
}

function newId() {
  const bytes = new Uint8Array(6)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")
}

// "White 2": the first number not used yet for that colour
export function defaultName(color, repertoires = loadRepertoires()) {
  const base = color == "w" ? "White" : "Black"
  const used = new Set(repertoires.map((r) => r.name))
  let n = 1
  while (used.has(base + " " + n))
    n++
  return base + " " + n
}

export function newRepertoire(band, bandTo) {
  const now = Date.now()
  const info = { id : newId(), name : defaultName("w"), color : "w", drill : false, locked : false,
                 band, bandTo, percent : DEFAULT_PERCENT, created : now, updated : now }
  storeRepertoire(info.id, info)
  return info
}

// a copy starts unlocked ("Copy of Scotch", "Copy 2 of Scotch", ...)
export function copyRepertoire(info) {
  const used = new Set(loadRepertoires().map((r) => r.name))
  let name = "Copy of " + info.name
  for (let n = 2; used.has(name); n++)
    name = "Copy " + n + " of " + info.name
  const now = Date.now()
  const copy = { ...info, id : newId(), name, locked : false, created : now, updated : now }
  storeRepertoire(copy.id, copy)
  return copy
}
