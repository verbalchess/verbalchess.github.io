// analyzeBoard: what's going on in a chess position, in plain facts.
//
// One function, analyzeBoard(fen), answers the questions every training
// exercise, game review and coach-mode prompt is built on: who attacks and
// defends each piece (x-rays included), who wins the exchange on a square,
// which pieces hang, pins and skewers, overworked defenders, trapped pieces,
// each king's escape squares and back rank, open lines, outposts, and each
// side's checks, captures and threats. See "Verbal Chess training design"
// (the board-analysis library).
//
// It is used in two places and must give the same answers in both:
//   the app      import { analyzeBoard } from '@/composables/analyzeBoard.js'
//   the batch    scripts/analyze-board-server.mjs runs it for Python
//                (scripts/analyze_board.py), as the scripts run Stockfish
// So it has no imports: no Vue, no chess.js (whose move list takes about
// 1.5 ms a position, too slow for millions of positions). It carries its own
// small move generator, checked against python-chess by
// scripts/test-analyze-board.mjs.
//
// Squares are names ("e4"), pieces are color + letter ("wN", "bQ"), moves are
// SAN ("Nxe5+") with from/to squares. Values: pawn 1, knight 3, bishop 3,
// rook 5, queen 9.

export const VALUE = { P : 1, N : 3, B : 3, R : 5, Q : 9, K : 100 }

const FILES = "abcdefgh"
export const squareName = (sq) => FILES[sq & 7] + ((sq >> 3) + 1)
export const squareIndex = (name) => (name.charCodeAt(1) - 49) * 8 + (name.charCodeAt(0) - 97)
const fileOf = (sq) => sq & 7
const rankOf = (sq) => sq >> 3
const colorOf = (p) => (p == p.toUpperCase()) ? "w" : "b"
const typeOf = (p) => p.toUpperCase()
const pieceName = (p) => colorOf(p) + typeOf(p)
const other = (c) => (c == "w") ? "b" : "w"

// ---------------------------------------------------------------- geometry

const ROOK_DIRS = [[0, 1], [0, -1], [1, 0], [-1, 0]]
const BISHOP_DIRS = [[1, 1], [1, -1], [-1, 1], [-1, -1]]
const KNIGHT_JUMPS = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]
const KING_STEPS = [...ROOK_DIRS, ...BISHOP_DIRS]

function targets(steps) {
  const all = []
  for (let sq = 0; sq < 64; sq++) {
    const list = []
    for (const [df, dr] of steps) {
      const f = fileOf(sq) + df, r = rankOf(sq) + dr
      if (f >= 0 && f < 8 && r >= 0 && r < 8)
        list.push(r * 8 + f)
    }
    all.push(list)
  }
  return all
}
const KNIGHT_TARGETS = targets(KNIGHT_JUMPS)
const KING_TARGETS = targets(KING_STEPS)

// RAYS[sq][d] = the squares from sq outward in direction d (0-3 rook, 4-7 bishop)
const ALL_DIRS = [...ROOK_DIRS, ...BISHOP_DIRS]
const RAYS = []
for (let sq = 0; sq < 64; sq++) {
  RAYS.push(ALL_DIRS.map(([df, dr]) => {
    const ray = []
    for (let f = fileOf(sq) + df, r = rankOf(sq) + dr; f >= 0 && f < 8 && r >= 0 && r < 8; f += df, r += dr)
      ray.push(r * 8 + f)
    return ray
  }))
}
const isRookDir = (d) => d < 4
const slidesAlong = (type, d) => type == "Q" || (type == "R" && isRookDir(d)) || (type == "B" && !isRookDir(d))

// ---------------------------------------------------------------- FEN

export function parseFen(fen) {
  const [placement, turn = "w", castling = "-", ep = "-"] = fen.trim().split(/\s+/)
  const board = new Array(64).fill(null)
  const rows = placement.split("/")
  if (rows.length != 8)
    throw new Error("bad FEN: " + fen)
  rows.forEach((row, i) => {
    let f = 0
    for (const ch of row) {
      if (ch >= "1" && ch <= "8")
        f += Number(ch)
      else
        board[(7 - i) * 8 + f++] = ch
    }
  })
  return { board, turn, castling : (castling == "-") ? "" : castling, ep : (ep == "-") ? null : squareIndex(ep) }
}

// ---------------------------------------------------------------- attacks

// Squares of `color` pieces that attack sq on this board (a pawn attacks
// diagonally, a king its neighbours, sliders up to the first piece).
export function attackersOf(board, sq, color) {
  const found = []
  const f = fileOf(sq), r = rankOf(sq)
  // pawns: a white pawn on (f±1, r-1) attacks sq; a black one on (f±1, r+1)
  const pr = (color == "w") ? r - 1 : r + 1
  const pawn = (color == "w") ? "P" : "p"
  if (pr >= 0 && pr < 8)
    for (const pf of [f - 1, f + 1])
      if (pf >= 0 && pf < 8 && board[pr * 8 + pf] == pawn)
        found.push(pr * 8 + pf)
  const knight = (color == "w") ? "N" : "n", king = (color == "w") ? "K" : "k"
  for (const t of KNIGHT_TARGETS[sq])
    if (board[t] == knight)
      found.push(t)
  for (const t of KING_TARGETS[sq])
    if (board[t] == king)
      found.push(t)
  for (let d = 0; d < 8; d++)
    for (const t of RAYS[sq][d]) {
      const p = board[t]
      if (p == null)
        continue
      if (colorOf(p) == color && slidesAlong(typeOf(p), d))
        found.push(t)
      break
    }
  return found
}

export function isAttacked(board, sq, color) {
  return attackersOf(board, sq, color).length > 0
}

// Squares a piece on sq attacks (or defends): where it could capture.
function attacksFrom(board, sq) {
  const p = board[sq], type = typeOf(p)
  if (type == "P") {
    const r = rankOf(sq) + ((colorOf(p) == "w") ? 1 : -1)
    if (r < 0 || r > 7)
      return []
    return [fileOf(sq) - 1, fileOf(sq) + 1].filter((f) => f >= 0 && f < 8).map((f) => r * 8 + f)
  }
  if (type == "N")
    return KNIGHT_TARGETS[sq]
  if (type == "K")
    return KING_TARGETS[sq]
  const list = []
  for (let d = 0; d < 8; d++) {
    if (!slidesAlong(type, d))
      continue
    for (const t of RAYS[sq][d]) {
      list.push(t)
      if (board[t] != null)
        break
    }
  }
  return list
}

// x-ray: pieces lined up behind an attacker on the same line, that join in
// once the pieces in front of them have captured (a rook behind a rook, a
// queen behind a bishop).
function xrayAttackersOf(board, sq, color) {
  const found = []
  for (let d = 0; d < 8; d++) {
    let seenOwnSlider = false
    for (const t of RAYS[sq][d]) {
      const p = board[t]
      if (p == null)
        continue
      if (colorOf(p) != color)
        break
      const type = typeOf(p)
      const pawnInFront = !seenOwnSlider && type == "P" && !isRookDir(d) && t == RAYS[sq][d][0] &&
        ((color == "w") ? rankOf(t) < rankOf(sq) : rankOf(t) > rankOf(sq))
      if (slidesAlong(type, d) || pawnInFront) {
        if (seenOwnSlider)
          found.push(t)
        seenOwnSlider = true
        continue
      }
      break
    }
  }
  return found
}

// ---------------------------------------------------------------- exchanges

// Static exchange: what `side` wins by starting captures on sq, each side
// capturing with its least valuable piece and free to stop when going on
// would lose. x-rays join in as the pieces in front of them are used. When
// two pieces of the same value could capture (two rooks, a queen on either
// side), each is tried and the better one kept: one may open a line the
// other doesn't. 0 when side has no capture there or capturing doesn't pay.
// Pins are not considered.
export function exchange(board, sq, side) {
  if (board[sq] == null || colorOf(board[sq]) == side)
    return 0
  return exchangeFrom(board, sq, side, VALUE[typeOf(board[sq])])
}

// mover may capture what stands on sq (worth `worth`), or stop (0)
function exchangeFrom(board, sq, mover, worth) {
  const attackers = attackersOf(board, sq, mover)
  if (attackers.length == 0)
    return 0
  const least = Math.min(...attackers.map((s) => VALUE[typeOf(board[s])]))
  let best = 0
  for (const from of attackers) {
    if (VALUE[typeOf(board[from])] != least)
      continue
    // the king can't capture a piece that is still defended
    if (least == VALUE.K && isAttacked(board, sq, other(mover)))
      continue
    const after = board.slice()
    after[sq] = after[from]; after[from] = null
    best = Math.max(best, worth - exchangeFrom(after, sq, other(mover), least))
  }
  return best
}

// ---------------------------------------------------------------- moves

const PROMOTIONS = ["Q", "R", "B", "N"]

function kingSquare(board, color) {
  const k = (color == "w") ? "K" : "k"
  return board.indexOf(k)
}

// Pseudo-legal moves for the side to move: { from, to, promotion?, ep?, castle? }
function pseudoMoves(pos) {
  const { board, turn } = pos
  const moves = []
  for (let sq = 0; sq < 64; sq++) {
    const p = board[sq]
    if (p == null || colorOf(p) != turn)
      continue
    const type = typeOf(p)
    if (type == "P") {
      const dir = (turn == "w") ? 8 : -8
      const startRank = (turn == "w") ? 1 : 6, lastRank = (turn == "w") ? 7 : 0
      const add = (to, extra = {}) => {
        if (rankOf(to) == lastRank)
          for (const promotion of PROMOTIONS)
            moves.push({ from : sq, to, promotion, ...extra })
        else
          moves.push({ from : sq, to, ...extra })
      }
      const one = sq + dir
      if (one >= 0 && one < 64 && board[one] == null) {
        add(one)
        const two = one + dir
        if (rankOf(sq) == startRank && board[two] == null)
          moves.push({ from : sq, to : two })
      }
      for (const to of attacksFrom(board, sq)) {
        if (board[to] != null && colorOf(board[to]) != turn)
          add(to)
        else if (to === pos.ep)
          moves.push({ from : sq, to, ep : true })
      }
      continue
    }
    for (const to of attacksFrom(board, sq))
      if (board[to] == null || colorOf(board[to]) != turn)
        moves.push({ from : sq, to })
    if (type == "K")
      castleMoves(pos, sq, moves)
  }
  return moves
}

function castleMoves(pos, sq, moves) {
  const { board, turn, castling } = pos
  const home = (turn == "w") ? 4 : 60
  if (sq != home || isAttacked(board, home, other(turn)))
    return
  const rook = (turn == "w") ? "R" : "r"
  const sides = (turn == "w") ? [["K", 7, [5, 6], [5, 6]], ["Q", 0, [3, 2], [1, 2, 3]]]
                              : [["k", 63, [61, 62], [61, 62]], ["q", 56, [59, 58], [57, 58, 59]]]
  for (const [right, rookSq, path, empty] of sides) {
    if (!castling.includes(right) || board[rookSq] != rook)
      continue
    if (empty.some((s) => board[s] != null))
      continue
    if (path.some((s) => isAttacked(board, s, other(turn))))
      continue
    moves.push({ from : sq, to : path[1], castle : (rookSq > sq) ? "K" : "Q" })
  }
}

// The position after a move (a new object; pos is unchanged).
export function makeMove(pos, m) {
  const board = pos.board.slice()
  const p = board[m.from]
  board[m.to] = m.promotion ? ((pos.turn == "w") ? m.promotion : m.promotion.toLowerCase()) : p
  board[m.from] = null
  if (m.ep)
    board[m.to + ((pos.turn == "w") ? -8 : 8)] = null
  if (m.castle) {
    const [rf, rt] = (m.to > m.from) ? [m.from + 3, m.from + 1] : [m.from - 4, m.from - 1]
    board[rt] = board[rf]; board[rf] = null
  }
  let castling = pos.castling
  const touch = (sq) => {
    if (sq == 4) castling = castling.replace(/[KQ]/g, "")
    if (sq == 60) castling = castling.replace(/[kq]/g, "")
    if (sq == 0) castling = castling.replace("Q", "")
    if (sq == 7) castling = castling.replace("K", "")
    if (sq == 56) castling = castling.replace("q", "")
    if (sq == 63) castling = castling.replace("k", "")
  }
  touch(m.from); touch(m.to)
  let ep = null
  if (typeOf(p) == "P" && Math.abs(m.to - m.from) == 16)
    ep = (m.from + m.to) / 2
  return { board, turn : other(pos.turn), castling, ep }
}

export function inCheck(pos, color = pos.turn) {
  const k = kingSquare(pos.board, color)
  return k >= 0 && isAttacked(pos.board, k, other(color))
}

export function legalMoves(pos) {
  return pseudoMoves(pos).filter((m) => !inCheck(makeMove(pos, m), pos.turn))
}

function hasLegalMove(pos) {
  for (const m of pseudoMoves(pos))
    if (!inCheck(makeMove(pos, m), pos.turn))
      return true
  return false
}

// SAN for a legal move in pos ("Nbd7", "exd5", "e8=Q+", "O-O#")
export function san(pos, m, legal = null) {
  const after = makeMove(pos, m)
  let suffix = ""
  if (inCheck(after))
    suffix = hasLegalMove(after) ? "+" : "#"
  if (m.castle)
    return ((m.castle == "K") ? "O-O" : "O-O-O") + suffix
  const p = pos.board[m.from], type = typeOf(p)
  const capture = pos.board[m.to] != null || m.ep
  if (type == "P") {
    const s = (capture ? FILES[fileOf(m.from)] + "x" : "") + squareName(m.to) + (m.promotion ? "=" + m.promotion : "")
    return s + suffix
  }
  let disambiguation = ""
  const rivals = (legal || legalMoves(pos)).filter((o) => o.to == m.to && o.from != m.from && pos.board[o.from] == p)
  if (rivals.length > 0) {
    const sameFile = rivals.some((o) => fileOf(o.from) == fileOf(m.from))
    const sameRank = rivals.some((o) => rankOf(o.from) == rankOf(m.from))
    if (!sameFile)
      disambiguation = FILES[fileOf(m.from)]
    else if (!sameRank)
      disambiguation = String(rankOf(m.from) + 1)
    else
      disambiguation = squareName(m.from)
  }
  return type + disambiguation + (capture ? "x" : "") + squareName(m.to) + suffix
}

// ---------------------------------------------------------------- pieces

// Is a piece of `color` safe standing on sq (on this board)?
function safeOn(board, sq, color) {
  return exchange(board, sq, other(color)) <= 0
}

function pieceFacts(board, sq) {
  const p = board[sq], color = colorOf(p), them = other(color)
  const attackers = attackersOf(board, sq, them)
  const defenders = attackersOf(board, sq, color)
  const lost = (typeOf(p) == "K") ? 0 : exchange(board, sq, them)
  return {
    square : squareName(sq),
    piece : pieceName(p),
    attackers : attackers.map(squareName),
    defenders : defenders.map(squareName),
    xrayAttackers : xrayAttackersOf(board, sq, them).map(squareName),
    xrayDefenders : xrayAttackersOf(board, sq, color).map(squareName),
    hanging : lost > 0,          // the other side wins material by capturing here
    loses : lost,                // how much (exchange value)
  }
}

// Pins and skewers: a slider, then an enemy piece, then another enemy piece
// on the same line. A pin when the front piece is worth less than the one
// behind (absolute when that's the king), a skewer when it's worth more.
function linesThrough(board) {
  const pins = [], skewers = []
  for (let sq = 0; sq < 64; sq++) {
    const p = board[sq]
    if (p == null || !"QRB".includes(typeOf(p)))
      continue
    const color = colorOf(p)
    for (let d = 0; d < 8; d++) {
      if (!slidesAlong(typeOf(p), d))
        continue
      let front = null
      for (const t of RAYS[sq][d]) {
        const q = board[t]
        if (q == null)
          continue
        if (colorOf(q) == color)
          break
        if (front == null) {
          front = t
          continue
        }
        const fv = VALUE[typeOf(board[front])], bv = VALUE[typeOf(q)]
        const entry = { by : squareName(sq), front : squareName(front), behind : squareName(t),
                        frontPiece : pieceName(board[front]), behindPiece : pieceName(q) }
        if (fv < bv)
          pins.push({ ...entry, absolute : typeOf(q) == "K", behindDefended : isAttacked(board, t, colorOf(q)) })
        else if (fv > bv && typeOf(q) != "P")
          skewers.push({ ...entry, behindDefended : isAttacked(board, t, colorOf(q)) })
        break
      }
    }
  }
  return { pins, skewers }
}

// A defender with two or more jobs: without it, two or more of its side's
// pieces that are attacked would be lost.
function overworkedPieces(board, color) {
  const jobs = new Map()
  for (let sq = 0; sq < 64; sq++) {
    const p = board[sq]
    if (p == null || colorOf(p) != color || typeOf(p) == "K")
      continue
    if (!isAttacked(board, sq, other(color)) || exchange(board, sq, other(color)) > 0)
      continue           // not attacked, or already lost: not this defender's job
    for (const d of attackersOf(board, sq, color)) {
      const without = board.slice(); without[d] = null
      if (exchange(without, sq, other(color)) > 0) {
        if (!jobs.has(d))
          jobs.set(d, [])
        jobs.get(d).push(squareName(sq))
      }
    }
  }
  return [...jobs].filter(([, guards]) => guards.length >= 2)
                  .map(([d, guards]) => ({ square : squareName(d), piece : pieceName(board[d]), guards }))
}

// Pieces (not pawns or kings) that can move but have no safe square to go
// to. "trapped" when they are also lost where they stand; otherwise boxed
// in, a warning (a bishop shut in by pawns). A piece that simply can't move
// yet, as at the start, isn't listed.
function trappedPieces(pos, color) {
  const { board } = pos
  const found = []
  const asMover = { ...pos, turn : color, ep : null }
  const moves = pseudoMoves(asMover)
  for (let sq = 0; sq < 64; sq++) {
    const p = board[sq]
    if (p == null || colorOf(p) != color || !"NBRQ".includes(typeOf(p)))
      continue
    let canMove = false, safe = false
    for (const m of moves) {
      if (m.from != sq)
        continue
      const after = makeMove(asMover, m)
      if (inCheck(after, color))
        continue
      canMove = true
      const won = board[m.to] ? VALUE[typeOf(board[m.to])] : 0
      if (won - exchange(after.board, m.to, other(color)) >= 0) {
        safe = true
        break
      }
    }
    const lost = exchange(board, sq, other(color))
    if (safe || (!canMove && lost == 0))
      continue
    found.push({ square : squareName(sq), piece : pieceName(p), trapped : lost > 0, loses : lost })
  }
  return found
}

// ---------------------------------------------------------------- kings

function kingFacts(pos, color) {
  const { board } = pos
  const k = kingSquare(board, color)
  if (k < 0)
    return null
  const them = other(color)
  const without = board.slice(); without[k] = null
  const escapes = KING_TARGETS[k].filter((t) => (board[t] == null || colorOf(board[t]) != color) && !isAttacked(without, t, them))
  const backRank = (color == "w") ? 0 : 7
  const heavy = board.some((p) => p != null && colorOf(p) == them && "QR".includes(typeOf(p)))
  const onBackRank = rankOf(k) == backRank
  // the back rank is open when a rook or queen could land on it beside the
  // king's line: an empty square along the rank before the first piece
  let rankOpen = false
  for (const step of [-1, 1])
    for (let f = fileOf(k) + step; f >= 0 && f < 8; f += step) {
      if (board[backRank * 8 + f] != null)
        break
      rankOpen = true
    }
  const forward = (color == "w") ? 1 : -1
  const pawn = (color == "w") ? "P" : "p"
  let shelter = 0
  for (let f = fileOf(k) - 1; f <= fileOf(k) + 1; f++)
    for (const r of [rankOf(k) + forward, rankOf(k) + 2 * forward])
      if (f >= 0 && f < 8 && r >= 0 && r < 8 && board[r * 8 + f] == pawn)
        shelter++
  const backRankWeak = onBackRank && rankOpen && heavy && !escapes.some((t) => rankOf(t) != backRank)
  // a weak back rank only matters once a rook or queen already reaches it
  let backRankReached = false
  if (backRankWeak)
    for (let f = 0; f < 8 && !backRankReached; f++)
      backRankReached = attackersOf(board, backRank * 8 + f, them).some((a) => "QR".includes(typeOf(board[a])))
  const zone = [k, ...KING_TARGETS[k]]
  const zoneAttackers = new Set()
  for (const z of zone)
    for (const a of attackersOf(board, z, them))
      zoneAttackers.add(a)
  return {
    square : squareName(k),
    inCheck : isAttacked(board, k, them),
    checkers : attackersOf(board, k, them).map(squareName),
    escapeSquares : escapes.map(squareName),
    // on its back rank, which is open, nowhere to go off it, and the other
    // side has a rook or queen
    backRankWeak,
    // weak, and an enemy rook or queen already attacks a square on that rank
    backRankReached,
    shelterPawns : shelter,
    zoneAttackers : [...zoneAttackers].map(squareName),
  }
}

// ---------------------------------------------------------------- lines

function lineFacts(board) {
  const openFiles = [], halfOpen = { w : [], b : [] }
  for (let f = 0; f < 8; f++) {
    let white = false, black = false
    for (let r = 0; r < 8; r++) {
      if (board[r * 8 + f] == "P") white = true
      if (board[r * 8 + f] == "p") black = true
    }
    if (!white && !black)
      openFiles.push(FILES[f])
    else if (!white)
      halfOpen.w.push(FILES[f])
    else if (!black)
      halfOpen.b.push(FILES[f])
  }
  const heavyOnOpen = []
  for (let sq = 0; sq < 64; sq++) {
    const p = board[sq]
    if (p != null && "QR".includes(typeOf(p)) &&
        (openFiles.includes(FILES[fileOf(sq)]) || halfOpen[colorOf(p)].includes(FILES[fileOf(sq)])))
      heavyOnOpen.push({ square : squareName(sq), piece : pieceName(p), open : openFiles.includes(FILES[fileOf(sq)]) })
  }
  const diagonal = (squares) => squares.filter((s) => board[s] != null).map((s) => pieceName(board[s]) + squareName(s))
  return {
    openFiles, halfOpen, heavyOnOpen,
    longDiagonals : {
      "a1-h8" : diagonal([0, 9, 18, 27, 36, 45, 54, 63]),
      "h1-a8" : diagonal([7, 14, 21, 28, 35, 42, 49, 56]),
    },
  }
}

// Outposts for color: squares in the other half (ranks 4-6 for White, 5-3
// for Black) that no enemy pawn can ever attack, supported by a pawn.
function outposts(board, color) {
  const found = []
  const pawn = (color == "w") ? "P" : "p", enemyPawn = (color == "w") ? "p" : "P"
  const ranks = (color == "w") ? [3, 4, 5] : [4, 3, 2]
  for (const r of ranks)
    for (let f = 0; f < 8; f++) {
      const sq = r * 8 + f
      let reachable = false
      for (const ef of [f - 1, f + 1]) {
        if (ef < 0 || ef > 7)
          continue
        for (let er = 0; er < 8; er++) {
          const ahead = (color == "w") ? er > r : er < r     // enemy pawns still in front of the square
          if (ahead && board[er * 8 + ef] == enemyPawn)
            reachable = true
        }
      }
      if (reachable)
        continue
      const supported = attackersOf(board, sq, color).some((s) => board[s] == pawn)
      if (!supported)
        continue
      const p = board[sq]
      found.push({ square : squareName(sq), occupiedBy : p ? pieceName(p) : null })
    }
  return found
}

// ---------------------------------------------------------------- checks, captures, threats

// What `color` could win right now if it were to move: the best exchange on
// any enemy piece, and the pieces it wins material on.
function bestWin(board, color) {
  let best = 0
  const targets = []
  for (let sq = 0; sq < 64; sq++) {
    const p = board[sq]
    if (p == null || colorOf(p) == color || typeOf(p) == "K")
      continue
    const won = exchange(board, sq, color)
    if (won > 0) {
      targets.push(sq)
      best = Math.max(best, won)
    }
  }
  return { best, targets }
}

function mateMoves(pos, legal) {
  const mates = []
  for (const m of legal) {
    const after = makeMove(pos, m)
    if (inCheck(after) && !hasLegalMove(after))
      mates.push(m)
  }
  return mates
}

// The position with `color` to move, or null when that isn't possible (the
// other side is to move and in check, so a "pass" would be illegal).
function withTurn(pos, color) {
  if (pos.turn == color)
    return pos
  if (inCheck(pos))
    return null
  return { ...pos, turn : color, ep : null }
}

function forcingFacts(pos, color, withThreats) {
  const p = withTurn(pos, color)
  if (p == null)
    return null
  const legal = legalMoves(p)
  const them = other(color)
  const name = (m) => ({ san : san(p, m, legal), from : squareName(m.from), to : squareName(m.to) })
  const checks = [], captures = [], threats = []
  const mates = mateMoves(p, legal)
  const before = bestWin(p.board, color)
  for (const m of legal) {
    const after = makeMove(p, m)
    const isCapture = p.board[m.to] != null || m.ep
    if (inCheck(after))
      checks.push(name(m))
    if (isCapture) {
      const taken = m.ep ? 1 : VALUE[typeOf(p.board[m.to])]
      captures.push({ ...name(m), gain : taken - exchange(after.board, m.to, them) })
    }
    if (!withThreats || isCapture || inCheck(after) || m.promotion)
      continue
    // a quiet move: what would it threaten if the other side passed?
    const again = { ...after, turn : color, ep : null }
    const now = bestWin(again.board, color)
    const newTargets = now.targets.filter((t) => !before.targets.includes(t))
    const mate = mateMoves(again, legalMoves(again))
    if (mate.length > 0 && mates.length == 0)       // a new mate threat, not one already there
      threats.push({ ...name(m), kind : "mate", mateWith : mate.map((x) => san(again, x)) })
    else if (now.best > before.best && newTargets.length > 0)
      threats.push({ ...name(m), kind : (newTargets.length >= 2) ? "double" : "win", gain : now.best,
                     targets : newTargets.map(squareName) })
  }
  return { checks, captures, threats, mateInOne : mates.map((m) => san(p, m, legal)) }
}

// ---------------------------------------------------------------- the analysis

// analyzeBoard(fen, { threats = true }) -> the facts about the position.
// threats: false skips each side's threat search, the slowest part.
export function analyzeBoard(fen, options = {}) {
  const { threats = true } = options
  const pos = parseFen(fen)
  const { board } = pos
  const pieces = []
  const material = { w : 0, b : 0 }
  for (let sq = 0; sq < 64; sq++) {
    const p = board[sq]
    if (p == null)
      continue
    pieces.push(pieceFacts(board, sq))
    if (typeOf(p) != "K")
      material[colorOf(p)] += VALUE[typeOf(p)]
  }
  const { pins, skewers } = linesThrough(board)
  const side = (c) => ({
    king : kingFacts(pos, c),
    hanging : pieces.filter((x) => x.piece[0] == c && x.hanging).map((x) => ({ square : x.square, piece : x.piece, loses : x.loses })),
    overworked : overworkedPieces(board, c),
    trapped : trappedPieces(pos, c),
    outposts : outposts(board, c),
    forcing : forcingFacts(pos, c, threats),
  })
  return {
    fen,
    turn : pos.turn,
    material,
    pieces,
    pins,
    skewers,
    lines : lineFacts(board),
    w : side("w"),
    b : side("b"),
  }
}
