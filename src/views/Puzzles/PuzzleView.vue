<template>
  <ion-page id="puzzle-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <div v-if="showState == SHOW_MULTI_OPTIONS">
        <MultiOptions :displayArray="multipleOptionsArray"
                        :wordsSpoken="optionsWordsSpoken"
                        :wordsSpokenTrigger="optionsWordsSpokenTrigger"
                        @item-selected="multiOptionsClick"
                        @toolbar-click="multiOptionsToolbarClick" />
      </div>
      <div v-if="showState == SHOW_SINGLE_OPTION">
        <SingleOption :displayArray="singleOptionArray" :key="singleOptionTrigger"
                        :descriptionHeading="singleOptionHeading"
                        :initialSelected="singleOptionSelected"
                        :wordsSpoken="optionsWordsSpoken"
                        :wordsSpokenTrigger="optionsWordsSpokenTrigger"
                        @item-selected="singleOptionClick"
                        @toolbar-click="singleOptionToolbarClick"/>
      </div>

      <!-- Your rating (drift): a slider, as in ChessVis, or said. Voice off: the one
           Puzzle Rating screen, as ChessVis's: a switch between a range (two knobs,
           with how many puzzles) and a starting rating (one knob) -->
      <div v-if="showState == SHOW_RATING_SLIDER" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
        <TopLine :style="styleTopline" :title="voiceOff ? puzzleRatingTitle : sliderTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="sliderTopline" />
        <div :style="styleMiddle" class="pz-slider">
          <ion-toggle v-if="voiceOff" :checked="settings.ratingMode == 'range'" @ionChange="(e) => rangeToggled(e.detail.checked)"
                      label-placement="end" justify="start" class="pz-range-toggle">
            {{ rangeToggleText }}
          </ion-toggle>
          <template v-if="voiceOff && settings.ratingMode == 'range'">
            <div class="pz-rating-line" aria-live="polite">
              {{ ratingWord }}: {{ rangeLow }} {{ toWord }} {{ rangeHigh }}<span v-if="index"> / {{ countWord }}={{ rangeCount.toLocaleString() }}</span>
            </div>
            <ion-range :min="LOWEST_RATING" :max="HIGHEST_RATING" :step="100" :snaps="false" :dual-knobs="true" :pin="true"
                       :value="{ lower : rangeLow, upper : rangeHigh }" :aria-label="puzzleRatingTitle"
                       @ionInput="(e) => { rangeLow = e.detail.value.lower; rangeHigh = e.detail.value.upper }"
                       @ionChange="rangeChanged">
              <div slot="start">{{ LOWEST_RATING }}</div>
              <div slot="end">{{ HIGHEST_RATING }}</div>
            </ion-range>
          </template>
          <template v-else>
            <div :class="voiceOff ? 'pz-rating-line' : 'pz-slider-value'" aria-live="polite">{{ voiceOff ? startingRatingWord + ": " : "" }}{{ sliderValue }}</div>
            <ion-range :min="LOWEST_RATING" :max="HIGHEST_RATING" :step="1" :value="sliderValue" :pin="true"
                       :aria-label="sliderTitle" @ionInput="(e) => sliderValue = e.detail.value" @ionChange="sliderChanged">
              <div slot="start">{{ LOWEST_RATING }}</div>
              <div slot="end">{{ HIGHEST_RATING }}</div>
            </ion-range>
            <p v-if="!voiceOff" class="pz-slider-note">{{ sliderNote }}</p>
          </template>
        </div>
        <ToolBar :style="styleToolbar" :elements="sliderToolbar" :trigger="sliderToolbarTrigger" @toolbar-click="sliderToolbarClick" />
      </div>

      <div v-if="showState == SHOW_CATEGORIES">
        <PuzzleCategoryPicker :index="index" :selected="settings.categories" :favorites="favorites"
                        :wordsSpoken="optionsWordsSpoken" :wordsSpokenTrigger="optionsWordsSpokenTrigger"
                        @change="categoriesChanged" @toolbar-click="categoriesToolbarClick"
                        @word-list="(list) => emit('word-list', list)" @string-to-speak="(a, text) => say(text)" />
      </div>

      <div v-show="showState == SHOW_EXERCISE">
        <TopLine :style="styleTopline" :title="topLineTitle" :microphoneIsMuted="microphoneIsMuted"
                      @topline-click="toplineClick"/>
        <div :style="styleMiddle">
          <!-- EyeGaze Chess: the board takes no clicks (looking at it would make moves); the
               moves are the big green and red buttons beside it (EyeGazeMoves) -->
          <div :style="styleBoard" aria-hidden="true" :class="{ 'eg-board' : eyeGaze }">
            <CMChessboard :fen="boardFen" :validMoves="eyeGaze ? [] : availableMoves" :orientation="orientation" :boardSize="boardSize"
                          :animateOnePly="animateFen" :animateSequence="animateSequence" :hint="hintFens" @move-animated="moveAnimated"
                          :flagBadMove="true" :canPromoteToAnyPiece="false" :setSquareColor="squareMarks" @board-move="boardMove"
                          :reportFromTo="frozen" :resetFromTo="resetFromTo" @board-from-to-tap="fromToTap" :arrows="gazeArrows.length ? gazeArrows : hintArrows"
                          :pieceSet="pieceSet" />
          </div>

          <div v-if="eyeGaze" :style="styleMoves">
            <EyeGazeMoves :moves="gazeMoves" :height="gazeHeight" :trigger="gazeTrigger"
                          @move="(i) => boardMove(i)" @choosing="gazeChoosing" @hover="gazeHover" />
          </div>

          <div :style="styleTextArea" :class="{ 'text-dark' : isDark, 'text-light' : !isDark, 'pz-gaze' : eyeGaze }">
            <div v-if="timed && clockText" class="pz-clock" :class="{ 'pz-clock-low' : clockLow }" role="timer">{{ clockText }}</div>
            <div class="pz-heading" aria-live="polite">{{ heading }}</div>
            <div class="pz-line" v-for="(line, i) in infoLines" :key="i">{{ line }}</div>
            <div v-if="visualizeText" class="pz-visualize"><div class="pz-visualize-label">{{ visualizeLabel }}:</div>{{ visualizeText }}</div>
            <div v-if="pieceLines.length && pieceSet != 'regular'" class="pz-pieces">
              <div v-for="(line, i) in pieceLines" :key="i">{{ line }}</div>
            </div>
            <div v-if="movesText" class="pz-moves">{{ movesText }}</div>
            <div class="pz-feedback" :class="feedbackClass" aria-live="polite">{{ feedback }}</div>
          </div>
        </div>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  import { roomUnderBoard } from '@/composables/phoneSqueeze.js'
  // Puzzles, from ChessVis: Lichess puzzles chosen on the device by category and
  // rating (see puzzleData.js). The opponent's move is played, then the player
  // finds the solution, by tapping or dragging on the board or by voice ("knight
  // f three"). A wrong move, a Hint or Give Up means the puzzle isn't solved; the
  // player's rating changes once per puzzle, and the history keeps it (so it's
  // never served again).

  import { IonPage, IonContent, IonRange, IonToggle } from '@ionic/vue'
  import { computed } from "@vue/reactivity"
  import { ref, watch, onMounted, nextTick } from 'vue'
  import { Chess } from 'chess.js'

  import CMChessboard from '@/components/CMChessboard.vue'
  import { buildPieceLocationStrings } from '@/composables/blindfoldSupport.js'
  import ToolBar from '@/components/ToolBar.vue'
  import EyeGazeMoves from '@/components/EyeGazeMoves.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import MultiOptions from '@/components/MultiOptions.vue'
  import SingleOption from '@/components/SingleOption.vue'
  import PuzzleCategoryPicker from '@/components/PuzzleCategoryPicker.vue'
  import { categoryName } from '@/composables/puzzleCategories.js'
  import { buildWordListFromChoiceList } from '@/composables/wordlistSupport.js'

  import { isEyeGaze } from '@/composables/eyegaze.js'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { doStartupCheck } from '@/composables/startupCheck.js'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { buildStyleToolbar, buildStyleTopline, availableWidthHeight, buildStyleMiddle,
           calculateChessBoardRect, isScreenPortraitOrientation } from '@/composables/screenSize'
  import { buildWordList, parseGameWordsSaid, processDescribe, fileFromWord, rankFromWord } from '@/composables/parsePlay.js'
  import { buildAvailableMoves, buildVerbalSan } from '@/composables/blindfoldSupport.js'
  import { analysePosition } from '@/composables/stockfishEngine.js'
  import { fenToPosition, positionWords, squareWords } from '@/composables/boardRebuild.js'
  import { numbersFromWords, ratingFromWords, RATING_WORD_LIST, wordsForNumber } from '@/composables/numberWords.js'
  import { loadIndex, countPuzzles, nextPuzzle, ratePuzzle, NEW_RATING, LOWEST_RATING, HIGHEST_RATING,
           loadPuzzleSettings, savePuzzleSettings, loadRating, saveRating, loadFavorites, saveFavorites, loadDoOver, saveDoOver, playerColourOf,
           TIME_CONTROLS, timeBase, timeIncrement, timeText, timeLabel, VISUALIZE_CHOICES, visualizedStart, addHistory, doneIds } from '@/composables/puzzleData.js'

  const emit = defineEmits(['where-next', 'word-list', 'mic-is-muted', 'string-to-speak'])
  const props = defineProps({
    exercise : { type : String, default : "puzzles" },
    wordsSaid : { type : String, default : "" },
    wordsSaidTrigger : { type : Number, default : 0 }
  })
  const wordsSaidTrigger = computed({ get() { return props.wordsSaidTrigger } })

  const connectionStore = useConnectionStore()
  const windowSizeStore = useWindowSizeStore()
  const isDark = ref(connectionStore.getDarkmode != "light")
  const fileWords = connectionStore.getFileWords
  const languageInUse = connectionStore.getLanguageInUse

  const SHOW_EXERCISE = 0, SHOW_EXPLAINTOUR = 1, SHOW_MULTI_OPTIONS = 2, SHOW_SINGLE_OPTION = 3, SHOW_CATEGORIES = 4,
        SHOW_RATING_SLIDER = 5
  const showState = ref(SHOW_EXERCISE)
  const exercise = props.exercise
  // EyeGaze Chess (Henry, Dec 27): the main menu's Puzzles comes straight here. Done goes
  // back to the main menu, and there is no Options (its
  // rating slider and category list are small things to drag and scroll) and fewer buttons.
  // The shared toolbar makes them big, adds Done and leaves out Explain.
  // Moves are made with the green and red buttons, as in Play Computer and Lichess, and the
  // board takes no clicks: nobody can study a puzzle's board by eye without making moves on
  // it by accident (Henry, Dec 27). No "verify" step. Green plays its move; red opens a
  // smaller set, and Undo on the toolbar goes back to the first set.
  // The first puzzle waits for Start, on the toolbar: the eyes are still where the main
  // menu's Puzzles tile was, which is where the move buttons come up, and a puzzle that
  // started by itself could have a move played on it before it was seen.
  const eyeGaze = isEyeGaze()
  const gazeTrigger = ref(0)
  const gazeHeight = ref(400)
  const styleMoves = ref({ position : "absolute", top : "0px", left : "0px", width : "0px", height : "0px" })
  var gazeOpen = false                 // a red group is open: Undo can close it
  // the move of the button being looked at, as a yellow arrow on the board
  const gazeArrows = ref([])
  function gazeHover(move) {
    gazeArrows.value = move ? [move.from + "-" + move.to + "-yellow"] : []
  }
  function gazeChoosing(open) {
    gazeOpen = open
    setToolbar()
  }
  const TITLES = { puzzles : "Puzzles", timed : "Timed Puzzles", visualized : "Visualization Puzzles", blindfold : "Blindfold Puzzles" }
  // blindfold: the same puzzles, with the pieces shown as discs (or not at all)
  // and their squares listed; Reveal, Explore and the end of the puzzle show
  // the regular pieces again
  const blindfold = (exercise == "blindfold")
  const BLIND_SETS = ["one_color", "two_disks", "one_disk", "invisible"]
  const BLIND_NAMES = { one_color : "One Color Pieces", two_disks : "Two Color Discs", one_disk : "One Color Disc", invisible : "Empty Board" }
  const BLIND_WORDS = { one_color : "one color pieces piece", two_disks : "two color discs disc disks disk", one_disk : "one color disc disk", invisible : "empty board" }
  const pieceSet = ref("regular")
  const pieceLines = ref([])
  function blindPieces(on) {
    pieceSet.value = (blindfold && on) ? settings.value.pieces : "regular"
    if (on) listPieces()
  }
  // the pieces' squares, the player's first ("White: Kg1 Qd1 Rf1 ... ")
  function listPieces() {
    if (!blindfold) return
    const lists = buildPieceLocationStrings(chess.board(), playerColour == "w")
    const line = (text) => text.replace(/^White : /, colourName("w") + ": ").replace(/^Black : /, colourName("b") + ": ")
    pieceLines.value = [line(lists.your), line(lists.opponent)]
  }
  const visualizing = (exercise == "visualized" || exercise == "timedvisualized")
  // timed: the first puzzle sets the colour for the rest of the session, so the
  // board never turns round when time is short
  var sessionColour = ""
  const timed = (exercise == "timed" || exercise == "timedvisualized")
  const topLineTitle = ref(translatePhrase(TITLES[exercise] || "Puzzles"))
  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted", microphoneIsMuted.value)

  // ---- voice: moves as in Play ("knight f three", "e takes d five"), describe, and commands
  const COMMANDS = "command start options option explain give up hint reveal explore back next puzzle read repeat done mute listen range rating to time"
  const wordlistExercise = buildWordList("computer", languageInUse) + " " + COMMANDS + " " + RATING_WORD_LIST
  emit("word-list", wordlistExercise)

  // ---- settings and rating (per exercise)
  // EyeGaze Chess has no Options, so it doesn't use what Options saved: always all puzzles, at the player's own rating, which starts
  // at 1200 and drifts with success (Henry, Dec 27). That rating is kept apart ("eyegaze"),
  // so it does start at 1200 on a device where puzzles were done before, and the settings
  // and rating of the ordinary puzzles are left as they are.
  const ratingKey = eyeGaze ? "eyegaze" : exercise
  const settings = ref(eyeGaze ? { ...loadPuzzleSettings(exercise), categories : ["all"], ratingMode : "drift", start : 1200 }
                               : loadPuzzleSettings(exercise))
  var player = loadRating(ratingKey) || NEW_RATING(settings.value.ratingMode == "drift" ? settings.value.start : 1500)
  var index = null
  const favorites = ref(loadFavorites())
  var done = null                      // ids of every puzzle in the history

  // ---- the puzzle
  const READY = 0, SOLVING = 1, RESULT = 2, EXPLORE = 3
  const phase = ref(READY)
  var puzzle = null
  var chess = null
  var ply = 0                          // the next move of puzzle.moves to be played
  var playerColour = "w"
  var failed = false                   // a wrong move, a hint or giving up
  var recorded = false                 // the result is saved (once per puzzle)
  var lastSpoken = ""
  var startFen = ""                    // the puzzle as the player first sees it (after the opponent's move)
  const boardFen = ref("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1")
  const orientation = ref("white")
  const availableMoves = ref([])
  const gazeMoves = computed(() => availableMoves.value.map((move, arrayIndex) => ({ ...move.chessJS, arrayIndex })))
  const animateFen = ref(null)
  const animateSequence = ref(null)
  const hintFens = ref(null)
  // as in ChessVis: the square of a wrong move red, the final move's square green when solved
  const squareMarks = ref([])
  function markSquare(square, color) {
    markSquares(square ? [{ square, color }] : [])
  }
  function markSquares(list) {
    squareMarks.value = []
    nextTick(() => { squareMarks.value = list })
  }

  // ---- visualized puzzles: the board is frozen some moves before the puzzle;
  // the player taps a "from" and a "to" square (or says the move), and the board
  // never changes. Reveal and Give Up unfreeze it; Explore starts at the puzzle.
  const frozen = ref(false)
  // a hint on the frozen board: an arrow for a moment
  const hintArrows = ref([])
  const HINT_ARROW_MS = 1500
  var hintArrowTimer = null
  function showHintArrow(from, to) {
    clearTimeout(hintArrowTimer)
    hintArrows.value = [from + "-" + to + "-yellow"]
    hintArrowTimer = setTimeout(() => { hintArrows.value = [] }, HINT_ARROW_MS)
  }
  function clearHintArrow() {
    clearTimeout(hintArrowTimer)
    if (hintArrows.value.length) hintArrows.value = []
  }
  watch(frozen, (on) => { if (!on) clearHintArrow() })     // Reveal, Give Up, Explore, time up
  const resetFromTo = ref(0)
  const visualizeLabel = translatePhrase("Visualize")
  const visualizeText = ref("")
  var shownFen = ""                    // the frozen board's position
  var visualizeUcis = []               // the moves from shownFen to the puzzle
  const VISUALIZE_NAMES = (n) => n == 0 ? translatePhrase("No Visualized Moves")
                              : n == 1 ? translatePhrase("Half Move - 1 Opponent Move")
                              : (n / 2) + " " + translatePhrase(n == 2 ? "Full Move" : "Full Moves")
  // the moves as "23. fxg7 Rg8 24. O-O Rxg7"
  function numberedMoves(fen, ucis) {
    const c = new Chess(fen)
    let n = Number(fen.split(" ")[5]) || 1
    let text = ""
    ucis.forEach((uci, i) => {
      const white = c.turn() == "w"
      const move = c.move({ from : uci.slice(0, 2), to : uci.slice(2, 4), promotion : uci[4] || undefined })
      if (white) text += (text ? " " : "") + n + ". " + move.san
      else { text += (i == 0 ? n + "... " : " ") + move.san; n++ }
    })
    return text
  }
  function spokenMoves(fen, ucis) {
    const c = new Chess(fen)
    return ucis.map((uci) => {
      const move = c.move({ from : uci.slice(0, 2), to : uci.slice(2, 4), promotion : uci[4] || undefined })
      return colourName(move.color) + ": " + spoken(move)
    }).join(". ")
  }
  // a tap on the frozen board: the first square is marked, the second makes the move
  var tapFrom = ""
  function fromToTap(fromN, toN, fromUci, toUci) {
    if (phase.value != SOLVING || busy || !frozen.value)
      return
    if (!toUci) {
      tapFrom = fromUci
      markSquare(fromUci, "yellow_frame")
      return
    }
    tapFrom = ""
    markSquare("", "")
    // the legal move from-to in the real position (promotions are always to a queen,
    // as in Play Computer: the puzzles that need another piece aren't published)
    const options = availableMoves.value.map((m, i) => ({ m : m.chessJS, i })).filter(({ m }) => m.from == fromUci && m.to == toUci)
    if (options.length == 0) {
      say(translatePhrase("That move isn't possible in the puzzle position."))
      sayAloud(squareWords(fromUci, fileWords) + ", " + squareWords(toUci, fileWords) + ". " + translatePhrase("Not possible."))
      return
    }
    boardMove(options[0].i)
  }
  const boardSize = ref(100)
  const heading = ref("")
  const infoLines = ref([])
  const movesText = ref("")
  const feedback = ref("")
  const feedbackClass = ref("")

  // asked: an answer to Describe or Repeat, spoken even while Puzzles is quiet (App.vue QUIET_SCREENS)
  // a line the player asked for (Read, List, Time...): spoken even while this screen is quiet
  const sayAsked = (text) => say(text, true)
  // a line that stays on (Henry's "Puzzles: what gets spoken" sheet, Dec 2026); the
  // rest of this screen's lines are kept in the code but not spoken (App.vue QUIET_SCREENS)
  const sayAloud = (text) => say(text, true)
  function say(text, asked = false) {
    lastSpoken = text
    emit('string-to-speak', true, text, asked)
  }

  var redrawSpaces = ""
  function showFen(fen) {
    redrawSpaces = (redrawSpaces.length > 32) ? "" : redrawSpaces + " "
    boardFen.value = fen + redrawSpaces
  }

  const colourName = (c) => translateEnglishWords(c == "w" ? "White" : "Black")
  const low = () => settings.value.ratingMode == "range" ? settings.value.low : Math.round(player.r) - 100
  const high = () => settings.value.ratingMode == "range" ? settings.value.high : Math.round(player.r) + 100

  // "All puzzles", "Stay within 600 to 1100 (637,168)" or "Your rating: 1729, drifting with success"
  function settingsLines() {
    const lines = []
    const categories = settings.value.categories
    lines.push(categoriesText())
    const count = index ? countPuzzles(index, categories, low(), high()) : 0
    if (settings.value.ratingMode == "range")
      lines.push(translatePhrase("Stay within") + " " + settings.value.low + " " + translateEnglishWords("to") + " " + settings.value.high +
                 (index ? " (" + count.toLocaleString() + ")" : ""))
    else
      lines.push(translatePhrase("Your rating") + ": " + Math.round(player.r) + ", " + translatePhrase("drifting with success"))
    if (blindfold)
      lines.push(translatePhrase("Blindfold Level") + ": " + translatePhrase(BLIND_NAMES[settings.value.pieces]))
    if (visualizing)
      lines.push(visualizeLabel + ": " + VISUALIZE_NAMES(settings.value.visualize))
    if (timed)
      lines.push(translatePhrase("Time Control") + ": " + translateEnglishWords(timeLabel(settings.value.timeControl)),
                 translatePhrase("When Timer Starts") + ": " + translatePhrase(settings.value.timerStarts ? "After First Move" : "Immediately When Puzzle Shown"))
    return lines
  }

  const categoriesText = () => settings.value.categories.includes("all") ? translatePhrase("All puzzles")
                                                                        : settings.value.categories.map(categoryName).join(", ")

  // ---- the clock (timed puzzles): it runs on the player's turn only, from the
  // puzzle being shown or from the player's first move (an option), with the
  // increment added after each of the player's moves. Running out of time is not
  // solving it. "command time" says the time left; there's a warning at 10 seconds.
  const clockText = ref("")
  const clockLow = ref(false)
  var clockLeft = 0                    // milliseconds
  var clockRunning = false
  var clockStarted = false             // it has started for this puzzle
  var clockLast = 0
  var clockTimer = null
  var warned = false
  const clockFormat = (ms) => {
    const secs = Math.max(0, Math.ceil(ms / 1000))
    return Math.floor(secs / 60) + ":" + String(secs % 60).padStart(2, "0")
  }
  function clockReset() {
    clockStop()
    clockLeft = timeBase(settings.value.timeControl) * 1000
    clockStarted = false
    warned = false
    clockLow.value = false
    clockText.value = timed ? clockFormat(clockLeft) : ""
  }
  function clockRun() {
    if (!timed || clockRunning || clockLeft <= 0)
      return
    clockStarted = true
    clockRunning = true
    clockLast = Date.now()
    clockTimer = setInterval(clockTick, 100)
  }
  function clockPause() {
    if (!clockRunning)
      return
    clockRunning = false                 // first, so the last count can't call timeUp again
    clearInterval(clockTimer)
    clockTimer = null
    const now = Date.now()
    clockLeft = Math.max(0, clockLeft - (now - clockLast))
    clockText.value = clockFormat(clockLeft)
  }
  function clockStop() {
    clockPause()
  }
  function clockTick() {
    if (!clockRunning)
      return
    const now = Date.now()
    clockLeft -= now - clockLast
    clockLast = now
    clockText.value = clockFormat(clockLeft)
    clockLow.value = clockLeft <= 10000
    if (!warned && clockLeft <= 10000 && timeBase(settings.value.timeControl) > 10) {
      warned = true
      say(translatePhrase("Ten seconds left."))
    }
    if (clockLeft <= 0)
      timeUp()
  }
  function sayTime() {
    sayAsked(Math.max(0, Math.ceil(clockLeft / 1000)) + " " + translateEnglishWords("seconds"))
  }
  // out of time: not solved, and the solution is shown
  function timeUp() {
    clockStop()
    clockLeft = 0
    clockText.value = clockFormat(0)
    if (phase.value != SOLVING)
      return
    record(false)
    failed = true
    busy = false
    revealing = null
    const sans = []
    while (ply < puzzle.moves.length)
      sans.push(playUciQuiet(puzzle.moves[ply], true))
    markSquare("", "")
    frozen.value = false
    showFen(chess.fen())
    finish(false, translatePhrase("Time is up.") + " " + translatePhrase("The solution") + ": " + sans.map(spoken).join(", ") + ". ")
  }

  // ---- toolbar, by phase
  //   READY    Start      Options   Explain
  //   SOLVING  Give Up    Hint      Reveal    Explore   Explain
  //   RESULT   Next Puzzle          Explore   Explain
  //   EXPLORE  Next Puzzle          Back      Hint      Explain
  const T_START = 0, T_OPTIONS = 1, T_EXPLAIN = 2, T_GIVE_UP = 3, T_HINT = 4, T_NEXT = 5, T_REVEAL = 6,
        T_EXPLORE = 7, T_BACK = 8, T_EXPLORE_HINT = 9, T_UNDO = 10
  const LABELS = { [T_START] : "Start", [T_OPTIONS] : "Options", [T_EXPLAIN] : "Explain",
                   [T_GIVE_UP] : "Give Up", [T_HINT] : "Hint", [T_NEXT] : "Next Puzzle", [T_REVEAL] : "Reveal",
                   [T_EXPLORE] : "Explore", [T_BACK] : "Back", [T_EXPLORE_HINT] : "Hint", [T_UNDO] : "Undo" }
  const toolbarElements = ref([])
  const toolbarTrigger = ref(0)
  var busy = false                     // an opponent move is on its way
  function setToolbar() {
    const list = eyeGaze ? ((phase.value == READY) ? [T_START]
                           : (phase.value == SOLVING) ? [T_HINT, T_REVEAL, T_GIVE_UP, T_UNDO]
                           : (phase.value == EXPLORE) ? [T_NEXT, T_BACK, T_EXPLORE_HINT, T_UNDO]
                           : [T_NEXT, T_EXPLORE])
               : (phase.value == READY) ? [T_START, T_OPTIONS, T_EXPLAIN]
               : (phase.value == SOLVING) ? [T_GIVE_UP, T_HINT, T_REVEAL, T_EXPLORE, T_EXPLAIN]
               : (phase.value == EXPLORE) ? [T_NEXT, T_BACK, T_EXPLORE_HINT, T_EXPLAIN]
               : [T_NEXT, T_EXPLORE, T_EXPLAIN]
    toolbarElements.value = list.map((i) => ({ index : i, label : translateEnglishWords(LABELS[i]),
      disabled : (i == T_START && !index) || ((i == T_GIVE_UP || i == T_HINT || i == T_REVEAL || i == T_EXPLORE) && busy) ||
                 (i == T_HINT && puzzle && ply >= puzzle.moves.length) ||
                 (i == T_BACK && (!explore || explore.sans.length == 0)) ||
                 (i == T_UNDO && !gazeOpen) }))
    toolbarTrigger.value++
  }

  function toolbarClick(i) {
    switch (i) {
      case T_START : case T_NEXT : startPuzzle(); break
      case T_OPTIONS : showOptions(); break
      case T_EXPLAIN : explainTourInitialize("puzzles"); break
      case T_GIVE_UP : giveUp(); break
      case T_HINT : hint(); break
      case T_REVEAL : reveal(); break
      case T_EXPLORE : startExplore(); break
      case T_BACK : exploreBack(); break
      case T_EXPLORE_HINT : exploreHint(); break
      case T_UNDO : gazeTrigger.value++; break            // (the first set of buttons again)
    }
  }

  // ---- the steps
  function ready() {
    phase.value = READY
    heading.value = translatePhrase("Start when ready")
    infoLines.value = settingsLines()
    movesText.value = ""
    feedback.value = ""
    feedbackClass.value = ""
    setToolbar()
  }

  async function startPuzzle() {
    if (!index || busy)
      return
    explore = null                       // a Stockfish answer still on its way is dropped
    suggestion = null
    if (!done)
      done = await doneIds()
    feedback.value = translatePhrase("Loading") + "..."
    let found = null
    // a puzzle to do over comes first
    // (timed: only one of the session's colour)
    const doOver = loadDoOver()
    const turn = doOver.findIndex((p) => !sessionColour || playerColourOf(p) == sessionColour)
    if (turn >= 0) {
      found = { ...doOver[turn], doOver : true }
      saveDoOver(doOver.filter((p, i) => i != turn))
    }
    else try {
      found = await nextPuzzle(settings.value.categories, low(), high(), done, sessionColour)
      // drifting: look a little wider if nothing is left near the rating
      if (!found && settings.value.ratingMode == "drift")
        found = await nextPuzzle(settings.value.categories, low() - 300, high() + 300, done, sessionColour)
    }
    catch (error) {
      // offline: the files kept on the device don't cover these options
      feedback.value = navigator.onLine ? translatePhrase("The puzzles could not be loaded.")
        : translatePhrase("These puzzles aren't on this device yet. Connect to the internet to download them, or choose a rating range you have played before.")
      sayAloud(feedback.value)
      return
    }
    if (!found) {
      ready()                            // (after: ready() clears the feedback)
      feedback.value = translatePhrase("No puzzles are left for these options.") + " " + translatePhrase("Change the options to find more.")
      feedbackClass.value = "pz-bad"
      sayAloud(feedback.value)
      return
    }
    puzzle = found
    if (timed && !sessionColour)
      sessionColour = playerColourOf(puzzle)
    clockReset()
    explore = null
    suggestion = null
    revealing = null
    startFen = ""
    chess = new Chess(puzzle.fen)
    playerColour = (chess.turn() == "w") ? "b" : "w"
    if (!visualizing)                    // (a visualized puzzle turns the board with its first position)
      orientation.value = (playerColour == "w") ? "white" : "black"
    ply = 0
    failed = false
    recorded = false
    phase.value = SOLVING
    availableMoves.value = []
    heading.value = (puzzle.doOver ? translatePhrase("Do over") + ". " : "") + translatePhrase("Puzzle rating") + ": " + puzzle.rating
    infoLines.value = [translatePhrase("You play") + " " + colourName(playerColour) + " (" + Math.round(player.r) + ")"]
    movesText.value = ""
    feedback.value = ""
    feedbackClass.value = ""
    markSquare("", "")
    visualizeText.value = ""
    frozen.value = false
    clearHintArrow()
    blindPieces(true)
    if (visualizing) {
      busy = true
      setToolbar()
      startVisualized()
      return
    }
    showFen(puzzle.fen)
    busy = true
    setToolbar()
    // the opponent's move, then the player's turn
    setTimeout(() => {
      const move = playUci(puzzle.moves[0], true)
      startFen = chess.fen()
      busy = false
      yourTurn(translatePhrase("Puzzle rating") + " " + puzzle.rating + ". " + translatePhrase("You play") + " " +
               colourName(playerColour) + ". " + colourName(move.color) + ": " + spoken(move) + ".")
      sayAloud(translatePhrase("You play") + " " + colourName(playerColour) + ".")
    }, 700)
  }

  const spoken = (move) => buildVerbalSan(move, fileWords)        // tabs kept: the clips' pieces

  var toldSquares = false
  async function startVisualized() {
    const thisPuzzle = puzzle
    let start = await visualizedStart(puzzle, settings.value.visualize)
    let note = ""
    if (!start && settings.value.visualize > 1) {
      // Lichess can't be reached: just the opponent's move
      start = await visualizedStart(puzzle, 1)
      note = translatePhrase("Lichess couldn't be reached, so only the opponent's move is shown.") + " "
    }
    if (puzzle != thisPuzzle)
      return
    shownFen = start.fen
    visualizeUcis = start.moves
    // the real position: the puzzle after the opponent's move
    chess = new Chess(puzzle.fen)
    const opponent = chess.move({ from : puzzle.moves[0].slice(0, 2), to : puzzle.moves[0].slice(2, 4), promotion : puzzle.moves[0][4] || undefined })
    ply = 1
    startFen = chess.fen()
    orientation.value = (playerColour == "w") ? "white" : "black"
    showFen(shownFen)
    frozen.value = true
    resetFromTo.value++
    visualizeText.value = numberedMoves(shownFen, visualizeUcis)
    movesText.value = ""
    feedback.value = note
    infoLines.value = [translatePhrase("You play") + " " + colourName(playerColour) + " (" + Math.round(player.r) + ")" +
                       " - " + translatePhrase("say or tap the from and to squares, as in: a3 b4")]
    busy = false
    yourTurn(note + translatePhrase("Puzzle rating") + " " + puzzle.rating + ". " + translatePhrase("You play") + " " +
             colourName(playerColour) + ". " +
             (visualizeUcis.length ? visualizeLabel + ": " + spokenMoves(shownFen, visualizeUcis) + "." : colourName(opponent.color) + ": " + spoken(opponent) + ".") +
             " " + translatePhrase("Say the from square, then the to square."))
    // moves are said as squares only ("a three b four"): said aloud with the first puzzle of the visit
    sayAloud(translatePhrase("You play") + " " + colourName(playerColour) + "." +
             (toldSquares ? "" : " " + translatePhrase("Say the from square, then the to square.")))
    toldSquares = true
  }

  // play a move of the solution on the board (animated) and move on
  function playUci(uci, animate) {
    const before = chess.fen()
    const move = chess.move({ from : uci.slice(0, 2), to : uci.slice(2, 4), promotion : uci[4] || undefined })
    ply++
    if (frozen.value)
      ;                                  // a visualized puzzle: the board stays as it is
    else if (animate)
      animateFen.value = [before, chess.fen()]
    else
      showFen(chess.fen())
    movesText.value = (movesText.value ? movesText.value + " " : "") + move.san
    return move
  }

  function yourTurn(text) {
    listPieces()
    availableMoves.value = buildAvailableMoves(chess.moves({ verbose : true }), false)
    setToolbar()
    if (timed && (settings.value.timerStarts == 0 || clockStarted))
      clockRun()
    say(text + " " + translatePhrase("Your move."))
  }

  // a move by the player, from the board or by voice (an index into availableMoves)
  function boardMove(i, fromUci, toUci) {
    // a move the board refused (-2: no such move; it marks the square red)
    if (i == -2) {
      if ((phase.value == SOLVING || phase.value == EXPLORE) && !busy && fromUci && toUci)
        sayAloud(squareWords(fromUci, fileWords) + ", " + squareWords(toUci, fileWords) + ". " + translatePhrase("Not possible."))
      return
    }
    if (phase.value == EXPLORE && i != null && i >= 0 && i < availableMoves.value.length) {
      exploreMove(i)
      return
    }
    if (phase.value != SOLVING || busy || i == null || i < 0 || i >= availableMoves.value.length)
      return
    const chosen = availableMoves.value[i].chessJS
    const uci = chosen.from + chosen.to + (chosen.promotion || "")
    const expected = puzzle.moves[ply]
    // the solution's move, or (as Lichess allows) any move that mates
    const test = new Chess(chess.fen())
    test.move({ from : chosen.from, to : chosen.to, promotion : chosen.promotion })
    if (uci != expected && !test.isCheckmate()) {
      wrongMove(chosen)
      return
    }
    const move = playUci(uci, false)
    if (timed) {
      clockPause()
      clockStarted = true
      clockLeft += timeIncrement(settings.value.timeControl) * 1000
      clockText.value = clockFormat(clockLeft)
    }
    if (ply >= puzzle.moves.length || test.isCheckmate()) {
      if (frozen.value) {
        // a visualized puzzle: the board now shows the real position, the final move on it
        frozen.value = false
        showFen(chess.fen())
      }
      markSquare(move.to, "green")          // the final move is right (the heading says whether it counted)
      finish(!failed, spoken(move) + ". ", spoken(move) + ". ")
      return
    }
    // a visualized puzzle: the board doesn't move, so the square shows green for a moment
    markSquare(frozen.value ? move.to : "", "green")
    // the opponent's reply
    busy = true
    availableMoves.value = []
    setToolbar()
    feedback.value = translatePhrase("Good move!")
    feedbackClass.value = "pz-good"
    const thisPuzzle = puzzle
    setTimeout(() => {
      if (puzzle != thisPuzzle || phase.value != SOLVING)
        return
      if (frozen.value)
        markSquare("", "")
      const reply = playUci(puzzle.moves[ply], true)
      busy = false
      yourTurn(spoken(move) + ". " + translatePhrase("Good move!") + " " + colourName(reply.color) + ": " + spoken(reply) + ".")
      sayAloud(spoken(move) + ". " + translatePhrase("Good move!") + " " + colourName(reply.color) + ": " + spoken(reply) + ".")
    }, frozen.value ? VISUAL_MARK_MS : 600)
  }

  // a legal move that isn't the solution: it stays on the board with its square
  // red for two seconds, then goes back (illegal moves just snap back, on the board)
  const WRONG_SHOWN_MS = 2000
  const VISUAL_MARK_MS = 750             // a visualized puzzle: how long a red or green square shows
  function wrongMove(chosen) {
    if (timed && !clockStarted) clockRun()
    record(false)
    failed = true
    busy = true
    availableMoves.value = []
    setToolbar()
    const test = new Chess(chess.fen())
    test.move({ from : chosen.from, to : chosen.to, promotion : chosen.promotion })
    if (!frozen.value)
      showFen(test.fen())                // a dragged move is already there; a spoken one is shown
    markSquare(chosen.to, "red")
    feedback.value = translatePhrase("Not the move. Try again, or give up.")
    feedbackClass.value = "pz-bad"
    say(spoken(chosen) + ". " + translatePhrase("Not the move. Try again, or give up."))
    sayAloud(spoken(chosen) + ". " + translatePhrase("Wrong, try again."))
    const thisPuzzle = puzzle
    setTimeout(() => {
      if (puzzle != thisPuzzle || phase.value != SOLVING)
        return
      markSquare("", "")
      if (!frozen.value)
        showFen(chess.fen())             // the board takes the move back
      else
        showFen(shownFen)                // (a dragged piece on the frozen board goes back)
      busy = false
      availableMoves.value = buildAvailableMoves(chess.moves({ verbose : true }), false)
      setToolbar()
    }, frozen.value ? VISUAL_MARK_MS : WRONG_SHOWN_MS)
  }

  function hint() {
    if (phase.value != SOLVING || busy)
      return
    clockStop()
    record(false)
    failed = true
    const uci = puzzle.moves[ply]
    const test = new Chess(chess.fen())
    const move = test.move({ from : uci.slice(0, 2), to : uci.slice(2, 4), promotion : uci[4] || undefined })
    if (frozen.value)
      showHintArrow(move.from, move.to)
    else {
      markSquare("", "")
      hintFens.value = [chess.fen(), test.fen()]
    }
    feedback.value = translatePhrase("Hint") + ": " + move.san
    feedbackClass.value = ""
    sayAsked(translatePhrase("Hint") + ": " + spoken(move) + ".")
  }

  // Give Up: straight to the end, with the solution listed and said
  function giveUp() {
    if (phase.value != SOLVING || busy)
      return
    record(false)
    failed = true
    const sans = []
    while (ply < puzzle.moves.length)
      sans.push(playUciQuiet(puzzle.moves[ply], true))
    markSquare("", "")
    frozen.value = false
    showFen(chess.fen())
    sayAloud(translatePhrase("Revealing puzzle."))
    finish(false, sans.length ? translatePhrase("The solution") + ": " + sans.map(spoken).join(", ") + ". " : "")
  }

  // Reveal, as in ChessVis: the whole solution played out from the puzzle's
  // start, one move at a time (the board's 750 ms steps), each move added to the
  // list and said as it's shown. The buttons stay (disabled while it plays), so
  // it can be revealed again; Give Up ends the puzzle.
  var revealing = null                 // { sans, puzzle } while a reveal plays
  function reveal() {
    if (phase.value != SOLVING || busy || !startFen)
      return
    clockStop()
    record(false)
    failed = true
    busy = true
    availableMoves.value = []
    setToolbar()
    markSquare("", "")
    feedback.value = translatePhrase("The solution") + ":"
    feedbackClass.value = ""
    // back to the start, then play the solution (a visualized puzzle: from the
    // board shown, through the visualized moves)
    const fens = []
    const sans = []
    if (visualizing && visualizeUcis.length) {
      frozen.value = false
      chess = new Chess(shownFen)
      fens.push(chess.fen())
      movesText.value = ""
      for (const uci of visualizeUcis) {
        sans.push(chess.move({ from : uci.slice(0, 2), to : uci.slice(2, 4), promotion : uci[4] || undefined }))
        fens.push(chess.fen())
      }
      ply = 1
    }
    else {
      frozen.value = false
      chess = new Chess(startFen)
      ply = 1
      movesText.value = new Chess(puzzle.fen).move({ from : puzzle.moves[0].slice(0, 2), to : puzzle.moves[0].slice(2, 4),
                                                     promotion : puzzle.moves[0][4] || undefined }).san
      fens.push(chess.fen())
    }
    while (ply < puzzle.moves.length) {
      sans.push(playUciQuiet(puzzle.moves[ply], false))
      fens.push(chess.fen())
    }
    revealing = { sans, puzzle }
    sayAloud(translatePhrase("Revealing puzzle."))
    if (pieceSet.value != "regular") {
      blindPieces(false)                 // (the board is rebuilt with the regular pieces first)
      nextTick(() => { animateSequence.value = fens })
    }
    else
      animateSequence.value = fens
  }
  // the board shows move i of the sequence
  function moveAnimated(i) {
    if (!revealing || revealing.puzzle != puzzle)
      return
    const move = revealing.sans[i]
    movesText.value = (movesText.value ? movesText.value + " " : "") + move.san
    say(colourName(move.color) + ": " + spoken(move) + ".")
    if (i == revealing.sans.length - 1) {
      revealing = null
      setTimeout(() => {
        busy = false
        // EyeGaze Chess: the puzzle ends here, with Next Puzzle on the toolbar, to save
        // looking at Give Up first (Henry, Dec 27). It can't be watched again, but Explore
        // is there.
        if (eyeGaze) {
          giveUp()
          return
        }
        setToolbar()
        say(translatePhrase("Say command reveal to see it again, or command give up for the next puzzle."))
      }, 750)
    }
  }

  // ---- Explore, as in ChessVis: from the puzzle's start, the player makes the
  // moves for both sides. Stockfish looks at each position: after the player's
  // move, its best reply for the opponent is shown (out and back, like a hint)
  // with the score; on the player's turn only the score is shown, and Hint shows
  // the move. Back takes a move back without showing anything again.
  var explore = null                   // { fens : [start, ...], sans : [...] }
  var suggestion = null                // { fen, move (chess.js), score }
  const exploreInfo = ref("")
  function startExplore() {
    if (busy || !puzzle || !startFen)
      return
    sayAloud(translateEnglishWords("Explore") + ".")
    if (phase.value == SOLVING)
      record(false)                    // exploring before finishing: not solved
    clockStop()
    failed = true
    phase.value = EXPLORE
    frozen.value = false
    blindPieces(false)
    explore = { fens : [startFen], sans : [] }
    chess = new Chess(startFen)
    markSquare("", "")
    heading.value = translatePhrase("Explore") + ". " + translatePhrase("Puzzle rating") + ": " + puzzle.rating
    infoLines.value = []
    feedback.value = ""
    feedbackClass.value = ""
    showFen(startFen)
    exploreShow(true, "", false)
  }
  function exploreMovesText() {
    const first = new Chess(startFen)
    let n = Number(startFen.split(" ")[5]) || 1
    let text = (first.turn() == "b" && explore.sans.length) ? n + "... " : ""
    explore.sans.forEach((san, i) => {
      const white = (first.turn() == "w") == (i % 2 == 0)
      if (white) text += (text ? " " : "") + n + ". " + san
      else { text += " " + san; n++ }
    })
    return text
  }
  // after a move (or at the start, or Back): the moves, then Stockfish's look;
  // showMove: show (and say) its move, out and back
  async function exploreShow(speakIt, said, showMove) {
    movesText.value = exploreMovesText()
    availableMoves.value = buildAvailableMoves(chess.moves({ verbose : true }), false)
    setToolbar()
    const fen = chess.fen()
    if (chess.isGameOver()) {
      suggestion = null
      exploreInfo.value = chess.isCheckmate() ? translatePhrase("Checkmate.") : translatePhrase("The game is over.")
      infoLines.value = [exploreInfo.value]
      if (speakIt) say(said + exploreInfo.value)
      if (speakIt && said && !said.startsWith(translateEnglishWords("Back")))
        sayAloud(said + (chess.isCheckmate() ? translatePhrase("Checkmate.") : ""))
      return
    }
    // the move just played, with its colour (the player plays both sides here)
    if (speakIt && said && !said.startsWith(translateEnglishWords("Back")))
      sayAloud(said)
    infoLines.value = [translatePhrase("Thinking") + "..."]
    let result = null
    try { result = await analysePosition(fen) } catch (error) { result = null }
    if (phase.value != EXPLORE || !explore || chess.fen() != fen)
      return                           // moved on meanwhile
    if (!result || !result.move) {
      infoLines.value = [translatePhrase("Stockfish is not available.")]
      return
    }
    const test = new Chess(fen)
    const move = test.move({ from : result.move.slice(0, 2), to : result.move.slice(2, 4), promotion : result.move[4] || undefined })
    suggestion = { fen, after : test.fen(), move, score : result.score, shown : showMove }
    infoLines.value = [showMove ? colourName(move.color) + ": " + move.san + " / " + scoreWords(result.score, chess.turn(), false)
                                : scoreWords(result.score, chess.turn(), false)]
    if (showMove)
      hintFens.value = [fen, test.fen()]      // out and back
    if (speakIt)
      say(said + (showMove ? colourName(move.color) + ": " + spoken(move) + ". " : "") + scoreWords(result.score, chess.turn(), true) + ".")
  }
  // the score for White or Black: "W by 4.48", "B mates in 3"
  function scoreWords(score, turn, spokenForm) {
    if (!score)
      return ""
    let value = score.value
    if (turn == "b")
      value = -value                       // from White's side
    const side = value >= 0 ? "w" : "b"
    if (score.type == "mate")
      return spokenForm ? colourName(side) + " " + translatePhrase("mates in") + " " + Math.abs(value)
                        : side.toUpperCase() + " " + translatePhrase("mates in") + " " + Math.abs(value)
    const pawns = (Math.abs(value) / 100).toFixed(2)
    if (Math.abs(value) < 10)
      return translateEnglishWords("Even")
    return spokenForm ? colourName(side) + " " + translatePhrase("is ahead by") + " " + pawns
                      : side.toUpperCase() + " " + translateEnglishWords("by") + " " + pawns
  }
  function exploreMove(i) {
    const chosen = availableMoves.value[i].chessJS
    const move = chess.move({ from : chosen.from, to : chosen.to, promotion : chosen.promotion })
    explore.fens.push(chess.fen())
    explore.sans.push(move.san)
    showFen(chess.fen())
    // the opponent's best reply is shown after the player's move, not on the player's turn
    exploreShow(true, colourName(move.color) + ": " + spoken(move) + ". ", chess.turn() != playerColour)
  }
  function exploreBack() {
    if (phase.value != EXPLORE || explore.sans.length == 0)
      return
    explore.fens.pop()
    explore.sans.pop()
    chess = new Chess(explore.fens.at(-1))
    showFen(chess.fen())
    exploreShow(true, translateEnglishWords("Back") + ". ", false)
  }
  function exploreHint() {
    if (suggestion && suggestion.fen == chess.fen()) {
      hintFens.value = [suggestion.fen, suggestion.after]
      infoLines.value = [colourName(suggestion.move.color) + ": " + suggestion.move.san + " / " +
                         scoreWords(suggestion.score, chess.turn(), false)]
      sayAsked(colourName(suggestion.move.color) + ": " + spoken(suggestion.move) + ".")
    }
  }

  // a solution move, without animating it (listed now, or as a reveal shows it)
  function playUciQuiet(uci, list) {
    const move = chess.move({ from : uci.slice(0, 2), to : uci.slice(2, 4), promotion : uci[4] || undefined })
    ply++
    if (list)
      movesText.value = (movesText.value ? movesText.value + " " : "") + move.san
    return move
  }

  // the result, once per puzzle: the rating, and the history
  var lastChange = 0
  function record(solved) {
    if (recorded)
      return
    recorded = true
    const before = Math.round(player.r)
    // a puzzle done over doesn't change the rating (its solution has been seen)
    if (!puzzle.doOver) {
      player = ratePuzzle(player, puzzle.rating, solved)
      saveRating(ratingKey, player)
    }
    lastChange = Math.round(player.r) - before
    done.add(puzzle.id)
    addHistory({ id : puzzle.id, when : Date.now(), exercise, category : settings.value.categories.join(" "),
                 solved, rating : Math.round(player.r), change : lastChange, puzzleRating : puzzle.rating,
                 time : timed ? timeText(settings.value.timeControl) : undefined,
                 visualize : visualizing ? settings.value.visualize : undefined,
                 doOver : !!puzzle.doOver,
                 puzzle : { fen : puzzle.fen, moves : puzzle.moves, themes : puzzle.themes, openings : puzzle.openings, pieces : puzzle.pieces } })
  }

  // playerMove: the player's last move, said before "Puzzle done" (none after Give Up or time)
  function finish(solved, said, playerMove = "") {
    clockStop()
    record(solved)
    phase.value = RESULT
    blindPieces(false)
    availableMoves.value = []
    const change = (lastChange >= 0 ? "+" : "") + lastChange
    heading.value = solved ? translatePhrase("Solved!") : translatePhrase("Not solved")
    feedbackClass.value = solved ? "pz-good" : "pz-bad"
    feedback.value = translatePhrase("Your rating") + ": " + Math.round(player.r) +
                     (puzzle.doOver ? ", " + translatePhrase("unchanged (done over)") : " (" + change + ")")
    infoLines.value = [translatePhrase("Puzzle rating") + ": " + puzzle.rating]
    setToolbar()
    say(said + heading.value + " " + feedback.value + ". " + translatePhrase("Say command next for the next puzzle."))
    sayAloud(playerMove + translatePhrase("Puzzle done."))
  }

  function readBoard() {
    if (!chess)
      return
    // a visualized puzzle: the board as shown (the real position is for the player to work out)
    const fen = frozen.value ? shownFen : chess.fen()
    sayAsked(positionWords(fenToPosition(fen), fileWords) + " " + colourName(new Chess(fen).turn()) + " " + translatePhrase("to move") + ".")
  }

  // ---- what was said
  function processCommand(words) {
    const has = (word) => words.includes(word)
    if (has("explain")) explainTourInitialize("puzzles")
    else if (has("done")) done_()
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
    else if (has("start") || has("next")) { if (phase.value != SOLVING) startPuzzle() }
    else if (has("give")) giveUp()
    else if (has("explore")) { if (phase.value == SOLVING || phase.value == RESULT) startExplore() }
    else if (has("back")) exploreBack()
    else if (has("hint")) { if (phase.value == EXPLORE) exploreHint(); else hint() }
    else if (has("reveal")) reveal()
    else if (has("time") && timed) sayTime()
    else if (has("read")) readBoard()
    else if (has("repeat")) { if (lastSpoken) say(lastSpoken, true) }
    else if (phase.value == READY && (has("options") || has("option"))) showOptions()
    else if (phase.value == READY && has("range")) {
      // "command range six hundred to eleven hundred"
      const [a, b] = numbersFromWords(words)
      if (a && b) setRange(Math.min(a, b), Math.max(a, b), true)
    }
    else if (phase.value == READY && has("rating")) {
      // "command rating seventeen twenty four" (or "seventeen hundred twenty four",
      // or "one seven two four"): start there and drift
      const rating = ratingFromWords(words)
      if (rating) setStart(rating, true)
      else say(translatePhrase("Say the rating again, for example: command rating seventeen twenty four."))
    }
  }

  function processWords(text) {
    // a rating list: any way of saying the number ("eleven hundred", "one thousand one
    // hundred", "seventeen twenty four", "one seven two four"). Lowest and Highest take
    // the nearest hundred; Your rating takes the number as said.
    if (showState.value == SHOW_SINGLE_OPTION && optionRows[singleOptionFor] && ["low", "high", "start"].includes(optionRows[singleOptionFor].key)) {
      const option = optionRows[singleOptionFor]
      const n = ratingFromWords(text.toLowerCase().split(" ").filter((w) => w != ""))
      if (n) {
        const values = option.values
        let j = 0
        values.forEach((v, k) => { if (Math.abs(v - n) < Math.abs(values[j] - n)) j = k })
        singleOptionClick(j)
        if (option.key == "start")
          setStart(n, false)
        singleOptionTrigger.value++
        say(option.heading + ": " + (option.key == "start" ? n : values[j]))
        return
      }
    }
    if (showState.value == SHOW_RATING_SLIDER) {
      sliderWords(text)
      return
    }
    if (showState.value == SHOW_MULTI_OPTIONS || showState.value == SHOW_SINGLE_OPTION || showState.value == SHOW_CATEGORIES) {
      optionsWordsSpoken.value = text
      optionsWordsSpokenTrigger.value++
      return
    }
    if (showState.value == SHOW_EXPLAINTOUR) {
      explainTourWordsSpoken.value = text
      explainTourWordsSpokenTrigger.value++
      return
    }
    const words = text.toLowerCase().split(" ").filter((w) => w != "")
    const commandAt = words.indexOf("command")
    if (commandAt >= 0) {
      processCommand(words.slice(commandAt + 1))
      return
    }
    if ((phase.value != SOLVING && phase.value != EXPLORE) || busy)
      return
    if (visualizing && squaresMove(words))
      return
    const result = parseGameWordsSaid(words.join(" "), true, false, availableMoves, "no")
    if (visualizing && (result[0] == "play" || result[0] == "ambiguous")) {
      // a move said another way ("rook h four", "castle"): only the squares count here
      sayAsked(translatePhrase("Say the from square, then the to square."))
      return
    }
    switch (result[0]) {
      case "play" : boardMove(result[1]); break     // in Explore, any legal move
      case "ambiguous" :
        feedback.value = result[1]; say(result[2])
        // what was heard, then not possible (castling, when either side could be meant: ambiguous)
        if (result[1].startsWith("Castle")) sayAloud(translateEnglishWords("Castle") + ". " + translatePhrase("Ambiguous") + ".")
        else sayAloud(String(result[2]).split("\t").pop() + ". " + translatePhrase("Not possible."))
        break
      case "describe" :
        say(processDescribe(result[1], result[2], result[3], result[4], result[5], result[6], fileWords, frozen.value ? shownFen : chess.fen()), true)
        break
    }
  }
  watch(wordsSaidTrigger, () => processWords(props.wordsSaid))

  // a visualized puzzle takes a move only as its two squares ("a three b four",
  // "play a three to b four"): true when the words were that
  function squaresMove(words) {
    const squares = []
    let file = null
    for (const w of words) {
      if (w == "play" || w == "to") continue
      const f = fileFromWord(w)
      const r = rankFromWord(w)
      if (f && file == null) file = f
      else if (r && file != null) { squares.push(file + r); file = null }
      else return false
    }
    if (squares.length != 2 || file != null)
      return false
    const [from, to] = squares
    const i = availableMoves.value.findIndex((m) => m.chessJS.from == from && m.chessJS.to == to)
    if (i >= 0) boardMove(i)
    else sayAloud(squareWords(from, fileWords) + ", " + squareWords(to, fileWords) + ". " + translatePhrase("Not possible."))
    return true
  }

  function done_() {
    clockStop()
    emit("where-next", eyeGaze ? "/" : "/puzzlemenu")
  }

  function toplineClick(whatClicked) {
    if (whatClicked == "done") done_()
    else if (whatClicked == "microphone") setMuted(!microphoneIsMuted.value)
  }

  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  // ---- explanation pages
  const explainTourWordsSpoken = ref("")
  const explainTourWordsSpokenTrigger = ref(0)
  const explainTourScreen = ref("")
  var explainReturnTo = SHOW_EXERCISE
  function explainTourInitialize(page) {
    if (showState.value == SHOW_EXERCISE)
      explainReturnTo = SHOW_EXERCISE
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = page
    emit("word-list", connectionStore.getExplainTourWords)
  }
  function explainTourToolbarClick(whatClicked) {
    if (whatClicked == "mute") setMuted(true)
    else if (whatClicked == "listen") setMuted(false)
    else if (whatClicked == "done") {
      if (explainReturnTo == SHOW_MULTI_OPTIONS) showOptions()
      else if (explainReturnTo == SHOW_SINGLE_OPTION) multiOptionsClick(singleOptionFor)
      else if (explainReturnTo == SHOW_CATEGORIES) showState.value = SHOW_CATEGORIES
      else if (explainReturnTo == SHOW_RATING_SLIDER) showRatingSlider()
      else {
        showState.value = SHOW_EXERCISE
        emit("word-list", wordlistExercise)
        nextTick(updateWidthHeights)
      }
    }
  }

  // ---- Options: Rating (stay within a range, or start at a rating and drift).
  // Categories come next.
  const multipleOptionsArray = ref([])
  const singleOptionArray = ref([])
  const singleOptionHeading = ref("")
  const singleOptionSelected = ref("")
  const singleOptionTrigger = ref(0)          // a rating picked by voice: redraw the list with it ticked
  const optionsWordsSpoken = ref("")
  const optionsWordsSpokenTrigger = ref(0)
  var singleOptionFor = 0
  var optionRows = []
  const MODES = ["range", "drift"]
  const MODE_NAMES = { range : "Stay within a range", drift : "Start at a rating and drift" }
  // a rating as usually said: "six hundred", "eleven hundred", "two thousand", "twenty one hundred"
  const ratingWords = (n) => (n % 1000 == 0) ? wordsForNumber(n / 1000) + " thousand" : wordsForNumber(n / 100) + " hundred"
  const hundreds = (from, to) => Array.from({ length : (to - from) / 100 + 1 }, (_, i) => from + i * 100)

  function optionChoices() {
    const s = settings.value
    // ratings are said as words ("eleven hundred"); processWords also reads other ways of saying them
    const ratings = (list) => ({ display : list.map(String), displayWords : list.map(ratingWords), values : list })
    // Category Groups, then the rows for this kind of puzzle, then Rating and its numbers
    const rows = [{ key : "category", heading : translatePhrase("Category Groups"), headingWords : "category groups categories",
                    currentString : categoriesText() }]
    if (blindfold)
      rows.push({ key : "pieces", heading : translatePhrase("Blindfold Level"), headingWords : "blindfold level blind pieces",
                  display : BLIND_SETS.map((p) => translatePhrase(BLIND_NAMES[p])),
                  displayWords : BLIND_SETS.map((p) => BLIND_WORDS[p]),
                  values : BLIND_SETS, current : s.pieces, currentString : translatePhrase(BLIND_NAMES[s.pieces]) })
    if (visualizing)
      rows.push({ key : "visualize", heading : translatePhrase("Visualize # Moves"), headingWords : "visualize moves",
                  // no numbers: chosen by name ("no", "half", then the full moves "one", "two", ...)
                  display : VISUALIZE_CHOICES.map(VISUALIZE_NAMES),
                  displayWords : VISUALIZE_CHOICES.map((n) => n == 0 ? "no" : n == 1 ? "half" : wordsForNumber(n / 2)),
                  values : VISUALIZE_CHOICES, current : s.visualize, currentString : VISUALIZE_NAMES(s.visualize) })
    if (timed) {
      const label = (c) => translateEnglishWords(timeLabel(c))
      rows.push({ key : "time", heading : translatePhrase("Time Control"), headingWords : "time control",
                  // no numbers: the line is chosen by the words said ("ten seconds five increment")
                  display : TIME_CONTROLS.map(label),
                  displayWords : TIME_CONTROLS.map((c) => timeLabel(c, wordsForNumber).replace(",", "")),
                  values : TIME_CONTROLS, current : s.timeControl, currentString : label(s.timeControl) })
      const STARTS = ["Immediately When Puzzle Shown", "After First Move"]
      rows.push({ key : "starts", heading : translatePhrase("When Timer Starts"), headingWords : "when timer starts",
                  display : STARTS.map(translatePhrase), displayWords : ["immediately", "after"], values : [0, 1],
                  current : s.timerStarts, currentString : translatePhrase(STARTS[s.timerStarts]) })
    }
    if (voiceOff) {
      // the one Puzzle Rating screen (showRatingSlider)
      rows.push({ key : "start", heading : translatePhrase("Puzzle Rating"), headingWords : "rating",
                  currentString : s.ratingMode == "range" ?
                    s.low + " " + translateEnglishWords("to") + " " + s.high +
                      (index ? " (" + countPuzzles(index, s.categories, s.low, s.high).toLocaleString() + ")" : "") :
                    translatePhrase("Starting Rating") + ": " + Math.round(player.r) })
    }
    else {
      rows.push({ key : "mode", heading : translateEnglishWords("Rating"), headingWords : "rating",
                  display : MODES.map((m) => translatePhrase(MODE_NAMES[m])), displayWords : ["stay range", "start drift"], values : MODES,
                  current : s.ratingMode, currentString : translatePhrase(MODE_NAMES[s.ratingMode]) })
      if (s.ratingMode == "range") {
        rows.push({ key : "low", heading : translateEnglishWords("Lowest"), headingWords : "lowest",
                    ...ratings(hundreds(LOWEST_RATING, HIGHEST_RATING - 100)), current : s.low, currentString : String(s.low) })
        rows.push({ key : "high", heading : translateEnglishWords("Highest"), headingWords : "highest",
                    ...ratings(hundreds(LOWEST_RATING + 100, HIGHEST_RATING)), current : s.high, currentString : String(s.high) })
      }
      else
        rows.push({ key : "start", heading : translatePhrase("Your rating"), headingWords : "your rating start",
                    ...ratings(hundreds(LOWEST_RATING, HIGHEST_RATING)),
                    current : Math.round(player.r / 100) * 100, currentString : String(Math.round(player.r)) })
    }
    optionRows = rows.map((row, i) => ({ ...row, index : i }))
    return optionRows
  }

  function showOptions() {
    if (phase.value != READY)
      return
    multipleOptionsArray.value = optionChoices()
    emit("word-list", buildWordListFromChoiceList(multipleOptionsArray.value.map((o) => o.headingWords)))
    showState.value = SHOW_MULTI_OPTIONS
  }

  // ---- Your rating (drift): any rating, by the slider or said ("command seventeen twenty four")
  const sliderTitle = translatePhrase("Your rating")
  const sliderNote = translatePhrase("Move the slider, or say the rating: command seventeen twenty four.")
  const sliderValue = ref(1500)
  const sliderToolbar = [{ index : 0, label : translateEnglishWords("Done"), disabled : false },
                         { index : 1, label : translateEnglishWords("Explain"), disabled : false }]
  const sliderToolbarTrigger = ref(0)
  // voice off: Rating is one screen (the switch, then the range or the start)
  const voiceOff = connectionStore.getUseVoice == "no"
  const puzzleRatingTitle = translatePhrase("Puzzle Rating")
  const rangeToggleText = translatePhrase("Puzzles will be randomly selected from this rating range")
  const ratingWord = translateEnglishWords("Rating")
  const toWord = translateEnglishWords("to")
  const countWord = translateEnglishWords("Count")
  const startingRatingWord = translatePhrase("Starting Rating")
  const rangeLow = ref(600)
  const rangeHigh = ref(1100)
  const rangeCount = computed(() => index ? countPuzzles(index, settings.value.categories, rangeLow.value, rangeHigh.value) : 0)
  function rangeToggled(on) {
    if (on) setRange(rangeLow.value, rangeHigh.value, false)
    else setStart(sliderValue.value, false)
  }
  function rangeChanged(e) {
    let { lower, upper } = e.detail.value
    if (upper - lower < 100) upper = lower + 100
    setRange(lower, upper, false)
    rangeLow.value = settings.value.low
    rangeHigh.value = settings.value.high
  }

  function showRatingSlider() {
    rangeLow.value = settings.value.low
    rangeHigh.value = settings.value.high
    sliderValue.value = Math.round(player.r)
    emit("word-list", "command done explain mute listen " + RATING_WORD_LIST)
    showState.value = SHOW_RATING_SLIDER
    say(sliderTitle + ": " + sliderValue.value + ". " + sliderNote)
  }
  function sliderChanged(e) {
    sliderValue.value = e.detail.value
    setStart(sliderValue.value, false)
  }
  function sliderDone() { showOptions() }
  function sliderTopline(what) {
    if (what == "done") sliderDone()
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }
  function sliderToolbarClick(i) {
    if (i == 0) sliderDone()
    else { explainReturnTo = SHOW_RATING_SLIDER; explainTourInitialize("options_single") }
  }
  function sliderWords(text) {
    const words = text.toLowerCase().split(" ").filter((w) => w != "")
    if (words.includes("done")) { sliderDone(); return }
    if (words.includes("mute")) { setMuted(true); return }
    if (words.includes("listen")) { setMuted(false); return }
    if (words.includes("explain")) { sliderToolbarClick(1); return }
    const rating = ratingFromWords(words)
    if (rating) {
      sliderValue.value = rating
      setStart(rating, false)
      say(sliderTitle + ": " + rating)
    }
    else
      say(translatePhrase("Say the rating again, for example: command rating seventeen twenty four."))
  }

  function multiOptionsClick(i) {
    singleOptionFor = i
    const option = optionChoices()[i]
    if (option.key == "start") {
      showRatingSlider()
      return
    }
    if (option.key == "category") {
      // the categories come from the puzzle index; if it didn't load (no connection when the
      // screen opened: Honeybadger, Dec 21), try again rather than open an empty list
      if (!index) {
        loadIndex().then((loaded) => { index = loaded; ready(); showState.value = SHOW_CATEGORIES })
          .catch(() => {
            // back on the puzzle screen, where the message shows (and is said, with voice on)
            const problem = translatePhrase("The puzzles could not be loaded. Check your connection and try again.")
            showState.value = SHOW_EXERCISE
            feedback.value = problem
            setToolbar()
            say(problem)
          })
        return
      }
      showState.value = SHOW_CATEGORIES
      return
    }
    singleOptionHeading.value = option.heading
    singleOptionArray.value = option.values.map((value, j) => ({ index : j, name : option.display[j],
        words : option.displayWords[j], id : value, radio : "" + value }))
    singleOptionSelected.value = "" + option.current
    // ratings: every number word, since they can be said in several ways
    const isRating = ["low", "high", "start"].includes(option.key)
    emit("word-list", buildWordListFromChoiceList(option.displayWords) + (isRating ? " " + RATING_WORD_LIST : ""))
    showState.value = SHOW_SINGLE_OPTION
  }

  function singleOptionClick(j) {
    const option = optionRows[singleOptionFor]
    const value = option.values[j]
    singleOptionSelected.value = "" + value
    const s = settings.value
    if (option.key == "mode") { s.ratingMode = value; if (value == "drift") setStart(Math.round(player.r), false) }
    else if (option.key == "low") setRange(value, Math.max(s.high, value + 100), false)
    else if (option.key == "high") setRange(Math.min(s.low, value - 100), value, false)
    else if (option.key == "start") setStart(value, false)
    else if (option.key == "time") s.timeControl = value
    else if (option.key == "visualize") s.visualize = value
    else if (option.key == "pieces") s.pieces = value
    else if (option.key == "starts") s.timerStarts = value
    savePuzzleSettings(exercise, s)
  }

  // the range: puzzles rated from low up to (not including) high, as "600 to 1100"
  function setRange(lowest, highest, speak) {
    const s = settings.value
    s.ratingMode = "range"
    s.low = Math.max(LOWEST_RATING, Math.min(HIGHEST_RATING - 100, Math.floor(lowest / 100) * 100))
    s.high = Math.min(HIGHEST_RATING, Math.max(s.low + 100, Math.ceil(highest / 100) * 100))
    savePuzzleSettings(exercise, s)
    if (phase.value == READY) infoLines.value = settingsLines()
    if (speak) say(infoLines.value.join(". "))
  }

  // start at this rating and drift
  function setStart(rating, speak) {
    const s = settings.value
    s.ratingMode = "drift"
    s.start = Math.max(LOWEST_RATING, Math.min(HIGHEST_RATING, rating))
    player = NEW_RATING(s.start)
    saveRating(ratingKey, player)
    savePuzzleSettings(exercise, s)
    if (phase.value == READY) infoLines.value = settingsLines()
    if (speak) say(infoLines.value.join(". "))
  }

  // ---- the category picker
  function categoriesChanged(selected, favs) {
    settings.value.categories = selected
    savePuzzleSettings(exercise, settings.value)
    favorites.value = favs
    saveFavorites(favs)
  }
  function categoriesToolbarClick(selected) {
    if (selected == "done") showOptions()
    else optionsToolbarClick(selected, "puzzle_categories", SHOW_CATEGORIES)
  }

  function optionsToolbarClick(selected, page, returnTo) {
    if (selected == "mute") setMuted(true)
    else if (selected == "listen") setMuted(false)
    else if (selected == "explain") { explainReturnTo = returnTo; explainTourInitialize(page) }
  }
  function multiOptionsToolbarClick(selected) {
    if (selected == "done") {
      showState.value = SHOW_EXERCISE
      emit("word-list", wordlistExercise)
      nextTick(updateWidthHeights)
      ready()
      say(infoLines.value.join(". "))
      return
    }
    optionsToolbarClick(selected, "options_multiple", SHOW_MULTI_OPTIONS)
  }
  function singleOptionToolbarClick(selected) {
    if (selected == "done") { showOptions(); return }
    optionsToolbarClick(selected, "options_single", SHOW_SINGLE_OPTION)
  }

  // ---- layout: the board, and the text beside it (landscape) or below it (portrait)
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
    if (eyeGaze) {
      // as Play Computer's (VerbalPlayView): on a monitor the board has the left half, with
      // the messages and then the move buttons on the right; on an upright screen the board
      // is on top, at most 45% of the height, with the messages and the buttons under it
      const px = (box) => ({ top : box.top + "px", left : box.left + "px", width : box.width + "px", height : box.height + "px" })
      const indent = space.leftRightIndent
      const middle = space.height - space.topIndent - 56
      const text = 150
      const size = Math.floor((portrait ? Math.min(space.width, middle * 0.45) : Math.min(space.width * 0.5, middle)) / 8) * 8
      const side = portrait ? { left : indent, top : size + 6, width : space.width }
                            : { left : indent + size + 10, top : 0, width : space.width - size - 10 }
      boardSize.value = size
      styleBoard.value = { ...styleBoard.value, ...px({ top : 0, left : portrait ? indent + (space.width - size) / 2 : indent, width : size, height : size }) }
      styleTextArea.value = { ...styleTextArea.value, ...px({ ...side, height : text }), "font-size" : "22px" }
      gazeHeight.value = middle - side.top - text
      styleMoves.value = { position : "absolute", ...px({ ...side, top : side.top + text, height : gazeHeight.value }) }
      return
    }
    const boardSpace = portrait
      ? { width : space.width, height : space.height - space.topIndent - 56 - roomUnderBoard(BELOW_BOARD, space.height - space.topIndent - 56), isPortrait : true }
      : { width : space.width * 0.55, height : space.height - space.topIndent - 56, isPortrait : false }
    const rect = calculateChessBoardRect(boardSpace, 1.0)
    boardSize.value = rect.height
    const left = rect.x + space.leftRightIndent
    styleBoard.value = { ...styleBoard.value, top : rect.y + "px", left : left + "px",
                         width : rect.width + "px", height : rect.height + "px" }
    styleTextArea.value = portrait
      ? { ...styleTextArea.value, top : (rect.y + rect.height + 8) + "px", left : space.leftRightIndent + "px",
          width : (space.width - space.leftRightIndent * 2) + "px",
          height : (space.height - rect.y - rect.height - 8 - 56) + "px" }
      : { ...styleTextArea.value, top : "0px", left : (left + rect.width + space.leftRightIndent) + "px",
          width : (space.width - left - rect.width - space.leftRightIndent * 2) + "px",
          height : (space.height - 56) + "px" }
  }
  watch(() => windowSizeStore.getWindowSize, () => updateWidthHeights())

  ready()
  var startupDone = false, introPending = true
  function maybeIntro() {
    if (!introPending || !startupDone || !index)
      return
    introPending = false
    say(topLineTitle.value + ". " + infoLines.value.join(". ") + ". " + translatePhrase("Say command start when ready."))
    const INVITES = { visualized : "Shall we solve a visualization puzzle?", timed : "Shall we solve a timed puzzle?",
                      timedvisualized : "Shall we solve a timed puzzle?", blindfold : "Shall we solve a blindfold puzzle?" }
    sayAloud(translatePhrase(INVITES[exercise] || "Shall we solve a puzzle?"))
  }
  onMounted(() => nextTick(() => {
    showFen(boardFen.value)
    loadIndex().then((loaded) => { index = loaded; ready(); maybeIntro() })
      .catch(() => { feedback.value = translatePhrase("The puzzles could not be loaded."); setToolbar() })
  }))
  doStartupCheck(false, () => {
    updateWidthHeights()
    setTimeout(() => { startupDone = true; maybeIntro() }, 300)
  })
</script>

<style scoped>
.pz-heading { font-weight: 600; font-size: 18px; margin: 6px 0 2px; }
/* EyeGaze Chess: read from further away, and the board takes no clicks */
.pz-gaze .pz-heading { font-size: 24px; }
.pz-gaze .pz-line { font-size: 20px; }
.pz-gaze .pz-feedback { font-size: 20px; }
.pz-gaze .pz-moves { font-size: 22px; margin: 6px 0; }
.eg-board { pointer-events: none; }
.pz-clock { font-size: 34px; font-weight: 700; font-variant-numeric: tabular-nums; margin: 4px 0; }
.pz-clock-low { color: #e05252; }
.pz-line { font-size: 15px; margin: 2px 0; }
.pz-pieces { font-size: 17px; margin: 8px 0; word-spacing: 2px; line-height: 1.5; }
.pz-slider { padding: 24px 20px; text-align: center; }
.pz-slider-value { font-size: 44px; font-weight: 700; margin: 12px 0 20px; }
.pz-range-toggle { display: block; margin: 4px 0 18px; }
.pz-range-toggle::part(label) { white-space: normal; }
.pz-rating-line { font-size: 1.3em; font-weight: 600; text-align: center; margin: 8px 0 24px; }
.pz-slider-note { margin-top: 24px; font-size: 16px; opacity: 0.85; }
.pz-moves { font-size: 18px; font-weight: 600; margin: 10px 0; word-spacing: 3px; }
.pz-visualize { font-size: 18px; margin: 10px 0 4px; word-spacing: 3px; }
.pz-visualize-label { font-size: 15px; opacity: 0.85; margin-bottom: 4px; }
.pz-feedback { margin-top: 8px; font-size: 16px; line-height: 1.35; }
.pz-good { color: #2fb14f; }
.pz-bad { color: #e05252; }
</style>
