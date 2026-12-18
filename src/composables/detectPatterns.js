// detectPatterns: what went wrong in a mistake, as pattern names.
//
// Given the position before a mistake, the move, and the line that punishes it
// (from Stockfish), it says which patterns explain the mistake: a fork, a pin,
// a removed defender, a back-rank mate and so on. See "Verbal Chess training
// design" (the harvest) and the list at the top of scripts/harvest_patterns.py.
//
// One copy, used in two places, as with analyzeBoard:
//   the app      game review and the personal profile tag a player's own mistakes
//   the batch    scripts/harvest_patterns.py and retag_patterns.py call it through
//                scripts/analyze-board-server.mjs ({"op": "detect"})
// so a "fork" in someone's game review is a "fork" in the rating profiles.
//
//   detectPatterns({ fenBefore, move, line, score, fenAfter })
//     fenBefore  the position before the mistake
//     move       the mistake, UCI ("e2e4")
//     line       the punishing line, UCI moves, the opponent first
//     score      Stockfish's score after the mistake, from the opponent's view:
//                { cp: n } or { mate: n }; null if unknown (then longer forced mates
//                can't be recognised)
//     fenAfter   optional: the position after the mistake, if already known
//   -> { patterns: [...sorted names], details: { name: {...} } }

import { analyzeBoard, parseFen, makeMove, legalMoves, inCheck, san, squareName, squareIndex, VALUE } from "./analyzeBoard.js"

export const CORE = ["mate_in_one", "back_rank", "back_rank_combined", "mate_attack", "moved_piece_hangs",
  "removed_defender", "newly_hanging", "ignored_threat", "fork", "discovered_attack",
  "pin", "skewer", "trapped_piece", "overworked_defender", "defender_captured", "promotion",
  "attacked_bigger_piece", "passed_pawn", "endgame"]
export const MODIFIERS = ["long_range", "quiet_reply", "check_first"]

const typeOf = (p) => p.toUpperCase()
const colorOf = (p) => (p == p.toUpperCase()) ? "w" : "b"
const other = (c) => (c == "w") ? "b" : "w"
const fileOf = (sq) => sq & 7
const rankOf = (sq) => sq >> 3

// ---------------------------------------------------------------- positions

// The legal move in pos that a UCI string names.
function fromUci(pos, uci) {
  const from = squareIndex(uci.slice(0, 2)), to = squareIndex(uci.slice(2, 4))
  const promotion = uci.length > 4 ? uci[4].toUpperCase() : undefined
  const m = legalMoves(pos).find((x) => x.from == from && x.to == to && x.promotion == promotion)
  if (!m)
    throw new Error(`illegal move ${uci} in ${toFen(pos)}`)
  return m
}

// FEN as python-chess writes it: an en passant square only when a capture there
// is legal (so the batch and the app analyze the same position).
function toFen(pos) {
  const rows = []
  for (let r = 7; r >= 0; r--) {
    let row = "", empty = 0
    for (let f = 0; f < 8; f++) {
      const p = pos.board[r * 8 + f]
      if (p == null) {
        empty++
        continue
      }
      if (empty)
        row += empty
      empty = 0
      row += p
    }
    rows.push(row + (empty ? empty : ""))
  }
  let ep = "-"
  if (pos.ep != null && legalMoves(pos).some((m) => m.ep))
    ep = squareName(pos.ep)
  return `${rows.join("/")} ${pos.turn} ${pos.castling || "-"} ${ep} 0 1`
}

const isCapture = (pos, m) => pos.board[m.to] != null || !!m.ep
const givesCheck = (pos, m) => inCheck(makeMove(pos, m))
const isCheckmate = (pos) => inCheck(pos) && legalMoves(pos).length == 0
const factsOf = (pos) => analyzeBoard(toFen(pos), { threats : false })
const pieceFacts = (facts, sq) => facts.pieces.find((p) => p.square == squareName(sq)) || null
const distance = (a, b) => Math.max(Math.abs(fileOf(a) - fileOf(b)), Math.abs(rankOf(a) - rankOf(b)))
const kingSquare = (pos, color) => pos.board.indexOf(color == "w" ? "K" : "k")

function material(pos, color) {
  let total = 0
  for (const p of pos.board)
    if (p != null && colorOf(p) == color && typeOf(p) != "K")
      total += VALUE[typeOf(p)]
  return total
}

// ---------------------------------------------------------------- the line

// The punisher's captures along the line that win something: { ply, move,
// square, kind, pos (before the capture) }. Not a recapture (taking back on the
// square the mover just captured on), and not a capture that gives up more
// than it takes.
function punisherCaptures(after, line, mover) {
  const found = []
  let pos = after
  let moverTookOn = null
  line.forEach((m, ply) => {
    const capture = isCapture(pos, m)
    if (ply % 2 == 0 && capture && m.to != moverTookOn) {
      let square = m.to
      if (m.ep)
        square = m.to + (pos.turn == "w" ? -8 : 8)
      const victim = pos.board[square]
      const capturer = pos.board[m.from]
      if (victim != null && colorOf(victim) == mover) {
        // it wins when the piece taken is worth at least the capturer, or the
        // exchange on that square comes out ahead (analyzeBoard's "loses")
        let wins = VALUE[typeOf(victim)] >= VALUE[typeOf(capturer)]
        if (!wins) {
          const f = pieceFacts(factsOf(pos), square)
          wins = !!(f && f.loses > 0)
        }
        if (wins)
          found.push({ ply, move : m, square, kind : typeOf(victim), pos })
      }
    }
    if (ply % 2 == 1)
      moverTookOn = capture ? m.to : null
    pos = makeMove(pos, m)
  })
  return found
}

function materialWon(after, line, mover) {
  const punisher = other(mover)
  const start = material(after, punisher) - material(after, mover)
  let pos = after
  for (const m of line)
    pos = makeMove(pos, m)
  return material(pos, punisher) - material(pos, mover) - start
}

// Fork, discovered attack and attack on a bigger piece by one of the punisher's
// moves (m, played on pos), judged from the facts before and after it.
function replyTactics(pos, m, answer, fBefore, fAfter, taken, mover, patterns, details, ply) {
  const toName = squareName(m.to)
  const attackerType = typeOf(pos.board[m.from])
  const king = squareName(kingSquare(pos, mover))
  const targets = []
  for (const piece of fAfter.pieces) {
    if (piece.piece[0] != mover || !piece.attackers.includes(toName))
      continue
    const kind = piece.piece[1]
    if (kind == "K" || piece.hanging || VALUE[kind] > VALUE[attackerType])
      targets.push(piece.square)
  }
  const takenBack = answer != null && answer.to == m.to
  const by = attackerType + toName
  const bigger = targets.filter((t) => taken.has(t) && t != king
    && VALUE[typeOf(pos.board[squareIndex(t)])] > VALUE[attackerType])
  if (bigger.length && !takenBack && targets.length < 2 && !patterns.has("attacked_bigger_piece")) {
    patterns.add("attacked_bigger_piece")
    details.attacked_bigger_piece = { by, target : bigger[0], ply }
  }
  if (targets.length >= 2 && !takenBack && !patterns.has("fork") &&
      (targets.some((t) => taken.has(t)) || (targets.includes(king) && taken.size > 0))) {
    patterns.add("fork")
    details.fork = { by, targets, ply }
  }

  const attackersBefore = new Map(fBefore.pieces.map((x) => [x.square, new Set(x.attackers)]))
  for (const piece of fAfter.pieces) {
    if (piece.piece[0] != mover)
      continue
    const before = attackersBefore.get(piece.square) || new Set()
    const fresh = piece.attackers.filter((a) => !before.has(a) && a != toName)
    const kind = piece.piece[1]
    if (fresh.length && (kind == "K" || (VALUE[kind] >= 3 && piece.hanging && taken.has(piece.square)))) {
      if (!patterns.has("discovered_attack")) {
        patterns.add("discovered_attack")
        details.discovered_attack = { by : [...new Set(fresh)].sort(), target : piece.square, ply }
      }
      break
    }
  }
}

// A pawn move to the 6th or 7th rank (the mover's view) by a pawn no enemy pawn
// can stop: none ahead of it on its own file or the files beside it.
function passedPawn(pos, m) {
  const color = pos.turn
  const rank = rankOf(m.to)
  if (![5, 6].includes(color == "w" ? rank : 7 - rank))
    return false
  const f = fileOf(m.to)
  const enemyPawn = color == "w" ? "p" : "P"
  for (let sq = 0; sq < 64; sq++) {
    if (pos.board[sq] != enemyPawn || Math.abs(fileOf(sq) - f) > 1)
      continue
    if (color == "w" ? rankOf(sq) > rank : rankOf(sq) < rank)
      return false
  }
  return true
}

// No queens, and at most one piece besides pawns for each side.
function endgame(pos) {
  if (pos.board.some((p) => p == "Q" || p == "q"))
    return false
  for (const color of ["w", "b"]) {
    const pieces = pos.board.filter((p) => p != null && colorOf(p) == color && "NBR".includes(typeOf(p))).length
    if (pieces > 1)
      return false
  }
  return true
}

// ---------------------------------------------------------------- detection

export function detectPatterns({ fenBefore, move, line, score = null, fenAfter = null }) {
  const before = parseFen(fenBefore)
  const mover = before.turn, punisher = other(mover)
  const mistake = fromUci(before, move)
  const after = fenAfter ? parseFen(fenAfter) : makeMove(before, mistake)
  const pv = []
  let walk = after
  for (const uci of line) {
    const m = fromUci(walk, uci)
    pv.push(m)
    walk = makeMove(walk, m)
  }
  if (pv.length == 0)
    throw new Error("detectPatterns needs the punishing line")

  const patterns = new Set(), details = {}
  const fB = analyzeBoard(fenBefore, { threats : false })
  const fA = analyzeBoard(fenAfter || toFen(after), { threats : false })
  const first = pv[0]
  const fC = factsOf(makeMove(after, first))
  const captures = punisherCaptures(after, pv, mover)
  const early = captures.filter((c) => c.ply <= 4)            // the punisher's first three moves

  // mates
  const backRank = mover == "w" ? 0 : 7
  const mates = fA[punisher].forcing ? fA[punisher].forcing.mateInOne : []
  if (mates.length) {
    patterns.add("mate_in_one")
    const legal = legalMoves(after)
    for (const m of legal) {
      if (!mates.includes(san(after, m, legal)))
        continue
      if (rankOf(m.to) == backRank && "RQ".includes(typeOf(after.board[m.from])))
        patterns.add("back_rank")
    }
    details.mate_in_one = mates
  } else if (score && score.mate != null && score.mate > 0) {
    patterns.add("mate_attack")
    let pos = after
    for (const m of pv) {
      const piece = typeOf(pos.board[m.from])
      pos = makeMove(pos, m)
      if (isCheckmate(pos)) {
        if (rankOf(m.to) == backRank && "RQ".includes(piece) && fA[mover].king.backRankWeak)
          patterns.add("back_rank_combined")
        break
      }
    }
  }

  // material lost
  const moved = pieceFacts(fA, mistake.to)
  if (moved && moved.hanging && early.some((c) => c.square == mistake.to))
    patterns.add("moved_piece_hangs")
  for (const c of early) {
    if (c.square == mistake.to || (c.kind == "P" && early.length > 1))
      continue
    const was = pieceFacts(fB, c.square)
    const now = pieceFacts(fA, c.square)
    if (was == null || now == null || was.piece != now.piece)
      continue                                         // the piece moved in the line: not "left behind"
    if (was.hanging)
      patterns.add("ignored_threat")
    else if (was.defenders.includes(squareName(mistake.from)))
      patterns.add("removed_defender")
    else if (now.hanging)
      patterns.add("newly_hanging")
    ;(details.lost = details.lost || []).push(squareName(c.square))
    break
  }
  if (early.length) {                                  // the first winning capture
    const c = early[0]
    const attacker = typeOf(c.pos.board[c.move.from])
    if ("BRQ".includes(attacker) && distance(c.move.from, c.move.to) >= 4) {
      patterns.add("long_range")
      details.long_range = san(c.pos, c.move)
    }
  }
  const taken = new Set(captures.map((c) => squareName(c.square)))

  // The punisher's first three moves (plies 0, 2, 4), each with the facts
  // before and after it: a tactic often comes on the second or third move,
  // after a check or a trade.
  const positions = [after]
  for (const m of pv.slice(0, 5))
    positions.push(makeMove(positions[positions.length - 1], m))
  const facts = [fA, fC, ...positions.slice(2).map(factsOf)]
  for (const ply of [0, 2, 4]) {
    if (ply >= pv.length)
      continue
    const pos = positions[ply], m = pv[ply]
    const fBefore = facts[ply], fAfter = facts[ply + 1]
    const answer = ply + 1 < pv.length ? pv[ply + 1] : null
    // capturing the guard: this move takes a defender (often giving up more
    // than it takes, or in a trade), and a later capture wins what it guarded
    if (isCapture(pos, m)) {
      const guard = squareName(m.to)
      for (const c of captures) {
        const target = pieceFacts(fBefore, c.square)
        if (c.ply > ply && target && target.defenders.includes(guard)) {
          patterns.add("defender_captured")
          details.defender_captured = { guard, won : squareName(c.square), ply }
          break
        }
      }
    }
    replyTactics(pos, m, answer, fBefore, fAfter, taken, mover, patterns, details, ply)
    // a passed pawn pushed to the 6th or 7th rank
    if (typeOf(pos.board[m.from]) == "P" && passedPawn(pos, m)) {
      patterns.add("passed_pawn")
      details.passed_pawn = { move : san(pos, m), ply }
    }
  }

  // a pawn that runs through to promote
  for (let ply = 0; ply < pv.length; ply += 2)
    if (pv[ply].promotion) {
      patterns.add("promotion")
      break
    }

  for (const f of facts) {
    const hanging = new Set(f.pieces.filter((x) => x.hanging).map((x) => x.square))
    for (const pin of f.pins)
      if (pin.frontPiece[0] == mover && taken.has(pin.front) && hanging.has(pin.front)
          && (pin.absolute || pin.frontPiece[1] != "P")) {
        patterns.add("pin")
        details.pin = pin
      }
    for (const skewer of f.skewers)
      if (skewer.frontPiece[0] == mover && taken.has(skewer.behind)) {
        patterns.add("skewer")
        details.skewer = skewer
      }
    for (const t of f[mover].trapped)
      // in check, nothing else can move: that isn't being trapped
      if (t.trapped && taken.has(t.square) && !f[mover].king.inCheck) {
        patterns.add("trapped_piece")
        details.trapped_piece = t
      }
  }
  for (const over of fA[mover].overworked)
    if (over.guards.some((g) => taken.has(g))) {
      const already = fB[mover].overworked.some((o) => o.square == over.square)
      patterns.add("overworked_defender")
      details.overworked_defender = { ...over, already }
    }

  if (!isCapture(after, first) && !givesCheck(after, first))
    patterns.add("quiet_reply")
  if (givesCheck(after, first))
    patterns.add("check_first")
  if (endgame(after))
    patterns.add("endgame")
  if (!CORE.some((c) => patterns.has(c)))
    patterns.add(materialWon(after, pv, mover) >= 1 ? "other" : "positional")
  return { patterns : [...patterns].sort(), details }
}
