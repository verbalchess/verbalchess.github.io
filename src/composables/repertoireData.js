// Opening repertoires, kept on the device and synced through the change log
// (userData.js, dataRules.js), as in ChessVis's opening_rep_info:
//
//   { id, name, color : "w" | "b", drill, locked, band, bandTo (the explorer's
//     rating bands, explorerData.js BANDS), percent (the target, e.g. 1 for 1%),
//     created, updated (ms) }
//
// Logged per repertoire as "repertoire.<id>.info"; deleting logs null.
//
// The moves are kept per position, as ChessVis's fenid4 does, so a
// transposition is the same position: { "<position key>" : [{ uci, san, comment }] }
// (explorerData.js positionKey). On the repertoire's side a position has one
// move, on the opponent's side any number. Logged per position as
// "repertoire.<id>.pos.<position key>" (null when it has none), so two
// devices editing different lines merge. A position the start no longer
// reaches (its line was replaced or removed) is dropped.

import { Chess } from 'chess.js'
import { logSet } from '@/composables/userData.js'
import { positionKey } from '@/composables/explorerData.js'
import { storage } from '@/composables/profileStorage.js'

export const START_KEY = positionKey(new Chess().fen())

// Where the builder opens next (Check Repertoire's "Answer it": a gap's
// position), as the moves to it in SAN; taken once, then the builder opens at
// the start as usual.
let buildStart = []
export function setBuildStart(sans) { buildStart = Array.isArray(sans) ? sans.slice() : [] }
export function takeBuildStart() { const line = buildStart; buildStart = []; return line }

// The current repertoire, as ChessVis's: the row highlighted in the manager.
// The builder and Practice work on it. Logged ("repertoire.current"), so it
// follows the user, as ChessVis keeps it with the account.
const CURRENT_KEY = "repertoireCurrent"
export function setCurrent(id, log = true) {
  try { storage.setItem(CURRENT_KEY, id || "") } catch (e) {}
  if (log)
    logSet("repertoire.current", id || null)
}
export function currentId() {
  try { return storage.getItem(CURRENT_KEY) || "" } catch (e) { return "" }
}
// the current repertoire, if it still exists
export function currentRepertoire() {
  const id = currentId()
  return id ? (loadRepertoires().find((r) => r.id == id) || null) : null
}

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
    const saved = JSON.parse(storage.getItem(KEY))
    return (saved && typeof saved == "object") ? saved : {}
  } catch (e) {
    return {}
  }
}

function writeAll(all) {
  try { storage.setItem(KEY, JSON.stringify(all)) } catch (e) {}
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
  // a copy pulled from ChessVis whose name or colour is changed here becomes the user's own
  const old = info.chessvis ? readAll()[info.id] : null
  if (old && (info.name != old.name || info.color != old.color))
    info = detachPulled(info)
  storeRepertoire(info.id, { ...info, updated : Date.now() })
}

// Pulled from ChessVis (chessvisImport.js): { ..., name : "Scotch (ChessVis)",
// chessvis : { key, version } }. Edited here (its moves, comments, name or colour),
// it becomes the user's own: "(ChessVis)" comes off the name, and pulling again
// leaves it alone (a newer ChessVis version comes in as a new copy).
export const PULLED_SUFFIX = " (ChessVis)"
export function detachPulled(info) {
  if (!info.chessvis)
    return info
  const { chessvis, ...own } = info
  if (own.name.endsWith(PULLED_SUFFIX))
    own.name = own.name.slice(0, -PULLED_SUFFIX.length)
  return own
}

// Opened (Build, Tree Viewer, Practice) or drilled: "used", for Repertoire
// Manager's Last Used. Not a change to the repertoire: Last Update stays.
export function markUsed(id) {
  const info = id && loadRepertoires().find((r) => r.id == id)
  if (info)
    storeRepertoire(id, { ...info, used : Date.now() })
}

export function deleteRepertoire(id) {
  for (const key of Object.keys(loadMoves(id)))
    storePosition(id, key, null)
  try { storage.removeItem(MOVES_KEY + id) } catch (e) {}
  storeRepertoire(id, null)
}

export function newId() {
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
  const copy = { ...detachPulled(info), id : newId(), name, locked : false, created : now, updated : now }
  storeRepertoire(copy.id, copy)
  for (const [key, moves] of Object.entries(loadMoves(info.id)))
    storePosition(copy.id, key, moves)
  return copy
}

// ---- the moves

const MOVES_KEY = "repertoireMoves."

export function loadMoves(id) {
  try {
    const saved = JSON.parse(storage.getItem(MOVES_KEY + id))
    return (saved && typeof saved == "object") ? saved : {}
  } catch (e) {
    return {}
  }
}

// one position's moves (or none: null / []); log false when from another device
export function storePosition(id, key, moves, log = true) {
  const all = loadMoves(id)
  if (moves && moves.length)
    all[key] = moves
  else
    delete all[key]
  try { storage.setItem(MOVES_KEY + id, JSON.stringify(all)) } catch (e) {}
  if (log)
    logSet("repertoire." + id + ".pos." + key, (moves && moves.length) ? moves : null)
}

// a whole repertoire's moves at once (an import): one write, each position logged
export function storeAllPositions(id, positions, log = true) {
  try { storage.setItem(MOVES_KEY + id, JSON.stringify(positions)) } catch (e) {}
  if (log)
    for (const [key, moves] of Object.entries(positions))
      logSet("repertoire." + id + ".pos." + key, moves)
}

export function movesAt(id, fen) {
  return loadMoves(id)[positionKey(fen)] || []
}

// the position a move leads to
export function nextKey(key, uci) {
  const chess = new Chess(key + " 0 1")
  chess.move({ from : uci.slice(0, 2), to : uci.slice(2, 4), promotion : uci[4] })
  return positionKey(chess.fen())
}

// the positions the start reaches along the repertoire's moves
function reachable(all) {
  const seen = new Set()
  const stack = [START_KEY]
  while (stack.length) {
    const key = stack.pop()
    if (seen.has(key))
      continue
    seen.add(key)
    for (const m of all[key] || []) {
      try { stack.push(nextKey(key, m.uci)) } catch (e) {}
    }
  }
  return seen
}

// moves (a position's list) changed: write them, and drop what's no longer reached
function update(id, key, moves) {
  const all = loadMoves(id)
  const changed = { [key] : moves }
  const next = { ...all, [key] : moves }
  const reached = reachable(next)
  for (const k of Object.keys(next))
    if (k != key && !reached.has(k))
      changed[k] = null
  for (const [k, list] of Object.entries(changed))
    storePosition(id, k, list)
  touch(id)
}

function touch(id) {
  const info = loadRepertoires().find((r) => r.id == id)
  if (info)
    saveRepertoire(detachPulled(info))
}

// How many of the repertoire's moves go when this move goes (it and the
// moves after it that the start reaches no other way).
export function movesDropped(id, fen, uci) {
  const all = loadMoves(id)
  const key = positionKey(fen)
  const next = { ...all, [key] : (all[key] || []).filter((m) => m.uci != uci) }
  const reached = reachable(next)
  let count = 1
  for (const [k, list] of Object.entries(next))
    if (!reached.has(k))
      count += list.length
  return count
}

// A move played in the builder. On the repertoire's side it replaces the
// move there (ask first: movesDropped); on the opponent's it's added.
export function addMove(id, fen, move, playersTurn) {
  const key = positionKey(fen)
  const list = loadMoves(id)[key] || []
  const found = list.find((m) => m.uci == move.uci)
  if (found)
    return
  const entry = { uci : move.uci, san : move.san, comment : "" }
  update(id, key, playersTurn ? [entry] : [...list, entry])
}

// a move and the moves after it that nothing else reaches
export function removeMove(id, fen, uci) {
  const key = positionKey(fen)
  update(id, key, (loadMoves(id)[key] || []).filter((m) => m.uci != uci))
}

export function setComment(id, fen, uci, comment) {
  const key = positionKey(fen)
  const list = (loadMoves(id)[key] || []).map((m) => m.uci == uci ? { ...m, comment } : m)
  storePosition(id, key, list)
  touch(id)
}
