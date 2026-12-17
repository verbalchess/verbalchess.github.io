// Check Repertoire (My Games): each of the player's recent games against their
// repertoires: those of its colour with Drill on (the ones being played and
// learned), or all of that colour if none has Drill on. The game is followed
// through all of them at once (they're kept by position, so transpositions
// match), as far as any goes, until the first of:
//   left     the player played a move none of them has there (each one that
//            got that far, and its move, is in expected)
//   gap      the opponent played a reply none of them answers (the ones that
//            reach the position, which it can be added to, are in repertoires)
//   end      the repertoire has no more moves: the game followed it to its end
//   through  the game's record ends (games keep their first 15 moves) while
//            still in the repertoire
//   none     no repertoire of that colour applies
//
// Add to Drill (for "left") schedules: the repertoire's lines through the move
// the player missed become due today in Daily Drill, and the repertoire's Drill
// is turned on. Nothing changes in the drill otherwise.
// Add to Repertoire (for "gap") adds the opponent's move and the player's reply
// in that game, something to work from (changed in the builder if need be).
//
// The newest game shown is kept ("seen"), so the next visit can show the newer
// games above an "Already seen" divider. It follows the user (logged as
// "repcheck.seen").

import { Chess } from 'chess.js'
import { positionKey } from '@/composables/explorerData.js'
import { loadRepertoires, loadMoves, saveRepertoire, addMove } from '@/composables/repertoireData.js'
import { repertoireLines, loadSchedule, storeLine, todayNumber } from '@/composables/drillData.js'
import { logSet } from '@/composables/userData.js'
import { storage } from '@/composables/profileStorage.js'

export const RECENT_GAMES = 50
export const RECENT_DAYS = 30
const DAY_MS = 24 * 60 * 60 * 1000

// the games to check: the newest 50 or the last 30 days, whichever is more; newest first
export function recentGames(games, now = Date.now()) {
  const sorted = games.slice().sort((a, b) => (b.time || 0) - (a.time || 0))
  const recent = sorted.filter((g) => (g.time || 0) >= now - RECENT_DAYS * DAY_MS)
  return recent.length > RECENT_GAMES ? recent : sorted.slice(0, RECENT_GAMES)
}

const uciOf = (m) => m.from + m.to + (m.promotion || "")

// one game through one repertoire (its moves: loadMoves)
function follow(game, color, moves) {
  const chess = new Chess()
  for (let ply = 0; ply < game.sans.length; ply++) {
    const before = chess.fen()
    const list = moves[positionKey(before)] || []
    if (list.length == 0)
      return { kind : ply == 0 ? "none" : "end", ply }
    let played
    try { played = chess.move(game.sans[ply]) } catch (e) { return { kind : "end", ply } }
    const uci = uciOf(played)
    if (played.color == color) {
      if (list[0].uci != uci) {
        let expected = ""
        try { expected = new Chess(before).move({ from : list[0].uci.slice(0, 2), to : list[0].uci.slice(2, 4), promotion : list[0].uci[4] }).san } catch (e) {}
        return { kind : "left", ply, before, played : played.san, playedUci : uci, expected, expectedUci : list[0].uci }
      }
    }
    else if (!list.some((m) => m.uci == uci))
      return { kind : "gap", ply, before, played : played.san, playedUci : uci }
  }
  return { kind : "through", ply : game.sans.length }
}

// the repertoires a game of this colour is checked against
export function checkedRepertoires(color, repertoires = loadRepertoires()) {
  const own = repertoires.filter((r) => r.color == color)
  const drilled = own.filter((r) => r.drill)
  return drilled.length ? drilled : own
}

// The check of one game: { kind, ply, before, played, playedUci, repertoire,
// repertoires (those that got as far), expected ([{ repertoire, san, uci }], left) }.
// ply: the half move it happened at (0 = White's first move).
export function checkGame(game, repertoires = loadRepertoires(), movesOf = loadMoves) {
  const own = checkedRepertoires(game.mine, repertoires)
  const results = own.map((repertoire) => ({ ...follow(game, repertoire.color, movesOf(repertoire.id)), repertoire }))
                     .filter((r) => r.kind != "none")
  if (results.length == 0)
    return { kind : "none", ply : 0, repertoire : null, repertoires : [], expected : [] }
  const ply = Math.max(...results.map((r) => r.ply))
  const furthest = results.filter((r) => r.ply == ply)
  const kindOf = (k) => furthest.filter((r) => r.kind == k)
  const base = { ply, repertoires : furthest.map((r) => r.repertoire), expected : [] }
  if (kindOf("through").length)
    return { ...base, kind : "through", repertoire : kindOf("through")[0].repertoire }
  const left = kindOf("left")
  if (left.length)
    return { ...base, kind : "left", repertoire : left[0].repertoire, before : left[0].before, played : left[0].played,
             playedUci : left[0].playedUci, expected : left.map((r) => ({ repertoire : r.repertoire, san : r.expected, uci : r.expectedUci })),
             // as before: the first one's move (the full board's green arrow, the note)
             expectedUci : left[0].expectedUci, expectedSan : left[0].expected }
  const gap = kindOf("gap")
  if (gap.length) {
    // an opponent's first move none of several repertoires answers: no repertoire for it
    if (ply == 0 && own.length > 1)
      return { kind : "none", ply : 0, repertoire : null, repertoires : [], expected : [], played : gap[0].played }
    // it can be added to any repertoire that reaches the position (those that end there too)
    return { ...base, kind : "gap", repertoire : gap[0].repertoire, before : gap[0].before, played : gap[0].played, playedUci : gap[0].playedUci }
  }
  return { ...base, kind : "end", repertoire : furthest[0].repertoire }
}

// "6. Bc4" / "6... Nf6"
export function moveText(ply, san) {
  const n = Math.floor(ply / 2) + 1
  return n + (ply % 2 == 0 ? ". " : "... ") + san
}

// the game's moves up to (not including) the half move ply, as SAN
export function movesBefore(game, ply) {
  return game.sans.slice(0, ply)
}

// ---- Drill: the lines through the missed move become due today

export function linesThrough(repertoire, before, expectedUci) {
  const key = positionKey(before)
  return repertoireLines(repertoire).filter((line) =>
    line.moves.some((m) => m.uci == expectedUci && positionKey(m.before) == key))
}

// Resolves to how many lines are due today now (in every repertoire left there).
export function drillMissedMove(check, today = todayNumber()) {
  let count = 0
  for (const { repertoire : r, uci } of check.expected || []) {
    const repertoire = loadRepertoires().find((x) => x.id == r.id)
    if (!repertoire)
      continue
    const lines = linesThrough(repertoire, check.before, uci)
    const schedule = loadSchedule(repertoire.id)
    for (const line of lines) {
      const old = schedule[line.key]
      storeLine(repertoire.id, line.key, old ? { ...old, due : today } : { box : 0, due : today, right : 0, wrong : 0 })
    }
    if (lines.length && !repertoire.drill)
      saveRepertoire({ ...repertoire, drill : true })
    count += lines.length
  }
  return count
}

// ---- Add to Repertoire: the opponent's move and the reply played in the game

// Into repertoireId (one of check.repertoires; the first if not given).
// Resolves to { added : [ "1... d5", "2. exd5" ] } or { locked : true } or { error : true }
export function addGapToRepertoire(check, game, repertoireId = check.repertoire.id) {
  const repertoire = loadRepertoires().find((r) => r.id == repertoireId)
  if (!repertoire)
    return { error : true }
  if (repertoire.locked)
    return { locked : true }
  const chess = new Chess(check.before)
  const added = []
  let move
  try { move = chess.move(game.sans[check.ply]) } catch (e) { return { error : true } }
  addMove(repertoire.id, check.before, { uci : uciOf(move), san : move.san }, false)
  added.push(moveText(check.ply, move.san))
  const replySan = game.sans[check.ply + 1]
  if (replySan) {
    const before = chess.fen()
    try {
      const reply = chess.move(replySan)
      addMove(repertoire.id, before, { uci : uciOf(reply), san : reply.san }, true)
      added.push(moveText(check.ply + 1, reply.san))
    } catch (e) {}
  }
  return { added }
}

// ---- what's been seen

const SEEN_KEY = "repertoireCheckSeen"         // the newest game time shown (ms)

export function seenThrough() {
  return parseInt(storage.getItem(SEEN_KEY)) || 0
}

// log false when it came from another device; only ever moves forward
export function setSeenThrough(time, log = true) {
  if (!(time > seenThrough()))
    return
  try { storage.setItem(SEEN_KEY, "" + time) } catch (e) {}
  if (log)
    logSet("repcheck.seen", time)
}
