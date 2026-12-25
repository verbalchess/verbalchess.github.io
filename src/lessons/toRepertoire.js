// "Add to Repertoire", at the end of a lesson in First Openings (LessonsView.vue): the opening
// becomes a repertoire of its own, ticked for the Daily Drill (Henry, Dec 24).
//   in it   the lesson's moves, and the Extras in which the opponent plays something else ("What if
//           he takes the pawn?"). Not the ones about the player's own mistakes ("What if I...?")
//   one per lesson: a repertoire has one move of the player's in a position, and the lessons start
//           with different ones
// What the lesson says about a move is kept as its comment, which the drill and the Tree Viewer show.
// The repertoire remembers its lesson ({ ..., lesson : "fo-london" }), on every device.

import { Chess } from 'chess.js'
import { positionKey } from '@/composables/explorerData.js'
import { loadRepertoires, saveRepertoire, newRepertoire, storeAllPositions, currentRepertoire, setCurrent } from '@/composables/repertoireData.js'

// the moves by position, as in repertoireData.js: { "<position key>" : [{ uci, san, comment }] }
export function openingMoves(lesson) {
  const all = {}
  // plays the moves from a position. false, and nothing kept, if the player has another move somewhere
  function put(fen, moves) {
    const chess = new Chess(fen), added = []
    for (const { uci, say } of moves) {
      const key = positionKey(chess.fen()), mine = chess.turn() == lesson.side, list = all[key] || []
      const m = chess.move({ from : uci.slice(0, 2), to : uci.slice(2, 4), promotion : uci[4] })
      if (list.some((x) => x.uci == uci)) continue
      if (mine && list.length) return false
      added.push({ key, entry : { uci, san : m.san, comment : mine ? say || "" : "" } })
    }
    for (const { key, entry } of added) all[key] = [...(all[key] || []), entry]
    return true
  }
  const main = lesson.firstUci ? [{ uci : lesson.firstUci }] : []
  for (const s of lesson.steps) {
    main.push(...(s.leadUci || []).map((uci) => ({ uci })), { uci : s.uci, say : s.say })
    if (s.replyUci) main.push({ uci : s.replyUci })
  }
  put(lesson.fen, main)
  for (const line of lesson.steps.flatMap((s) => s.lines || [])) {
    if (new Chess(line.fen).turn() == lesson.side) continue
    const moves = [...line.moves]
    if (moves.length % 2) moves.pop()            // (it ends with a move of the player's)
    put(line.fen, moves)
  }
  return all
}

// for new players, whatever the Opening Explorer is set to: their level, and answers only to what
// comes up often, 1 game in 50 (Henry, Dec 24). Both can be changed in Repertoires
const NOVICE = 0, PERCENT = 2

// the lesson's repertoire, if it has been added (and not deleted since)
const added = (lesson) => loadRepertoires().find((r) => r.lesson == lesson.id)
export const isInDrill = (lesson) => !!added(lesson)?.drill

export function addOpening(lesson) {
  const old = added(lesson)
  if (old) { saveRepertoire({ ...old, drill : true }); return }          // (its tick for the drill was taken off)
  const names = new Set(loadRepertoires().map((r) => r.name))
  let name = lesson.name
  for (let n = 2; names.has(name); n++) name = lesson.name + " " + n
  const info = { ...newRepertoire(NOVICE, NOVICE), percent : PERCENT, name, color : lesson.side, drill : true, lesson : lesson.id }
  storeAllPositions(info.id, openingMoves(lesson))
  saveRepertoire(info)
  if (!currentRepertoire()) setCurrent(info.id)
}
