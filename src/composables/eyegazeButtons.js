// Eye gaze move buttons, from ChessVis (blindfoldSupport.js buildEyegazeButtons).
//
// Eye trackers such as the Tobii PCEye click wherever the player looks for long
// enough, so the 64 small squares of the board can't be used: staring at the
// board to think would make moves. Instead the legal moves are shown as at most
// 8 big buttons beside the board. Four groupings are tried in order and the
// first that gives 8 or fewer buttons is used:
//
//   1. one button per move (piece, from, to)        "Kb1 (c2b1)"
//   2. one per piece and the file it moves to        "e3 & e4 (e2)", "a3 - a6 (a2)"
//   3. one per piece (its from square)               "c4"
//   4. one per piece type                            "Knights"
//
// A button holding one move plays it; one holding several is opened, and the
// same grouping runs again on just those moves. A move takes 2 or 3 choices on
// average and almost always 3 or fewer; about 3% of positions have one that
// takes 4, never more (two rooks with many moves: Rooks, which rook, the file,
// the square). Blindfold boards group by the piece's file instead of its type (the
// pieces can't be told apart) and don't show the moves' names.
//
// moves: chess.js verbose moves, each with arrayIndex set to its index in the
// screen's availableMoves (what the board would report for that move).
// Returns rows of buttons: [[button, button], ...], a button being
// { piece, color, label, moves, single } (piece and color for its picture).

const TYPE_ORDER = { p : "a", r : "b", n : "c", b : "d", q : "e", k : "f" }      // the sort order
const TYPE_NAMES = { p : "Pawn", r : "Rook", n : "Knight", b : "Bishop", q : "Queen", k : "King" }

// ["a3","a4","a5","a6"] -> "a3 - a6" (a piece on that file can sit in the middle of the run)
function collapseToSquares(squares, fromSquare) {
  if (squares.length == 0) return ""
  if (squares.length == 1) return squares[0]
  if (squares.length == 2) return squares[0] + " & " + squares[1]
  const sameFile = (fromSquare[0] == squares[0][0])
  const first = Number(squares[0][1]), last = Number(squares[squares.length - 1][1])
  if (last - first + 1 == squares.length || (sameFile && last - first == squares.length))
    return squares[0] + " - " + squares[squares.length - 1]
  return squares.join(",")
}

const uniqueSorted = (list) => [...new Set(list)].sort()

// rows x columns for 1-8 buttons (from ChessVis calcButtonLayout)
const ROWS = [0, 1, 2, 2, 2, 3, 3, 4, 4]
const COLS = [0, 1, 1, 2, 2, 2, 2, 2, 2]
function layout(buttons) {
  const rows = []
  for (let r = 0, i = 0; r < ROWS[buttons.length]; r++) {
    const row = []
    for (let c = 0; c < COLS[buttons.length]; c++, i++)
      row.push(i < buttons.length ? buttons[i] : null)
    rows.push(row)
  }
  return rows
}

// translate: the app's translateEnglishWords, for the piece type names
export function buildEyegazeButtons(moves, blind = false, translate = (w) => w) {
  const groups = { type : new Map(), from : new Map(), toFile : new Map(), move : new Map() }
  const add = (map, key, move) => { if (!map.has(key)) map.set(key, []); map.get(key).push(move) }
  for (const move of moves) {
    if (move.promotion && move.promotion != "q")      // only queen promotions
      continue
    const group = blind ? move.from[0] : TYPE_ORDER[move.piece] + move.piece
    add(groups.type, group, move)
    add(groups.from, group + "," + move.from, move)
    add(groups.toFile, group + "," + move.from + "," + move.to[0], move)
    add(groups.move, group + "," + move.from + "," + move.to, move)
  }
  const sorted = (map) => [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  const name = (move) => blind ? "" : move.san
  const oneMove = (move) => (name(move) + " (" + move.from + move.to + ")").trim()
  const button = (list, label) => ({ piece : list[0].piece, color : list[0].color, label, moves : list, single : list.length == 1 })

  // 1. every move gets a button
  if (groups.move.size <= 8)
    return layout(sorted(groups.move).map(([, list]) => button(list, oneMove(list[0]))))

  // 2. a button per piece and the file it goes to
  if (groups.toFile.size <= 8)
    return layout(sorted(groups.toFile).map(([, list]) => button(list, list.length == 1 ? oneMove(list[0])
      : collapseToSquares(uniqueSorted(list.map((m) => m.to)), list[0].from) + "  (" + list[0].from + ")")))

  // 3. a button per piece
  if (groups.from.size <= 8)
    return layout(sorted(groups.from).map(([, list]) => button(list, list.length == 1 ? oneMove(list[0]) : list[0].from)))

  // 4. a button per piece type (blindfold: per file)
  return layout(sorted(groups.type).map(([key, list]) => {
    if (list.length == 1)
      return button(list, oneMove(list[0]))
    if (blind)
      return button(list, key)                          // the file letter
    const several = uniqueSorted(list.map((m) => m.from)).length > 1
    return button(list, translate(TYPE_NAMES[list[0].piece] + (several ? "s" : "")))
  }))
}
