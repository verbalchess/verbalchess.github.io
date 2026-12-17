// Each drill line and each practice game, kept as ChessVis keeps them
// (opening_practice_attempt and its moves; the drill's right / wrong counts).
// On the device, newest first, and logged as collections that only grow
// ("drillAttempts", "practiceAttempts"), so they follow the user.
//
// A drill attempt:    { id, at, repertoire, name, color, line, sans, wrong,
//                       mistakes, hints, box, due }
// A practice attempt: { id, at, repertoire, name, color, band, bandTo, percent,
//                       begin (SANs before the first move played), moves :
//                       [{ san, by : "player" | "opponent", source : "repertoire"
//                       | "opening" | "stockfish" | "free" }], mistakes, hints,
//                       end : "move12" | "mate" | "draw", score : { type, value
//                       (from White) } or null, scoreText }

import { logAdd } from '@/composables/userData.js'
import { storage } from '@/composables/profileStorage.js'

const LISTS = {
  drillAttempts : { key : "drillAttempts", max : 3000 },
  practiceAttempts : { key : "practiceAttempts", max : 1000 },
}

export function loadAttempts(collection) {
  try {
    const saved = JSON.parse(storage.getItem(LISTS[collection].key))
    return Array.isArray(saved) ? saved : []
  } catch (e) {
    return []
  }
}

// an attempt into the list (from this device or another); one per id, newest first
export function mergeAttempt(collection, entry) {
  if (!entry || !entry.id)
    return
  const list = loadAttempts(collection).filter((a) => a.id != entry.id)
  list.push(entry)
  list.sort((a, b) => b.at - a.at)
  try { storage.setItem(LISTS[collection].key, JSON.stringify(list.slice(0, LISTS[collection].max))) } catch (e) {}
}

function newId() {
  const bytes = new Uint8Array(6)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")
}

function record(collection, fields) {
  const entry = { id : newId(), at : Date.now(), ...fields }
  mergeAttempt(collection, entry)
  logAdd(collection, entry.id, entry)
  return entry
}

export function recordDrillAttempt(fields) {
  return record("drillAttempts", fields)
}

export function recordPracticeAttempt(fields) {
  return record("practiceAttempts", fields)
}
