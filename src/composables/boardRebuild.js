// Rebuilding a position: shared by the Visualization exercises that ask the
// player to put pieces back on an empty board (Static Board, Move Following).
//
// A position here is { "g6": "wk", "f6": "bp", ... }: square -> cm-chessboard
// piece code (colour letter + piece letter, lower case).

import { fileFromWord, rankFromWord, wordToSayForColumn } from '@/composables/parsePlay.js'
import { toRankWord, columnToNumber } from '@/composables/blindfoldSupport.js'
import { translateEnglishWords } from '@/composables/translation'

const FILES = "abcdefgh"
export const PIECE_ORDER = ["k", "q", "r", "b", "n", "p"]
const PIECE_NAME = { k : "king", q : "queen", r : "rook", b : "bishop", n : "knight", p : "pawn" }
const PIECE_PLURAL = { k : "kings", q : "queens", r : "rooks", b : "bishops", n : "knights", p : "pawns" }
const PIECE_FROM_WORD = { king : "k", queen : "q", rook : "r", bishop : "b", knight : "n", pawn : "p",
                          kings : "k", queens : "q", rooks : "r", bishops : "b", knights : "n", pawns : "p" }

// "6k1/8/..." (the board part of a FEN) -> { square: piece }
export function fenToPosition(fen) {
  const position = {}
  fen.split(" ")[0].split("/").forEach((row, r) => {
    let f = 0
    for (const ch of row) {
      if (/[1-8]/.test(ch))
        f += Number(ch)
      else {
        position[FILES[f] + (8 - r)] = ((ch == ch.toUpperCase()) ? "w" : "b") + ch.toLowerCase()
        f++
      }
    }
  })
  return position
}

export function positionToFen(position) {
  const rows = []
  for (let rank = 8; rank >= 1; rank--) {
    let row = "", empty = 0
    for (const file of FILES) {
      const piece = position[file + rank]
      if (!piece)
        empty++
      else {
        row += (empty || "") + ((piece[0] == "w") ? piece[1].toUpperCase() : piece[1])
        empty = 0
      }
    }
    rows.push(row + (empty || ""))
  }
  return rows.join("/")
}

const squareOrder = (a, b) => (a[1] - b[1]) || a.charCodeAt(0) - b.charCodeAt(0)

// The rebuild against the original, square by square.
//   correct  right piece on the square
//   missing  a piece the player left out          { square, piece }
//   wrong    a different piece on that square       { square, piece (right one), given }
//   extra    a piece where there was none           { square, given }
export function comparePositions(original, rebuilt) {
  const result = { correct : [], missing : [], wrong : [], extra : [] }
  const squares = new Set([...Object.keys(original), ...Object.keys(rebuilt)])
  for (const square of [...squares].sort(squareOrder)) {
    const piece = original[square], given = rebuilt[square]
    if (piece && given == piece)
      result.correct.push(square)
    else if (piece && !given)
      result.missing.push({ square, piece })
    else if (piece && given)
      result.wrong.push({ square, piece, given })
    else
      result.extra.push({ square, given })
  }
  return result
}

// ---- saying it

export function squareWords(square, fileWords) {
  return translateEnglishWords(wordToSayForColumn(columnToNumber(square[0]), fileWords)) + " " +
         translateEnglishWords(toRankWord(square[1]))
}

// A sentence with squares and files in it, as the voice says it: with file words
// chosen in Board Preferences, "rook d8" is "rook delta eight" and "the h file" is
// "the hotel file". With letters it's left as it is. ("a pawn" is any pawn: only
// "the a pawn" or "his a pawn" is the one on the a file.)
export function sentenceWords(text, fileWords) {
  if (!text || (fileWords != "words" && fileWords != "names"))
    return text
  const file = (letter) => translateEnglishWords(wordToSayForColumn(columnToNumber(letter), fileWords))
  return text.replace(/\b[a-h][1-8]\b/g, (square) => squareWords(square, fileWords))
             .replace(/\b([b-h])(?=[- ](?:file|pawn)s?\b)/g, (letter) => file(letter))
             .replace(/\b((?:the|your|his) )a(?=[- ](?:file|pawn)s?\b)/gi, (all, the) => the + file("a"))
}

export function pieceWords(piece, withColour = true) {
  return (withColour ? translateEnglishWords(piece[0] == "w" ? "white" : "black") + " " : "") +
         translateEnglishWords(PIECE_NAME[piece[1]])
}

// "White: king g six, rook d six, pawn h three. Black: king e eight,
// pawns f six, g five, h four." (screen: say == false gives "g6")
export function positionWords(position, fileWords, say = true) {
  const sq = (square) => say ? squareWords(square, fileWords) : square
  const parts = []
  for (const colour of ["w", "b"]) {
    const groups = []
    for (const type of PIECE_ORDER) {
      const squares = Object.keys(position).filter((s) => position[s] == colour + type).sort(squareOrder)
      if (squares.length)
        groups.push(translateEnglishWords(squares.length > 1 ? PIECE_PLURAL[type] : PIECE_NAME[type]) + " " +
                    squares.map(sq).join(", "))
    }
    if (groups.length)
      parts.push(translateEnglishWords(colour == "w" ? "White" : "Black") + ": " + groups.join(", "))
  }
  return parts.length ? parts.join(". ") + "." : translateEnglishWords("Empty board") + "."
}

// ---- hearing it

export const PLACE_WORD_LIST = "white black king queen rook bishop knight pawn remove clear take off to"

// "white rook f one", "black pawns h seven g six", "rook a one" (the colour
// said last), "remove g two", "take off g two", "g one to f three" (moves
// whatever is on g1; "knight g one to f three" too). Returns the actions in order:
//   { place : "wr", square : "f1" }  or  { remove : true, square : "g2" }  or
//   { move : true, from : "g1", square : "f3" }
// colour = the colour to use when none is said (the caller remembers it).
export function parsePlacement(words, colour = "w") {
  const actions = []
  let piece = null, removing = false
  for (let i = 0; i < words.length; i++) {
    const word = words[i]
    if (word == "white" || word == "black") {
      colour = word[0]
      if (piece)
        piece = colour + piece[1]
      continue
    }
    if (PIECE_FROM_WORD[word]) {
      piece = colour + PIECE_FROM_WORD[word]
      removing = false
      continue
    }
    if (word == "remove" || word == "clear" || (word == "take" && words[i + 1] == "off")) {
      removing = true
      piece = null
      if (word == "take")
        i++
      continue
    }
    const file = fileFromWord(word)
    if (file) {
      const rank = rankFromWord(words[i + 1] || "")
      if (!rank)
        continue
      i++
      // "<square> to <square>": a move
      const toFile = (words[i + 1] == "to") ? fileFromWord(words[i + 2] || "") : ""
      const toRank = toFile ? rankFromWord(words[i + 3] || "") : ""
      if (toFile && toRank) {
        actions.push({ move : true, from : file + rank, square : toFile + toRank })
        i += 3
        continue
      }
      if (removing)
        actions.push({ remove : true, square : file + rank })
      else if (piece)
        actions.push({ place : piece, square : file + rank })
    }
  }
  return { actions, colour }
}
