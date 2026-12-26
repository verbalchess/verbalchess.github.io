// Who's Attacking Whom: the chess logic. The next step after Who's Guarding
// Whom (whoGuardsWhom.js): the same idea with an opponent on the board.
//
// Three white pieces and three black ones, a rook, knight and bishop each,
// start on random squares in b2-g7 with at least one attacking another. A
// piece "attacks" an enemy piece when it could capture it: a rook or bishop
// along an open line (any piece in the way blocks it), a knight by its jump.
// After each answer one piece moves, White and Black in turn. Nothing is
// ever captured, so all six stay on the board.
//
// A piece is "wR", "bN", ... A position is { wR: "b4", wN: "f6", ..., bB: "c7" }.
// An attack is a pair of pieces, "wRbB" = the white rook attacks the black
// bishop. A move is the piece and its new square, "wNe4".

export const KINDS = ["R", "N", "B"]                    // the order of the columns
export const KIND_NAMES = { R : "Rook", N : "Knight", B : "Bishop" }
export const COLORS = ["w", "b"]
export const COLOR_NAMES = { w : "White", b : "Black" }
export const PIECES = COLORS.flatMap((color) => KINDS.map((kind) => color + kind))
export const other = (color) => (color == "w") ? "b" : "w"

const FILES = "abcdefgh"
const square = (file, rank) => FILES[file] + (rank + 1)
const fileOf = (sq) => FILES.indexOf(sq[0])
const rankOf = (sq) => Number(sq[1]) - 1

// board[rank][file] = piece or null (rank 0 = the first rank)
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

// What one piece reaches: the empty squares it could move to, and the enemy
// pieces it attacks. Its own side's pieces block it and are not attacked.
function reach(piece, position, board) {
  const r0 = rankOf(position[piece]), f0 = fileOf(position[piece])
  const moves = [], attacks = []
  const look = (r, f) => {
    if (r < 0 || r > 7 || f < 0 || f > 7)
      return false
    if (board[r][f] == null) {
      moves.push(square(f, r))
      return true
    }
    if (board[r][f][0] != piece[0])
      attacks.push(board[r][f])
    return false
  }
  if (piece[1] == "N")
    for (const [dr, df] of KNIGHT_JUMPS)
      look(r0 + dr, f0 + df)
  else
    for (const [dr, df] of (piece[1] == "B") ? DIAGONALS : LINES)
      for (let r = r0 + dr, f = f0 + df; look(r, f); r += dr, f += df)
        ;
  return { moves, attacks }
}

// every attack in the position, as "wRbB" pairs, in a fixed order
export function attacks(position) {
  const board = boardOf(position)
  const pairs = []
  for (const piece of PIECES)
    for (const attacked of reach(piece, position, board).attacks)
      pairs.push(piece + attacked)
  return pairs.sort()
}

// every move one side can make, as "wNc5" (to an empty square: no captures)
export function possibleMoves(position, color) {
  const board = boardOf(position)
  const moves = []
  for (const piece of PIECES.filter((p) => p[0] == color))
    for (const to of reach(piece, position, board).moves)
      moves.push(piece + to)
  return moves
}

export const movedPiece = (move) => move.slice(0, 2)
export const movedTo = (move) => move.slice(2)

export function applyMove(position, move) {
  return { ...position, [movedPiece(move)] : movedTo(move) }
}

// After the move, does the moved piece attack something, or is it attacked?
function staysInTheFight(position, move) {
  const piece = movedPiece(move)
  return attacks(applyMove(position, move)).some((pair) => pair.slice(0, 2) == piece || pair.slice(2) == piece)
}

// The next move for a side, chosen as Who's Guarding Whom does: a piece at
// random among those with a move after which it attacks or is attacked, then
// one of those moves at random; if no piece has one, any move at random.
export function nextMove(position, color, random = Math.random) {
  const pick = (list) => list[Math.floor(random() * list.length)]
  const all = possibleMoves(position, color)
  const good = all.filter((move) => staysInTheFight(position, move))
  if (good.length == 0)
    return pick(all)
  const piece = pick([...new Set(good.map(movedPiece))])
  return pick(good.filter((move) => movedPiece(move) == piece))
}

// A starting position: each piece on a random empty square of b2-g7, tried
// again from an empty board until at least one piece attacks another.
export function startingPosition(random = Math.random) {
  for (;;) {
    const position = {}, used = new Set()
    for (const piece of PIECES) {
      let sq
      do
        sq = square(1 + Math.floor(random() * 6), 1 + Math.floor(random() * 6))
      while (used.has(sq))
      used.add(sq)
      position[piece] = sq
    }
    if (attacks(position).length > 0)
      return position
  }
}

// FEN board part of a position, for the board component
export function positionFen(position) {
  const board = boardOf(position)
  const rows = []
  for (let r = 7; r >= 0; r--) {
    let row = "", empty = 0
    for (let f = 0; f < 8; f++)
      if (board[r][f] == null)
        empty++
      else {
        const piece = board[r][f]
        row += (empty ? empty : "") + (piece[0] == "w" ? piece[1] : piece[1].toLowerCase())
        empty = 0
      }
    rows.push(row + (empty ? empty : ""))
  }
  return rows.join("/")
}

// Compare an answer (pairs the player marked) with the position:
// missed = real attacks not marked, wrong = marked but not attacks.
export function checkAnswer(position, marked) {
  const real = new Set(attacks(position))
  const given = new Set(marked)
  return {
    missed : [...real].filter((pair) => !given.has(pair)).sort(),
    wrong : [...given].filter((pair) => !real.has(pair)).sort(),
  }
}
