<template>
  <ion-page id="endgames-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <!-- the list: Any, then each kind of ending, with the player's results and the real players' -->
      <div v-show="showState == SHOW_LIST">
        <TopLine :style="styleTopline" :title="listTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="listTopline"/>
        <ion-list id="endgame-list" :style="styleMiddle">
          <ion-item v-for="(row, i) in listRows" :key="i" button @click="openFamily(i)">
            <ion-label class="eg-row">
              <div class="eg-name">{{ i + 1 }}. {{ row.name }}</div>
              <div class="eg-results">{{ row.results }}</div>
            </ion-label>
          </ion-item>
          <ion-item lines="none">
            <ion-label class="eg-settings">{{ levelLine }}</ion-label>
          </ion-item>
        </ion-list>
        <ToolBar :style="styleToolbar" :elements="listToolbar" :trigger="listToolbarTrigger" @toolbar-click="listToolbarClick" />
      </div>

      <!-- one position -->
      <div v-show="showState == SHOW_GAME">
        <TopLine :style="styleTopline" :title="gameTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="gameTopline"/>
        <div :style="styleMiddle">
          <div :style="styleBoard" aria-hidden="true">
            <CMChessboard :fen="boardFen" :validMoves="availableMoves" :orientation="orientation" :boardSize="boardSize"
                          :animateOnePly="animateFen" :flagBadMove="true" :canPromoteToAnyPiece="false"
                          :setSquareColor="squareMarks" :arrows="arrows" @board-move="(i) => boardMove(i)" />
          </div>
          <div :style="styleTextArea" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
            <div class="eg-heading">{{ heading }}</div>
            <div class="eg-task" aria-live="polite">{{ taskText }}</div>
            <div v-if="progressText" class="eg-progress">{{ progressText }}</div>
            <div class="eg-feedback" :class="feedbackClass" aria-live="polite">{{ feedback }}</div>
            <div v-for="(line, i) in detailLines" :key="i" class="eg-detail">{{ line }}</div>
            <!-- Explore, after a result: any moves, with Stockfish's best four -->
            <div v-if="explore.exploring.value" class="explore-panel">
              <div class="explore-heading">{{ exploreHeading }}</div>
              <div class="explore-line">{{ explore.lineText.value || exploreHint }}</div>
              <div v-if="explore.over.value" class="explore-over" role="status">{{ explore.over.value }}</div>
              <div v-else-if="explore.thinking.value" class="explore-thinking" role="status">{{ thinkingText }}</div>
              <button type="button" v-for="l in explore.lines.value" :key="l.uci" class="explore-move" @click="explorePlay(l.uci)">
                <span class="explore-san">{{ l.san }}</span>
                <span class="explore-score" :class="{ 'explore-plus' : l.white > 0, 'explore-minus' : l.white < 0 }">{{ l.text }}</span>
              </button>
              <div class="explore-note">{{ exploreNote }}</div>
            </div>
          </div>
        </div>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  // Endgame Trainer (Learn & My Games), from "Endgame Trainer: harvesting positions from
  // Lichess games" (Dec 17): real endgames from rapid and classical games, at the player's
  // level (from their puzzle rating, or chosen), each with a task: win it, or hold the draw.
  // Henry, Dec 21:
  //   - the opponent is Maia at that level: it defends the way a player of that level does
  //   - the player's first moves (three, or as many as the position has) are judged: any move
  //     that keeps the result counts, not only the engine's. A move that lets it slip ends
  //     the judging (not managed) and shows the moves that kept it; Play On carries on anyway
  //   - after the judged moves, the game plays on to the end, or Next
  //   - at the end: what the real player did in that game, and how often players at that
  //     level managed these endings (the outcomes idea: what's decided at your level)
  // Quiet, as Exercises: the moves are spoken, and the task and the verdicts, briefly.

  import { IonPage, IonContent, IonList, IonItem, IonLabel } from '@ionic/vue'
  import { ref, watch, onMounted, nextTick } from 'vue'
  import { Chess } from 'chess.js'

  import CMChessboard from '@/components/CMChessboard.vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { doStartupCheck } from '@/composables/startupCheck.js'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { buildStyleToolbar, buildStyleTopline, availableWidthHeight, buildStyleMiddle,
           calculateChessBoardRect, isScreenPortraitOrientation, scrollElement } from '@/composables/screenSize'
  import { buildWordList, parseGameWordsSaid, processDescribe } from '@/composables/parsePlay.js'
  import { buildAvailableMoves, buildVerbalSan } from '@/composables/blindfoldSupport.js'
  import { fenToPosition, positionWords } from '@/composables/boardRebuild.js'
  import { numberFromWords } from '@/composables/numberWords.js'
  import { useExplore } from '@/composables/exploreLines.js'
  import { analyseChances, warmUpStockfish } from '@/composables/stockfishEngine.js'
  import { getMaiaMove, warmUpMaia } from '@/composables/maiaEngine.js'
  import { FAMILIES, BANDS, maiaRatingOfBand, loadEndgameIndex, nextEndgame, loadEndgameSettings, saveEndgameSettings,
           startingBand, loadEndgameResults, addEndgameResult, loadEndgameSeen, addEndgameSeen } from '@/composables/endgameData.js'

  const emit = defineEmits(['where-next', 'word-list', 'mic-is-muted', 'string-to-speak'])
  const props = defineProps({
    wordsSaid : { type : String, default : "" },
    wordsSaidTrigger : { type : Number, default : 0 }
  })

  const connectionStore = useConnectionStore()
  const windowSizeStore = useWindowSizeStore()
  const isDark = ref(connectionStore.getDarkmode != "light")
  const fileWords = connectionStore.getFileWords
  const languageInUse = connectionStore.getLanguageInUse
  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted", microphoneIsMuted.value)

  const SHOW_LIST = 0, SHOW_GAME = 1, SHOW_EXPLAINTOUR = 2
  const showState = ref(SHOW_LIST)

  const CHOICES = ["any", ...FAMILIES]
  const FAMILY_NAMES = { any : "Any Ending", pawn : "Pawn Endings", rook : "Rook Endings", minor : "Bishop and Knight Endings",
                         queen : "Queen Endings", mixed : "Mixed Endings", complex : "Complex Endings" }
  const BAND_NAMES = { novice : "Novice", beginner : "Beginner", intermediate : "Intermediate", advanced : "Advanced",
                       expert : "Expert", master : "Master" }
  const BAND_RANGES = { novice : "-1199", beginner : "1200-1399", intermediate : "1400-1599", advanced : "1600-1799",
                        expert : "1800-1999", master : "2000+" }
  const familyName = (f) => translatePhrase(FAMILY_NAMES[f])
  const bandName = (b) => translateEnglishWords(BAND_NAMES[b])
  const listTitle = translatePhrase("Endgame Trainer")

  // ---- voice
  const LIST_WORDS = "command done explain mute listen scroll up down level any pawn pawns rook rooks bishop knight minor " +
                     "queen queens mixed complex novice beginner intermediate advanced expert master one two three four five six seven"
  const GAME_WORDS = buildWordList("computer", languageInUse) +
        " command done explain mute listen show next again repeat read continue explore back endgame"
  emit("word-list", LIST_WORDS)

  // quiet (App.vue QUIET_SCREENS): the moves, the task and the verdicts
  const sayAloud = (text) => emit('string-to-speak', true, text, true)
  const sayAsOpponent = (text) => emit('string-to-speak', false, text, true)   // the opponent's voice

  // ---- the list
  const settings = ref(loadEndgameSettings())
  const band = ref("intermediate")           // (the level in play: the chosen one, or the puzzle rating's)
  const listRows = ref([])
  const levelLine = ref("")
  var index = null
  function percent(x) { return Math.round(100 * x) + "%" }
  function buildList() {
    const results = loadEndgameResults()
    listRows.value = CHOICES.map((f) => {
      const families = f == "any" ? FAMILIES : [f]
      let tried = 0, managed = 0
      for (const g of families) {
        const r = results[g + "." + band.value]
        if (r) { tried += r.tried; managed += r.managed }
      }
      const yours = tried ? translatePhrase("You") + ": " + managed + "/" + tried : translatePhrase("Not tried yet")
      const entry = index && f != "any" ? (((index.families[f] || {}).bands || {})[band.value]) : null
      const theirs = entry ? " · " + translatePhrase("Players at this level") + ": " + percent(entry.success) : ""
      return { name : familyName(f), results : yours + theirs }
    })
    levelLine.value = translatePhrase("Level") + ": " + bandName(band.value) + " (" + BAND_RANGES[band.value] + ")" +
                      (settings.value.band ? "" : " · " + translatePhrase("from your puzzle rating"))
  }
  const listToolbar = ref([])
  const listToolbarTrigger = ref(0)
  const L_LEVEL = 0, L_EXPLAIN = 1
  function setListToolbar() {
    listToolbar.value = [
      { index : L_LEVEL, label : translateEnglishWords("Level") + ": " + bandName(band.value), disabled : false },
      { index : L_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false }]
    listToolbarTrigger.value++
  }
  function setBand(b) {
    band.value = b
    settings.value = { ...settings.value, band : b }
    saveEndgameSettings(settings.value)
    buildList()
    setListToolbar()
  }
  function nextBand() {
    setBand(BANDS[(BANDS.indexOf(band.value) + 1) % BANDS.length])
  }
  function listToolbarClick(i) {
    if (i == L_LEVEL) nextBand()
    else if (i == L_EXPLAIN) explainTourInitialize()
  }
  function listTopline(what) {
    if (what == "done") emit("where-next", "/learnmenu")
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }

  // ---- one position
  var family = "any"                   // the list's choice
  const gameTitle = ref("")
  var seen = new Set()
  var record = null
  var chess = null
  var history = []                     // the positions so far, for Maia (it plays more like a person when it sees them)
  var playerColour = "w"
  var turn = 0                         // the player's judged turns done
  var judging = true                   // still judging the player's moves
  var counted = false                  // this position's result is in the player's results
  var practice = false                 // Again: the same position, not counted
  var lastSaid = ""
  var solvedToTell = false             // solved, and said after the opponent's reply
  var solvedTimer = null               // the green square goes
  var toldNext = false                 // what comes after solving one has been said, this visit
  const LOADING = 0, PLAYING = 1, THINKING = 2, RESULT = 3, EXPLORE = 4
  const phase = ref(LOADING)
  var moveCheck = 0                    // the latest check of a move by Stockfish; an older one is dropped
  var over = false                     // the game has ended (mate, draw)
  const boardFen = ref("8/8/8/8/8/8/8/8 w - - 0 1")
  const orientation = ref("white")
  const boardSize = ref(100)
  const availableMoves = ref([])
  const animateFen = ref(null)
  const squareMarks = ref([])
  const arrows = ref([])
  const heading = ref("")
  const taskText = ref("")
  const progressText = ref("")
  const feedback = ref("")
  const feedbackClass = ref("")
  const detailLines = ref([])

  var redrawSpaces = ""
  function showFen(fen) {
    redrawSpaces = (redrawSpaces.length > 32) ? "" : redrawSpaces + " "
    boardFen.value = fen + redrawSpaces
  }
  function setMarks(list) {
    squareMarks.value = []
    nextTick(() => { squareMarks.value = list })
  }
  function setArrows(list) {
    arrows.value = []
    nextTick(() => setTimeout(() => { arrows.value = list }, 50))
  }
  const colourName = (c) => translateEnglishWords(c == "w" ? "White" : "Black")
  const spoken = (move) => buildVerbalSan(move, fileWords)
  const moveFrom = (fen, uci) => {
    try { return new Chess(fen).move({ from : uci.slice(0, 2), to : uci.slice(2, 4), promotion : uci[4] || undefined }) }
    catch (error) { return null }
  }
  const arrow = (m, colour) => m.from + "-" + m.to + "-" + colour
  const uciOf = (m) => m.from + m.to + (m.promotion || "")

  // the toolbar
  const toolbarElements = ref([])
  const toolbarTrigger = ref(0)
  const T_SHOW = 0, T_NEXT = 1, T_AGAIN = 2, T_CONTINUE = 3, T_EXPLAIN = 4, T_EXPLORE = 5, T_BACK = 6, T_ENDGAME = 7
  const LABELS = ["Show", "Next", "Again", "Play On", "Explain", "Explore", "Back", "Endgame"]
  function setToolbar() {
    let list = [T_EXPLAIN]
    if (phase.value == PLAYING || phase.value == THINKING)
      list = judging ? [T_SHOW, T_NEXT, T_EXPLAIN] : [T_NEXT, T_AGAIN, T_EXPLAIN]
    else if (phase.value == RESULT)
      list = over ? [T_NEXT, T_AGAIN, T_EXPLORE, T_EXPLAIN] : [T_NEXT, T_CONTINUE, T_AGAIN, T_EXPLORE, T_EXPLAIN]
    else if (phase.value == EXPLORE)
      list = [T_BACK, T_ENDGAME, T_EXPLAIN]
    toolbarElements.value = list.map((i) => ({ index : i, label : i == T_CONTINUE ? translatePhrase(LABELS[i]) : translateEnglishWords(LABELS[i]),
                                               disabled : (i == T_SHOW && phase.value != PLAYING) || (i == T_BACK && !explore.canTakeBack()) }))
    toolbarTrigger.value++
  }
  function toolbarClick(i) {
    switch (i) {
      case T_SHOW : showAnswer(); break
      case T_NEXT : startPosition(); break
      case T_AGAIN : if (record) startPosition(record); break
      case T_CONTINUE : playOn(); break
      case T_EXPLAIN : explainTourInitialize(); break
      case T_EXPLORE : startExplore(); break
      case T_BACK : explore.takeBack(); break
      case T_ENDGAME : endExplore(); break
    }
  }

  function openFamily(i) {
    family = CHOICES[i]
    if (!family) return
    gameTitle.value = familyName(family)
    seen = loadEndgameSeen()
    showState.value = SHOW_GAME
    emit("word-list", GAME_WORDS)
    warmUpStockfish()                  // (it checks the moves that aren't in a position's list)
    warmUpMaia()                       // (its first download is about 35 MB: started now, not at the first reply)
    nextTick(updateWidthHeights)
    startPosition()
  }

  const TASKS = { win : "to play and win.", hold : "to play and hold the draw." }
  // the next position, or (again) this one
  async function startPosition(again = null) {
    explore.stop()
    moveCheck++
    replies++
    clearTimeout(solvedTimer)
    solvedToTell = false
    phase.value = LOADING
    practice = !!again
    counted = false
    over = false
    turn = 0
    judging = true
    feedback.value = translatePhrase("Loading") + "..."
    feedbackClass.value = ""
    detailLines.value = []
    taskText.value = ""
    progressText.value = ""
    availableMoves.value = []
    setArrows([])
    setMarks([])
    setToolbar()
    let next = again
    if (!next) {
      try {
        next = await nextEndgame(family, band.value, seen)
      }
      catch (error) {
        feedback.value = navigator.onLine ? translatePhrase("The endgames could not be loaded.")
                                          : translatePhrase("These endgames aren't on this device yet. Connect to the internet to download them.")
        return
      }
    }
    if (!next) {
      feedback.value = translatePhrase("No positions are left at this level.")
      return
    }
    record = next
    chess = new Chess(record.fen)
    history = [record.fen]
    playerColour = chess.turn()
    orientation.value = playerColour == "w" ? "white" : "black"
    heading.value = familyName(record.family) + " · " + bandName(record.band)
    taskText.value = colourName(playerColour) + " " + translatePhrase(TASKS[record.task])
    feedback.value = ""
    setProgress()
    showFen(record.fen)
    phase.value = PLAYING
    availableMoves.value = buildAvailableMoves(chess.moves({ verbose : true }), false)
    setToolbar()
    lastSaid = taskText.value
    sayAloud(taskText.value)
  }
  function setProgress() {
    const total = record.keep.length
    progressText.value = judging ? translatePhrase("Checked moves") + ": " + turn + " / " + total : ""
  }

  // a move: on the board, or said. Either way it's announced in the player's voice (Henry,
  // Dec 21), so the game can be followed without looking at the screen
  function boardMove(i, said = false) {
    if (phase.value == EXPLORE && i != null && availableMoves.value[i]) {
      explorePlay(uciOf(availableMoves.value[i].chessJS))
      return
    }
    if (phase.value != PLAYING || i == null || i < 0 || i >= availableMoves.value.length) return
    const chosen = availableMoves.value[i].chessJS
    const uci = uciOf(chosen)
    if (judging && !(record.keep[turn] || []).includes(uci)) {
      checkMove(chosen, said)
      return
    }
    acceptMove(chosen, said)
  }

  // A move that isn't in the position's list. The tablebase's lists are complete, so it lets
  // the result slip. Stockfish's aren't: the harvest looked at its five best moves only, and
  // left out moves a little under its mark. So Stockfish looks at the position after the
  // move, and only a move that more likely than not gives the result away is a slip.
  const CHECK_MS = 600, KEEPS = 0.5, LISTED = 5
  const listIsFull = () => record.judge != "tb" && (record.keep[turn] || []).length == LISTED && chess.moves().length > LISTED
  async function checkMove(chosen, said) {
    if (record.judge == "tb") {
      slipped(chosen)
      return
    }
    const thisRecord = record
    const thisCheck = ++moveCheck
    const after = new Chess(chess.fen())
    after.move({ from : chosen.from, to : chosen.to, promotion : chosen.promotion })
    phase.value = THINKING
    availableMoves.value = []
    feedback.value = chosen.san + ": " + thinkingText
    feedbackClass.value = ""
    setToolbar()
    const wanted = () => record == thisRecord && moveCheck == thisCheck && phase.value == THINKING
    let keeps
    if (after.isGameOver())
      keeps = after.isCheckmate() || record.task == "hold"
    else {
      let chances = null
      try { chances = await analyseChances(after.fen(), CHECK_MS, wanted) } catch (error) { chances = null }
      if (!wanted()) return
      // the chances are the opponent's; with no answer, a full list gets the benefit of the doubt
      if (!chances) keeps = listIsFull()
      else keeps = record.task == "win" ? chances.loss >= KEEPS : 1 - chances.win >= KEEPS
    }
    phase.value = PLAYING
    feedback.value = ""
    if (keeps) acceptMove(chosen, said)
    else slipped(chosen)
  }
  function acceptMove(chosen, said) {
    const uci = uciOf(chosen)
    playMove(chosen, said)
    lastSaid = spoken(chosen) + "."
    sayAloud(lastSaid)
    if (judging) {
      turn++
      // the later checks follow the best line, so a keeping move off it ends them, managed
      const onLine = uci == (record.line || [])[2 * (turn - 1)]
      if (turn >= record.keep.length || !onLine) {
        judging = false
        count(true)
        // solved: the square goes green now, and "Solved!" comes after the opponent's reply
        solvedToTell = true
        markSolved(chosen.to)
      }
      feedback.value = "✓ " + chosen.san
      feedbackClass.value = "eg-good"
      setProgress()
    }
    if (gameOver()) return
    opponentMove()
  }
  const SOLVED_MS = 2000
  function markSolved(square) {
    clearTimeout(solvedTimer)
    setMarks([{ square, color : "green" }])
    // (only this square: the player may have picked up the next piece)
    solvedTimer = setTimeout(() => { squareMarks.value = [{ square, color : "ignore" }] }, SOLVED_MS)
  }
  // after the opponent's reply. The player moves to play on, or takes the next one; that's
  // said with the first one of the visit
  function tellSolved() {
    if (!solvedToTell) return
    solvedToTell = false
    const solved = translatePhrase("Solved!") + " " + (record.task == "win" ? translatePhrase("You kept the win.") : translatePhrase("You held the draw."))
    const next = translatePhrase("Play it out, or Next.")
    feedback.value = "✓ " + solved + " " + next
    feedbackClass.value = "eg-good"
    sayAloud(solved + (toldNext ? "" : " " + next))
    toldNext = true
  }
  // animate: a spoken move and the opponent's. A move made on the board is already there:
  // animating it would send the piece back and move it again
  function playMove(chosen, animate) {
    const before = chess.fen()
    chess.move({ from : chosen.from, to : chosen.to, promotion : chosen.promotion })
    history.push(chess.fen())
    if (animate) {
      animateFen.value = [before, chess.fen()]
      setTimeout(() => showFen(chess.fen()), 250)
    }
    else
      showFen(chess.fen())               // (castling's rook, a promoted piece)
    availableMoves.value = []
  }

  // the keeping moves, ending in "..." when there may be more than the five listed
  const sanList = (moves) => moves.map((m) => m.san).join(", ") + (listIsFull() ? ", ..." : ".")

  // a move that lets the result slip: the judging ends (not managed); the board goes back,
  // with the move played (yellow) and the moves that kept it (blue)
  function slipped(chosen) {
    judging = false
    count(false)
    const keeping = (record.keep[turn] || []).map((u) => moveFrom(chess.fen(), u)).filter(Boolean)
    showFen(chess.fen())
    setArrows([arrow(chosen, "yellow"), ...keeping.slice(0, 5).map((m) => arrow(m, "blue"))])
    const verdict = record.task == "win" ? translatePhrase("lets the win slip.") : translatePhrase("loses the draw.")
    feedback.value = "✗ " + chosen.san + " " + verdict + " " + translatePhrase("Moves that kept it") + ": " +
                     sanList(keeping)
    feedbackClass.value = "eg-bad"
    sayAloud(spoken(chosen) + " " + verdict)
    toResult()
  }
  // Show: the moves that keep it here, counted as not managed
  function showAnswer() {
    if (phase.value != PLAYING || !judging) return
    judging = false
    count(false)
    const keeping = (record.keep[turn] || []).map((u) => moveFrom(chess.fen(), u)).filter(Boolean)
    setArrows(keeping.slice(0, 5).map((m) => arrow(m, "blue")))
    feedback.value = translatePhrase("Moves that kept it") + ": " + sanList(keeping)
    feedbackClass.value = ""
    toResult()
  }

  // Maia's reply, at the level's rating
  const REPLY_MS = 800
  var replies = 0
  async function opponentMove() {
    phase.value = THINKING
    setToolbar()
    const thisRecord = record
    const started = Date.now()
    const thisReply = ++replies             // (Again during the wait: the same record, a new game)
    let uci = ""
    // while the moves are checked, the opponent plays the best line's reply: the keeping
    // moves of the next check are for that position
    const reply = judging ? (record.line || [])[2 * turn - 1] : ""
    if (reply && moveFrom(chess.fen(), reply)) uci = reply
    else try {
      uci = await getMaiaMove(chess.fen(), maiaRatingOfBand(record.band), history.slice(0, -1))
    }
    catch (error) {
      uci = ""
    }
    // the player's move is seen to finish first
    await new Promise((resolve) => setTimeout(resolve, Math.max(0, REPLY_MS - (Date.now() - started))))
    if (thisReply != replies || record != thisRecord || phase.value != THINKING) return
    const move = uci ? moveFrom(chess.fen(), uci) : null
    if (!move) {
      const solved = solvedToTell          // (solved all the same)
      tellSolved()
      const noReply = translatePhrase("The opponent couldn't move. Check your connection, then Again.")
      feedback.value = solved ? feedback.value + " " + noReply : noReply
      feedbackClass.value = solved ? "eg-good" : "eg-bad"
      toResult()
      return
    }
    playMove(move, true)
    const said = spoken(move) + "."
    lastSaid = said
    sayAsOpponent(said)
    if (gameOver()) return
    tellSolved()
    phase.value = PLAYING
    availableMoves.value = buildAvailableMoves(chess.moves({ verbose : true }), false)
    setToolbar()
  }

  // the game's end: mate, stalemate or a draw by the rules
  function gameOver() {
    if (!chess.isGameOver()) return false
    over = true
    solvedToTell = false                 // (the end says it all)
    let text
    let managed
    if (chess.isCheckmate()) {
      const playerWon = chess.turn() != playerColour
      text = playerWon ? translatePhrase("Checkmate: you won.") : translatePhrase("Checkmate: you lost.")
      managed = playerWon              // (a hold that ends in a win is managed too)
    }
    else {
      text = chess.isStalemate() ? translatePhrase("Stalemate: a draw.") : translatePhrase("A draw.")
      managed = record.task == "hold"
    }
    if (judging) {                     // (ended inside the judged moves: the end decides)
      judging = false
      count(managed)
    }
    feedback.value = (managed ? "✓ " : "✗ ") + text
    feedbackClass.value = managed ? "eg-good" : "eg-bad"
    sayAloud(text)
    toResult()
    return true
  }

  function count(managed) {
    if (counted || practice) return
    counted = true
    addEndgameResult(record.family, record.band, managed)
    seen.add(record.id)
    addEndgameSeen(record.id)
  }

  // the result: what the real player did, and how often players at this level manage these
  function toResult() {
    phase.value = RESULT
    availableMoves.value = []
    setProgress()
    const real = record.task == "win"
      ? (record.success ? translatePhrase("In the real game, the player won it.") : translatePhrase("In the real game, the player didn't win it."))
      : (record.success ? translatePhrase("In the real game, the player held it.") : translatePhrase("In the real game, the player lost it."))
    const lines = [real + " (" + record.elo + " - " + record.opp + ", lichess.org/" + record.id.split("-")[0] + ")"]
    const entry = index ? (((index.families[record.family] || {}).bands || {})[record.band]) : null
    if (entry)
      lines.push(translatePhrase("Players at this level manage") + " " + percent(entry.success) + " " +
                 translatePhrase("of these endings."))
    lines.push(record.judge == "tb" ? translatePhrase("Judged by the tablebase: exact.") : translatePhrase("Judged by Stockfish."))
    if (practice) lines.push(translatePhrase("Not counted (again)."))
    detailLines.value = lines
    setToolbar()
  }

  // Play On: carry on from here against Maia, no longer judged
  function playOn() {
    if (phase.value != RESULT || over) return
    setArrows([])
    feedback.value = ""
    detailLines.value = []
    if (chess.turn() == playerColour) {
      phase.value = PLAYING
      availableMoves.value = buildAvailableMoves(chess.moves({ verbose : true }), false)
      setToolbar()
    }
    else
      opponentMove()
  }

  // ---- Explore, after a result (never counted)
  const explore = useExplore()
  const exploreHeading = translateEnglishWords("Explore")
  const exploreHint = translatePhrase("Make a move on the board, or tap one of Stockfish's.")
  const thinkingText = translatePhrase("Stockfish is thinking") + "..."
  const exploreNote = translatePhrase("Scores are for White: + White is better, - Black is better.")
  var resultArrows = []
  function startExplore() {
    if (phase.value != RESULT || !chess) return
    resultArrows = arrows.value
    setArrows([])
    phase.value = EXPLORE
    explore.start(chess.fen())
    setToolbar()
  }
  function endExplore() {
    if (phase.value != EXPLORE) return
    explore.stop()
    phase.value = RESULT
    availableMoves.value = []
    showFen(chess.fen())
    setArrows(resultArrows)
    setToolbar()
  }
  function explorePlay(uci) {
    const made = explore.playUci(uci)
    if (!made) return
    lastSaid = spoken(made) + "."
    sayAloud(lastSaid)
  }
  watch(() => explore.fen.value, (fen) => {
    if (phase.value != EXPLORE || !fen) return
    showFen(fen)
    availableMoves.value = buildAvailableMoves(explore.moves(), false)
    setToolbar()
  })

  function readBoard() {
    if (!chess) return
    sayAloud(positionWords(fenToPosition(chess.fen()), fileWords) + " " + colourName(chess.turn()) + " " + translatePhrase("to move") + ".")
  }

  // ---- what was said
  function gameWords(words) {
    const at = words.indexOf("command")
    const said = at >= 0 ? words.slice(at + 1) : words
    const has = (w) => said.includes(w)
    if (at >= 0) {
      if (has("explain")) { explainTourInitialize(); return }
      if (has("done")) { backToList(); return }
      if (has("mute")) { setMuted(true); return }
      if (has("listen")) { setMuted(false); return }
      if (has("show")) { showAnswer(); return }
      if (has("next")) { if (phase.value != LOADING) startPosition(); return }
      if (has("again")) { if (record && phase.value != LOADING) startPosition(record); return }
      if (has("continue")) { playOn(); return }
      if (has("repeat")) { sayAloud([lastSaid, taskText.value, feedback.value].filter(Boolean).join(" ")); return }
      if (has("read")) { readBoard(); return }
      if (has("explore")) { startExplore(); return }
      if (has("endgame")) { endExplore(); return }
      if (has("back")) { if (phase.value == EXPLORE) explore.takeBack(); return }
    }
    if (phase.value != PLAYING && phase.value != EXPLORE) return
    const result = parseGameWordsSaid(words.join(" "), true, false, availableMoves, "no")
    if (result[0] == "play") boardMove(result[1], true)
    else if (result[0] == "describe" && chess)
      sayAloud(processDescribe(result[1], result[2], result[3], result[4], result[5], result[6], fileWords, chess.fen()))
    else if (result[0] == "ambiguous") { feedback.value = result[1] }
  }

  const SAID_FAMILY = { any : "any", pawn : "pawn", pawns : "pawn", rook : "rook", rooks : "rook", bishop : "minor",
                        knight : "minor", minor : "minor", queen : "queen", queens : "queen", mixed : "mixed", complex : "complex" }
  function listWords(words) {
    const at = words.indexOf("command")
    if (at < 0) return
    const said = words.slice(at + 1)
    const has = (w) => said.includes(w)
    const n = numberFromWords(said)
    const familySaid = said.map((w) => SAID_FAMILY[w]).find(Boolean)
    const bandSaid = BANDS.find(has)
    if (has("scroll")) scrollElement("endgame-list", has("up") ? "up" : "down")
    else if (has("explain")) explainTourInitialize()
    else if (has("done")) emit("where-next", "/learnmenu")
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
    else if (bandSaid) setBand(bandSaid)
    else if (has("level")) nextBand()
    else if (familySaid) openFamily(CHOICES.indexOf(familySaid))
    else if (n >= 1 && n <= CHOICES.length) openFamily(n - 1)
  }

  watch(() => props.wordsSaidTrigger, () => {
    const text = props.wordsSaid
    if (showState.value == SHOW_EXPLAINTOUR) {
      explainTourWordsSpoken.value = text
      explainTourWordsSpokenTrigger.value++
      return
    }
    const words = text.toLowerCase().split(" ").filter((w) => w != "")
    if (showState.value == SHOW_LIST) listWords(words)
    else gameWords(words)
  })

  function backToList() {
    explore.stop()
    record = null
    phase.value = LOADING
    showState.value = SHOW_LIST
    buildList()
    emit("word-list", LIST_WORDS)
  }
  function gameTopline(what) {
    if (what == "done") backToList()
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }
  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  // ---- explanation page
  const explainTourWordsSpoken = ref("")
  const explainTourWordsSpokenTrigger = ref(0)
  const explainTourScreen = ref("")
  var explainReturnTo = SHOW_LIST
  function explainTourInitialize() {
    explainReturnTo = showState.value
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = "endgames"
    emit("word-list", connectionStore.getExplainTourWords)
  }
  function explainTourToolbarClick(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "done") {
      showState.value = explainReturnTo
      emit("word-list", explainReturnTo == SHOW_LIST ? LIST_WORDS : GAME_WORDS)
      nextTick(updateWidthHeights)
    }
  }

  // ---- layout, as Exercises: the board, and the text beside it (landscape) or below it (portrait)
  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))
  const styleBoard = ref({ position : "absolute", top : "0px", left : "0px", width : "0px", height : "0px" })
  const styleTextArea = ref({ position : "absolute", "overflow-y" : "auto", top : "0px", left : "0px",
                              width : "0px", height : "0px", "font-size" : "16px", "text-align" : "center" })
  const BELOW_BOARD = 150
  function updateWidthHeights() {
    const space = availableWidthHeight()
    styleToolbar.value = buildStyleToolbar(space)
    styleTopline.value = buildStyleTopline(space)
    styleMiddle.value = buildStyleMiddle(space)
    const portrait = isScreenPortraitOrientation(space)
    const boardSpace = portrait
      ? { width : space.width, height : space.height - space.topIndent - 56 - BELOW_BOARD, isPortrait : true }
      : { width : space.width * 0.55, height : space.height - space.topIndent - 56, isPortrait : false }
    const rect = calculateChessBoardRect(boardSpace, 1.0)
    boardSize.value = rect.height
    const left = rect.x + space.leftRightIndent
    styleBoard.value = { ...styleBoard.value, top : rect.y + "px", left : left + "px", width : rect.width + "px", height : rect.height + "px" }
    styleTextArea.value = portrait
      ? { ...styleTextArea.value, top : (rect.y + rect.height + 8) + "px", left : space.leftRightIndent + "px",
          width : (space.width - space.leftRightIndent * 2) + "px", height : (space.height - rect.y - rect.height - 8 - 56) + "px" }
      : { ...styleTextArea.value, top : "0px", left : (left + rect.width + space.leftRightIndent) + "px",
          width : (space.width - left - rect.width - space.leftRightIndent * 2) + "px", height : (space.height - 56) + "px" }
  }
  watch(() => windowSizeStore.getWindowSize, () => updateWidthHeights())

  buildList()
  setListToolbar()
  onMounted(() => nextTick(async () => {
    showFen(boardFen.value)
    band.value = await startingBand()
    buildList()
    setListToolbar()
    try {
      index = await loadEndgameIndex()       // (the real players' results on the list)
      buildList()
    } catch (error) {}
  }))
  doStartupCheck(false, () => updateWidthHeights())
</script>

<style scoped>
.eg-row { white-space: normal; }
.eg-name { font-size: 18px; font-weight: 600; }
.eg-results { font-size: 15px; opacity: 0.85; margin-top: 2px; }
.eg-settings { font-size: 15px; opacity: 0.85; white-space: normal; }
.eg-heading { font-weight: 600; font-size: 17px; margin: 6px 0 2px; opacity: 0.9; }
.eg-task { font-size: 20px; font-weight: 700; margin: 6px 0; }
.eg-progress { font-size: 15px; opacity: 0.85; }
.eg-feedback { margin-top: 8px; font-size: 17px; line-height: 1.4; font-weight: 600; }
.eg-detail { margin-top: 6px; font-size: 15px; opacity: 0.9; }
.eg-good { color: #2fb14f; }
.eg-bad { color: #e05252; }
.explore-panel { padding: 8px 2px; text-align: left; }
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
