// Move Following, from ChessVis: a position is shown, then the next few moves
// are given (shown and read aloud) without the board changing; the player
// follows them in their head and updates the board to match.
//
// Three sources:
//   beginning  real games from the start      public/move_games/<1..10>.json
//   random     a random place in a real game  public/move_random/<pieces>.json
//   specific   made-up games with the pieces the player chooses (no kings,
//              no pawns, no captures): specificPiecesGame below, ported from
//              ChessVis's internal/build_randoms.php
// (the two files come from cli_export_visualization.php in server_side_programs)
//
// Every source becomes { start, steps, firstNumber }: start is a position
// (see boardRebuild.js), each step is one half-move
// { san, piece, colour, position } with the position after it.

import { Chess } from 'chess.js'
import { fenToPosition } from '@/composables/boardRebuild.js'
import { buildVerbalSan } from '@/composables/blindfoldSupport.js'
import { translateEnglishWords } from '@/composables/translation'

export const SPECIFIC_PIECES = ["b", "n", "r", "q"]
export const MAX_SPECIFIC = 4
const SPECIFIC_MOVES = 200          // move pairs, as ChessVis

// a real game, from its start FEN (or the normal start) and its moves "e4 e5 Nf3 ..."
export function realGame(sans, fen) {
  const chess = fen ? new Chess(fullFen(fen)) : new Chess()
  const start = fenToPosition(chess.fen())
  const steps = []
  for (const san of sans.split(" ").filter((s) => s != "")) {
    let move
    try {
      move = chess.move(san)
    } catch (error) {
      break                         // keep what was legal
    }
    steps.push({ san : move.san, piece : move.piece, colour : move.color, promotion : move.promotion || "",
                 position : fenToPosition(move.after) })
  }
  // the export's positions don't carry the game's move number, so those count from 1
  return { start, steps, firstNumber : 1 }
}

// "board w KQkq -" (the export leaves out the move counters)
function fullFen(fen) {
  const parts = fen.trim().split(/\s+/)
  const defaults = ["", "w", "-", "-", "0", "1"]
  while (parts.length < 6)
    parts.push(defaults[parts.length])
  return parts.join(" ")
}

// ---- Specific Pieces
// counts: { w : { b, n, r, q }, b : { b, n, r, q } }, 0..4 each. The pieces go
// anywhere on the board; then White and Black take turns moving one piece to
// an empty square, at random. As in ChessVis, a move that two pieces of the same
// kind could make is avoided (so "Nd4" always says which knight), a side with
// no pieces gets a knight, and the game ends when the side to move can't move.
export function specificPiecesGame(counts, random = Math.random) {
  const pick = (n) => Math.floor(random() * n)
  const board = new Array(64).fill(null)          // index = rank * 8 + file (rank 0 = rank 1)
  const sides = { w : [], b : [] }
  for (const colour of ["w", "b"]) {
    const c = { ...counts[colour] }
    if (SPECIFIC_PIECES.every((p) => !c[p]))
      c.n = 1
    // the PHP order: bishops, knights, rooks, queens
    for (const type of SPECIFIC_PIECES)
      for (let i = 0; i < (c[type] || 0); i++) {
        if (sides.w.length + sides.b.length >= 64)
          break
        let square
        do { square = pick(64) } while (board[square])
        const piece = { colour, type, square }
        board[square] = piece
        sides[colour].push(piece)
      }
  }
  const snapshot = () => {
    const position = {}
    board.forEach((piece, square) => {
      if (piece)
        position["abcdefgh"[square % 8] + (Math.floor(square / 8) + 1)] = piece.colour + piece.type
    })
    return position
  }
  const start = snapshot()
  const steps = []

  for (let pair = 0; pair < SPECIFIC_MOVES; pair++) {
    for (const colour of ["w", "b"]) {
      // every move of every piece, and how many pieces of a kind reach each square
      const reach = { b : {}, n : {}, r : {}, q : {} }
      const movesOf = sides[colour].map((piece) => {
        const targets = targetsFor(piece, board)
        for (const t of targets)
          reach[piece.type][t] = (reach[piece.type][t] || 0) + 1
        return targets
      })
      // one unambiguous move per piece, then one of those pieces
      let choices = []
      sides[colour].forEach((piece, i) => {
        const clear = movesOf[i].filter((t) => reach[piece.type][t] < 2)
        if (clear.length)
          choices.push({ piece, to : clear[pick(clear.length)] })
      })
      if (choices.length == 0)
        sides[colour].forEach((piece, i) => movesOf[i].forEach((to) => choices.push({ piece, to })))
      if (choices.length == 0)
        return { start, steps, firstNumber : 1 }
      const { piece, to } = choices[pick(choices.length)]
      board[piece.square] = null
      board[to] = piece
      piece.square = to
      steps.push({ san : piece.type.toUpperCase() + "abcdefgh"[to % 8] + (Math.floor(to / 8) + 1),
                   piece : piece.type, colour, promotion : "", position : snapshot() })
    }
  }
  return { start, steps, firstNumber : 1 }
}

const LINES = { b : [[1, 1], [1, -1], [-1, 1], [-1, -1]], r : [[1, 0], [-1, 0], [0, 1], [0, -1]] }
LINES.q = [...LINES.b, ...LINES.r]
const KNIGHT = [[2, 1], [1, 2], [-1, 2], [-2, 1], [-2, -1], [-1, -2], [1, -2], [2, -1]]

// empty squares the piece can move to
function targetsFor(piece, board) {
  const rank = Math.floor(piece.square / 8), file = piece.square % 8
  const targets = []
  const inside = (r, f) => r >= 0 && r < 8 && f >= 0 && f < 8
  if (piece.type == "n") {
    for (const [dr, df] of KNIGHT)
      if (inside(rank + dr, file + df) && !board[(rank + dr) * 8 + file + df])
        targets.push((rank + dr) * 8 + file + df)
    return targets
  }
  for (const [dr, df] of LINES[piece.type])
    for (let r = rank + dr, f = file + df; inside(r, f) && !board[r * 8 + f]; r += dr, f += df)
      targets.push(r * 8 + f)
  return targets
}

// ---- showing and saying the moves
// steps[from .. from + count) as "12. Nf3 Nc6 13. d4", numbered from the game's first move
export function movesText(game, from, count) {
  let text = ""
  for (let i = from; i < Math.min(from + count, game.steps.length); i++) {
    const number = game.firstNumber + Math.floor(i / 2)
    if (i % 2 == 0)
      text += (text ? " " : "") + number + ". "
    else if (i == from)
      text += number + "... "
    else
      text += " "
    text += game.steps[i].san
  }
  return text
}

// the same, for speaking: "move 12, white: knight to f three, black: ..."
export function movesWords(game, from, count, fileWords) {
  const said = []
  for (let i = from; i < Math.min(from + count, game.steps.length); i++) {
    const step = game.steps[i]
    const number = game.firstNumber + Math.floor(i / 2)
    const who = translateEnglishWords(step.colour == "w" ? "white" : "black")
    const prefix = (i % 2 == 0 || i == from) ? translateEnglishWords("move") + " " + number + ", " : ""
    said.push(prefix + who + ": " + buildVerbalSan(step, fileWords))   // tabs kept: the clips' pieces
  }
  return said.join(". ") + "."
}
