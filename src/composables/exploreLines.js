// Explore from a position: the player makes any moves, and Stockfish (on the device)
// shows its best four with their scores. What Stockfish finds is kept by position
// (stockfishEngine.js), so taking a move back, or coming back to a position, shows its
// four at once. The same idea as Game Review's Explore (GameReviewPanel.vue), here for
// the exercises, which show it after an answer.

import { ref } from 'vue'
import { Chess } from 'chess.js'
import { stopSearch, analyseLines, rememberedLines } from '@/composables/stockfishEngine.js'
import { translatePhrase } from '@/composables/translation'

const LINES = 4, MS = 800

export function useExplore() {
  const exploring = ref(false)
  const lines = ref([])                 // { uci, san, white (score for White), text }
  const thinking = ref(false)
  const over = ref("")                  // Checkmate, Stalemate, Draw
  const lineText = ref("")              // the moves made, numbered ("15... Bh5 16. Qd2")
  const fen = ref("")
  let chess = null
  let fromFen = ""
  let token = 0

  function start(startFen) {
    fromFen = startFen
    chess = new Chess(startFen)
    exploring.value = true
    changed()
  }
  function stop() {
    token++
    stopSearch()
    exploring.value = false
    thinking.value = false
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
    const mine = ++token
    if (chess.isGameOver()) {
      thinking.value = false
      over.value = chess.isCheckmate() ? translatePhrase("Checkmate") :
                   chess.isStalemate() ? translatePhrase("Stalemate") : translatePhrase("Draw")
      return
    }
    const fenNow = chess.fen()
    const whiteToMove = chess.turn() == "w"
    // a search for the position just left goes on, so it's remembered too
    let found = rememberedLines(fenNow, LINES, MS)
    if (!found) {
      thinking.value = true
      try { found = await analyseLines(fenNow, LINES, MS) } catch (e) { found = [] }
      if (mine != token) return         // the position changed while it thought
    }
    thinking.value = false
    lines.value = found.map((l) => {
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
  }

  return { exploring, lines, thinking, over, lineText, fen, start, stop, play, playUci, takeBack, moves, canTakeBack }
}
