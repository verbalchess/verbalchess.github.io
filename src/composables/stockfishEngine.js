// Stockfish in the browser, for standalone mode (connectionStore.useServer false).
//
// The engine (public/stockfish/, GPL-3) runs in its own Web Worker, so speech
// recognition and the board stay responsive while it thinks. We talk to it
// only with UCI text messages. One engine is started on first use and kept
// for the rest of the session.

import { Chess } from 'chess.js'

const ENGINE_URL = "/stockfish/stockfish-19-lite-single.js"
const MOVE_TIME_MS = 1000          // thinking time per move: prompt, and plenty at these levels
const EVAL_TIME_MS = 300           // a quick full-strength look, for the score after the engine's move

let worker = null
let ready = null                   // a promise that resolves once the engine answers "readyok"
let lineListener = null            // the one search in progress receives the engine's lines

function startEngine() {
  if (ready)
    return ready
  worker = new Worker(ENGINE_URL)
  ready = new Promise((resolve, reject) => {
    worker.onmessage = (event) => {
      const line = (typeof event.data === "string") ? event.data : ""
      if (line === "readyok")
        resolve()
      if (lineListener)
        lineListener(line)
    }
    worker.onerror = (event) => {
      ready = null
      reject(new Error(event.message || "the engine could not start"))
    }
    worker.postMessage("uci")
    worker.postMessage("isready")
  })
  return ready
}

// One search. Resolves to { move, score }: the move in UCI form ("e2e4",
// "e7e8q"), or "" if the side to move has no legal move, and the score of the
// position from the side to move's point of view, { type: "cp" | "mate", value },
// or null if the engine gave none.
function search(fen, skillLevel, milliseconds) {
  return new Promise((resolve) => {
    let score = null
    lineListener = (line) => {
      if (line.startsWith("info") && line.includes(" score ")) {
        const multipv = line.match(/ multipv (\d+)/)
        const found = line.match(/ score (cp|mate) (-?\d+)/)
        if (found && (multipv == null || multipv[1] == "1"))
          score = { type : found[1], value : parseInt(found[2]) }
      }
      if (line.startsWith("bestmove")) {
        lineListener = null
        const move = line.split(" ")[1] || ""
        resolve({ move : (move === "(none)") ? "" : move, score : score })
      }
    }
    worker.postMessage("ucinewgame")
    worker.postMessage("setoption name Skill Level value " + skillLevel)
    worker.postMessage("position fen " + fen)
    worker.postMessage("go movetime " + milliseconds)
  })
}

// Asks the engine for its move in the position `fen`, at `skill` 0 (weakest)
// to 20 (strongest), the same scale as the hosted version's skill option.
// Resolves to { move, score } as search() above.
export async function getStockfishMove(fen, skill) {
  await startEngine()
  const skillLevel = Math.max(0, Math.min(20, parseInt(skill) || 0))
  return search(fen, skillLevel, MOVE_TIME_MS)
}

// The score of a position at full strength, after a short look, from the side
// to move's point of view ({ type, value } or null). Used to score the
// engine's own move for Game Review.
export async function evaluatePosition(fen) {
  await startEngine()
  const result = await search(fen, 20, EVAL_TIME_MS)
  return result.score
}

// Ends the search in progress early: it resolves at once with what it has.
export function stopSearch() {
  if (worker && lineListener) {
    searchStopped = true
    worker.postMessage("stop")
  }
}
let searchStopped = false      // the search running now was cut short by stopSearch

// Starts the engine early (for example when Verbal Play opens), so the first
// move doesn't wait for the download.
export function warmUpStockfish() {
  startEngine().catch(() => {})
}

// Full-strength analysis of a position, for exploring (puzzles): the best move
// for the side to move and the score, as search() above. Searches are queued,
// one after another, so a quick second request waits for the first.
let queue = Promise.resolve()
export function analysePosition(fen, milliseconds = 600) {
  return playPosition(fen, 20, milliseconds)
}
// The same at a skill level, 0 to 20 (an opponent that shares the engine with analysis).
export function playPosition(fen, skillLevel, milliseconds = 600) {
  const next = queue.then(async () => {
    await startEngine()
    return search(fen, skillLevel, milliseconds)
  })
  queue = next.catch(() => {})
  return next
}

// What analyseLines found, by position (and how many lines, and how long),
// for this visit: going back to a position (Explore's take back, the
// explorer's Back) shows its lines at once instead of searching again.
// Searches cut short by stopSearch aren't kept. The oldest are let go past 500.
const remembered = new Map()
const linesKey = (fen, count, milliseconds) => fen + "|" + count + "|" + milliseconds
function rememberLines(fen, count, milliseconds, lines) {
  const key = linesKey(fen, count, milliseconds)
  remembered.delete(key)
  remembered.set(key, lines)
  if (remembered.size > 500)
    remembered.delete(remembered.keys().next().value)
}

// The lines already found for the position, or null.
export function rememberedLines(fen, count = 3, milliseconds = 800) {
  return remembered.get(linesKey(fen, count, milliseconds)) || null
}

// analyseLines, answered at once when the position was searched before.
export function analyseLinesRemembered(fen, count = 3, milliseconds = 800, isWanted = null) {
  const known = rememberedLines(fen, count, milliseconds)
  return known ? Promise.resolve(known) : analyseLines(fen, count, milliseconds, isWanted)
}

// The engine's best few moves in the position, at full strength (Learn With
// Coach's engine scores, as ChessVis's multi-PV): resolves to a list, best
// first, of { move (UCI), score } with the score from the side to move's
// point of view ({ type : "cp" | "mate", value }). Queued with analysePosition.
// isWanted (optional): asked when the search's turn comes; false skips it
// (resolves to []), so searches for positions already left don't pile up.
export function analyseLines(fen, count = 3, milliseconds = 800, isWanted = null) {
  const next = queue.then(async () => {
    if (isWanted && !isWanted())
      return []
    await startEngine()
    searchStopped = false
    return new Promise((resolve) => {
      const lines = []
      lineListener = (line) => {
        if (line.startsWith("info") && line.includes(" pv ")) {
          const multipv = line.match(/ multipv (\d+)/)
          const found = line.match(/ score (cp|mate) (-?\d+)/)
          const pv = line.match(/ pv (\S+)/)
          if (found && pv)
            lines[(multipv ? parseInt(multipv[1]) : 1) - 1] = { move : pv[1], score : { type : found[1], value : parseInt(found[2]) } }
        }
        if (line.startsWith("bestmove")) {
          lineListener = null
          worker.postMessage("setoption name MultiPV value 1")
          const found = lines.filter((l) => l)
          if (!searchStopped && found.length)
            rememberLines(fen, count, milliseconds, found)
          resolve(found)
        }
      }
      worker.postMessage("ucinewgame")
      worker.postMessage("setoption name Skill Level value 20")
      worker.postMessage("setoption name MultiPV value " + count)
      worker.postMessage("position fen " + fen)
      worker.postMessage("go movetime " + milliseconds)
    })
  })
  queue = next.catch(() => {})
  return next
}

// The Endgame Trainer's searches (the three below) leave out promotions to anything but a
// queen: the player always promotes to a queen there, and a rook often scores the same and
// came first. For the end of a "go" command; "" when the position has none.
function queensOnly(fen) {
  const moves = new Chess(fen).moves({ verbose : true })
  const allowed = moves.filter((m) => !m.promotion || m.promotion == "q")
  return allowed.length == moves.length ? "" : " searchmoves " + allowed.map((m) => m.from + m.to + (m.promotion || "")).join(" ")
}

// As analyseLines, but it goes on thinking and tells what it has found as it goes deeper
// (the Endgame Trainer's Explore): onLines(lines, depth) after each depth. stop() ends it and
// frees the engine right away. Queued as above.
export function followLines(fen, count, milliseconds, onLines) {
  const follow = { stopped : false, running : false,
                   stop() { this.stopped = true; if (this.running) worker.postMessage("stop") } }
  const next = queue.then(async () => {
    if (follow.stopped)
      return
    await startEngine()
    if (follow.stopped)
      return
    return new Promise((resolve) => {
      let lines = [], depth = 0
      const tell = () => { if (!follow.stopped && lines.length) onLines(lines.filter((l) => l), depth) }
      lineListener = (line) => {
        const m = line.startsWith("info") && !/ (lower|upper)bound/.test(line) &&
                  line.match(/ depth (\d+) .* multipv (\d+) .*score (cp|mate) (-?\d+) .* pv (\S+)/)
        if (m) {
          if (Number(m[2]) == 1) { tell(); lines = []; depth = Number(m[1]) }    // a new depth: the last one is whole
          lines[Number(m[2]) - 1] = { move : m[5], score : { type : m[3], value : Number(m[4]) } }
        }
        if (line.startsWith("bestmove")) {
          lineListener = null
          follow.running = false
          worker.postMessage("setoption name MultiPV value 1")
          if (lines.filter((l) => l).length >= count || depth <= 1) tell()
          resolve()
        }
      }
      follow.running = true
      worker.postMessage("ucinewgame")
      worker.postMessage("setoption name Skill Level value 20")
      worker.postMessage("setoption name MultiPV value " + count)
      worker.postMessage("position fen " + fen)
      worker.postMessage("go movetime " + milliseconds + queensOnly(fen))
    })
  })
  queue = next.catch(() => {})
  return follow
}

// The chances in the position, at full strength: resolves to { win, draw, loss }, each 0
// to 1, for the side to move, or null if the engine gave none (the Endgame Trainer: does a
// move that isn't in the position's list keep the result?). Queued with analysePosition.
// isWanted as above.
export function analyseChances(fen, milliseconds = 600, isWanted = null) {
  const next = queue.then(async () => {
    if (isWanted && !isWanted())
      return null
    await startEngine()
    return new Promise((resolve) => {
      let chances = null
      lineListener = (line) => {
        // (a bound, from a search still settling or cut short, isn't a score)
        const found = line.startsWith("info") && !/ (lower|upper)bound/.test(line) && line.match(/ wdl (\d+) (\d+) (\d+)/)
        if (found)
          chances = { win : found[1] / 1000, draw : found[2] / 1000, loss : found[3] / 1000 }
        if (line.startsWith("bestmove")) {
          lineListener = null
          worker.postMessage("setoption name UCI_ShowWDL value false")
          resolve(chances)
        }
      }
      worker.postMessage("ucinewgame")
      worker.postMessage("setoption name Skill Level value 20")
      worker.postMessage("setoption name MultiPV value 1")
      worker.postMessage("setoption name UCI_ShowWDL value true")
      worker.postMessage("position fen " + fen)
      worker.postMessage("go movetime " + milliseconds)
    })
  })
  queue = next.catch(() => {})
  return next
}

// a score as one number: a mate is worth more than any material, the sooner the more
export const centipawns = (score) => score.type == "cp" ? score.value : (score.value > 0 ? 100000 : -100000) - score.value * 100

// Looks at every move of the position in the background, while the player thinks (the Endgame
// Trainer: a move can then be judged the moment it's played). Returns at once, with
//   moves   { uci : { win, draw, loss, cp, depth, rank } }, filled in as the engine goes deeper
//           (the chances 0 to 1, and the score in centipawns, for the side to move)
//   done    it has finished
//   stop()  ends it: the engine is free again right away
// Queued as above.
export function scoutMoves(fen, count, milliseconds = 3000) {
  const scout = { fen, moves : {}, stopped : false, running : false, done : false,
                  stop() { this.stopped = true; if (this.running) worker.postMessage("stop") } }
  const next = queue.then(async () => {
    if (scout.stopped)
      return
    await startEngine()
    if (scout.stopped)
      return
    return new Promise((resolve) => {
      lineListener = (line) => {
        const m = line.startsWith("info") && !/ (lower|upper)bound/.test(line) &&
                  line.match(/ depth (\d+) .* multipv (\d+) score (cp|mate) (-?\d+) wdl (\d+) (\d+) (\d+) .* pv (\S+)/)
        if (m && !scout.stopped)
          scout.moves[m[8]] = { win : m[5] / 1000, draw : m[6] / 1000, loss : m[7] / 1000,
                                cp : centipawns({ type : m[3], value : Number(m[4]) }), depth : Number(m[1]), rank : Number(m[2]) }
        if (line.startsWith("bestmove")) {
          lineListener = null
          scout.running = false
          scout.done = true
          worker.postMessage("setoption name UCI_ShowWDL value false")
          worker.postMessage("setoption name MultiPV value 1")
          resolve()
        }
      }
      scout.running = true
      worker.postMessage("ucinewgame")
      worker.postMessage("setoption name Skill Level value 20")
      worker.postMessage("setoption name MultiPV value " + count)
      worker.postMessage("setoption name UCI_ShowWDL value true")
      worker.postMessage("position fen " + fen)
      worker.postMessage("go movetime " + milliseconds + queensOnly(fen))
    })
  })
  queue = next.catch(() => {})
  return scout
}

// The best moves in the position, at full strength, best first: [{ uci, win, draw, loss }],
// the chances 0 to 1 for the side to move (the Endgame Trainer's Hint). Queued as above.
export function analyseBestMoves(fen, count = 6, milliseconds = 1000, isWanted = null) {
  const next = queue.then(async () => {
    if (isWanted && !isWanted())
      return []
    await startEngine()
    return new Promise((resolve) => {
      const found = {}
      lineListener = (line) => {
        const m = line.startsWith("info") && !/ (lower|upper)bound/.test(line) &&
                  line.match(/ multipv (\d+) .* wdl (\d+) (\d+) (\d+) .* pv (\S+)/)
        if (m)
          found[m[1]] = { uci : m[5], win : m[2] / 1000, draw : m[3] / 1000, loss : m[4] / 1000 }
        if (line.startsWith("bestmove")) {
          lineListener = null
          worker.postMessage("setoption name UCI_ShowWDL value false")
          worker.postMessage("setoption name MultiPV value 1")
          // (a search cut short can leave a move in two places: its first is the newer)
          const moves = Object.keys(found).sort((a, b) => a - b).map((k) => found[k])
          resolve(moves.filter((m, i) => moves.findIndex((x) => x.uci == m.uci) == i))
        }
      }
      worker.postMessage("ucinewgame")
      worker.postMessage("setoption name Skill Level value 20")
      worker.postMessage("setoption name MultiPV value " + count)
      worker.postMessage("setoption name UCI_ShowWDL value true")
      worker.postMessage("position fen " + fen)
      worker.postMessage("go movetime " + milliseconds + queensOnly(fen))
    })
  })
  queue = next.catch(() => {})
  return next
}

// The engine's best line in the position, at full strength (Game Review):
// resolves to { pv : [UCI moves], score } with the score from the side to
// move's point of view ({ type : "cp" | "mate", value }), or { pv : [], score
// : null } if it gave none. Queued with analysePosition. isWanted as above.
export function analyseLine(fen, milliseconds = 1000, isWanted = null) {
  const next = queue.then(async () => {
    if (isWanted && !isWanted())
      return { pv : [], score : null }
    await startEngine()
    return new Promise((resolve) => {
      let pv = [], score = null
      lineListener = (line) => {
        if (line.startsWith("info") && line.includes(" pv ")) {
          const multipv = line.match(/ multipv (\d+)/)
          const found = line.match(/ score (cp|mate) (-?\d+)/)
          const moves = line.match(/ pv (.+)$/)
          if (found && moves && (multipv == null || multipv[1] == "1")) {
            score = { type : found[1], value : parseInt(found[2]) }
            pv = moves[1].trim().split(/\s+/)
          }
        }
        if (line.startsWith("bestmove")) {
          lineListener = null
          const best = line.split(" ")[1] || ""
          if (pv.length == 0 && best && best != "(none)")
            pv = [best]
          resolve({ pv, score })
        }
      }
      worker.postMessage("ucinewgame")
      worker.postMessage("setoption name Skill Level value 20")
      worker.postMessage("setoption name MultiPV value 1")
      worker.postMessage("position fen " + fen)
      worker.postMessage("go movetime " + milliseconds)
    })
  })
  queue = next.catch(() => {})
  return next
}
