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

// An endgame attempt (the Endgame Trainer): { id, at, position (the record's id), fen (as it
//                       was on the board, mirrored or not), task : "win" | "hold", family, band,
//                       judge, color, managed : true | false | null (left undecided),
//                       help : "hint" | "scores" | null, slip : the move that let the result go,
//                       or null, checked (SANs up to the decision), moves (SANs of the game as it
//                       was left), end : "mate" | "draw" | null, engine, skill, and from the
//                       position's record keep, line, elo, opp and success, to play it again }

import { logAdd } from '@/composables/userData.js'
import { storage } from '@/composables/profileStorage.js'

const LISTS = {
  drillAttempts : { key : "drillAttempts", max : 3000 },
  practiceAttempts : { key : "practiceAttempts", max : 1000 },
  endgameAttempts : { key : "endgameAttempts", max : 500 },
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

// The endgame being played is kept on the device as it goes, and recorded once, when it's
// left. One the app was closed on is recorded the next time the trainer opens.
const OPEN_ENDGAME = "endgameOpen"
export function keepOpenEndgame(fields) {
  try { storage.setItem(OPEN_ENDGAME, JSON.stringify({ at : Date.now(), ...fields })) } catch (e) {}
}
export function closeOpenEndgame() {
  let open = null
  try { open = JSON.parse(storage.getItem(OPEN_ENDGAME)) } catch (e) {}
  try { storage.removeItem(OPEN_ENDGAME) } catch (e) {}
  return open ? record("endgameAttempts", open) : null
}
