// The daily drill, as ChessVis's (chessvis_opening_build_spaced_repetition.php,
// _get_spaced_repetition.php, _set_update_spaced_repetition.php):
//
// A repertoire's lines are its paths from the start to the end of each
// branch. Each line has a box and a due date, a Leitner schedule:
//   new             box 0, due today
//   right           box 0, 1 -> 2 (again in 2 days); 2, 3 -> 3 (in 7 days)
//   wrong           box 3 -> 2 (in 2 days); otherwise -> 1 (tomorrow)
// A line counts as wrong if the player made a legal move that wasn't the
// repertoire's, or asked for a hint; an illegal move doesn't count.
//
// The schedule is kept per repertoire, { "<line: its moves in uci>" : { box, due
// (yyyymmdd), right, wrong } }, and logged per line ("drill.<id>.<line>") so
// it follows the user. A line the repertoire no longer has is ignored; a new
// one is due at once, as ChessVis rebuilds its lines when the repertoire changes.

import { Chess } from 'chess.js'
import { logSet } from '@/composables/userData.js'
import { loadRepertoires, loadMoves } from '@/composables/repertoireData.js'
import { positionKey } from '@/composables/explorerData.js'
import { storage } from '@/composables/profileStorage.js'

const KEY = "repertoireDrill."

// today as ChessVis keeps dates: 20261212
export function todayNumber(date = new Date()) {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate()
}

function addDays(yyyymmdd, days) {
  const date = new Date(Math.floor(yyyymmdd / 10000), Math.floor(yyyymmdd / 100) % 100 - 1, yyyymmdd % 100)
  date.setDate(date.getDate() + days)
  return todayNumber(date)
}

// ---- the lines: [{ key, moves : [{ uci, san, color, before }] }]

export function repertoireLines(repertoire) {
  const all = loadMoves(repertoire.id)
  const lines = []
  function walk(chess, moves, seen) {
    const key = positionKey(chess.fen())
    const list = seen.has(key) ? [] : (all[key] || [])
    if (list.length == 0) {
      // a line only if the player has a move in it
      if (moves.some((m) => m.color == repertoire.color))
        lines.push({ key : moves.map((m) => m.uci).join(" "), moves })
      return
    }
    const next = new Set(seen).add(key)
    for (const m of list) {
      const c = new Chess(chess.fen())
      let played
      try { played = c.move({ from : m.uci.slice(0, 2), to : m.uci.slice(2, 4), promotion : m.uci[4] }) } catch (e) { continue }
      walk(c, [...moves, { uci : m.uci, san : played.san, color : played.color, before : played.before, comment : m.comment || "" }], next)
    }
  }
  walk(new Chess(), [], new Set())
  return lines
}

// ---- the schedule

export function loadSchedule(id) {
  try {
    const saved = JSON.parse(storage.getItem(KEY + id))
    return (saved && typeof saved == "object") ? saved : {}
  } catch (e) {
    return {}
  }
}

// one line's entry (null: forget it); log false when it came from another device
export function storeLine(id, line, entry, log = true) {
  const all = loadSchedule(id)
  if (entry)
    all[line] = entry
  else
    delete all[line]
  try { storage.setItem(KEY + id, JSON.stringify(all)) } catch (e) {}
  if (log)
    logSet("drill." + id + "." + line, entry || null)
}

export function forgetSchedule(id) {
  try { storage.removeItem(KEY + id) } catch (e) {}
}

// the repertoire's lines due today (new ones included)
export function dueLines(repertoire, today = todayNumber()) {
  const schedule = loadSchedule(repertoire.id)
  return repertoireLines(repertoire).filter((line) => !schedule[line.key] || schedule[line.key].due <= today)
}

// a line drilled: right (no wrong move or hint) or wrong
export function recordLine(id, line, wrong, today = todayNumber()) {
  const old = loadSchedule(id)[line] || { box : 0, due : 0, right : 0, wrong : 0 }
  let box = old.box
  if (wrong)
    box = (box == 3) ? 2 : 1
  else
    box = (box == 2 || box == 3) ? 3 : 2
  const days = box == 3 ? 7 : box == 2 ? 2 : 1
  const entry = { box, due : addDays(today, days), right : old.right + (wrong ? 0 : 1), wrong : old.wrong + (wrong ? 1 : 0) }
  storeLine(id, line, entry)
  return entry
}

function shuffle(list) {
  const a = list.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Today's drill: the drill repertoires with lines due, White ones first, then
// Black, each colour's in a random order, and each one's lines in a random order.
export function todaysDrill(today = todayNumber()) {
  const withWork = loadRepertoires().filter((r) => r.drill)
    .map((repertoire) => ({ repertoire, lines : shuffle(dueLines(repertoire, today)) }))
    .filter((r) => r.lines.length > 0)
  return [...shuffle(withWork.filter((r) => r.repertoire.color == "w")),
          ...shuffle(withWork.filter((r) => r.repertoire.color == "b"))]
}

export function dueCount(today = todayNumber()) {
  return loadRepertoires().filter((r) => r.drill).reduce((n, r) => n + dueLines(r, today).length, 0)
}
