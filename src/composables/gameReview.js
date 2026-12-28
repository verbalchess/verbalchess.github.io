// Game Review: one of the player's games explained in words, both sides'
// turning points, each named by its pattern (detectPatterns.js, the same
// names as the harvest's rating profiles). See "Verbal Chess training design",
// Game review.
//
//   fetchFullGame(game)        My Games keeps only the first 15 moves, so the
//                              whole game is fetched when it's reviewed:
//                              Lichess's export (with its evals, if the game
//                              was analyzed there), or Chess.com's month archive
//   reviewGame(full, mine, progress, isWanted)
//                              scores every position (Lichess's evals, or a
//                              quick Stockfish look at each), picks the
//                              turning points (the biggest drops, both sides,
//                              at most MAX_POINTS), then looks deeper at each:
//                              the better move, the punishing line, its patterns
//   pointText(point, mine, moveWords)
//                              a turning point in words; moveWords turns a
//                              move into text (SAN on screen, words to speak)
//
// Scores are White's view in centipawns, mates as +-MATE. A drop is in
// winning chances (Lichess's scale, -1 to +1), from the mover's view, as the
// harvest counts it: 0.2 an inaccuracy, 0.4 a mistake, 0.6 a blunder.

import { Chess } from 'chess.js'
import { analyseLine } from '@/composables/stockfishEngine.js'
import { detectPatterns } from '@/composables/detectPatterns.js'
import { pgnSans } from '@/composables/userGames.js'
import { translateEnglishWords, translatePhrase } from '@/composables/translation'

export const MAX_POINTS = 5
export const MATE = 10000
const INACCURACY = 0.2, MISTAKE = 0.4, BLUNDER = 0.6
const QUICK_MS = 150          // the score of each position, when the site has none
const DEEP_MS = 1500          // the better move and the punishing line, at a turning point

const same = (a, b) => (a || "").toLowerCase() == (b || "").toLowerCase()

// ---- the whole game

// Resolves to { sans, white : { name, rating }, black : { ... }, evals, url }
// (evals: White's view after each move, or null), or { error }.
export async function fetchFullGame(game) {
  // an over-the-board game (otbGames.js) is kept whole: nothing to fetch
  if (game.site == "otb")
    return { sans : game.sans, white : { name : game.white || "?", rating : game.whiteElo || null },
             black : { name : game.black || "?", rating : game.blackElo || null }, evals : null, url : "" }
  const id = game.id.slice(2)
  try {
    if (game.site == "lichess") {
      const response = await fetch("https://lichess.org/game/export/" + id +
                                   "?moves=true&evals=true&clocks=false&opening=false&literate=false",
                                   { headers : { Accept : "application/json" } })
      if (!response.ok)
        return { error : "Lichess: " + response.status }
      const j = await response.json()
      const player = (p) => ({ name : p && p.user ? p.user.name : (p && p.aiLevel ? "Stockfish " + p.aiLevel : "?"),
                               rating : p && p.rating || null })
      const sans = (j.moves || "").split(" ").filter((s) => s)
      let evals = null
      if (Array.isArray(j.analysis) && j.analysis.length >= sans.length - 1)
        evals = j.analysis.map((a) => a.mate != null ? (a.mate > 0 ? MATE - a.mate : -MATE - a.mate) :
                                       a.eval != null ? a.eval : null)
      return { sans, white : player(j.players && j.players.white), black : player(j.players && j.players.black),
               evals, url : "https://lichess.org/" + id }
    }
    // Chess.com: the archive of the month the game ended (its time, UTC)
    const d = new Date(game.time)
    const month = d.getUTCFullYear() + "/" + String(d.getUTCMonth() + 1).padStart(2, "0")
    const response = await fetch("https://api.chess.com/pub/player/" + encodeURIComponent(game.name) + "/games/" + month)
    if (!response.ok)
      return { error : "Chess.com: " + response.status }
    const games = (await response.json()).games || []
    const j = games.find((g) => (g.url || "").split("/").pop() == id || g.uuid == id)
    if (!j)
      return { error : "That game isn't on Chess.com any more." }
    return { sans : pgnSans(j.pgn), white : { name : j.white.username, rating : j.white.rating },
             black : { name : j.black.username, rating : j.black.rating }, evals : null, url : j.url }
  } catch (e) {
    return { error : game.site == "lichess" ? "Lichess can't be reached." : "Chess.com can't be reached." }
  }
}

// ---- scores

export function winningChances(cp) {
  return 2 / (1 + Math.exp(-0.00368208 * cp)) - 1
}

// an engine score { type, value } for the side to move, as White's centipawns
function whiteCp(score, whiteToMove) {
  if (!score)
    return null
  const cp = score.type == "mate" ? (score.value > 0 ? MATE - score.value : -MATE - score.value) : score.value
  return whiteToMove ? cp : -cp
}

// ---- the review

// progress({ stage : "scoring" | "looking", done, total })
// isWanted(): false stops it (the player left); resolves to null then.
// Resolves to { points : [...], scores, scored : "lichess" | "stockfish" };
// scores[i] is White's view before the i-th move (scores[n] after the last),
// for the move list's numbers.
//
// full.startFen: a game that didn't start from the usual position (piece odds).
export async function reviewGame(full, mine, progress = () => {}, isWanted = () => true) {
  // every position: fen, and the move from it
  const chess = full.startFen ? new Chess(full.startFen) : new Chess()
  const steps = []
  for (const san of full.sans) {
    const fen = chess.fen()
    let move
    try { move = chess.move(san) } catch (e) { break }
    if (!move) break
    steps.push({ fen, move, after : chess.fen(), over : chess.isGameOver(), mate : chess.isCheckmate() })
  }
  if (steps.length == 0)
    return { points : [], scores : [], scored : "none" }

  // scores[i]: White's view in the position before steps[i]; scores[n] after the last move
  const n = steps.length
  const scores = new Array(n + 1).fill(null)
  scores[0] = 20
  if (full.startFen) {                 // piece odds: the start isn't level
    const result = await analyseLine(full.startFen, QUICK_MS, isWanted)
    scores[0] = whiteCp(result.score, full.startFen.split(" ")[1] == "w") ?? 0
  }
  let scored = "lichess"
  if (full.evals) {
    for (let i = 0; i < n; i++)
      scores[i + 1] = full.evals[i]
  }
  if (!full.evals || scores.some((s) => s == null)) {
    scored = full.evals ? "lichess" : "stockfish"
    for (let i = 1; i <= n; i++) {
      if (scores[i] != null)
        continue
      if (!isWanted())
        return null
      const step = steps[i - 1]
      if (step.mate)
        scores[i] = step.move.color == "w" ? MATE : -MATE
      else if (step.over)
        scores[i] = 0
      else {
        const result = await analyseLine(step.after, QUICK_MS, isWanted)
        scores[i] = whiteCp(result.score, step.after.split(" ")[1] == "w") ?? scores[i - 1]
      }
      progress({ stage : "scoring", done : i, total : n })
    }
  }

  // the drops, from the mover's view
  const drops = steps.map((step, i) => {
    const sign = step.move.color == "w" ? 1 : -1
    const before = winningChances(sign * scores[i]), after = winningChances(sign * scores[i + 1])
    return { ply : i, drop : before - after, before }
  })
  const picked = drops.filter((d) => d.drop >= INACCURACY && Math.abs(d.before) <= 0.95)
                      .sort((a, b) => b.drop - a.drop).slice(0, MAX_POINTS)
                      .sort((a, b) => a.ply - b.ply)

  // each turning point, deeper
  const points = []
  for (let k = 0; k < picked.length; k++) {
    if (!isWanted())
      return null
    progress({ stage : "looking", done : k, total : picked.length })
    const { ply, drop } = picked[k]
    const step = steps[ply]
    const better = await analyseLine(step.fen, DEEP_MS, isWanted)
    const punish = step.over ? { pv : [], score : null } : await analyseLine(step.after, DEEP_MS, isWanted)
    let patterns = []
    if (punish.pv.length) {
      try {
        const score = punish.score ? (punish.score.type == "mate" ? { mate : punish.score.value } : { cp : punish.score.value }) : null
        patterns = detectPatterns({ fenBefore : step.fen, move : uciOf(step.move), line : punish.pv.slice(0, 8),
                                    score, fenAfter : step.after }).patterns
      } catch (e) {
        patterns = []
      }
    }
    const reply = ply + 1 < n ? steps[ply + 1].move : null
    // punished: the reply kept at least half of what the mistake gave away
    let punished = null
    if (reply) {
      const sign = reply.color == "w" ? 1 : -1
      const kept = winningChances(sign * scores[ply + 2]) - winningChances(sign * scores[ply])
      punished = kept >= 0.5 * drop
    }
    points.push({
      ply, number : moveNumber(step.fen), mover : step.move.color, drop,
      fenBefore : step.fen, fenAfter : step.after,
      played : step.move,
      better : moveFrom(step.fen, better.pv[0]),
      punishing : moveFrom(step.after, punish.pv[0]),
      reply, punished, patterns,
    })
  }
  progress({ stage : "looking", done : picked.length, total : picked.length })
  return { points, scores, scored }
}

const uciOf = (m) => m.from + m.to + (m.promotion || "")

// the move number of the move made from a position (its FEN's last field)
export function moveNumber(fen) {
  return parseInt(fen.split(" ")[5]) || 1
}

// Play the Engine keeps a score after each move, as text in White's view
// ("+0.4", "-9.9", "#3", "#-2", "##" for mate on the board, "draw"); as
// reviewGame's evals (centipawns, White's view), null where there's none, so
// Stockfish fills it in.
export function evalsFromScoreText(texts) {
  return texts.map((t) => {
    t = (t || "").trim()
    if (t == "draw") return 0
    let m = t.match(/^#(-?)(\d+)$/)
    if (m) return m[1] == "-" ? -MATE + parseInt(m[2]) : MATE - parseInt(m[2])
    if (/^[+-]?\d+(\.\d+)?$/.test(t)) return Math.round(parseFloat(t) * 100)
    return null                        // "", "##" (the checkmate itself is found from the board)
  })
}

// a UCI move in a position, as chess.js's move object (san, piece, ...), or null
function moveFrom(fen, uci) {
  if (!uci)
    return null
  try {
    const chess = new Chess(fen)
    return chess.move({ from : uci.slice(0, 2), to : uci.slice(2, 4), promotion : uci[4] || undefined })
  } catch (e) {
    return null
  }
}

// ---- in words

// the main pattern first: mates, then the named tactics, then what was lost
const ORDER = ["mate_in_one", "back_rank", "back_rank_combined", "mate_attack", "fork", "pin", "skewer",
               "discovered_attack", "trapped_piece", "overworked_defender", "removed_defender", "defender_captured",
               "attacked_bigger_piece", "promotion", "passed_pawn", "moved_piece_hangs", "newly_hanging",
               "ignored_threat", "other", "endgame", "positional"]

// what the mistake allowed ("It allowed a fork")
const ALLOWED = {
  mate_in_one : "It allowed mate in one",
  back_rank : "It allowed a back-rank mate",
  back_rank_combined : "It allowed a back-rank mate, once a defender is gone",
  mate_attack : "It allowed a mating attack",
  fork : "It allowed a fork",
  pin : "It allowed a pin",
  skewer : "It allowed a skewer",
  discovered_attack : "It allowed a discovered attack",
  trapped_piece : "It allowed a piece to be trapped",
  overworked_defender : "It overloaded a defender",
  removed_defender : "It took a defender away from a piece",
  defender_captured : "It allowed a defender to be captured",
  attacked_bigger_piece : "It allowed an attack on a bigger piece",
  promotion : "It allowed a pawn to promote",
  passed_pawn : "It let a passed pawn run",
  moved_piece_hangs : "The piece that moved could be taken",
  newly_hanging : "It left another piece to be taken",
  ignored_threat : "It ignored a threat that was already there",
  other : "It lost material",
  endgame : "It spoiled the endgame",
  positional : "It gave away a lasting edge",
}

export function mainPattern(patterns) {
  return ORDER.find((p) => patterns.includes(p)) || null
}

// the mark beside the move in the move list
export function severityMark(drop) {
  return drop >= BLUNDER ? "??" : drop >= MISTAKE ? "?" : "?!"
}

function severity(drop) {
  return translatePhrase(drop >= BLUNDER ? "A blunder." : drop >= MISTAKE ? "A mistake." : "An inaccuracy.")
}

// "Move 14, you played h3. A mistake. It allowed a fork, starting with Nxf7.
//  Better was Nf5. They answered Nxf7 and took advantage."
export function pointText(point, mine, moveWords) {
  const me = point.mover == mine
  const parts = []
  parts.push(translateEnglishWords("Move") + " " + point.number + ", " +
             translatePhrase(me ? "you played" : "they played") + " " + moveWords(point.played) + ".")
  parts.push(severity(point.drop))
  const main = mainPattern(point.patterns)
  if (main)
    parts.push(translatePhrase(ALLOWED[main]) +
               (point.punishing ? ", " + translatePhrase("starting with") + " " + moveWords(point.punishing) : "") + ".")
  if (point.better && point.better.san != point.played.san)
    parts.push(translatePhrase("Better was") + " " + moveWords(point.better) + ".")
  if (point.reply) {
    const answered = translatePhrase(me ? "They answered" : "You answered") + " " + moveWords(point.reply)
    if (point.punished)
      parts.push(answered + " " + translatePhrase("and took advantage."))
    else if (point.punishing && point.punishing.san != point.reply.san)
      parts.push(answered + " " + translatePhrase("and missed") + " " + moveWords(point.punishing) + ".")
    else
      parts.push(answered + ".")
  }
  return parts.join(" ")
}

// "Your game had 4 turning points: 2 yours, 2 theirs."
export function summaryText(points, mine) {
  if (points.length == 0)
    return translatePhrase("No turning points: neither side gave much away.")
  const yours = points.filter((p) => p.mover == mine).length
  return translatePhrase("Turning points") + ": " + points.length + ". " +
         translatePhrase("Yours") + ": " + yours + ", " + translatePhrase("theirs") + ": " + (points.length - yours) + "."
}
