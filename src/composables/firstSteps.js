// First Steps (Learn): one piece alone on the board. Where it can go, the fewest moves to a
// square, and the fewest to take every pawn; and the positions to practise on, made up here.
// The pawns never move, and there are no kings, so this needs no chess rules but the piece's own.
//
// piece: "r", "b", "q", "k", "n" or "p" (a white pawn); own, theirs: the squares of the white and
// black pawns; foes: other black pieces, { square : "r" }, which only the king meets

import { storage } from '@/composables/profileStorage.js'

const LINES = { r : [[0, 1], [0, -1], [1, 0], [-1, 0]], b : [[1, 1], [1, -1], [-1, 1], [-1, -1]] }
LINES.q = LINES.k = [...LINES.r, ...LINES.b]
const JUMPS = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]

const name = (f, r) => f >= 0 && f < 8 && r >= 0 && r < 8 ? "abcdefgh"[f] + (r + 1) : null
const step = (square, [f, r]) => name("abcdefgh".indexOf(square[0]) + f, Number(square[1]) - 1 + r)
export const SQUARES = [..."12345678"].flatMap((r) => [..."abcdefgh"].map((f) => f + r))

// the squares it can go to: up to its own pawns, and onto the black ones
export function reach(piece, from, own = [], theirs = []) {
  const found = []
  if (piece == "p") {
    const free = (s) => s && !own.includes(s) && !theirs.includes(s)
    const one = step(from, [0, 1]), two = step(from, [0, 2])
    if (free(one)) found.push(one)
    if (free(one) && from[1] == "2" && free(two)) found.push(two)
    return [...found, ...[step(from, [-1, 1]), step(from, [1, 1])].filter((s) => theirs.includes(s))]
  }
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

// the squares the foes attack. (The king doesn't shield what's behind him: he's the one to move)
export const attacked = (foes = {}) => Object.entries(foes).flatMap(([square, piece]) => reach(piece, square))
// where the king may go
export const kingReach = (from, foes) => { const no = attacked(foes); return reach("k", from).filter((s) => !no.includes(s)) }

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
export const wayTo = (piece, from, star, own = [], theirs = []) => shortest(piece, from, own, theirs, (at) => at == star)
export const wayToTakeAll = (piece, from, theirs) => shortest(piece, from, [], theirs, (at, left) => !left.length)

// ---- positions
const any = (list) => list[Math.floor(Math.random() * list.length)]
const some = (list, n) => [...list].sort(() => Math.random() - 0.5).slice(0, n)
const MIDDLE = ["c4", "d4", "e4", "f4", "c5", "d5", "e5", "f5"], CORNERS = ["a1", "h1", "a8", "h8"]
const pawnSquares = SQUARES.filter((s) => s[1] != "1" && s[1] != "8")       // (a pawn is never on the others)

const plain = (at, more = {}) => ({ at, own : [], theirs : [], ...more })
const file = (list) => any([...list]), side = () => any([-1, 1])

// the pawn. Round 0: one step; 1: from its first square; 2: two pawns to take; 3: one in front of it
function pawnReach(round) {
  const at = file(round < 2 ? "abcdefgh" : "bcdefg") + (round == 1 ? 2 : any([3, 4, 5, 6]))
  return plain(at, { theirs : round < 2 ? [] : round == 2 ? [step(at, [-1, 1]), step(at, [1, 1])] : [step(at, [0, 1]), step(at, [side(), 1])] })
}
// to the far side: near it; from its first square; past a pawn in the way, by taking another
function pawnStar(round) {
  const at = file(round < 2 ? "abcdefgh" : "bcdefg") + [5, 2, 4][round]
  if (round < 2) return plain(at, { star : at[0] + 8, fewest : [3, 5][round] })
  const other = step(at, [side(), 2])
  return plain(at, { theirs : [step(at, [0, 2]), other], star : other[0] + 8, fewest : 4 })
}
// three, then four pawns, each a step up to one side
function pawnTake(round) {
  for (;;) {
    let at = file("abcdefgh") + (3 - round)
    const start = at, theirs = []
    while (at && theirs.length < round + 3) { at = step(at, [side(), 1]); if (at) theirs.push(at) }
    if (at) return plain(start, { theirs, fewest : theirs.length })
  }
}

// the king with a black piece near him. check: it attacks him, and he has to go; if not, it
// only takes some of his squares away
export function kingPosition(round, check) {
  const piece = check ? ["r", "b", "q"][round] : ["r", "b"][round]
  for (;;) {
    const at = any(SQUARES), foe = any(SQUARES), foes = { [foe] : piece }
    if (foe == at || reach("k", at).includes(foe)) continue
    const may = kingReach(at, foes).length
    if (attacked(foes).includes(at) == check && may >= 2 && (check || reach("k", at).length - may >= 2)) return plain(at, { foes })
  }
}

// round 0: alone in the middle; 1: in a corner; 2: with pawns around it
export function reachPosition(piece, round) {
  if (piece == "p") return pawnReach(round)
  if (piece == "k" && round > 1) return kingPosition(round - 2, false)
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
  if (piece == "p") return pawnStar(round)
  const far = piece == "k" ? round + 2 : round + 1
  for (;;) {
    const at = any(SQUARES), star = any(SQUARES)
    const own = LINES[piece] && piece != "k" && round == 2 ? some(pawnSquares.filter((s) => s != at && s != star), piece == "q" ? 24 : 14) : []
    const way = wayTo(piece, at, star, own)
    if (way && way.length == far) return { at, star, own, theirs : [], fewest : way.length }
  }
}

// three, four, then five pawns, each of them there to be taken from the last
export function takePosition(piece, round) {
  if (piece == "p") return pawnTake(round)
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

// ---- what the pieces are worth
export const VALUES = { p : 1, n : 3, b : 3, r : 5, q : 9 }
export const worth = (pieces) => [...pieces].reduce((sum, p) => sum + VALUES[p], 0)
// two pieces to compare: a clear one first, and once the two that are the same
const PAIRS = [["qr", "rp"], ["rn", "rb"], ["nb"], ["qb", "qn"], ["bp", "np"]]
export const pairToCompare = (round) => [...any(PAIRS[round])].sort(() => Math.random() - 0.5)
// what you give, and what you get
const TRADES = [[["n", "r"], ["b", "r"]], [["r", "b"], ["r", "n"]], [["bn", "rp"], ["bb", "rp"]],
                [["q", "rn"], ["r", "bp"], ["b", "pp"], ["n", "pp"]], [["q", "rr"], ["r", "bn"], ["b", "pppp"]]]
// a knight and a bishop, both worth 3, and which is stronger there (Henry, Dec 24): pawns locked
// together block the bishop and not the knight; on an open board he sees all across it
export const PLACES = [
  { n : "d3", b : "b2", own : ["a3", "b4", "c3", "d4", "e5", "f4", "g3", "h4"], theirs : ["a6", "b5", "c6", "d5", "e6", "f5", "g6", "h5"], best : "n" },
  { n : "f3", b : "c3", own : ["a2", "h2"], theirs : ["a6", "h6"], best : "b" }
]
export const tradeToJudge = (round) => any(TRADES[round])

// ---- setting up the board: what to find, and the piece that then stands there
export const SETUP = [
  { find : ["h1"] }, { find : ["a1", "h1"], piece : "wr" }, { find : ["b1", "g1"], piece : "wn" }, { find : ["c1", "f1"], piece : "wb" },
  { find : ["d1"], piece : "wq" }, { find : ["e1"], piece : "wk" }, { find : ["d8"], piece : "bq" }, { find : ["e8"], piece : "bk" }
]
const row = (rank, pieces) => Object.fromEntries([...pieces].map((p, i) => ["abcdefgh"[i] + rank, p]))
const men = (rank, colour, pieces) => Object.fromEntries(Object.entries(row(rank, pieces)).map(([s, p]) => [s, colour + p]))
export const WHITE_PAWNS = men(2, "w", "pppppppp")
export const FULL_BOARD = { ...men(1, "w", "rnbqkbnr"), ...WHITE_PAWNS, ...men(7, "b", "pppppppp"), ...men(8, "b", "rnbqkbnr") }

// ---- move notation. play: make the move that is written; which: how is this move written
const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
export const WRITTEN = [
  { fen : START, move : "e4" },
  { fen : "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2", move : "Nf3" },
  { fen : "r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4", move : "Bxc6" },
  { fen : "rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2", move : "exd5" },
  { fen : "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4", move : "O-O" },
  { fen : "rnbqkb1r/ppp1pppp/5n2/3p4/3P4/5N2/PPP1PPPP/RNBQKB1R w KQkq - 2 3", move : "Nbd2" },
  { fen : "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1", move : "Rd8#" },
  { fen : "8/4P1k1/8/8/8/8/8/4K3 w - - 0 1", move : "e8=Q" }
]
export const TO_NAME = [
  { fen : "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2", move : "Bc4", others : ["Nc4", "Bc5"] },
  { fen : "rnbqkb1r/ppp1pppp/5n2/3p4/3P4/5N2/PPP1PPPP/RNBQKB1R w KQkq - 2 3", move : "Nfd2", others : ["Nbd2", "Nd2"] },
  { fen : "6k1/5pp1/7p/8/8/8/5PPP/4R1K1 w - - 0 1", move : "Re8+", others : ["Re8#", "Rxe8"] },
  { fen : "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 4", move : "Qxf7#", others : ["Qf7+", "Bxf7#"] },
  { fen : "r3kbnr/pppq1ppp/2npb3/4p3/4P3/2NPB3/PPPQ1PPP/R3KBNR w KQkq - 0 7", move : "O-O-O", others : ["O-O", "Kc1"] }
]

// ---- how games end: what is it, with Black (or White) to move?
export const ENDS = [
  { fen : "4R1k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1", is : "white" },
  { fen : "4R1k1/5pp1/7p/8/8/8/5PPP/6K1 b - - 0 1", is : "on" },
  { fen : "7k/5Q2/6K1/8/8/8/8/8 b - - 0 1", is : "draw", why : "stalemate" },
  { fen : "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3", is : "black" },
  { fen : "8/8/4k3/8/3B4/4K3/8/8 b - - 0 1", is : "draw", why : "few" }
]

// ---- the way through First Steps, for the ticks in the menu and "what's next" (this device only)
export const PIECES = ["rook", "bishop", "queen", "king", "knight", "pawn", "values"]
export const PATH = ["setup", "squares", ...PIECES, "game", "notation", "lessons", "ends", "firstgame"]
export const addressOf = (step) => step == "lessons" ? "/firststeps" : "/firststeps_" + step
const DONE_KEY = "firstStepsDone"
export function stepsDone() {
  try { return JSON.parse(storage.getItem(DONE_KEY)) || {} } catch (error) { return {} }
}
export function markStep(step) {
  try { storage.setItem(DONE_KEY, JSON.stringify({ ...stepsDone(), [step] : Date.now() })) } catch (error) {}
}
// Where the player is in a step not finished yet, { part, round }: coming back to the step
// begins there (Henry, Dec 30). With the profile, on this device.
const AT_KEY = "firstStepsAt"
const stepsAt = () => { try { return JSON.parse(storage.getItem(AT_KEY)) || {} } catch (error) { return {} } }
export const placeIn = (step) => stepsAt()[step] || null
export function keepPlace(step, place) {       // (place null: at the start again)
  try {
    const all = stepsAt()
    if (place) all[step] = place; else delete all[step]
    storage.setItem(AT_KEY, JSON.stringify(all))
  } catch (error) {}
}
// "Yes!" in more than one way (Henry, Dec 30: the same word every time is very repetitive).
// In English; translated where it's shown. Not the same twice in a row.
export const PRAISE = ["Yes!", "Correct!", "Right!", "Excellent!", "Well done!", "That's it!", "You've got it!", "Good!"]
let lastPraise = ""
export function praise() {
  let now
  do { now = PRAISE[Math.floor(Math.random() * PRAISE.length)] } while (now == lastPraise)
  return lastPraise = now
}
// the step after this one (withLessons: First Lessons is there in the player's language)
export const stepAfter = (step, withLessons) => PATH.slice(PATH.indexOf(step) + 1).find((s) => s != "lessons" || withLessons) || null
