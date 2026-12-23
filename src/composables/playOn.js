// Playing on from a position (Exercises, after the answer; written after the Endgame
// Trainer's, which Henry shaped on Dec 21 and 22). The player moves one side only; the engine
// always answers. Stockfish compares the player's chances before and after each move and
// points out one that changes the result ("Now a draw.", "Now losing."). The moves are kept
// in a list: Back, or a move of the list, goes to the player's turn there, and the later moves
// stay until another is played. Hint shows up to six good moves for a moment; the scores are
// Stockfish's best four, for looking at.
//
// It owns what the board shows, so a screen gives its refs to CMChessboard, and may use the
// setters itself while it asks its question.

import { ref, computed, nextTick } from 'vue'
import { Chess } from 'chess.js'
import { buildAvailableMoves, buildVerbalSan } from '@/composables/blindfoldSupport.js'
import { translatePhrase } from '@/composables/translation'
import { analyseChances, analyseBestMoves, analysePosition, centipawns, playPosition, scoutMoves } from '@/composables/stockfishEngine.js'
import { getMaiaMove, maiaRating } from '@/composables/maiaEngine.js'
import { useExplore } from '@/composables/exploreLines.js'

export const uciOf = (m) => m.from + m.to + (m.promotion || "")
export const moveFrom = (fen, uci) => {
  try { return new Chess(fen).move({ from : uci.slice(0, 2), to : uci.slice(2, 4), promotion : uci[4] || undefined }) }
  catch (error) { return null }
}
export const arrow = (m, colour) => m.from + "-" + m.to + "-" + colour

const CHECK_MS = 600, REPLY_MS = 800, MARK_MS = 2000
const SCOUT_DEPTH = 10, CLEAR = 0.2, CRASH = 0.2
const HINTS = 6, HINTS_SAID = 3, HINT_ARROWS_MS = 1000, MANY_ARROWS = 3
const standingOf = (c) => c.win >= 0.5 ? 2 : c.loss >= 0.5 ? 0 : 1          // won, drawn, lost
const scoreOf = (c) => c.win + c.draw / 2
const STANDINGS = { w : ["White is losing", "White is even", "White is winning"], b : ["Black is losing", "Black is even", "Black is winning"] }

// opponent(): { engine : "stockfish" | "maia", skill : 0 to 20 }; classes : { good, bad } for
// the feedback; changed(): something the buttons or the kept game depend on has changed
export function usePlayOn({ opponent, sayAloud, sayText = sayAloud, sayAsOpponent, fileWords, classes, changed }) {
  // ---- the board
  const boardFen = ref("8/8/8/8/8/8/8/8 w - - 0 1")
  const animateFen = ref(null)
  const availableMoves = ref([])
  const squareMarks = ref([])
  const arrows = ref([])
  const feedback = ref("")
  const feedbackClass = ref("")
  const spoken = (move) => buildVerbalSan(move, fileWords)
  let redrawSpaces = ""
  function showFen(fen) {
    redrawSpaces = (redrawSpaces.length > 32) ? "" : redrawSpaces + " "
    boardFen.value = fen + redrawSpaces
  }
  let marksWanted = 0, arrowsWanted = 0, markTimer = null
  function setMarks(list) {
    const mine = ++marksWanted
    clearTimeout(markTimer)
    squareMarks.value = []
    nextTick(() => { if (mine == marksWanted) squareMarks.value = list })
  }
  let hintTimer = null
  function setArrows(list) {
    const mine = ++arrowsWanted
    clearTimeout(hintTimer)
    arrows.value = []
    setTimeout(() => { if (mine == arrowsWanted) arrows.value = list }, 50)
  }
  // a hint's: they go after a second, or two when there are three or more to take in
  function flashArrows(list, times = 1) {        // (times: a lesson keeps his move up longer)
    setArrows(list)
    hintTimer = setTimeout(() => setArrows([]), HINT_ARROWS_MS * times * (list.length >= MANY_ARROWS ? 2 : 1) + 50)
  }
  function markSquare(square, color) {
    setMarks([{ square, color }])
    markTimer = setTimeout(() => { squareMarks.value = [{ square, color : "ignore" }] }, MARK_MS)
  }

  // ---- the game
  const IDLE = 0, PLAYING = 1, THINKING = 2, OVER = 3
  const phase = ref(IDLE)
  const moves = ref([])                  // { san, uci, spoken }, the ones gone back over included
  const cursor = ref(0)                  // how many of them are on the board
  const standingText = ref("")
  let chess = null, startFen = "", colour = "w", fens = []
  let game = 0                           // a new number for each position: what's still on its way is dropped
  let step = 0                           // ... and for each move, back or hint
  const thinkingText = translatePhrase("Stockfish is thinking") + "..."

  // from this position; list: moves (SAN) already played, to step through
  function begin(fen, playerColour, list = []) {
    stop()
    startFen = fen
    colour = playerColour
    chess = new Chess(fen)
    fens = [fen]
    const replay = new Chess(fen)
    moves.value = []
    for (const san of list) {
      let m = null
      try { m = replay.move(san) } catch (error) { break }
      moves.value.push({ san : m.san, uci : uciOf(m), spoken : spoken(m) })
    }
  }
  function stop() {
    game++
    step++
    phase.value = IDLE
    stopScout()
    explore.stop()
    scoresShown.value = false
    clearInterval(standingTimer)
    clearTimeout(markTimer)
    moves.value = []
    cursor.value = 0
    standingText.value = ""
    chess = null
  }
  function playersTurn() {
    phase.value = PLAYING
    availableMoves.value = buildAvailableMoves(chess.moves({ verbose : true }), false)
    startScout()
    updateScores()
    followStanding()
    changed()
  }

  // a move of the player's. keepText: what's on the screen stays (it was the answer); silent:
  // it has been said; watch: Stockfish has an eye on it
  function play(chosen, { said = false, keepText = false, silent = false, watch = true } = {}) {
    if (phase.value != PLAYING && phase.value != IDLE) return
    step++
    setArrows([])
    if (!keepText) {
      setMarks([])
      feedback.value = ""
      feedbackClass.value = ""
    }
    explore.stop()
    const watched = watch ? watchMove(chosen) : null
    stopScout()
    put(chosen, said)
    if (!silent) sayAloud(spoken(chosen) + ".")
    if (over(true)) return
    reply(watched, chosen)
  }
  // animate: a spoken move and the opponent's. One made on the board is there already
  function put(m, animate) {
    const before = chess.fen()
    moves.value = [...moves.value.slice(0, cursor.value), { san : m.san, uci : uciOf(m), spoken : spoken(m) }]
    cursor.value++
    chess.move({ from : m.from, to : m.to, promotion : m.promotion })
    fens.push(chess.fen())
    if (animate) {
      animateFen.value = [before, chess.fen()]
      const mine = game
      setTimeout(() => { if (mine == game) showFen(chess.fen()) }, 250)
    }
    else
      showFen(chess.fen())
    availableMoves.value = []
  }
  async function reply(watched, played) {
    phase.value = THINKING
    changed()
    const mine = step, started = Date.now()
    const current = () => mine == step && phase.value == THINKING
    const warned = Promise.resolve(watched).then((crashed) => {
      if (!crashed || !current()) return
      setStanding(crashed.standing)
      feedback.value = "✗ " + played.san + ": " + crashed.text
      feedbackClass.value = classes.bad
      markSquare(played.to, "red")
      sayText(crashed.text)
    })
    const { engine, skill } = opponent()
    let uci = ""
    try {
      uci = engine == "maia" ? await getMaiaMove(chess.fen(), maiaRating(skill), fens.slice(0, -1))
                             : (await playPosition(chess.fen(), skill, REPLY_MS)).move
    }
    catch (error) { uci = "" }
    // (the player's move is seen to finish first)
    await new Promise((resolve) => setTimeout(resolve, Math.max(0, REPLY_MS - (Date.now() - started))))
    if (!current()) return
    await warned
    if (!current()) return
    let m = uci ? moveFrom(chess.fen(), uci) : null
    // a queen, unless that's stalemate (or the knight has a point)
    if (m && (m.promotion == "r" || m.promotion == "b")) {
      const queen = moveFrom(chess.fen(), uci.slice(0, 4) + "q")
      const after = new Chess(chess.fen())
      after.move(queen)
      if (!after.isStalemate()) m = queen
    }
    if (!m) {
      feedback.value = translatePhrase("The opponent couldn't move. Check your connection, then go Back and try again.")
      feedbackClass.value = classes.bad
      phase.value = OVER
      changed()
      return
    }
    put(m, true)
    sayAsOpponent(spoken(m) + ".")
    if (!over(true)) playersTurn()
  }
  function over(say) {
    if (!chess.isGameOver()) return false
    const mate = chess.isCheckmate(), won = mate && chess.turn() != colour
    const text = mate ? translatePhrase(won ? "Checkmate: you won." : "Checkmate: you lost.")
                      : chess.isStalemate() ? translatePhrase("Stalemate: a draw.") : translatePhrase("A draw.")
    feedback.value = text
    feedbackClass.value = won ? classes.good : mate ? classes.bad : ""
    if (say) sayText(text)
    clearInterval(standingTimer)
    standingText.value = ""
    phase.value = OVER
    availableMoves.value = []
    explore.stop()
    changed()
    return true
  }

  // ---- back and forward
  const canGoBack = () => !!chess && phase.value != IDLE && cursor.value > 0
  function goBack() {
    if (canGoBack()) goTo(Math.max(0, cursor.value - (chess.turn() == colour ? 2 : 1)))
  }
  function goToMove(ply) {
    if (chess && phase.value != IDLE) goTo(ply % 2 == 1 && ply < moves.value.length ? ply + 1 : ply)
  }
  function goTo(ply) {
    step++
    stopScout()
    explore.stop()
    clearTimeout(markTimer)
    chess = new Chess(startFen)
    fens = [startFen]
    let last = null
    for (const m of moves.value.slice(0, ply)) {
      last = chess.move({ from : m.uci.slice(0, 2), to : m.uci.slice(2, 4), promotion : m.uci[4] })
      fens.push(chess.fen())
    }
    cursor.value = ply
    feedback.value = ""
    feedbackClass.value = ""
    setArrows([])
    setMarks([])
    showFen(chess.fen())
    if (over(false)) return
    if (chess.turn() == colour) playersTurn()
    else reply(null, last)               // (the reply never came)
  }
  // the list, two moves a round, numbered as in the game it comes from
  const rows = computed(() => {
    if (!moves.value.length) return []
    const parts = startFen.split(" ")
    let number = parseInt(parts[5]) || 1
    const out = []
    moves.value.forEach((m, i) => {
      const white = (parts[1] == "w") == (i % 2 == 0)
      if (white || i == 0) out.push({ number : number + (white ? "." : "..."), moves : [] })
      out[out.length - 1].moves.push({ ...m, ply : i + 1 })
      if (!white) number++
    })
    return out
  })

  // ---- Stockfish looks at every move while the player thinks, so a move is judged at once
  let scout = null
  function startScout() {
    stopScout()
    const count = chess.moves({ verbose : true }).filter((m) => !m.promotion || m.promotion == "q").length
    scout = scoutMoves(chess.fen(), count, scoresShown.value ? 1000 : 3000)   // (the scores need the engine too)
  }
  function stopScout() {
    if (scout) scout.stop()
    scout = null
  }
  function scouted(uci) {
    const found = scout ? scout.moves[uci] : null
    return found && found.depth >= SCOUT_DEPTH ? found : null
  }
  function scoutedMoves(needed) {
    if (!scout) return []
    const list = Object.keys(scout.moves).map((uci) => ({ uci, ...scout.moves[uci] })).filter((m) => m.depth >= SCOUT_DEPTH)
                       .sort((a, b) => (scoreOf(b) - scoreOf(a)) || (b.depth - a.depth) || (a.rank - b.rank))
    return list.length >= Math.min(needed, chess.moves().length) ? list : []
  }
  // Is this move about as good as the other one (closeCp centipawns), or good enough by itself
  // (enoughCp)? At once when both have been looked at, otherwise after a short look at the
  // positions after them. null: it can't be told
  function compareNow(uci, otherUci, closeCp, enoughCp = Infinity) {
    const mine = scouted(uci), other = scouted(otherUci)
    return mine && other ? mine.cp >= other.cp - closeCp || mine.cp >= enoughCp : null
  }
  async function compare(uci, otherUci, closeCp, enoughCp = Infinity) {
    const now = compareNow(uci, otherUci, closeCp, enoughCp)
    if (now != null) return now
    stopScout()
    explore.stop()
    const fen = chess.fen()
    const scoreAfter = async (u) => {
      const after = new Chess(fen)
      after.move(moveFrom(fen, u))
      if (after.isGameOver()) return after.isCheckmate() ? 100000 : 0
      return -centipawns((await analysePosition(after.fen(), CHECK_MS)).score)
    }
    try {
      const mine = await scoreAfter(uci)
      return mine >= enoughCp || mine >= await scoreAfter(otherUci) - closeCp
    }
    catch (error) { return null }
  }
  // resolves to { standing, text } when the move spoils the result, or null
  async function watchMove(chosen) {
    const fen = chess.fen(), mine = game
    const best = scoutedMoves(1)[0]
    const looked = scouted(uciOf(chosen))
    stopScout()
    const after = new Chess(fen)
    after.move({ from : chosen.from, to : chosen.to, promotion : chosen.promotion })
    if (after.isGameOver()) return null
    const verdict = (was, now) => (standingOf(now) >= standingOf(was) || scoreOf(was) - scoreOf(now) < CRASH) ? null
      : { standing : standingOf(now), text : translatePhrase(standingOf(now) == 1 ? "Now a draw." : "Now losing.") }
    if (best && looked) {
      if (scoreOf(best) - scoreOf(looked) < CRASH / 2) return null
      const chance = standingOf(best) == 2 ? looked.win : 1 - looked.loss
      if (chance <= CLEAR || chance >= 1 - CLEAR) return verdict(best, looked)
    }
    try {
      const wanted = () => mine == game
      const theirs = await analyseChances(after.fen(), CHECK_MS, wanted)
      const was = best || await analyseChances(fen, CHECK_MS, wanted)
      return was && theirs ? verdict(was, { win : theirs.loss, draw : theirs.draw, loss : theirs.win }) : null
    }
    catch (error) { return null }
  }
  let standingTimer = null
  function setStanding(standing) {
    standingText.value = translatePhrase(STANDINGS[colour][standing])
  }
  function followStanding() {
    clearInterval(standingTimer)
    const mine = scout
    standingTimer = setInterval(() => {
      if (scout != mine || !mine || phase.value != PLAYING) { clearInterval(standingTimer); return }
      const best = scoutedMoves(1)[0]
      if (best) setStanding(standingOf(best))
      if (mine.done) clearInterval(standingTimer)
    }, 150)
  }

  // ---- Hint and the scores
  async function hint() {
    if (phase.value != PLAYING) return
    const mine = ++step
    const fen = chess.fen()
    let list = scoutedMoves(HINTS)
    if (!list.length) {
      stopScout()
      explore.stop()
      feedback.value = thinkingText
      feedbackClass.value = ""
      try { list = await analyseBestMoves(fen, HINTS, 1000, () => mine == step) } catch (error) { list = [] }
      if (mine != step || phase.value != PLAYING) return
      updateScores()
    }
    // as good as the best one: the same result, and near its score. When lost, only the best
    const best = list[0]
    const good = list.filter((m, i) => i == 0 || (standingOf(best) > 0 && standingOf(m) == standingOf(best) &&
                                                  scoreOf(best) - scoreOf(m) < CRASH)).slice(0, HINTS)
                     .map((m) => moveFrom(fen, m.uci)).filter(Boolean)
    showHint(good, "", good.length == HINTS && chess.moves().length > HINTS)
  }
  // the moves as arrows for a moment, with their names; about: what comes before them
  function showHint(good, about = "", more = false) {
    if (!good.length) { feedback.value = about; return }
    flashArrows(good.slice(0, HINTS).map((m) => arrow(m, "blue")))
    const lead = about + translatePhrase("Good moves") + ": "
    feedback.value = lead + good.slice(0, HINTS).map((m) => m.san).join(", ") + (more || good.length > HINTS ? ", ..." : ".")
    feedbackClass.value = classes.hint || ""
    sayAloud(lead + good.slice(0, HINTS_SAID).map(spoken).join(", ") + ".")
  }
  const explore = useExplore({ keepThinking : true })
  const scoresShown = ref(false)
  function updateScores() {
    if (scoresShown.value && phase.value == PLAYING) explore.start(chess.fen())
  }
  function showScores(show) {
    if (show == scoresShown.value || (show && phase.value != PLAYING)) return
    scoresShown.value = show
    if (show) {
      if (scout) scout.stop()            // (what it has found so far is kept)
      updateScores()
    }
    else
      explore.stop()
    changed()
  }

  return { boardFen, animateFen, availableMoves, squareMarks, arrows, showFen, setMarks, setArrows, flashArrows, markSquare,
           feedback, feedbackClass, spoken, IDLE, PLAYING, THINKING, OVER, phase, moves, cursor, rows, standingText,
           begin, stop, playersTurn, play, canGoBack, goBack, goToMove, hint, showHint, compare, compareNow, scoresShown, showScores,
           stopLooking : () => { stopScout(); explore.stop() }, scores : explore.lines, scoresThinking : explore.thinking, fen : () => chess ? chess.fen() : "" }
}
