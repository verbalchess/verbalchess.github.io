// Explore from a position: the player makes any moves, and Stockfish (on the device)
// shows its best four with their scores. What Stockfish finds is kept by position
// (stockfishEngine.js), so taking a move back, or coming back to a position, shows its
// four at once. The same idea as Game Review's Explore (GameReviewPanel.vue), here for
// the exercises, which show it after an answer.

import { ref } from 'vue'
import { Chess } from 'chess.js'
import { stopSearch, analyseLines, rememberedLines, followLines } from '@/composables/stockfishEngine.js'
import { translatePhrase } from '@/composables/translation'

const LINES = 4, MS = 800
const KEEP_THINKING_MS = 30000, SHOW_DEPTH = 8, SHOW_EVERY = 400

// keepThinking: go on for up to 30 seconds and update the scores (the Endgame Trainer, where
// a quick look can miss a deep win). start's known: { fen, moves (UCI) }, moves checked ahead
// of time by a longer search or the tablebase; at that position they're marked and come first.
export function useExplore({ keepThinking = false } = {}) {
  const exploring = ref(false)
  const lines = ref([])                 // { uci, san, white (score for White), text }
  const thinking = ref(false)
  const over = ref("")                  // Checkmate, Stalemate, Draw
  const lineText = ref("")              // the moves made, numbered ("15... Bh5 16. Qd2")
  const fen = ref("")
  let chess = null
  let fromFen = ""
  let token = 0
  let known = null
  const marked = ref(false)             // some of the lines are known moves
  let follow = null
  const deepest = new Map()             // the last lines found for a position, and how deep

  function start(startFen, knownMoves = null) {
    known = knownMoves
    fromFen = startFen
    chess = new Chess(startFen)
    exploring.value = true
    changed()
  }
  function stop() {
    token++
    if (follow) follow.stop()
    follow = null
    stopSearch()
    exploring.value = false
    thinking.value = false
    marked.value = false
    lines.value = []
  }
  // a move ({ from, to, promotion }); the move made, or null if it isn't legal
  function play(move) {
    if (!chess) return null
    let made = null
    try { made = chess.move(move) } catch (e) { return null }
    changed()
    return made
  }
  const playUci = (uci) => play({ from : uci.slice(0, 2), to : uci.slice(2, 4), promotion : uci[4] })
  function takeBack() {
    if (!chess || chess.history().length == 0) return false
    chess.undo()
    changed()
    return true
  }
  const moves = () => chess ? chess.moves({ verbose : true }) : []
  const canTakeBack = () => !!chess && chess.history().length > 0

  function numbered() {
    const parts = fromFen.split(" ")
    let number = parseInt(parts[5]) || 1
    let white = parts[1] == "w"
    const out = []
    chess.history().forEach((san, i) => {
      if (white) out.push(number + ". " + san)
      else out.push((i == 0 ? number + "... " : "") + san)
      if (!white) number++
      white = !white
    })
    return out.join(" ")
  }

  async function changed() {
    fen.value = chess.fen()
    lineText.value = numbered()
    lines.value = []
    over.value = ""
    marked.value = false
    const mine = ++token
    if (follow) follow.stop()
    follow = null
    if (chess.isGameOver()) {
      thinking.value = false
      over.value = chess.isCheckmate() ? translatePhrase("Checkmate") :
                   chess.isStalemate() ? translatePhrase("Stalemate") : translatePhrase("Draw")
      return
    }
    const fenNow = chess.fen()
    if (keepThinking) {
      thinking.value = true
      let shown = 0
      const before = deepest.get(fenNow)
      if (before) show(before.found, fenNow)
      follow = followLines(fenNow, LINES, KEEP_THINKING_MS, (found, depth) => {
        if (mine != token) return
        const had = deepest.get(fenNow)
        if (had && had.depth > depth) return
        deepest.set(fenNow, { found, depth })
        // (not every depth: the first ones fly by. With few moves they can all be quick)
        if (depth < SHOW_DEPTH || (shown && Date.now() - shown < SHOW_EVERY)) return
        shown = Date.now()
        show(found, fenNow)
      })
      return
    }
    // a search for the position just left goes on, so it's remembered too
    let found = rememberedLines(fenNow, LINES, MS)
    if (!found) {
      thinking.value = true
      try { found = await analyseLines(fenNow, LINES, MS) } catch (e) { found = [] }
      if (mine != token) return         // the position changed while it thought
    }
    show(found, fenNow)
  }

  function show(found, fenNow) {
    const whiteToMove = fenNow.split(" ")[1] == "w"
    thinking.value = false
    const list = found.map((l) => {
      const test = new Chess(fenNow)
      let san = l.move
      try { san = test.move({ from : l.move.slice(0, 2), to : l.move.slice(2, 4), promotion : l.move[4] }).san } catch (e) {}
      const sign = whiteToMove ? 1 : -1
      if (l.score.type == "mate") {
        const white = sign * Math.sign(l.score.value) * 1000
        return { uci : l.move, san, white, text : (white > 0 ? "#" : "-#") + Math.abs(l.score.value) }
      }
      const white = sign * l.score.value / 100
      return { uci : l.move, san, white, text : (white > 0 ? "+" : "") + white.toFixed(2) }
    })
    lines.value = known && known.fen == fenNow ? withKnown(list, fenNow) : list
    marked.value = lines.value.some((l) => l.known)
  }

  // the known moves first; the ones Stockfish hasn't in its four are added, if they're few
  function withKnown(list, fenNow) {
    const isKnown = (l) => known.moves.includes(l.uci)
    const missing = known.moves.length > LINES ? [] : known.moves.filter((u) => !list.some((l) => l.uci == u)).map((u) => {
      try { return { uci : u, san : new Chess(fenNow).move({ from : u.slice(0, 2), to : u.slice(2, 4), promotion : u[4] }).san, white : 0, text : "" } }
      catch (e) { return null }
    }).filter(Boolean)
    return [...list.filter(isKnown), ...missing].map((l) => ({ ...l, known : true })).concat(list.filter((l) => !isKnown(l)))
  }

  return { marked, exploring, lines, thinking, over, lineText, fen, start, stop, play, playUci, takeBack, moves, canTakeBack }
}
