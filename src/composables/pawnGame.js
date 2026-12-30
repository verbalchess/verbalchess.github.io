// Pawn Wars (Learn, First Steps; it was "The Pawn Game" until Henry, Dec 30): kings and pawns only, and the first pawn across wins.
// The opponent is made here, not Stockfish: he should be beatable by someone on their first day.
//   easy    looks only at his own move, and not very carefully: he leaves pawns loose
//   medium  sees your answer and his next move, not very exactly, and now and then plays as easy
//   hard    looks a few moves ahead
import { Chess } from 'chess.js'

export const START = "4k3/pppppppp/8/8/8/8/PPPPPPPP/4K3 w - - 0 1"

// null while it goes on; else { winner : "w", "b" or "" , how : "across", "mate" or "draw" }
export function outcome(chess, last) {
  if (last?.promotion) return { winner : last.color, how : "across" }
  if (chess.isCheckmate()) return { winner : chess.turn() == "w" ? "b" : "w", how : "mate" }
  return chess.isGameOver() ? { winner : "", how : "draw" } : null
}

// a pawn that can be taken, with nothing to take back
export const isLoose = (chess, square, colour) => !chess.attackers(square, colour).length

const STEPS = [0, 0, 4, 10, 22, 45, 90]          // (what a pawn is worth more, by the rows it has come)
const WIN = 10000
// how good it is for the side to move
function judge(chess) {
  const pawns = { w : [], b : [] }, king = {}
  chess.board().flat().forEach((p) => {
    if (!p) return
    const f = p.square.charCodeAt(0) - 97, r = Number(p.square[1])
    if (p.type == "k") king[p.color] = [f, r]
    else pawns[p.color].push([f, p.color == "w" ? r - 1 : 8 - r, r])      // (1 where it starts, 6 one step from the end)
  })
  const side = (me, him) => pawns[me].reduce((sum, [f, come, r]) => {
    let worth = 100 + STEPS[come]
    const passed = !pawns[him].some(([g, his]) => Math.abs(g - f) <= 1 && 7 - his > come)
    if (passed) {
      worth += 25 + 6 * come
      // nobody can catch it: the king is too far away
      const togo = 7 - come - (come == 1 ? 1 : 0), end = me == "w" ? 8 : 1
      const away = Math.max(Math.abs(king[him][0] - f), Math.abs(king[him][1] - end))
      if (away - (chess.turn() == him ? 1 : 0) > togo) worth += 400 - 20 * togo
    }
    return sum + worth
  }, 0)
  const score = side("w", "b") - side("b", "w")
  return chess.turn() == "w" ? score : -score
}

const queenOnly = (moves) => moves.filter((m) => !m.promotion || m.promotion == "q")
const inOrder = (moves) => moves.sort((a, b) => (b.promotion ? 2 : 0) + (b.captured ? 1 : 0) - (a.promotion ? 2 : 0) - (a.captured ? 1 : 0))
function search(chess, depth, alpha, beta, ply, until) {
  const moves = queenOnly(chess.moves({ verbose : true }))
  if (!moves.length) return chess.inCheck() ? -WIN + ply : 0
  if (moves.some((m) => m.promotion)) return WIN - ply - 1
  if (depth == 0) return judge(chess)
  for (const m of inOrder(moves)) {
    if (performance.now() > until) return alpha
    chess.move(m)
    const score = -search(chess, depth - 1, -beta, -alpha, ply + 1, until)
    chess.undo()
    if (score >= beta) return beta
    if (score > alpha) alpha = score
  }
  return alpha
}
// every move with its score, the best first
function scored(chess, depth, until) {
  return inOrder(queenOnly(chess.moves({ verbose : true }))).map((move) => {
    if (move.promotion) return { move, score : WIN }
    chess.move(move)
    const score = -search(chess, depth - 1, -WIN * 2, WIN * 2, 1, until)
    chess.undo()
    return { move, score }
  }).sort((a, b) => b.score - a.score)
}

export const MEDIUM = { slips : 0.2, guess : 30 }       // (a player who only watches for loose pawns wins about one in three)
export function pickMove(from, level) {
  const chess = new Chess(from.fen())
  if (level == "easy") {
    // his own move only, with a guess of up to a pawn: he doesn't see what you can take. But he
    // does take a pawn to the end, and stops one of yours that would get there now (most times)
    const until = performance.now() + 400
    const list = scored(chess, 1, until), careful = Math.random() < 0.7 ? scored(chess, 2, until) : null
    const loses = new Set((careful || []).filter((x) => x.score < -WIN / 2).map((x) => x.move.san))
    const left = list.filter((x) => !loses.has(x.move.san))
    return (left.length ? left : list).map((x) => ({ ...x, score : x.score + Math.random() * 90 })).sort((a, b) => b.score - a.score)[0].move
  }
  if (level == "medium") {
    if (Math.random() < MEDIUM.slips) return pickMove(from, "easy")
    const until = performance.now() + 900, short = scored(chess, 2, Infinity), long = scored(chess, 3, until)
    return (performance.now() > until ? short : long).map((x) => ({ ...x, score : x.score + Math.random() * MEDIUM.guess })).sort((a, b) => b.score - a.score)[0].move
  }
  return best(chess, 900)                        // hard
}
export function best(from, ms = 900) {
  const chess = new Chess(from.fen()), until = performance.now() + ms
  let found = scored(chess, 2, Infinity)
  for (let depth = 3; depth <= 6 && performance.now() < until - ms * 0.6; depth++) {
    const more = scored(chess, depth, until)
    if (performance.now() > until) break         // (not finished: what was found before counts)
    found = more
  }
  const top = found.filter((x) => x.score >= found[0].score - 4)
  return top[Math.floor(Math.random() * top.length)].move
}
