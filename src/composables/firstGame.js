// Your First Game (Learn, First Steps): all the pieces, against someone a beginner can beat.
// Stockfish's lowest level here is about 1350, far too strong for that, so the opponent is made
// here, as in pawnGame.js. What tells the levels apart is what a beginner is learning to see:
//   easy    often leaves pieces loose and misses threats; takes what looks good
//   medium  usually sees what can be taken, but doesn't look further
//   hard    looks at every answer to his move
import { Chess } from 'chess.js'
import { isLoose } from '@/composables/pawnGame.js'

export const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
const WORTH = { p : 100, n : 300, b : 310, r : 500, q : 900, k : 0 }
const MATE = 100000

export function outcome(chess) {
  if (chess.isCheckmate()) return { winner : chess.turn() == "w" ? "b" : "w", how : "mate" }
  return chess.isGameOver() ? { winner : "", how : "draw" } : null
}
export { isLoose }

// the board for one side: the pieces, and a little for where they stand
function judge(chess, me) {
  let score = 0, men = 0
  const kings = {}
  for (const p of chess.board().flat()) {
    if (!p) continue
    const f = p.square.charCodeAt(0) - 97, r = Number(p.square[1]), up = p.color == "w" ? r - 1 : 8 - r
    const middle = 3.5 - Math.max(Math.abs(f - 3.5), Math.abs(r - 4.5))      // (3 in the middle, 0 at the edge)
    let worth = WORTH[p.type]
    if (p.type == "p") worth += up * 4 + (up > 3 ? (up - 3) * 15 : 0) + (middle > 2 ? 12 : 0)
    else if (p.type == "n" || p.type == "b") worth += middle * 8 + (up > 0 ? 12 : 0)
    else if (p.type == "q") worth += middle * 2
    if (p.type == "k") kings[p.color] = [f, r, up]
    else if (p.type != "p") men++
    score += p.color == me ? worth : -worth
  }
  const him = me == "w" ? "b" : "w"
  if (men > 6) for (const c of [me, him]) { const [f, , up] = kings[c]; score += (c == me ? 1 : -1) * (up == 0 && (f > 5 || f < 3) ? 30 : up > 0 ? -30 * up : 0) }
  else if (score > 250) {                          // (ahead in an ending: his king to the edge, and mine near him)
    const [f, r] = kings[him], [g, s] = kings[me]
    score += Math.max(Math.abs(f - 3.5), Math.abs(r - 4.5)) * 20 - Math.max(Math.abs(f - g), Math.abs(r - s)) * 8
  }
  return score
}
// the most the side to move can win by taking something once, with the answer to it
function danger(chess) {
  const other = chess.turn() == "w" ? "b" : "w"
  let most = 0
  for (const m of chess.moves({ verbose : true })) {
    if (m.san.endsWith("#")) return MATE
    const wins = (m.captured ? WORTH[m.captured] : 0) + (m.promotion == "q" ? 800 : 0)
    if (wins <= most) continue
    const back = m.captured && chess.attackers(m.to, other).length ? WORTH[m.piece] : 0
    most = Math.max(most, wins - back)
  }
  return most
}
const queenOnly = (moves) => moves.filter((m) => !m.promotion || m.promotion == "q")

// every move with its score, the best first. sees: how likely he is to notice what can be taken
export function byLook(chess, sees, guess) {
  const me = chess.turn()
  return queenOnly(chess.moves({ verbose : true })).map((move) => {
    chess.move(move)
    let score = chess.isCheckmate() ? MATE * 2 : chess.isGameOver() ? 0 : judge(chess, me)
    if (score < MATE && !chess.isGameOver() && Math.random() < sees) score -= danger(chess)
    chess.undo()
    return { move, score : score + Math.random() * guess }
  }).sort((a, b) => b.score - a.score)
}
// looks at every answer, with what could be taken after it
function byAnswers(chess, ms) {
  const me = chess.turn(), until = performance.now() + ms, first = byLook(chess, 1, 0)
  let best = null
  for (const { move, score } of first) {
    if (score >= MATE) return move
    if (best && performance.now() > until) break
    chess.move(move)
    let worst = chess.isGameOver() ? 0 : Infinity
    for (const m of queenOnly(chess.moves({ verbose : true })).sort((a, b) => (b.captured ? WORTH[b.captured] : 0) - (a.captured ? WORTH[a.captured] : 0))) {
      chess.move(m)
      const now = chess.isCheckmate() ? -MATE : chess.isGameOver() ? 0 : judge(chess, me) + Math.min(danger(chess), 900) * 0.9
      chess.undo()
      if (now < worst) worst = now
      if (best && worst <= best.worst) break
    }
    chess.undo()
    if (!best || worst + Math.random() * 6 > best.worst) best = { move, worst }
  }
  return best.move
}

export const LEVELS = { easy : { sees : 0.45, guess : 130 }, medium : { sees : 0.9, guess : 50 } }
export function pickMove(from, level) {
  const chess = new Chess(from.fen())
  return LEVELS[level] ? byLook(chess, LEVELS[level].sees, LEVELS[level].guess)[0].move : byAnswers(chess, 1200)
}
export const best = (from, ms = 1500) => byAnswers(new Chess(from.fen()), ms)
