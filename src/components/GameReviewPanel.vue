<template>
  <div :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
    <div :style="styleMiddle">
      <div :style="styleBoard" aria-hidden="true">
        <CMChessboard :fen="boardFen" :orientation="game && game.mine == 'b' ? 'black' : 'white'" :boardSize="boardSize"
                      :arrows="boardArrows" :validMoves="exploring ? availableMoves : []" :flagBadMove="false"
                      :canPromoteToAnyPiece="false" :pieceSet="'regular'" @board-move="boardMove" />
      </div>

      <!-- Explore: from the position shown, any moves, with Stockfish's best four -->
      <div v-if="exploring" id="review-explore" :style="styleInfo" class="explore-panel">
        <div class="explore-heading">{{ exploreHeading }}</div>
        <div class="explore-line">{{ exploreLineText || exploreHint }}</div>
        <div v-if="exploreOver" class="explore-over" role="status">{{ exploreOver }}</div>
        <div v-else-if="thinking" class="explore-thinking" role="status">{{ thinkingText }}</div>
        <button type="button" v-for="l in lines" :key="l.uci" class="explore-move" @click="playUci(l.uci)">
          <span class="explore-san">{{ l.san }}</span>
          <span class="explore-score" :class="{ 'explore-plus' : l.white > 0, 'explore-minus' : l.white < 0 }">{{ l.text }}</span>
        </button>
        <div class="explore-note">{{ exploreNote }}</div>
      </div>

      <div v-show="!exploring" :style="styleInfo" id="review-moves">
        <p class="rg-status" aria-live="polite">{{ game ? status : loadingText }}</p>
        <p class="rg-summary" v-if="summary">{{ summary }}</p>
        <div v-for="pair in pairs" :key="pair.number">
          <div class="rg-pair">
            <span class="rg-number">{{ pair.number }}.</span>
            <template v-for="(ply, side) in [pair.w, pair.b]" :key="side">
              <template v-if="ply != null">
                <button type="button" :id="'rg-ply-' + ply" class="rg-move"
                        :class="{ 'rg-selected' : ply == selected, 'rg-issue' : moves[ply].point >= 0 }"
                        @click="goPly(ply)">{{ moves[ply].san + moves[ply].mark }}</button>
                <span class="rg-score">{{ moves[ply].score }}</span>
              </template>
              <template v-else>
                <span class="rg-move rg-empty">…</span><span></span>
              </template>
            </template>
          </div>
          <button type="button" v-for="ply in pair.issues" :key="'issue' + ply" :id="'rg-issue-' + ply"
                  class="rg-point" :class="{ 'rg-current' : ply == selected, 'rg-mine' : moves[ply].mover == game.mine }"
                  @click="goPly(ply)">{{ points[moves[ply].point].text }}</button>
        </div>
      </div>
    </div>
    <ToolBar :style="styleToolbar" :elements="exploring ? exploreToolbar : gameToolbar" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
  </div>
</template>

<script setup>
  // One game reviewed, for Review Games (games from Lichess and Chess.com) and
  // Play the Engine's Game Review (games against the engine, from the game's
  // end or Game History). The screen around it keeps the top line, Done,
  // Explain's tour, mute and listen.
  //
  // The whole move list, each move with its score, to be stepped through. Up
  // to five issues (turning points, both sides') sit under their moves, marked
  // ?! ? ?? and explained in words: "Move 14, you played h3. A mistake. It
  // allowed a fork, starting with Nxf7. Better was Nf5. They answered Nxf7 and
  // took advantage." On an issue the board shows the move played in yellow and
  // the better one in blue (a pair colour-blind players can tell apart).
  // Explore branches off from the position shown: any moves, with Stockfish's
  // best four and their scores (kept, so going back shows them at once); Moves
  // goes back to the list.
  //
  // Toolbar: Back, Next (a move each), Issue (the next issue), Explore/Moves,
  // Explain. Voice: "command next", "command back", "command issue",
  // "command move 15", "command first", "command last", "command explore",
  // "command scroll up/down"; exploring, "play" and a move, "command back"
  // takes one back, "command moves" (or "command game").
  //
  // props.game: { sans, startFen (piece odds, else null), evals (centipawns,
  // White's view, after each move; null for none, or a null in it, and
  // Stockfish scores those), mine : "w" | "b", evalsNote (said while it uses
  // evals) }. A new object starts a new review; null shows loadingText.
  // The screen passes words heard to handleWords (true if they were for it),
  // and calls show() when it comes back from Explain's tour.

  import { ref, computed, watch, nextTick, onUnmounted } from 'vue'
  import { Chess } from 'chess.js'
  import CMChessboard from '@/components/CMChessboard.vue'
  import ToolBar from '@/components/ToolBar.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { numbersFromWords } from '@/composables/numberWords.js'
  import { buildStyleToolbar, buildStyleMiddle, availableWidthHeight,
           isScreenPortraitOrientation, scrollElement } from '@/composables/screenSize'
  import { reviewGame, pointText, summaryText, severityMark, moveNumber, MATE } from '@/composables/gameReview.js'
  import { buildVerbalSan, buildAvailableMoves } from '@/composables/blindfoldSupport.js'
  import { parsePlay, SQUARE_WORD_LIST } from '@/composables/parsePlay.js'
  import { stopSearch, analyseLines } from '@/composables/stockfishEngine.js'

  const emit = defineEmits(['word-list', 'string-to-speak', 'explain'])
  const props = defineProps({
    game : { type : Object, default : null },
    loadingText : { type : String, default : "" },
  })

  const connectionStore = useConnectionStore()
  const windowSizeStore = useWindowSizeStore()
  const isDark = ref(connectionStore.getDarkmode != "light")
  const fileWords = connectionStore.getFileWords

  const START_FEN = new Chess().fen()
  const status = ref("")
  const summary = ref("")
  const reviewed = ref(false)      // the scores and issues are in; Explore can use Stockfish
  const moves = ref([])            // each ply: { san, move, fenBefore, fenAfter, number, mover, score, mark, point }
  const points = ref([])           // the issues: [{ ...point, text, spoken }]
  const selected = ref(-1)         // the ply shown, -1 the start
  const boardFen = ref(START_FEN)
  const boardArrows = ref([])
  let startFen = START_FEN
  let reviewing = 0                // which review is running; a new game or leaving stops it

  // the move list by move number: "15. h3? +0.4 Bh5 -0.1", then the issues of
  // those two moves. A game can start with Black to move (piece odds): "1. … e5".
  const pairs = computed(() => {
    const out = []
    moves.value.forEach((m, ply) => {
      let pair = out[out.length - 1]
      if (!pair || pair.number != m.number)
        out.push(pair = { number : m.number, w : null, b : null, issues : [] })
      pair[m.mover] = ply
      if (m.point >= 0)
        pair.issues.push(ply)
    })
    return out
  })

  // a score, White's view in centipawns, as "+0.4", "-1.2", "#3", "-#3"
  function scoreText(cp) {
    if (cp == null)
      return ""
    if (Math.abs(cp) > MATE - 1000) {
      const n = MATE - Math.abs(cp)
      return n == 0 ? "#" : (cp > 0 ? "#" : "-#") + n
    }
    const pawns = cp / 100
    return (pawns > 0 ? "+" : "") + pawns.toFixed(1)
  }

  watch(() => props.game, (game) => { if (game) start(game) })

  async function start(game) {
    const token = ++reviewing
    const wanted = () => token == reviewing
    analysisToken++
    exploreCache.clear()
    exploring.value = false
    reviewed.value = false
    points.value = []
    summary.value = ""
    selected.value = -1
    startFen = game.startFen || START_FEN
    boardFen.value = startFen
    boardArrows.value = []

    // the moves can be stepped through while the scores come in
    const chess = new Chess(startFen)
    const list = []
    for (const san of game.sans) {
      const fenBefore = chess.fen()
      let move = null
      try { move = chess.move(san) } catch (e) {}
      if (!move)
        break
      list.push({ san : move.san, move, fenBefore, fenAfter : chess.fen(), number : moveNumber(fenBefore),
                  mover : move.color, score : "", mark : "", point : -1 })
    }
    moves.value = list
    setGameToolbar()
    emit("word-list", GAME_WORDS)

    const scoring = translatePhrase("Stockfish is scoring the moves...")
    status.value = game.evals && !game.evals.some((e) => e == null) ? (game.evalsNote || "") : scoring
    const result = await reviewGame({ sans : game.sans, evals : game.evals, startFen : game.startFen }, game.mine, (p) => {
      if (!wanted()) return
      status.value = p.stage == "scoring" ? scoring + " " + p.done + " / " + p.total
                                          : translatePhrase("Looking closer at the turning points...") + " " + p.done + " / " + p.total
    }, wanted)
    if (!result || !wanted())
      return
    const mine = game.mine
    points.value = result.points.map((p) => ({ ...p, text : pointText(p, mine, (m) => m.san),
                                                spoken : pointText(p, mine, (m) => buildVerbalSan(m, fileWords)) }))
    moves.value = moves.value.map((m, ply) => {
      const point = points.value.findIndex((p) => p.ply == ply)
      return { ...m, score : scoreText(result.scores[ply + 1]), point, mark : point >= 0 ? severityMark(points.value[point].drop) : "" }
    })
    summary.value = summaryText(result.points, mine)
    status.value = ""
    reviewed.value = true
    // straight to the first issue, after the summary; Back steps back from there
    if (points.value.length)
      goPly(points.value[0].ply, summary.value)
    else {
      setGameToolbar()
      say(summary.value)
    }
  }

  // "15. h3" or "15... Bh5"; the start
  function moveName(ply) {
    if (ply < 0)
      return translatePhrase("the start")
    const m = moves.value[ply]
    return m.number + (m.mover == "w" ? ". " : "... ") + m.san
  }

  // the position after a move (-1 the start); on an issue, the move played in
  // yellow and the better one in blue
  function goPly(ply, before = "") {
    if (ply < -1 || ply >= moves.value.length)
      return
    selected.value = ply
    const m = ply >= 0 ? moves.value[ply] : null
    const p = m && m.point >= 0 ? points.value[m.point] : null
    const arrow = (mv, color) => mv.from + "-" + mv.to + "-" + color
    const arrows = []
    if (p) {
      arrows.push(arrow(p.played, "yellow"))
      if (p.better && p.better.san != p.played.san)
        arrows.push(arrow(p.better, "blue"))
    }
    boardArrows.value = []
    nextTick(() => setTimeout(() => {
      boardFen.value = m ? m.fenAfter : startFen
      boardArrows.value = arrows
    }, 50))
    setGameToolbar()
    nextTick(() => scrollIntoList(document.getElementById(p ? "rg-issue-" + ply : "rg-ply-" + ply)))
    let words = ""
    if (p)
      words = p.spoken
    else if (m)
      words = translateEnglishWords("Move") + " " + m.number + ", " + buildVerbalSan(m.move, fileWords) + "."
    else
      words = translatePhrase("the start")
    say((before ? before + " " : "") + words)
  }

  // the next issue after the move shown, round to the first after the last
  function nextIssue() {
    if (points.value.length == 0)
      return
    const after = points.value.find((p) => p.ply > selected.value)
    goPly((after || points.value[0]).ply)
  }

  // "command move 15": White's 15th move (Black's if White has none there)
  function goMoveNumber(n) {
    const ply = moves.value.findIndex((m) => m.number == n)
    if (ply >= 0)
      goPly(ply)
    else if (n > 0 && moves.value.length)
      goPly(moves.value.length - 1)
  }

  // centre a move (or an issue) in the list by scrolling only the list
  function scrollIntoList(element) {
    const list = document.getElementById("review-moves")
    if (!element || !list)
      return
    const listBox = list.getBoundingClientRect()
    const box = element.getBoundingClientRect()
    list.scrollTop += (box.top + box.height / 2) - (listBox.top + listBox.height / 2)
  }

  function stop() {
    reviewing++
    analysisToken++
    exploring.value = false
    stopSearch()
  }
  onUnmounted(stop)

  // ---- Explore: from the position shown, the player makes any moves, and
  // Stockfish (on the device) shows its best four with their scores. What
  // Stockfish found is kept by position for this game, so taking a move back
  // (or coming back to a position) shows its four at once.
  const exploring = ref(false)
  const availableMoves = ref([])
  const lines = ref([])                 // { uci, san, white (score for White), text }
  const thinking = ref(false)
  const exploreOver = ref("")
  const exploreLineText = ref("")
  const exploreHeading = ref("")
  const voiceOn = connectionStore.getUseVoice != "no"
  const exploreHint = translatePhrase("Make a move on the board, or tap one of Stockfish's.") +
                      (voiceOn ? " (" + translateEnglishWords("play") + " " + translateEnglishWords("move") + ")" : "")
  const thinkingText = translatePhrase("Stockfish is thinking") + "..."
  const exploreNote = translatePhrase("Scores are for White: + White is better, - Black is better.")
  const exploreCache = new Map()        // position (FEN) -> its lines
  let exploreChess = null
  let exploreFromFen = ""
  let analysisToken = 0

  function startExplore() {
    if (!reviewed.value)
      return                          // Stockfish is still scoring the game
    const m = selected.value >= 0 ? moves.value[selected.value] : null
    exploreFromFen = m ? m.fenAfter : startFen
    exploreChess = new Chess(exploreFromFen)
    exploreHeading.value = translatePhrase("Exploring from") + " " + moveName(selected.value)
    exploring.value = true
    boardArrows.value = []
    emit("word-list", EXPLORE_WORDS)
    exploreChanged()
    say(exploreHeading.value)
  }

  function backToMoves() {
    analysisToken++
    stopSearch()
    exploring.value = false
    thinking.value = false
    availableMoves.value = []
    emit("word-list", GAME_WORDS)
    goPly(selected.value)
  }

  function boardMove(i) {
    const chosen = exploring.value && availableMoves.value[i] && availableMoves.value[i].chessJS
    if (chosen)
      play({ from : chosen.from, to : chosen.to, promotion : chosen.promotion })
  }

  function playUci(uci) {
    play({ from : uci.slice(0, 2), to : uci.slice(2, 4), promotion : uci[4] })
  }

  function play(move) {
    let made = null
    try { made = exploreChess.move(move) } catch (e) { return }
    exploreChanged()
    if (made)
      say(buildVerbalSan(made, fileWords))
  }

  function takeBack() {
    if (exploreChess.history().length == 0)
      return
    exploreChess.undo()
    exploreChanged()
  }

  // "play" and a move, while exploring: any legal move. Something heard that
  // isn't possible is said back with "Not possible."
  function moveSaid(words, from) {
    const result = parsePlay(words, from, availableMoves, false)
    if (result[0] == "ambiguous") {
      say(words.slice(from).join(" ") + ". " + translatePhrase("Not possible."))
      return
    }
    if (result[0] == "play")
      boardMove(result[1])
  }

  // the moves made while exploring, numbered from where it started ("15... Bh5 16. Qd2")
  function lineText() {
    const parts = exploreFromFen.split(" ")
    let number = parseInt(parts[5]) || 1
    let white = parts[1] == "w"
    const out = []
    exploreChess.history().forEach((san, i) => {
      if (white) out.push(number + ". " + san)
      else out.push((i == 0 ? number + "... " : "") + san)
      if (!white) number++
      white = !white
    })
    return out.join(" ")
  }

  async function exploreChanged() {
    boardFen.value = exploreChess.fen()
    availableMoves.value = buildAvailableMoves(exploreChess.moves({ verbose : true }), false)
    exploreLineText.value = lineText()
    setExploreToolbar()
    lines.value = []
    exploreOver.value = ""
    const token = ++analysisToken
    if (exploreChess.isGameOver()) {
      thinking.value = false
      exploreOver.value = exploreChess.isCheckmate() ? translatePhrase("Checkmate") :
                          exploreChess.isStalemate() ? translatePhrase("Stalemate") : translatePhrase("Draw")
      return
    }
    const fenNow = exploreChess.fen()
    if (exploreCache.has(fenNow)) {
      stopSearch()                    // a search for the position before may still be running
      thinking.value = false
      lines.value = exploreCache.get(fenNow)
      return
    }
    thinking.value = true
    const whiteToMove = exploreChess.turn() == "w"
    let found = []
    try { found = await analyseLines(fenNow, 4, 800) } catch (e) {}
    if (token != analysisToken)
      return                          // the position changed while it thought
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
    if (lines.value.length)
      exploreCache.set(fenNow, lines.value)
  }

  // ---- toolbar (at most 5)
  const gameToolbar = ref([])
  const exploreToolbar = ref([])
  const toolbarTrigger = ref(0)
  const G_BACK = 0, G_NEXT = 1, G_ISSUE = 2, G_EXPLORE = 3, G_EXPLAIN = 4
  const E_TAKE_BACK = 10, E_MOVES = 11
  function setGameToolbar() {
    const n = moves.value.length, ply = selected.value
    gameToolbar.value = [
      { index : G_BACK, label : translateEnglishWords("Back"), disabled : ply < 0 },
      { index : G_NEXT, label : translateEnglishWords("Next"), disabled : ply >= n - 1 },
      { index : G_ISSUE, label : translateEnglishWords("Issue"), disabled : points.value.length == 0 },
      { index : G_EXPLORE, label : translateEnglishWords("Explore"), disabled : !reviewed.value },
      { index : G_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false },
    ]
    toolbarTrigger.value++
  }
  // exploring, the toggle reads Moves where Explore was
  function setExploreToolbar() {
    exploreToolbar.value = [
      { index : E_TAKE_BACK, label : translateEnglishWords("Back"), disabled : exploreChess.history().length == 0 },
      { index : G_NEXT, label : translateEnglishWords("Next"), disabled : true },
      { index : G_ISSUE, label : translateEnglishWords("Issue"), disabled : true },
      { index : E_MOVES, label : translateEnglishWords("Moves"), disabled : false },
      { index : G_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false },
    ]
    toolbarTrigger.value++
  }
  function toolbarClick(i) {
    if (i == G_BACK) goPly(selected.value - 1)
    else if (i == G_NEXT) goPly(selected.value + 1)
    else if (i == G_ISSUE) nextIssue()
    else if (i == G_EXPLORE) startExplore()
    else if (i == G_EXPLAIN) emit("explain")
    else if (i == E_TAKE_BACK) takeBack()
    else if (i == E_MOVES) backToMoves()
  }

  function say(text) {
    emit("string-to-speak", text)
  }

  // ---- voice: the screen adds its own words (done, explain, mute, listen)
  const NUMBERS = "one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen " +
                  "sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred"
  const GAME_WORDS = "command back next issue move first last explore scroll up down " + NUMBERS
  const MOVE_WORDS = "play rook bishop knight king queen pawn takes capture castle short long to " + SQUARE_WORD_LIST
  const EXPLORE_WORDS = "command back moves game " + MOVE_WORDS

  // true if the words were for the review
  function handleWords(text) {
    const words = text.toLowerCase().split(" ").filter((w) => w != "")
    if (exploring.value) {
      const playAt = words.indexOf("play")
      if (playAt >= 0) {
        moveSaid(words, playAt + 1)
        return true
      }
    }
    const at = words.indexOf("command")
    if (at < 0)
      return false
    const said = words.slice(at + 1)
    const has = (w) => said.includes(w)
    if (exploring.value) {
      if (has("moves") || has("game")) backToMoves()
      else if (has("back")) takeBack()
      else return false
      return true
    }
    if (has("move")) goMoveNumber(numbersFromWords(said.slice(said.indexOf("move") + 1))[0] || 0)
    else if (has("next")) goPly(selected.value + 1)
    else if (has("back")) goPly(selected.value - 1)
    else if (has("issue")) nextIssue()
    else if (has("first")) goPly(-1)
    else if (has("last")) goPly(moves.value.length - 1)
    else if (has("explore")) startExplore()
    else if (has("scroll")) scrollElement("review-moves", has("up") ? "up" : "down")
    else return false
    return true
  }

  // back from Explain's tour: the board as it was, arrows too
  function show() {
    if (exploring.value) {
      setExploreToolbar()
      emit("word-list", EXPLORE_WORDS)
    }
    else {
      emit("word-list", GAME_WORDS)
      goPly(selected.value)
    }
  }

  const words = () => exploring.value ? EXPLORE_WORDS : GAME_WORDS

  defineExpose({ handleWords, show, stop, words })

  // ---- layout: the board and the moves beside it (landscape) or under it (portrait)
  const styleToolbar = ref({})
  const styleMiddle = ref({})
  const styleBoard = ref({})
  const styleInfo = ref({})
  const boardSize = ref(100)
  function layout() {
    const space = availableWidthHeight()
    styleToolbar.value = buildStyleToolbar(space)
    styleMiddle.value = buildStyleMiddle(space)
    const middleHeight = space.height - 56
    const left = space.leftRightIndent
    if (isScreenPortraitOrientation(space)) {
      const side = Math.floor(Math.min(space.width - left * 2, middleHeight * 0.5))
      boardSize.value = side
      styleBoard.value = { position : "absolute", top : "0px", left : Math.floor((space.width - side) / 2) + "px", width : side + "px", height : side + "px" }
      styleInfo.value = { position : "absolute", top : (side + 8) + "px", left : left + "px", width : (space.width - left * 2) + "px",
                          height : (middleHeight - side - 8) + "px", "overflow-y" : "auto" }
    }
    else {
      const side = Math.floor(Math.min(space.width * 0.5, middleHeight * 0.95))
      boardSize.value = side
      styleBoard.value = { position : "absolute", top : "0px", left : left + "px", width : side + "px", height : side + "px" }
      styleInfo.value = { position : "absolute", top : "0px", left : (left + side + 16) + "px", width : (space.width - side - left * 2 - 16) + "px",
                          height : middleHeight + "px", "overflow-y" : "auto" }
    }
  }
  layout()
  watch(() => windowSizeStore.getWindowSize, layout)

  setGameToolbar()
  if (props.game)
    start(props.game)
</script>

<style scoped>
/* the progress line ("Stockfish is scoring the moves... 12 / 80") in bold, so it isn't missed */
.rg-status { min-height: 1.4em; font-size: 1em; font-weight: bold; margin: 2px 0 6px; }
.rg-summary { font-weight: bold; margin: 2px 0 6px; }

/* the move list: "15.  h3?  +0.4   Bh5  -0.1" */
.rg-pair { display: grid; grid-template-columns: 3em 1fr 4em 1fr 4em; column-gap: 6px; align-items: center; padding: 1px 0; }
.rg-number { opacity: 0.7; }
.rg-move { text-align: left; padding: 3px 6px; border: 1px solid transparent; border-radius: 4px;
           background: transparent; color: inherit; cursor: pointer; font-size: 1em; }
.rg-move.rg-empty { cursor: default; opacity: 0.6; }
.rg-move.rg-issue { font-weight: bold; }
.rg-move.rg-selected { border-color: currentColor; background: rgba(128, 128, 128, 0.35); }
.rg-score { font-variant-numeric: tabular-nums; font-size: 0.9em; opacity: 0.8; }

/* an issue, under its move: the player's own marked on the left; the one shown in bold */
.rg-point { display: block; width: 100%; text-align: left; padding: 8px 10px; margin: 2px 0 8px;
            border: 1px solid #888; border-radius: 6px; background: transparent; color: inherit; cursor: pointer; font-size: 1em; }
.rg-point.rg-mine { border-left: 6px solid #b08900; }
.rg-point.rg-current { font-weight: bold; border-top-width: 2px; border-right-width: 2px; border-bottom-width: 2px; }

.explore-panel { padding: 4px 2px; }
.explore-heading { font-weight: 700; margin-bottom: 4px; }
.explore-line { margin-bottom: 8px; min-height: 1.2em; }
.explore-thinking, .explore-over { font-style: italic; margin: 6px 0; }
.explore-over { font-weight: 700; font-style: normal; }
.explore-move { display: flex; width: 100%; justify-content: space-between; padding: 8px 10px; margin: 4px 0; border: none;
                border-radius: 6px; cursor: pointer; color: inherit; font-size: 1em; background: rgba(var(--ion-color-primary-rgb), 0.12); }
.explore-san { font-weight: 600; }
.explore-score { font-variant-numeric: tabular-nums; }
.explore-plus { color: var(--ion-color-success); }
.explore-minus { color: var(--ion-color-danger); }
.explore-note { font-size: 0.8em; opacity: 0.7; margin-top: 8px; }
</style>
