// First Steps (Learn): one piece alone on the board. Where it can go, the fewest moves to a
// square, and the fewest to take every pawn; and the positions to practise on, made up here.
// The pawns never move, and there are no kings, so this needs no chess rules but the piece's own.
//
// piece: "r", "b" or "n" (also q, k); own, theirs: the squares of the white and black pawns

const LINES = { r : [[0, 1], [0, -1], [1, 0], [-1, 0]], b : [[1, 1], [1, -1], [-1, 1], [-1, -1]] }
LINES.q = LINES.k = [...LINES.r, ...LINES.b]
const JUMPS = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]

const name = (f, r) => f >= 0 && f < 8 && r >= 0 && r < 8 ? "abcdefgh"[f] + (r + 1) : null
const step = (square, [f, r]) => name("abcdefgh".indexOf(square[0]) + f, Number(square[1]) - 1 + r)
export const SQUARES = [..."12345678"].flatMap((r) => [..."abcdefgh"].map((f) => f + r))

// the squares it can go to: up to its own pawns, and onto the black ones
export function reach(piece, from, own = [], theirs = []) {
  const found = []
  for (const way of piece == "n" ? JUMPS : LINES[piece]) {
    let to = step(from, way)
    while (to && !own.includes(to)) {
      found.push(to)
      if (piece == "n" || piece == "k" || theirs.includes(to)) break
      to = step(to, way)
    }
  }
  return found
}

// its lines, one for each direction it can go in, from the nearest square to the farthest
// (Henry, Dec 24: for a rook or a bishop only the farthest is asked for)
export function linesOf(piece, from, own = [], theirs = []) {
  const all = reach(piece, from, own, theirs)
  return LINES[piece].map((way) => {
    const line = []
    for (let to = step(from, way); to && all.includes(to); to = step(to, way)) {
      line.push(to)
      if (theirs.includes(to)) break
    }
    return line
  }).filter((line) => line.length)
}

// the shortest way, as squares, until done(square, the pawns left); null when there's none
function shortest(piece, from, own, theirs, done) {
  const key = (s, left) => s + left.join("")
  let row = [{ at : from, left : theirs, path : [] }]
  const seen = new Set([key(from, theirs)])
  while (row.length) {
    const next = []
    for (const x of row) {
      if (done(x.at, x.left)) return x.path
      for (const to of reach(piece, x.at, own, x.left)) {
        const left = x.left.filter((s) => s != to)
        if (seen.has(key(to, left))) continue
        seen.add(key(to, left))
        next.push({ at : to, left, path : [...x.path, to] })
      }
    }
    row = next
  }
  return null
}
export const wayTo = (piece, from, star, own = []) => shortest(piece, from, own, [], (at) => at == star)
export const wayToTakeAll = (piece, from, theirs) => shortest(piece, from, [], theirs, (at, left) => !left.length)

// ---- positions
const any = (list) => list[Math.floor(Math.random() * list.length)]
const some = (list, n) => [...list].sort(() => Math.random() - 0.5).slice(0, n)
const MIDDLE = ["c4", "d4", "e4", "f4", "c5", "d5", "e5", "f5"], CORNERS = ["a1", "h1", "a8", "h8"]
const pawnSquares = SQUARES.filter((s) => s[1] != "1" && s[1] != "8")       // (a pawn is never on the others)
export const REACH_ROUNDS = 3, STAR_ROUNDS = 3, TAKE_ROUNDS = 3

// round 0: alone in the middle; 1: in a corner; 2: with pawns around it
export function reachPosition(piece, round) {
  const at = round == 1 ? any(CORNERS) : any(MIDDLE)
  if (round < 2) return { at, own : [], theirs : [] }
  if (piece == "n") {                  // shut in on all sides: it jumps out
    const around = reach("k", at)
    return { at, own : around, theirs : some(reach("n", at).filter((s) => pawnSquares.includes(s)), 2) }
  }
  // one line stopped by its own pawn, another by a black one
  const lines = some(LINES[piece], 2).map((way) => { const a = step(at, way), b = a && step(a, way); return b && pawnSquares.includes(b) ? b : a })
  return { at, own : [lines[0]], theirs : [lines[1]] }
}

// a star one, two, then three moves away. (A rook or a bishop needs three only with its own pawns in the way)
export function starPosition(piece, round) {
  for (;;) {
    const at = any(SQUARES), star = any(SQUARES)
    const own = piece != "n" && round == 2 ? some(pawnSquares.filter((s) => s != at && s != star), 14) : []
    const way = wayTo(piece, at, star, own)
    if (way && way.length == round + 1) return { at, star, own, theirs : [], fewest : way.length }
  }
}

// three, four, then five pawns, each of them there to be taken from the last
export function takePosition(piece, round) {
  const pawns = round + 3
  for (;;) {
    const start = any(SQUARES), theirs = []
    let at = start
    while (theirs.length < pawns) {
      const next = reach(piece, at).filter((s) => s != start && !theirs.includes(s) && pawnSquares.includes(s))
      if (!next.length) break
      at = any(next)
      theirs.push(at)
    }
    if (theirs.length < pawns) continue
    const way = wayToTakeAll(piece, start, theirs)
    if (way?.length == pawns) return { at : start, own : [], theirs, fewest : pawns }
  }
}
