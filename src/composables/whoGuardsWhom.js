// Who's Guarding Whom: the chess logic, from ChessVis's
// chessvis_who_guarding_whom.php (Henry Feldman), moved to the device.
//
// Four white pieces, one queen, rook, bishop and knight, start on random
// squares in b2-g7 with at least one guarding another. A piece "guards"
// another when it could move to that piece's square (a queen, rook or bishop
// along an open line, a knight by its jump). After each answer one piece
// moves, preferring a move after which the moved piece guards something or
// is guarded, as in ChessVis.
//
// A position is { Q: "b4", R: "d4", B: "g4", N: "f6" }. A guard is a pair of
// piece letters, "RQ" = the rook guards the queen.

export const PIECES = ["R", "N", "B", "Q"]        // ChessVis's column order
export const PIECE_NAMES = { R : "Rook", N : "Knight", B : "Bishop", Q : "Queen" }

const FILES = "abcdefgh"
const square = (file, rank) => FILES[file] + (rank + 1)
const fileOf = (sq) => FILES.indexOf(sq[0])
const rankOf = (sq) => Number(sq[1]) - 1

// board[rank][file] = piece letter or null (rank 0 = the first rank)
function boardOf(position) {
  const board = Array.from({ length : 8 }, () => Array(8).fill(null))
  for (const piece of PIECES)
    if (position[piece])
      board[rankOf(position[piece])][fileOf(position[piece])] = piece
  return board
}

const KNIGHT_JUMPS = [[2, 1], [1, 2], [-1, 2], [-2, 1], [-2, -1], [-1, -2], [1, -2], [2, -1]]
const DIAGONALS = [[-1, -1], [-1, 1], [1, -1], [1, 1]]
const LINES = [[-1, 0], [1, 0], [0, -1], [0, 1]]

// What one piece reaches: the empty squares it could move to, and the
// pieces it guards (as letters).
function reach(piece, position, board) {
  const r0 = rankOf(position[piece]), f0 = fileOf(position[piece])
  const moves = [], guards = []
  const look = (r, f) => {
    if (r < 0 || r > 7 || f < 0 || f > 7)
      return false
    if (board[r][f] == null) {
      moves.push(square(f, r))
      return true
    }
    guards.push(board[r][f])
    return false
  }
  if (piece == "N")
    for (const [dr, df] of KNIGHT_JUMPS)
      look(r0 + dr, f0 + df)
  else {
    const directions = (piece == "B") ? DIAGONALS : (piece == "R") ? LINES : [...DIAGONALS, ...LINES]
    for (const [dr, df] of directions)
      for (let r = r0 + dr, f = f0 + df; look(r, f); r += dr, f += df)
        ;
  }
  return { moves, guards }
}

// every guard in the position, as "RQ" pairs, in a fixed order
export function guardings(position) {
  const board = boardOf(position)
  const pairs = []
  for (const piece of PIECES)
    for (const guarded of reach(piece, position, board).guards)
      pairs.push(piece + guarded)
  return pairs.sort()
}

// every move a piece can make, as "Nc5"
export function possibleMoves(position) {
  const board = boardOf(position)
  const moves = []
  for (const piece of PIECES)
    for (const to of reach(piece, position, board).moves)
      moves.push(piece + to)
  return moves
}

export function applyMove(position, move) {
  return { ...position, [move[0]] : move.slice(1) }
}

// After the move, does the moved piece guard something, or is it guarded?
function keepsAGuard(position, move) {
  const after = applyMove(position, move)
  return guardings(after).some((pair) => pair.includes(move[0]))
}

// the moves ChessVis chooses from: those that keep a guard, else any
export function candidateMoves(position) {
  const all = possibleMoves(position)
  const good = all.filter((move) => keepsAGuard(position, move))
  return { all, good }
}

// The next move, chosen as ChessVis does: a piece at random among those
// with a move that keeps a guard, then one of its moves at random; if no
// piece has one, any move at random.
export function nextMove(position, random = Math.random) {
  const pick = (list) => list[Math.floor(random() * list.length)]
  const { all, good } = candidateMoves(position)
  if (good.length == 0)
    return pick(all)
  const piecesWithGood = PIECES.filter((piece) => good.some((move) => move[0] == piece))
  const piece = pick(piecesWithGood)
  return pick(good.filter((move) => move[0] == piece))
}

// A starting position: each piece on a random empty square of b2-g7, tried
// again from an empty board until at least one piece guards another.
// (ChessVis kept the pieces of a failed try on its board; this does not.)
export function startingPosition(random = Math.random) {
  for (;;) {
    const position = {}, used = new Set()
    for (const piece of ["B", "N", "R", "Q"]) {       // ChessVis's placing order
      let sq
      do
        sq = square(1 + Math.floor(random() * 6), 1 + Math.floor(random() * 6))
      while (used.has(sq))
      used.add(sq)
      position[piece] = sq
    }
    if (guardings(position).length > 0)
      return position
  }
}

// FEN board part of a position (white pieces), for the board component
export function positionFen(position) {
  const board = boardOf(position)
  const rows = []
  for (let r = 7; r >= 0; r--) {
    let row = "", empty = 0
    for (let f = 0; f < 8; f++)
      if (board[r][f] == null)
        empty++
      else {
        row += (empty ? empty : "") + board[r][f]
        empty = 0
      }
    rows.push(row + (empty ? empty : ""))
  }
  return rows.join("/")
}

// Compare an answer (pairs the player marked) with the position:
// missed = real guards not marked, wrong = marked but not guards.
export function checkAnswer(position, marked) {
  const real = new Set(guardings(position))
  const given = new Set(marked)
  return {
    missed : [...real].filter((pair) => !given.has(pair)).sort(),
    wrong : [...given].filter((pair) => !real.has(pair)).sort(),
  }
}
