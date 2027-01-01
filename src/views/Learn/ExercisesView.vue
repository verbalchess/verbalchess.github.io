<template>
  <ion-page id="exercises-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <!-- the exercises, each with its rating, and the history -->
      <div v-show="showState == SHOW_LIST">
        <TopLine :style="styleTopline" :title="listTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="listTopline"/>
        <!-- (EyeGaze Chess, css/eyegaze.css: the rows are big blocks, and the toolbar has Up and Down) -->
        <ion-list id="exercise-list" :style="styleMiddle" class="eg-rows">
          <ion-item lines="none" class="eg-wide">
            <ion-label class="ex-settings">{{ settingsLine }}</ion-label>
          </ion-item>
          <ion-item v-for="(row, i) in listRows" :key="i" button @click="pickRow(i)">
            <ion-label class="ex-row">
              <div class="ex-name">{{ row.name }}<span v-if="row.rating" class="ex-rated"> · {{ ratingWord }} {{ row.rating }}</span></div>
            </ion-label>
          </ion-item>
        </ion-list>
        <ToolBar :style="styleToolbar" :elements="listToolbar" :trigger="0" scroll="exercise-list" @toolbar-click="listToolbarClick" />
      </div>

      <!-- this exercise's rating, by a slider or said -->
      <div v-if="showState == SHOW_SLIDER" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
        <TopLine :style="styleTopline" :title="exerciseTitle + ': ' + ratingTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="sliderTopline"/>
        <RatingSlider :style="styleMiddle" class="ex-slider" :title="ratingTitle" :lowest="LOWEST_EXERCISE" :highest="highest"
                      :value="sliderValue" :note="voiceOn ? sliderNote : ''" @change="setRating" />
        <ToolBar :style="styleToolbar" :elements="historyToolbar" :trigger="0" @toolbar-click="explainTourInitialize" />
      </div>

      <!-- Options: nothing to find, engine, skill -->
      <div v-if="showState == SHOW_MULTI_OPTIONS">
        <MultiOptions :displayArray="options.options.value" :wordsSpoken="optionsWordsSpoken" :wordsSpokenTrigger="optionsWordsSpokenTrigger"
                      @item-selected="options.openOption" @toolbar-click="options.optionsButton" />
      </div>
      <div v-if="showState == SHOW_SINGLE_OPTION">
        <SingleOption :displayArray="options.values.value" :descriptionHeading="options.heading.value" :initialSelected="options.selected.value"
                      :wordsSpoken="optionsWordsSpoken" :wordsSpokenTrigger="optionsWordsSpokenTrigger"
                      @item-selected="options.pickValue" @toolbar-click="options.optionButton" />
      </div>

      <!-- Exercise History: the positions answered, the newest first -->
      <div v-show="showState == SHOW_HISTORY">
        <TopLine :style="styleTopline" :title="historyTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="historyTopline"/>
        <AttemptList id="exercise-history" :style="styleMiddle" :rows="historyRows" :empty="noHistory" @open="openAttempt" />
        <ToolBar :style="styleToolbar" :elements="historyToolbar" :trigger="0" scroll="exercise-history" @toolbar-click="explainTourInitialize" />
      </div>

      <!-- one exercise -->
      <div v-show="showState == SHOW_EXERCISE">
        <TopLine :style="styleTopline" :title="exerciseTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="exerciseTopline"/>
        <div :style="styleMiddle">
          <div :style="styleBoard" aria-hidden="true">
            <CMChessboard :fen="boardFen" :validMoves="availableMoves" :orientation="orientation" :boardSize="boardSize"
                          :animateOnePly="animateFen" :flagBadMove="availableMoves.length > 0" :canPromoteToAnyPiece="false"
                          :earlyPick="asking ? kind() == 'moves' : po.phase.value == po.THINKING"
                          :setSquareColor="squareMarks" :arrows="arrows" @board-move="(i) => boardMove(i)"
                          :reportFromTo="tapping" :resetFromTo="resetFromTo" @board-from-to-tap="squareTap" />
          </div>
          <div :style="styleTextArea" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
            <ReadAloudButton :text="showState == SHOW_EXERCISE ? toRead : ''" />
            <div class="ex-heading" aria-live="polite">{{ heading }}</div>
            <!-- the player's rating in this exercise: a tap sets it -->
            <button v-if="ratingLine" type="button" class="ex-rating" @click="showSlider(false)">{{ ratingLine }} ›</button>
            <!-- answered: solved or not, big, and why. Playing on, only the first line stays -->
            <VerdictBox v-if="verdict" :verdict="verdict" :next="detail" :small="!detail" />
            <!-- the colour played and the question, then how the player stands on the board -->
            <div v-if="taskText" class="sb-box" :class="verdict ? 'sb-standing' : 'sb-ask'" aria-live="polite">
              <div>{{ taskText }}</div>
              <div v-if="question">{{ question }}</div>
            </div>
            <div aria-live="polite">
              <div v-if="feedback" class="sb-box sb-feedback" :class="feedbackClass || (asking ? 'sb-hint' : '')">{{ feedback }}</div>
            </div>
            <!-- after the answer: the moves played on, to go back or forward to -->
            <MoveList :rows="moveRows" :now="cursor" @go="goToMove" />
            <ScoresPanel v-if="scoresShown" :lines="scores" :thinking="scoresThinking" />
          </div>
        </div>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  import { roomUnderBoard } from '@/composables/phoneSqueeze.js'
  // Exercises (Learn & My Games), from "Learn screens: checks, captures and threats":
  // real positions from games, the opponent's move played first. Four ways to answer:
  //   Free Pieces      take what their move left free, or None (some boards only look
  //                    loose: defended, or poisoned). Any capture that wins counts.
  //   Their Threats    a move that meets the threat, or None
  //   Your Checks,     play every one on the board (each shows green or red for a moment
  //   Your Captures    and goes back), then That's All (finding the last one ends it too)
  //   Attacked Pieces  tap your pieces to mark them (tap again to unmark), then
  //                    That's All; or None when there are none
  // Separate exercises, each with its own rating, so the questions don't switch from
  // one kind to another (Henry, Dec 19). About a quarter of the positions have nothing
  // to find where an exercise has such positions (Options: 0 to 75%). Right or wrong,
  // the rating changes once per position, and the answer waits on the board for Next.
  // One colour per session (from the list to Done), picked at random as in the Endgame Trainer:
  // a board from the other side's game is mirrored, so it's the same position from that side.
  // The player can set an exercise's rating (a tap on it, or "command rating"). Henry, Dec 23;
  // blindfold is left out for now.
  // Quiet: the moves are spoken, and a short verdict.

  // Henry, Dec 22: made to look and work like the Endgame Trainer. While answering: None and
  // That's All, Hint and Show Scores (either one counts as wrong, and the question goes on).
  // After the answer the player just moves to play on against the engine (playOn.js), with the
  // Endgame Trainer's buttons: Next, Back, Hint, Show/Hide Scores, Explain. Playing on is never
  // rated. Each answer is kept (attemptsData.js exerciseAttempts) for Exercise History.

  import { IonPage, IonContent, IonList, IonItem, IonLabel } from '@ionic/vue'
  import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
  import { Chess } from 'chess.js'

  import CMChessboard from '@/components/CMChessboard.vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import AttemptList from '@/components/AttemptList.vue'
  import MoveList from '@/components/MoveList.vue'
  import VerdictBox from '@/components/VerdictBox.vue'
  import RatingSlider from '@/components/RatingSlider.vue'
  import ScoresPanel from '@/components/ScoresPanel.vue'
  import MultiOptions from '@/components/MultiOptions.vue'
  import SingleOption from '@/components/SingleOption.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { doStartupCheck } from '@/composables/startupCheck.js'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { buildStyleToolbar, buildStyleTopline, availableWidthHeight, buildStyleMiddle,
           calculateChessBoardRect, isScreenPortraitOrientation, scrollElement } from '@/composables/screenSize'
  import { buildWordList, parseGameWordsSaid, processDescribe, fileFromWord, rankFromWord } from '@/composables/parsePlay.js'
  import { buildAvailableMoves } from '@/composables/blindfoldSupport.js'
  import { fenToPosition, positionWords, squareWords } from '@/composables/boardRebuild.js'
  import { numberFromWords, wordsForNumber, NUMBER_WORD_LIST, ratingFromWords, RATING_WORD_LIST } from '@/composables/numberWords.js'
  import { useOptionScreens } from '@/composables/optionScreens.js'
  import { usePlayOn, moveFrom, arrow, uciOf } from '@/composables/playOn.js'
  import { warmUpStockfish, analyseBestMoves, analysePosition, centipawns } from '@/composables/stockfishEngine.js'
  import { maiaRating, warmUpMaia } from '@/composables/maiaEngine.js'
  import { keepOpen, closeOpen, loadAttempts } from '@/composables/attemptsData.js'
  import { threatTargets, EXERCISE_LIST, NONE_SHARES, LOWEST_EXERCISE, HIGHEST_EXERCISE, setExerciseRating, highestRating, asColour, queensOnly, loadExerciseIndex, nextExercise, loadExerciseSettings,
           saveExerciseSettings, loadExerciseRating, saveExerciseRating, playerRating, rateAnswer, loadSeen,
           addSeen } from '@/composables/exerciseData.js'
  import { stepsDone } from '@/composables/firstSteps.js'
  import ReadAloudButton from '@/kids/ReadAloudButton.vue'
  import { kidsWordsOn } from '@/kids/kidsText.js'
  import { movesInWords } from '@/kids/readAloud.js'

  const emit = defineEmits(['where-next', 'word-list', 'mic-is-muted', 'string-to-speak'])
  const props = defineProps({
    wordsSaid : { type : String, default : "" },
    wordsSaidTrigger : { type : Number, default : 0 },
    start : { type : String, default : "" }             // an exercise to open at once ("free": from Your First Game)
  })

  const connectionStore = useConnectionStore()
  const windowSizeStore = useWindowSizeStore()
  const isDark = ref(connectionStore.getDarkmode != "light")
  const fileWords = connectionStore.getFileWords
  const languageInUse = connectionStore.getLanguageInUse
  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted", microphoneIsMuted.value)

  const SHOW_LIST = 0, SHOW_EXERCISE = 1, SHOW_EXPLAINTOUR = 2, SHOW_HISTORY = 3, SHOW_MULTI_OPTIONS = 4, SHOW_SINGLE_OPTION = 5, SHOW_SLIDER = 6
  const showState = ref(SHOW_LIST)
  const NAMES = { free : "Free Pieces", threats : "Their Threats", checks : "Your Checks", captures : "Your Captures",
                  works : "Checks That Work", attacked : "Attacked Pieces" }
  const name = (exercise) => translatePhrase(NAMES[exercise])
  const listTitle = translateEnglishWords("Exercises")
  const historyTitle = translatePhrase("Exercise History")
  // how each exercise is answered
  const KIND = { free : "free", threats : "threat", checks : "moves", captures : "moves", works : "works", attacked : "squares" }
  const kind = () => KIND[exercise]

  // ---- voice
  // (a word of each name says it: no numbers)
  const LIST_WORDS = "command done explain mute listen scroll up down options none " +
                     "free pieces threats threat checks captures that work works attacked exercise history"
  const HISTORY_WORDS = "command done explain mute listen scroll up down exercise " + NUMBER_WORD_LIST + " forty fifty sixty seventy eighty ninety"
  const EXERCISE_WORDS = buildWordList("computer", languageInUse) +
        " command done explain mute listen none all hint show hide scores next repeat read back rating nothing no free threat attacked"
  const SLIDER_WORDS = "command done explain mute listen rating " + RATING_WORD_LIST
  emit("word-list", LIST_WORDS)

  // quiet (App.vue QUIET_SCREENS): the moves, a short verdict, and what the player asks for
  const sayAloud = (text) => emit('string-to-speak', true, text, true)
  const sayAsOpponent = (text) => emit('string-to-speak', false, text, true)   // the opponent's voice

  // ---- the list
  const settings = ref(loadExerciseSettings())
  const listRows = ref([])
  const colourName = (c) => translateEnglishWords(c == "w" ? "White" : "Black")
  const ENGINE_NAMES = { stockfish : "Stockfish", maia : "Maia" }
  const ratingWord = translatePhrase("Rating")
  // how many boards have nothing free, no threat, no check that works or no piece attacked (Your Checks and Your
  // Captures always have something): "1 in 4", said better than "Nothing to find: 25%"
  const noneTitle = translatePhrase("Boards with nothing to find")
  const NONE_TEXT = { 0 : "Never", 25 : "1 in 4", 50 : "1 in 2", 75 : "3 in 4" }
  const noneText = (n) => translatePhrase(NONE_TEXT[n]) + " (" + n + "%)"
  // the button for it: what it says, and shorter on a narrow screen
  const NONE_BUTTON = { free : ["Nothing Free", "No Free"], threats : ["No Threat", "No Threat"], works : ["None Work", "None Work"], attacked : ["None Attacked", "No Attacks"] }
  const noneLabel = (ex, narrow = false) => translatePhrase((NONE_BUTTON[ex] || NONE_BUTTON.free)[narrow ? 1 : 0])
  function buildList() {
    listRows.value = [...EXERCISE_LIST.map((ex) => ({
      name : name(ex), rating : Math.round((loadExerciseRating(ex) || { r : 0 }).r) })),     // (none until it's been played)
      { name : historyTitle }]
  }
  const settingsLine = computed(() => [
    noneTitle + ": " + translatePhrase(NONE_TEXT[settings.value.noneShare] || "Never"),
    translatePhrase("Opponent is") + ": " + ENGINE_NAMES[settings.value.engine] + " " + translatePhrase("at Skill") + " " + settings.value.skill
  ].join(" · "))
  function pickRow(i) {
    if (i < EXERCISE_LIST.length) openExercise(i)
    else showHistory()
  }
  const L_OPTIONS = 0, L_EXPLAIN = 1
  const listToolbar = [{ index : L_OPTIONS, label : translateEnglishWords("Options"), disabled : false },
                       { index : L_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false }]
  function listToolbarClick(i) {
    if (i == L_OPTIONS) options.open()
    else if (i == L_EXPLAIN) explainTourInitialize()
  }
  function listTopline(what) {
    if (what == "done") emit("where-next", "/learnmenu")
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }
  function changeSettings(changes) {
    settings.value = { ...settings.value, ...changes }
    saveExerciseSettings(settings.value)
  }
  function showList() {
    showState.value = SHOW_LIST
    buildList()
    emit("word-list", LIST_WORDS)
  }

  // ---- Options
  const optionsWordsSpoken = ref("")
  const optionsWordsSpokenTrigger = ref(0)
  const STRONGEST = 20
  const O_NONE = 0
  function optionChoices() {
    const now = settings.value
    const skills = Array.from({ length : STRONGEST + 1 }, (_, i) => i)
    const skillName = (n) => translatePhrase("Skill") + " " + n + " (" +
      (now.engine == "maia" ? maiaRating(n) : n == STRONGEST ? translatePhrase("Maximum") : 1350 + 80 * n) + ")"
    const said = (n) => n ? wordsForNumber(n) : "zero"
    return [
      { heading : noneTitle, headingWords : "nothing to find", key : "noneShare", values : NONE_SHARES,
        current : now.noneShare, display : NONE_SHARES.map(noneText), displayWords : NONE_SHARES.map(said),
        currentString : noneText(now.noneShare) },
      { heading : translatePhrase("Engine for Opponent"), headingWords : "engine opponent", key : "engine", values : ["stockfish", "maia"], current : now.engine,
        display : ["1 : Stockfish", "2 : Maia"], displayWords : ["one", "two maia"], currentString : ENGINE_NAMES[now.engine] },
      { heading : translatePhrase("Skill"), headingWords : "skill", key : "skill", values : skills, current : now.skill,
        display : skills.map(skillName), displayWords : skills.map((n) => "skill " + said(n)), currentString : skillName(now.skill) },
    ]
  }
  const options = useOptionScreens({
    choices : optionChoices,
    pick : (key, value) => changeSettings({ [key] : value }),
    show : (which) => {
      if (which) showState.value = which == "options" ? SHOW_MULTI_OPTIONS : SHOW_SINGLE_OPTION
      else { showList(); nextTick(updateWidthHeights) }
    },
    setWords : (words) => emit("word-list", words),
    setMuted : (muted) => setMuted(muted),
    explain : () => explainTourInitialize()
  })

  // ---- Exercise History
  const historyRows = ref([])
  const historyToolbar = [{ index : 0, label : translateEnglishWords("Explain"), disabled : false }]
  const noHistory = translatePhrase("No exercises answered yet.")
  var attempts = []                    // attemptsData.js exerciseAttempts, the newest first
  var reviewing = -1                   // the one on the board, or -1
  const whenText = (at) => new Date(at).toLocaleString(languageInUse, { month : "short", day : "numeric", hour : "numeric", minute : "2-digit" })
  function resultOf(a) {
    if (a.right) return translatePhrase("Solved")
    const why = a.help == "hint" ? translateEnglishWords("Hint") : a.help == "scores" ? translateEnglishWords("Scores")
              : a.gave == "none" ? noneLabel(a.exercise) : a.gave || (a.found != null ? a.found + " / " + a.count : "")
    return translatePhrase("Not solved") + (why ? " (" + why + ")" : "")
  }
  const askedFen = (a) => { const c = new Chess(a.fen); c.move(setupMove(a)); return c.fen() }
  function buildHistory() {
    attempts = loadAttempts("exerciseAttempts").filter((a) => NAMES[a.exercise])
    historyRows.value = attempts.map((a) => ({
      id : a.id, fen : askedFen(a), side : a.color, right : a.right, name : name(a.exercise) + " · " + a.rating,
      about : [resultOf(a),
               ...(a.moves.length ? [translateEnglishWords("Moves") + ": " + Math.ceil(a.moves.length / 2)] : []), whenText(a.at)].join(" · ") }))
  }
  function showHistory() {
    buildHistory()
    showState.value = SHOW_HISTORY
    emit("word-list", HISTORY_WORDS)
  }
  function historyTopline(what) {
    if (what == "done") showList()
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }
  // one answered before, with its answer shown and the moves played from it in the list. The
  // player can step through them or play on; none of that is counted or kept
  function openAttempt(i) {
    const a = attempts[i]
    if (!a) return
    clearBoard()
    reviewing = i
    exercise = a.exercise
    record = { ...a, id : a.position }
    exerciseTitle.value = historyTitle
    if (showState.value != SHOW_EXERCISE) enterExercise()
    chess = new Chess(askedFen(a))
    setSide()
    heading.value = name(exercise) + " · " + a.rating
    detail.value = resultOf(a) + " · " + whenText(a.at)
    po.begin(chess.fen(), playerColour, a.moves)
    po.showFen(chess.fen())
    verdict.value = { right : a.right, word : translatePhrase(a.right ? "Solved!" : "Not solved"), text : answerText() }
    setArrows(answerArrows())
    if (kind() == "squares") setMarks(answerSquares().map((square) => ({ square, color : "green" })))
    po.playersTurn()
  }

  // ---- one exercise
  var exercise = "threats"
  const exerciseTitle = ref("")
  var player = null                    // the rating for this exercise
  var sessionColour = "w"              // the colour played, from the list to Done
  var seen = new Set()
  var record = null
  var chess = null                     // the position asked about: after the opponent's move
  var playerColour = "w"
  var lastMoveText = ""                // the opponent's move, as said
  var attempt = null                   // what's kept of it (attemptsData.js)
  var starts = 0                       // a new number for each position: one still loading is dropped
  const asking = ref(false)            // the question isn't answered yet
  const orientation = ref("white")
  const boardSize = ref(100)
  const ratingLine = ref("")
  const heading = ref("")
  const question = ref("")
  const playsAs = ref("")
  const detail = ref("")
  const verdict = ref(null)            // once it's answered: { right, word, text }
  const tapping = ref(false)           // the board reports taps (Attacked)
  const resetFromTo = ref(0)
  var found = []                       // Checks, Captures: the moves found
  var mistakes = []                    // ... and the moves played that aren't
  var marked = []                      // Attacked: the squares marked

  // the board, and playing on after the answer
  const po = usePlayOn({ opponent : () => settings.value, sayAloud, sayAsOpponent, fileWords,
                         classes : { good : "sb-good", bad : "sb-bad", hint : "sb-hint" }, changed : () => playChanged() })
  const { boardFen, animateFen, availableMoves, squareMarks, arrows, setMarks, setArrows, feedback, feedbackClass, spoken,
          cursor, rows : moveRows, scoresShown, scores, scoresThinking } = po
  const stepping = (step) => (ply) => { if (reviewing < 0) detail.value = ""; step(ply) }
  const goBack = stepping(po.goBack), goToMove = stepping(po.goToMove)
  const taskText = computed(() => (!asking.value && po.standingText.value) || playsAs.value)
  // Fun Text's speaker: the answer, or the question and what was last said about it
  const toRead = computed(() => movesInWords([...(verdict.value ? [verdict.value.word + ".", verdict.value.text, detail.value] : [taskText.value + ".", question.value]),
                                              feedback.value.replace(/^[✓✗] /, "")].filter(Boolean).join(" ").replace(/([.!?])\./g, "$1")))
  // the buttons, what's kept, and "Solved!" after the opponent's reply (as in the Endgame Trainer)
  var solvedToTell = false
  function playChanged() {
    setToolbar()
    keepAttempt()
    if (solvedToTell && po.phase.value != po.THINKING) {
      if (po.phase.value == po.PLAYING) sayAloud(solvedToTell)      // (a mate says it all)
      solvedToTell = false
    }
  }

  const QUESTIONS = { free : "Did their move leave anything to take?", threats : "Play a move that stops their threat.",
                      checks : "Play every check you have.", captures : "Play every capture you have.",
                      works : "Play the check that works, or None Work.",
                      attacked : "Tap your pieces that are attacked." }

  // the toolbar: while answering, None and That's All; then the Endgame Trainer's
  const toolbarElements = ref([])
  const toolbarTrigger = ref(0)
  const T_NONE = 0, T_ALL = 1, T_NEXT = 2, T_BACK = 3, T_HINT = 4, T_SCORES = 5, T_EXPLAIN = 6
  // (the scores only say something about the exercises answered with a good move)
  const oneMove = () => kind() == "free" || kind() == "threat" || kind() == "works"
  const passed_ = () => !!chess && !chess.isCheck()
  function setToolbar() {
    const playing = po.phase.value == po.PLAYING
    const button = {
      [T_NONE] : { label : noneLabel(exercise, window.innerWidth < 600) },
      [T_ALL] : { label : translatePhrase("That's All") },
      [T_NEXT] : { label : translateEnglishWords("Next"), disabled : reviewing >= 0 && reviewing >= attempts.length - 1 },
      [T_BACK] : { label : translateEnglishWords("Back"), disabled : !po.canGoBack() },
      [T_HINT] : { label : translateEnglishWords("Hint"), disabled : !asking.value && !playing },
      [T_SCORES] : { label : translatePhrase(scoresShown.value ? "Hide Scores" : "Show Scores"), disabled : !playing && !scoresShown.value },
      [T_EXPLAIN] : { label : translateEnglishWords("Explain") }
    }
    const answers = { free : [T_NONE], threat : [T_NONE], works : [T_NONE], moves : [T_ALL], squares : [T_ALL, T_NONE] }
    if (kind() == "threat" && !showing && passed_()) answers.threat = []
    const list = asking.value ? [...answers[kind()], T_HINT, ...(oneMove() && !showing ? [T_SCORES] : []), T_EXPLAIN]
                              : [T_NEXT, T_BACK, T_HINT, T_SCORES, T_EXPLAIN]
    toolbarElements.value = list.map((i) => ({ index : i, disabled : false, ...button[i] }))
    toolbarTrigger.value++
  }
  function toolbarClick(i) {
    switch (i) {
      case T_NONE : noneAnswer(); break
      case T_ALL : thatsAll(); break
      case T_NEXT : next(); break
      case T_BACK : goBack(); break
      case T_HINT : hint(); break
      case T_SCORES : showScores(!scoresShown.value); break
      case T_EXPLAIN : explainTourInitialize(); break
    }
  }

  async function openExercise(i) {
    exercise = EXERCISE_LIST[i]
    if (!exercise) return
    clearBoard()
    exerciseTitle.value = name(exercise)
    sessionColour = Math.random() < 0.5 ? "w" : "b"
    enterExercise()
    const thisStart = starts
    player = await playerRating(exercise, !!props.start || !!stepsDone().firstgame || kidsWordsOn())      // (new to chess: from the simple end)
    const top = await highestRating(exercise).catch(() => HIGHEST_EXERCISE)     // (no index: said by startPosition)
    if (thisStart != starts) return
    highest.value = top
    seen = loadSeen(exercise)
    startPosition()
  }
  function enterExercise() {
    showState.value = SHOW_EXERCISE
    emit("word-list", EXERCISE_WORDS)
    warmUpStockfish()
    if (settings.value.engine == "maia") warmUpMaia()     // (its first download is about 35 MB)
    nextTick(updateWidthHeights)
  }
  function next() {
    if (asking.value) return
    if (reviewing >= 0) openAttempt(reviewing + 1)
    else startPosition()
  }

  // everything about the position before goes
  function clearBoard() {
    leaveAttempt()
    starts++
    reviewing = -1
    record = null
    chess = null
    asking.value = false
    flashing = false
    checking = false
    showing = given = false
    tries = 0
    firstGave = ""
    solvedToTell = false
    lastChange = null
    po.stop()
    feedback.value = ""
    feedbackClass.value = ""
    verdict.value = null
    detail.value = ""
    question.value = ""
    playsAs.value = ""
    heading.value = ""
    ratingLine.value = ""
    availableMoves.value = []
    tapping.value = false
    found = []; mistakes = []; marked = []
    setArrows([])
    setMarks([])
    setToolbar()
  }
  function setSide() {
    playerColour = chess.turn()
    orientation.value = playerColour == "w" ? "white" : "black"
    playsAs.value = translatePhrase("You play") + " " + colourName(playerColour)
  }
  async function startPosition() {
    clearBoard()
    const thisStart = starts
    feedback.value = translatePhrase("Loading") + "..."
    let picked = null
    try {
      picked = await nextExercise(exercise, Math.round(player.r), settings.value.noneShare, seen)
    }
    catch (error) {
      if (thisStart != starts) return
      feedback.value = navigator.onLine ? translatePhrase("The exercises could not be loaded.")
                                        : translatePhrase("These exercises aren't on this device yet. Connect to the internet to download them.")
      return
    }
    if (thisStart != starts) return
    if (!picked) {
      feedback.value = translatePhrase("No positions are left for this exercise.")
      return
    }
    record = queensOnly(asColour(picked, sessionColour))       // (one colour per session: mirrored if need be)
    if (kind() == "moves" && !record.count) {      // (only a promotion to another piece did it)
      seen.add(record.id)
      startPosition()
      return
    }
    attempt = { right : null, gave : "", found : null, help : null }
    chess = new Chess(record.fen)
    const move = chess.move(setupMove(record))
    setSide()
    setHeading()
    feedback.value = ""
    po.showFen(record.fen)
    setTimeout(() => {
      if (thisStart != starts) return
      animateFen.value = [move.before, move.after]
      lastMoveText = colourName(move.color) + ": " + spoken(move) + "."
      setTimeout(() => {
        if (thisStart != starts) return
        ask()
        sayAsOpponent(lastMoveText)
      }, 500)
    }, 700)
  }
  function ask() {
    asking.value = true
    question.value = exercise == "free" && !kidsWordsOn() ? "" : translatePhrase(QUESTIONS[exercise])     // (Free Pieces: the name says it)
    po.begin(chess.fen(), playerColour)
    po.showFen(chess.fen())
    if (kind() == "threat" && passed()) askThreat()
    else if (oneMove())
      po.playersTurn()                   // (Stockfish looks at the moves: the answer is played on from)
    else if (kind() == "squares") {
      tapping.value = true
      resetFromTo.value++
    }
    else
      availableMoves.value = movesHere()
    setToolbar()
  }
  const setupMove = (r) => ({ from : r.setup.slice(0, 2), to : r.setup.slice(2, 4), promotion : r.setup[4] || undefined })
  const movesHere = () => buildAvailableMoves(chess.moves({ verbose : true }), false)

  const isNone = () => /_none($|_)/.test(record.bucket)      // threat_none, count_attacked_none, free_none_defended
  const moveBySan = (san) => { try { return new Chess(chess.fen()).move(san) } catch (error) { return null } }

  // ---- Free Pieces
  // (no piece names in the sentences: their articles change with the piece in the other languages)
  // the capture to show: the first that takes the most
  function bestTake() {
    const moves = record.accept.map((u) => moveFrom(chess.fen(), u)).filter(Boolean)
    const worth = { p : 1, n : 3, b : 3, r : 5, q : 9 }
    return moves.sort((a, b) => (worth[b.captured] || 0) - (worth[a.captured] || 0))[0] || null
  }
  function takeText() {
    const best = bestTake()
    return best ? best.san + " " + translatePhrase("wins material.") : ""
  }
  // the piece their move put where it looks loose
  function decoyText(capital = false) {
    const square = record.setup.slice(2, 4)
    const piece = translatePhrase(capital ? "The piece on" : "the piece on") + " " + square + " "
    if (record.bucket == "free_none_defended") return piece + translatePhrase("is defended: taking it loses material.")
    if (record.bucket == "free_none_poisoned") return piece + translatePhrase("is poisoned: taking it loses to something worse.")
    return translatePhrase(capital ? "Nothing is free." : "nothing is free.")
  }
  function freeArrows(played) {
    const list = played ? [arrow(played, "yellow")] : []
    const best = isNone() ? null : bestTake()
    if (best && (!played || best.san != played.san)) list.push(arrow(best, "blue"))
    return list
  }
  // ---- The first wrong answer isn't the end (Henry, Dec 23): it costs the rating, but the
  // reply that shows what's wrong is played on the board, everything goes back, and the player
  // has another go. The second one ends it, with the answer.
  var tries = 0, firstGave = ""
  const TRIES = 2
  function wrongOnce(gave) {
    tries++
    firstGave = firstGave || gave
    attempt.gave = firstGave
    if (attempt.right == null) attempt.right = false
    rate(false)
    setHeading()
    keepAttempt()
  }
  // reply: a function that finds their move, or null when there's none to show
  async function tryAgain(chosen, text, reply = null) {
    const thisStart = starts
    const again = " " + translatePhrase("Try again.")
    wrongOnce(chosen ? chosen.san : "none")
    checking = true                    // (the buttons and the board wait)
    availableMoves.value = []
    setArrows([])
    feedbackClass.value = "sb-bad"
    feedback.value = "✗ " + text
    if (!chosen) {
      checking = false
      sayAloud(text)
      availableMoves.value = movesNow()
      return
    }
    const wait = async (ms) => { await new Promise((resolve) => setTimeout(resolve, ms)); return thisStart == starts }
    const after = hereNow()
    after.move({ from : chosen.from, to : chosen.to, promotion : chosen.promotion })
    po.showFen(after.fen())
    setMarks([{ square : chosen.to, color : "red" }])
    const looking = reply ? reply(after) : Promise.resolve(null)
    if (!await wait(700)) return
    const theirs = await looking.catch(() => null)
    if (thisStart != starts) return
    if (theirs) {
      animateFen.value = [after.fen(), theirs.after]
      if (!text.includes(translatePhrase("They answer"))) text += " " + translatePhrase("They answer") + " " + theirs.san + "."
      feedback.value = "✗ " + text
      sayAloud(text)
      if (!await wait(300)) return
      po.showFen(theirs.after)
      setMarks([{ square : theirs.to, color : "red" }])
      if (!await wait(2300)) return
    }
    else {
      sayAloud(text)
      if (!await wait(900)) return
    }
    po.showFen(chess.fen())
    setMarks([])
    feedback.value = "✗ " + text + again
    sayAloud(again.trim())
    checking = false
    if (showing) availableMoves.value = movesNow()
    else po.playersTurn()
  }
  // their best move after a wrong one: the threat itself when it's still about as good
  async function theirReply(after) {
    if (after.isGameOver()) return null
    po.stopLooking()                   // (the engine was still on the position before)
    const scoreOf = (m) => m.win + m.draw / 2
    let list = await analyseBestMoves(after.fen(), 3, 700)
    if (!list.length) list = await analyseBestMoves(after.fen(), 3, 700)       // (cut short: once more)
    const threat = kind() == "threat" && !isNone() ? list.find((m) => m.uci == record.threat) : null
    const best = threat && scoreOf(list[0]) - scoreOf(threat) < 0.06 ? threat : list[0]
    return best ? moveFrom(after.fen(), best.uci) : null
  }
  const lastTry = () => tries >= TRIES - 1

  function freeMove(chosen, uci, said) {
    if (!isNone() && record.accept.includes(uci))
      finish(true, translatePhrase("Yes:") + " " + chosen.san + " " + translatePhrase("wins material."), [], chosen, said)
    else if (!lastTry())
      tryAgain(chosen, chosen.san + " " + translatePhrase(chosen.captured ? "doesn't win anything." : "takes nothing."), chosen.captured ? theirReply : null)
    else if (isNone())
      finish(false, chosen.san + ". " + (chosen.captured ? translatePhrase("Not free:") + " " + decoyText()
                                                          : translatePhrase("Nothing was free.")), freeArrows(chosen), chosen)
    else
      finish(false, chosen.san + " " + (chosen.captured ? translatePhrase("doesn't win anything.") : translatePhrase("takes nothing.")) + " " +
                    translatePhrase("Something was free.") + " " + takeText(), freeArrows(chosen), chosen)
  }

  // ---- Their Threats: two steps (Henry, Dec 23). First the player makes the move they threaten,
  // on the board, for them; then a move of his own that stops it
  var showing = false                  // the first step
  var given = false                    // it was shown to him
  // the position as if the player had passed: null when he can't, being in check
  function passed() {
    if (chess.isCheck()) return null
    const parts = chess.fen().split(" ")
    parts[1] = parts[1] == "w" ? "b" : "w"
    parts[3] = "-"
    try { return new Chess(parts.join(" ")) } catch (error) { return null }
  }
  // the moves to choose from now, and the position they're played in
  const hereNow = () => showing ? passed() : new Chess(chess.fen())
  const movesNow = () => showing ? buildAvailableMoves(passed().moves({ verbose : true }), false) : movesHere()
  function askThreat() {
    showing = true
    question.value = translatePhrase(playerColour == "w" ? "First, what do they threaten? Make the move for Black." : "First, what do they threaten? Make the move for White.")
    availableMoves.value = movesNow()
  }
  function askStop() {
    showing = false
    tries = 0
    question.value = translatePhrase("Now play a move that stops it.")
    po.showFen(chess.fen())
    setMarks([])
    po.playersTurn()
    setToolbar()
  }
  // the move they'd make: the threat, or one about as good for them
  async function threatPlayed(chosen) {
    const thisStart = starts, uci = uciOf(chosen), here = passed()
    checking = true
    availableMoves.value = []
    setArrows([])
    feedback.value = ""
    const wait = async (ms) => { await new Promise((resolve) => setTimeout(resolve, ms)); return thisStart == starts }
    po.showFen(chosen.after)
    let right = !isNone() && (uci == record.threat || /#$/.test(chosen.san))
    if (!right && !isNone()) {
      const scoreAfter = async (u) => {
        const c = new Chess(here.fen())
        c.move(moveFrom(here.fen(), u))
        if (c.isGameOver()) return c.isCheckmate() ? 100000 : 0
        return -centipawns((await analysePosition(c.fen(), 500)).score)
      }
      const slow = setTimeout(() => { feedback.value = chosen.san + ": " + translatePhrase("Stockfish is thinking") + "..."; feedbackClass.value = "" }, 100)
      try { const theirs = await scoreAfter(record.threat); right = await scoreAfter(uci) >= theirs - CLOSE_THREAT } catch (error) {}
      clearTimeout(slow)
      if (thisStart != starts) return
    }
    checking = false
    if (right) {
      checking = true
      setMarks([{ square : chosen.to, color : "green" }])
      feedbackClass.value = "sb-good"
      feedback.value = "✓ " + (uci == record.threat ? threatText(true) : chosen.san + ": " + translatePhrase("yes, that's a threat."))
      sayAloud(feedback.value.slice(2))
      if (!await wait(1900)) return
      checking = false
      askStop()
      return
    }
    attempt.gave = chosen.san
    if (!lastTry()) { tryAgain(chosen, chosen.san + " " + translatePhrase("isn't the threat.")); return }     // (no more: it would give the second step away, or that there is none)
    if (isNone()) { finish(false, chosen.san + ". " + translatePhrase("Their move threatens nothing."), []); return }
    // shown, and on to the second step
    wrongOnce(chosen.san)
    given = true
    checking = true
    po.showFen(here.fen())
    setArrows([arrow(threatMove(), "red")])
    feedbackClass.value = "sb-bad"
    feedback.value = "✗ " + chosen.san + " " + translatePhrase("isn't the threat.") + " " + threatText(true)
    sayAloud(feedback.value.slice(2))
    if (!await wait(2600)) return
    checking = false
    askStop()
  }
  // the threat: their move if the player passed
  function threatMove() {
    const parts = chess.fen().split(" ")
    parts[1] = parts[1] == "w" ? "b" : "w"
    parts[3] = "-"
    return moveFrom(parts.join(" "), record.threat)
  }
  const THREAT_KINDS = { threat_mate_in_one : "mate in one", threat_mate : "a mating attack", threat_capture : "to win material",
                         threat_fork : "a fork", threat_double : "two of your pieces at once" }
  // "They threaten c5, attacking Bd6."
  function attacksText() {
    if (record.bucket != "threat_other") return ""
    const list = threatTargets(record).targets.map((t) => (t.type == "p" ? "" : t.type.toUpperCase()) + t.square)
    return list.length ? ", " + translatePhrase("attacking") + " " + list.join(", ") : ""
  }
  function threatText(now = false) {
    const k = THREAT_KINDS[record.bucket]
    return translatePhrase(now ? "They threaten" : "They threatened") + " " + (k ? translatePhrase(k) + " (" + record.threatSan + ")" : record.threatSan + attacksText()) + "."
  }
  function meetsText() {
    const best = moveFrom(chess.fen(), record.accept[0])
    return best ? best.san + " " + translatePhrase("stops it.") : ""
  }
  function threatArrows(played) {
    const list = []
    if (played) list.push(arrow(played, "yellow"))
    if (!isNone()) {
      const threat = threatMove()
      if (threat) list.push(arrow(threat, "red"))
      const best = moveFrom(chess.fen(), record.accept[0])
      if (best && (!played || best.san != played.san)) list.push(arrow(best, "blue"))
    }
    return list
  }

  // ---- Checks That Work
  // every check on the board is in good or bad, with its line: "c5f2 Bxf2+ Rxf2 Nxf2 Kxf2"
  const checkLines = (list) => (list || []).map((text) => { const [uci, san, ...line] = text.split(" "); return { uci, san, line } })
  // In words, whose move is whose (Henry, Dec 23): "Qxe3+ works. If Qe2, then Qxf4.",
  // "Bxf2+ doesn't work. They answer Rxf2, and after Nxf2, Kxf2."
  function checkText(c, works) {
    const [first, second, third, fourth] = c.line
    const squareOf = (san) => (san.match(/[a-h][1-8]/g) || []).pop()
    // the player's capture that isn't taken back is the point: what comes after it is left out, but for a mate
    const more = fourth && (c.line[3].includes("#") || !second.includes("x") || (third.includes("x") && squareOf(third) == squareOf(second)))
    const after = (a, b) => ", " + translatePhrase("and after") + " " + a + ", " + b
    const why = !first ? "" : works
      ? " " + translatePhrase("If") + " " + first + ", " + translatePhrase("then") + " " + second + (more ? after(third, fourth) : "") + "."
      : " " + translatePhrase("They answer") + " " + first + (third ? after(second, third) : "") + "."
    return c.san + " " + translatePhrase(works ? "works" : "doesn't work") + "." + why
  }
  const workingText = () => { const c = checkLines(record.good)[0]; return c ? checkText(c, true) : "" }
  // the check, and the reply that shows what's wrong with it
  function worksArrows(played) {
    const list = played ? [arrow(played, "yellow")] : []
    const wrong = checkLines(record.bad).find((c) => played ? c.uci == uciOf(played) : isNone())
    if (wrong) {
      const c = new Chess(chess.fen())
      const m = c.move(wrong.san)
      if (!played) list.push(arrow(m, "yellow"))
      if (wrong.line.length) list.push(arrow(c.move(wrong.line[0]), "red"))
    }
    const best = isNone() ? null : moveFrom(chess.fen(), record.accept[0])
    if (best) list.push(arrow(best, "blue"))
    return list
  }
  function checkPlayed(chosen, uci, said) {
    const right = checkLines(record.good).find((c) => c.uci == uci)
    if (right) { finish(true, translatePhrase("Yes:") + " " + checkText(right, true), [], chosen, said); return }
    const wrong = checkLines(record.bad).find((c) => c.uci == uci)
    if (!lastTry()) {
      tryAgain(chosen, wrong ? checkText(wrong, false) : chosen.san + " " + translatePhrase("doesn't work") + ".",
               wrong && wrong.line.length ? async (after) => after.move(wrong.line[0]) : null)
      return
    }
    finish(false, (wrong ? checkText(wrong, false) : chosen.san + " " + translatePhrase("doesn't work") + ".") + " " +
                  (isNone() ? translatePhrase("None of the checks work.") : workingText()), worksArrows(chosen), chosen)
  }
  // a move that isn't a check doesn't count: the piece goes back
  function notACheck(chosen) {
    feedback.value = chosen.san + " " + translatePhrase("isn't a check.")
    feedbackClass.value = ""
    sayAloud(spoken(chosen) + " " + translatePhrase("isn't a check."))
    po.showFen(chess.fen())
    availableMoves.value = movesHere()
  }

  function noneAnswer() {
    if (!asking.value || checking || (kind() == "threat" && !showing && passed_())) return
    attempt.gave = "none"
    const there = { free : "Something is free. Find it.", threat : "There is a threat. Find it.", works : "One of the checks works. Find it." }[kind()]
    if (there && !isNone() && !lastTry()) { tryAgain(null, translatePhrase(there)); return }
    if (kind() == "free") {
      if (isNone()) finish(true, translatePhrase("Yes:") + " " + decoyText())
      else finish(false, translatePhrase("Something was free.") + " " + takeText(), freeArrows(null))
    }
    else if (kind() == "threat") {
      if (isNone()) finish(true, translatePhrase("Yes: their move threatens nothing."))
      else finish(false, translatePhrase("There was a threat.") + " " + threatText() + " " + meetsText(), threatArrows(null))
    }
    else if (kind() == "works") {
      if (isNone()) finish(true, translatePhrase("Yes:") + " " + translatePhrase("none of the checks work.") + " " + checkText(checkLines(record.bad)[0], false), worksArrows(null))
      else finish(false, workingText(), worksArrows(null))
    }
    else if (kind() == "squares") {
      marked = []
      thatsAll()
    }
  }

  // Another move can be as good as the listed ones: the Free Pieces lists can hold one capture
  // where two win the piece, and the threats' stop at Stockfish's five best. So Stockfish has a
  // look at a move that isn't listed (Henry, Dec 22), with the rules of the scripts that made
  // the lists (free_positions.py, forcing_positions.py): a capture within a pawn of the listed
  // one, or one that wins material and leaves the player ahead; a move that meets the threat
  // about as well as the best one
  const VALUE = { p : 1, n : 3, b : 3, r : 5, q : 9, k : 100 }
  // what capturing on the square wins, trading off there with the least valuable piece first
  function exchange(fen, square) {
    const takes = new Chess(fen).moves({ verbose : true }).filter((m) => m.to == square && m.captured && (!m.promotion || m.promotion == "q"))
                                .sort((a, b) => VALUE[a.piece] - VALUE[b.piece])[0]
    return takes ? Math.max(0, VALUE[takes.captured] - exchange(takes.after, square)) : 0
  }
  const winsMaterial = (m) => !!m.captured && VALUE[m.captured] - exchange(m.after, m.to) > 0
  const CLOSE_FREE = 100, AHEAD_FREE = 80, CLOSE_THREAT = 80
  const mayBeGood = (m) => !isNone() && kind() != "works" && (kind() == "threat" || !!m.captured)
  const compared = (how, m) => how(uciOf(m), record.accept[0], kind() == "free" ? CLOSE_FREE : CLOSE_THREAT,
                                   kind() == "free" && winsMaterial(m) ? AHEAD_FREE : Infinity)
  // the listed moves, and any other that Stockfish has already seen to be as good
  function goodMoves() {
    const others = movesHere().map((m) => m.chessJS).filter((m) => !record.accept.includes(uciOf(m)) && mayBeGood(m) && compared(po.compareNow, m))
    return [...record.accept.map((u) => moveFrom(chess.fen(), u)).filter(Boolean), ...others]
  }
  var checking = false                 // a move is being looked at
  async function checkMove(chosen, said) {
    const thisStart = starts
    checking = true
    availableMoves.value = []
    const slow = setTimeout(() => { feedback.value = chosen.san + ": " + translatePhrase("Stockfish is thinking") + "..."; feedbackClass.value = "" }, 100)
    const good = await compared(po.compare, chosen)
    clearTimeout(slow)
    if (thisStart != starts) return
    checking = false
    if (good) record.accept = [...record.accept, uciOf(chosen)]
    answerMove(chosen, said)
  }

  // a move: on the board, or said
  function boardMove(i, said = false) {
    if (i == null || i < 0 || i >= availableMoves.value.length) return
    const chosen = availableMoves.value[i].chessJS
    if (asking.value && kind() == "works" && !/[+#]/.test(chosen.san)) { notACheck(chosen); return }
    if (!asking.value) { if (reviewing < 0) detail.value = ""; po.play(chosen, { said }); return }
    if (showing) { if (!checking) threatPlayed(chosen); return }
    if (kind() == "moves") { sayAloud(spoken(chosen) + "."); findMove(chosen); return }
    if (mayBeGood(chosen) && !record.accept.includes(uciOf(chosen))) checkMove(chosen, said)
    else answerMove(chosen, said)
  }
  function answerMove(chosen, said) {
    const uci = uciOf(chosen)
    attempt.gave = chosen.san
    if (kind() == "free") freeMove(chosen, uci, said)
    else if (kind() == "works") checkPlayed(chosen, uci, said)
    else if (!record.accept?.includes(uci) && !lastTry())
      isNone() ? tryAgain(chosen, chosen.san + " " + translatePhrase("isn't the answer. What would they play if it were their move again?"))
               : tryAgain(chosen, chosen.san + " " + translatePhrase("doesn't stop it."), theirReply)
    else if (isNone())
      finish(false, chosen.san + ". " + translatePhrase("Their move threatens nothing."), threatArrows(chosen), chosen)
    else if (record.accept.includes(uci))
      finish(true, translatePhrase("Yes:") + " " + threatText() + " " + chosen.san + " " + translatePhrase("stops it."), [], chosen, said)
    else
      finish(false, chosen.san + " " + translatePhrase("doesn't stop it.") + " " + threatText() + " " + meetsText(), threatArrows(chosen), chosen)
  }

  // ---- Your Checks, Your Captures: play every one
  const NOUNS = { checks : ["check", "checks"], captures : ["capture", "captures"],
                  attacked : ["piece attacked", "pieces attacked"] }
  const countText = () => record.count + " " + translatePhrase(NOUNS[exercise][record.count == 1 ? 0 : 1]) +
                          (record.count ? ": " + record.answer.map((x) => kind() == "squares" ? x.replace(/^P/, "") : x).join(", ") : "") + "."
  const NOT_ONE = { checks : "isn't a check.", captures : "isn't a capture." }
  // a move played: it stays on its square for a moment, green if it's one, red if
  // not, then goes back. No arrows while finding them (they'd give the earlier ones
  // away); they come with the result.
  const FLASH_MS = 900
  var flashing = false
  function findMove(chosen) {
    if (flashing) return
    const san = chosen.san
    const right = record.answer.includes(san)
    if (right && !found.includes(san)) found.push(san)
    if (!right && !mistakes.includes(san)) mistakes.push(san)
    const after = new Chess(chess.fen())
    after.move({ from : chosen.from, to : chosen.to, promotion : chosen.promotion })
    po.showFen(after.fen())                  // (a dragged piece is there already; a spoken one is shown)
    setMarks([{ square : chosen.to, color : right ? "green" : "red" }])
    feedback.value = right ? san + " ✓ · " + translatePhrase("Found") + ": " + found.length
                           : san + " " + translatePhrase(NOT_ONE[exercise])
    feedbackClass.value = right ? "sb-good" : "sb-bad"
    flashing = true
    availableMoves.value = []
    const thisStart = starts
    setTimeout(() => {
      if (thisStart != starts || !flashing) return
      flashing = false
      if (!asking.value) return
      po.showFen(chess.fen())
      setMarks([])
      if (found.length == record.count) {
        attempt.found = found.length
        if (mistakes.length) attempt.gave = mistakes.join(", ")
        finish(mistakes.length == 0, (mistakes.length ? translatePhrase("All found, with a mistake:") + " " + mistakes.join(", ") + ". "
                                                      : translatePhrase("All found:") + " ") + countText(),
               found.map(moveBySan).filter(Boolean).map((m) => arrow(m, "green")))
        return
      }
      availableMoves.value = movesHere()
    }, FLASH_MS)
  }

  // ---- Attacked Pieces, Hanging Pieces: tap them
  // a tap on the board (the board reports "from", then "to": either one is a tap)
  function squareTap(fromN, toN, fromUci, toUci) {
    resetFromTo.value++                   // every tap starts again
    if (!asking.value || kind() != "squares") return
    toggleSquare(toUci || fromUci)
  }
  function toggleSquare(square) {
    const piece = chess.get(square)
    if (!piece || piece.color != playerColour || piece.type == "k") {
      feedback.value = squareWords(square, fileWords) + ": " + translatePhrase("tap your own pieces (not the king).")
      feedbackClass.value = ""
      return
    }
    marked = marked.includes(square) ? marked.filter((s) => s != square) : [...marked, square]
    setMarks(marked.map((s) => ({ square : s, color : "blue_frame" })))
    feedback.value = translatePhrase("Marked") + ": " + (marked.length ? marked.map(pieceName).join(", ") : "-")
    feedbackClass.value = ""
    sayAloud(squareWords(square, fileWords) + (marked.includes(square) ? "" : " " + translatePhrase("unmarked")) + ".")
  }
  const pieceName = (square) => { const p = chess.get(square); return (p.type == "p" ? "" : p.type.toUpperCase()) + square }     // (a pawn: its square, as in a move)
  const answerSquares = () => record.answer.map((p) => p.slice(1))

  // That's All: the moves found, or the pieces marked, are the answer
  function thatsAll() {
    if (!asking.value) return
    if (kind() == "moves") {
      if (flashing) return
      const missed = record.answer.filter((s) => !found.includes(s))
      if (!missed.length) return              // (finding the last one ends it)
      attempt.found = found.length
      finish(false, translatePhrase("Missed") + ": " + missed.join(", ") + ". " + countText(),
             [...found.map(moveBySan).filter(Boolean).map((m) => arrow(m, "green")),
              ...missed.map(moveBySan).filter(Boolean).map((m) => arrow(m, "blue"))])
      return
    }
    if (kind() != "squares") return
    const answer = answerSquares()
    const missed = answer.filter((s) => !marked.includes(s))
    const extra = marked.filter((s) => !answer.includes(s))
    setMarks([...answer.filter((s) => marked.includes(s)).map((square) => ({ square, color : "green" })),
              ...missed.map((square) => ({ square, color : "red" })),
              ...extra.map((square) => ({ square, color : "yellow" }))])
    attempt.found = answer.length - missed.length
    if (!missed.length) attempt.gave = extra.map(pieceName).join(", ")
    if (!missed.length && !extra.length)
      finish(true, translatePhrase("Yes:") + " " + (record.count ? countText() : translatePhrase("none of your pieces.")), null)
    else
      finish(false, (missed.length ? translatePhrase("Missed") + ": " + missed.map(pieceName).join(", ") + ". " : "") +
                    (extra.length ? translatePhrase("Not") + ": " + extra.map(pieceName).join(", ") + ". " : "") +
                    (record.count ? countText() : translatePhrase("None of your pieces.")), null)
  }

  // ---- the answer, without saying whether it was right (Exercise History)
  function answerText() {
    if (kind() == "free")
      return isNone() ? translatePhrase("Nothing was free.") + " " + (record.bucket == "free_none_safe" ? "" : decoyText(true)) : takeText()
    if (kind() == "threat")
      return isNone() ? translatePhrase("Their move threatens nothing.") : threatText() + " " + meetsText()
    if (kind() == "works")
      return isNone() ? translatePhrase("None of the checks work.") + " " + checkText(checkLines(record.bad)[0], false) : workingText()
    return record.count ? countText() : translatePhrase("None of your pieces.")
  }
  function answerArrows() {
    if (kind() == "free") return freeArrows(null)
    if (kind() == "threat") return threatArrows(null)
    if (kind() == "works") return worksArrows(null)
    return kind() == "moves" ? record.answer.map(moveBySan).filter(Boolean).map((m) => arrow(m, "green")) : []
  }

  // ---- Hint and Show Scores. While answering, either one counts as wrong; the question goes on
  function giveAway(help) {
    if (!asking.value || attempt.right != null) return ""
    attempt.help = help
    attempt.right = false
    rate(false)
    setHeading()
    keepAttempt()
    return translatePhrase(help == "hint" ? "Hint used: not solved." : "Scores shown: not solved.") + " "
  }
  function hint() {
    if (!asking.value) { po.hint(); return }
    if (flashing || checking) return
    const used = giveAway("hint")
    if (isNone()) {
      feedback.value = used + translatePhrase("Nothing to find here.")
      feedbackClass.value = ""
      sayAloud(feedback.value)
    }
    else if (kind() == "threat" && showing && threatMove()) {     // first the threat, then what stops it (Henry, Dec 23)
      po.flashArrows([arrow(threatMove(), "red")], 2)
      feedback.value = used + threatText(true)
      feedbackClass.value = "sb-hint"
      sayAloud(feedback.value)
    }
    else if (oneMove())                  // the moves that answer it
      po.showHint(goodMoves(), used)
    else if (kind() == "moves") {        // one not found yet
      const m = record.answer.filter((san) => !found.includes(san)).map(moveBySan).find(Boolean)
      if (!m) return
      po.flashArrows([arrow(m, "blue")])
      feedback.value = used + translatePhrase("One to find") + ": " + m.san + "."
      feedbackClass.value = ""
      sayAloud(used + translatePhrase("One to find") + ": " + spoken(m) + ".")
    }
    else {
      const square = answerSquares().find((s) => !marked.includes(s))
      feedback.value = used + (square ? translatePhrase("One to find") + ": " + pieceName(square) + "." : translatePhrase("You have them all."))
      feedbackClass.value = ""
      sayAloud(used + (square ? translatePhrase("One to find") + ": " + squareWords(square, fileWords) + "." : translatePhrase("You have them all.")))
      if (!square) return
      const mine = ++hints
      setMarks([...markedFrames(), { square, color : "yellow" }])
      setTimeout(() => { if (asking.value && mine == hints) setMarks(markedFrames()) }, HINT_MS)
    }
  }
  const HINT_MS = 1000
  var hints = 0
  const markedFrames = () => marked.map((s) => ({ square : s, color : "blue_frame" }))
  function showScores(show) {
    if (show == scoresShown.value || (show && (po.phase.value != po.PLAYING || (asking.value && !oneMove())))) return
    if (checking) return
    if (show && asking.value) {
      const used = giveAway("scores")
      if (used) {
        feedback.value = used.trim()
        feedbackClass.value = ""
        sayAloud(feedback.value)
      }
    }
    po.showScores(show)
  }

  // ---- the result: the rating changes once per position
  var lastChange = null
  function rate(right) {
    if (lastChange != null) return
    const before = Math.round(player.r)
    player = rateAnswer(player, record.rating, right)
    saveExerciseRating(exercise, player)
    lastChange = Math.round(player.r) - before
    seen.add(record.id)
    addSeen(exercise, record.id)
  }
  // "Your Checks · 800" (the position's), and "Exercise rating: 711" (the player's), after an
  // answer "... 694 (-17)": as in the Endgame Trainer (Henry, Dec 23)
  function setHeading() {
    const change = lastChange != null ? " (" + (lastChange >= 0 ? "+" : "") + lastChange + ")" : ""
    heading.value = name(exercise) + " · " + record.rating
    ratingLine.value = ratingTitle + ": " + Math.round(player.r) + change
  }

  // ---- this exercise's rating, set by the player. No level names: for some exercises it says
  // how busy the board is, not how strong the player
  const ratingTitle = translatePhrase("Exercise rating")
  const sliderNote = translatePhrase("Move the slider, or say the rating: command seventeen twenty four.")
  const voiceOn = connectionStore.getUseVoice != "no"
  const sliderValue = ref(1500)
  const highest = ref(HIGHEST_EXERCISE)       // (this exercise's: where its positions run out)
  var ratingWasSet = false
  function showSlider(said) {
    if (!player || !ratingLine.value) return
    ratingWasSet = false
    sliderValue.value = Math.max(LOWEST_EXERCISE, Math.min(highest.value, Math.round(player.r)))
    showState.value = SHOW_SLIDER
    emit("word-list", SLIDER_WORDS)
    if (said) sayAloud(ratingTitle + ": " + Math.round(player.r) + ". " + sliderNote)
  }
  function setRating(r) {
    if (r == Math.round(player.r)) return
    player = setExerciseRating(exercise, r, highest.value)
    sliderValue.value = player.r
    ratingWasSet = true
  }
  // Done: back to the position, or, if it isn't answered yet, on to one at the new rating
  function sliderDone() {
    showState.value = SHOW_EXERCISE
    emit("word-list", EXERCISE_WORDS)
    nextTick(updateWidthHeights)
    if (!ratingWasSet) return
    if (asking.value || lastChange == null) startPosition()
    else ratingLine.value = ratingTitle + ": " + Math.round(player.r)
  }
  function sliderTopline(what) {
    if (what == "done") sliderDone()
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }
  function sliderWords(words) {
    const has = (w) => words.includes(w)
    if (has("done")) sliderDone()
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
    else if (has("explain")) explainTourInitialize()
    else if (has("command")) {
      const r = ratingFromWords(words)
      if (r) setRating(r)
      sayAloud(r ? ratingTitle + ": " + Math.round(player.r) + "."
                 : translatePhrase("Say the rating again, for example: command rating seventeen twenty four."))
    }
  }
  // chosen: the move that answered it. A right one stands, with its square green, and the
  // engine replies; after a wrong one the piece goes back and it's the player's move again.
  // Either way the player can move to play on, or take the next one
  var toldNext = false                 // that has been said, this visit
  function finish(right, text, arrowList = null, chosen = null, said = false) {
    if (attempt.right == null) attempt.right = right       // (after a hint it stays wrong)
    rate(right)
    setHeading()
    asking.value = false
    showing = false
    question.value = ""
    tapping.value = false
    feedback.value = ""
    feedbackClass.value = ""
    // (right after a hint is still not solved, and says so)
    const help = attempt.help == "hint" ? translateEnglishWords("Hint") : attempt.help == "scores" ? translateEnglishWords("Scores") : ""
    if (firstGave) attempt.gave = firstGave
    const late = right && !attempt.right && !attempt.help && !given      // (found, but after a wrong answer: green, and not counted as solved)
    verdict.value = { right : attempt.right || late, text,
                      word : late ? translatePhrase("Found on the second try") : attempt.right ? translatePhrase("Solved!") : translatePhrase("Not solved") + (help ? " (" + help + ")" : "") }
    detail.value = translatePhrase("Play it out, or Next.")
    const next = toldNext ? "" : " " + detail.value
    toldNext = true
    if (right && chosen) {
      solvedToTell = attempt.right ? translatePhrase("Solved!") : late ? translatePhrase("Found on the second try") + "." : false
      po.play(chosen, { said, keepText : true, watch : false })
      po.markSquare(chosen.to, "green")
      return
    }
    po.showFen(chess.fen())
    if (arrowList) setArrows(arrowList)
    // (right after a hint: "not solved" has been said)
    const saidIt = attempt.right ? translatePhrase("Solved!") : late ? translatePhrase("Found on the second try") + "." : right ? "" : translatePhrase("Not solved") + "."
    const words = [chosen ? spoken(chosen) + "." : "", saidIt].filter(Boolean).join(" ") + next
    if (words) sayAloud(words.trim())
    po.playersTurn()
  }
  // kept on the device as it goes, once it's answered
  function keepAttempt() {
    if (!record || !attempt || attempt.right == null) return
    const { id, fen, setup, rating, bucket, answer, accept, threat, threatSan, count, good, bad } = record
    keepOpen("exerciseAttempts", { position : id, exercise, color : playerColour, fen, setup, rating, bucket,
                                   answer, accept, threat, threatSan, count, good, bad, ...attempt, you : Math.round(player.r),
                                   moves : po.moves.value.map((m) => m.san), engine : settings.value.engine, skill : settings.value.skill })
  }
  function leaveAttempt() {
    closeOpen("exerciseAttempts")
    attempt = null
  }

  function readBoard() {
    if (!po.fen()) return
    sayAloud(positionWords(fenToPosition(po.fen()), fileWords) + " " + colourName(po.fen().split(" ")[1]) + " " + translatePhrase("to move") + ".")
  }

  // a square said ("e five", "command e five"): the first file and rank in the words
  function squareFromWords(words) {
    for (let i = 0; i + 1 < words.length; i++) {
      const f = fileFromWord(words[i]), r = rankFromWord(words[i + 1])
      if (f && r) return f + r
    }
    return ""
  }

  // ---- what was said
  function exerciseWords(words) {
    const at = words.indexOf("command")
    const said = at >= 0 ? words.slice(at + 1) : words
    const has = (w) => said.includes(w)
    if (at >= 0) {
      if (has("explain")) { explainTourInitialize(); return }
      if (has("done")) { leaveExercise(); return }
      if (has("mute")) { setMuted(true); return }
      if (has("listen")) { setMuted(false); return }
      if (has("scores") || has("hide")) { showScores(has("hide") ? false : has("show") ? true : !scoresShown.value); return }
      if (has("hint") || has("show")) { hint(); return }
      if (has("none") || has("nothing") || has("no")) { noneAnswer(); return }
      if (has("all")) { thatsAll(); return }
      if (has("next")) { if (toolbarElements.value.some((e) => e.index == T_NEXT && !e.disabled)) next(); return }
      if (has("repeat")) { sayAloud([lastMoveText, question.value, verdict.value && detail.value ? verdict.value.text : "", feedback.value].filter(Boolean).join(" ")); return }
      if (has("read")) { readBoard(); return }
      if (has("back")) { if (!asking.value) goBack(); return }
      if (has("rating")) { showSlider(true); return }
    }
    // Attacked: a square marks or unmarks that piece
    if (asking.value && kind() == "squares") {
      const square = squareFromWords(said)
      if (square) toggleSquare(square)
      return
    }
    if (!availableMoves.value.length) return
    const result = parseGameWordsSaid(words.join(" "), true, false, availableMoves, "no")
    if (result[0] == "play") boardMove(result[1], true)
    else if (result[0] == "describe")
      sayAloud(processDescribe(result[1], result[2], result[3], result[4], result[5], result[6], fileWords, po.fen()))
    else if (result[0] == "ambiguous") { feedback.value = result[1] }
  }

  const SAID_EXERCISE = { free : "free", threats : "threats", threat : "threats", checks : "checks", captures : "captures", attacked : "attacked" }
  // ("checks that work" has "checks" in it)
  const saidWorks = (said) => said.includes("work") || said.includes("works")
  function listWords(words) {
    const at = words.indexOf("command")
    if (at < 0) return
    const said = words.slice(at + 1)
    const has = (w) => said.includes(w)
    const exerciseSaid = saidWorks(said) ? "works" : said.map((w) => SAID_EXERCISE[w]).find(Boolean)
    if (has("scroll")) scrollElement("exercise-list", has("up") ? "up" : "down")
    else if (has("explain")) explainTourInitialize()
    else if (has("done")) emit("where-next", "/learnmenu")
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
    else if (has("options")) options.open()
    else if (has("history") || has("exercise")) showHistory()
    else if (has("none")) options.openOption(O_NONE)
    else if (exerciseSaid) openExercise(EXERCISE_LIST.indexOf(exerciseSaid))
  }
  // "command exercise five", or just the number
  function historyWords(words) {
    const at = words.indexOf("command")
    if (at < 0) return
    const said = words.slice(at + 1)
    const has = (w) => said.includes(w)
    const n = numberFromWords(said)
    if (has("scroll")) scrollElement("exercise-history", has("up") ? "up" : "down")
    else if (has("explain")) explainTourInitialize()
    else if (has("done")) showList()
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
    else if (n >= 1 && n <= attempts.length) openAttempt(n - 1)
  }

  watch(() => props.wordsSaidTrigger, () => {
    const text = props.wordsSaid
    if (showState.value == SHOW_EXPLAINTOUR) {
      explainTourWordsSpoken.value = text
      explainTourWordsSpokenTrigger.value++
      return
    }
    if (showState.value == SHOW_MULTI_OPTIONS || showState.value == SHOW_SINGLE_OPTION) {
      optionsWordsSpoken.value = text
      optionsWordsSpokenTrigger.value++
      return
    }
    const words = text.toLowerCase().split(" ").filter((w) => w != "")
    if (showState.value == SHOW_LIST) listWords(words)
    else if (showState.value == SHOW_HISTORY) historyWords(words)
    else if (showState.value == SHOW_SLIDER) sliderWords(words)
    else exerciseWords(words)
  })

  function leaveExercise() {
    const from = reviewing
    clearBoard()
    if (from >= 0) showHistory()
    else showList()
  }
  function exerciseTopline(what) {
    if (what == "done") leaveExercise()
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }
  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  // one the app was closed on
  closeOpen("exerciseAttempts")
  onBeforeUnmount(clearBoard)

  // ---- explanation page
  const explainTourWordsSpoken = ref("")
  const explainTourWordsSpokenTrigger = ref(0)
  const explainTourScreen = ref("")
  var explainReturnTo = SHOW_LIST
  function explainTourInitialize() {
    explainReturnTo = showState.value
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = explainReturnTo == SHOW_MULTI_OPTIONS ? "options_multiple" :
                              explainReturnTo == SHOW_SINGLE_OPTION ? "options_single" : "exercises"
    emit("word-list", connectionStore.getExplainTourWords)
  }
  function explainTourToolbarClick(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "done") {
      if (explainReturnTo == SHOW_MULTI_OPTIONS) { options.open(); return }
      if (explainReturnTo == SHOW_SINGLE_OPTION) { options.reopen(); return }
      showState.value = explainReturnTo
      emit("word-list", explainReturnTo == SHOW_LIST ? LIST_WORDS : explainReturnTo == SHOW_HISTORY ? HISTORY_WORDS :
                        explainReturnTo == SHOW_SLIDER ? SLIDER_WORDS : EXERCISE_WORDS)
      nextTick(updateWidthHeights)
    }
  }

  // ---- layout, as Puzzles: the board, and the text beside it (landscape) or below it (portrait)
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
      ? { width : space.width, height : space.height - space.topIndent - 56 - roomUnderBoard(BELOW_BOARD, space.height - space.topIndent - 56), isPortrait : true }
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
  onMounted(() => nextTick(() => {
    po.showFen(boardFen.value)
    loadExerciseIndex().catch(() => {})      // ready for the first position
    if (props.start) openExercise(EXERCISE_LIST.indexOf(props.start))
  }))
  doStartupCheck(false, () => updateWidthHeights())
</script>

<style scoped>
.ex-row { white-space: normal; }
.ex-name { font-size: 18px; font-weight: 600; }
.ex-rated { font-weight: 400; }
.ex-settings { font-style: italic; font-size: 15px; opacity: 0.85; white-space: normal; }
.ex-heading { font-weight: 600; font-size: 17px; margin: 6px 0 2px; opacity: 0.9; }
.ex-rating { background: none; border: none; color: inherit; font: inherit; font-size: 16px; opacity: 0.9; padding: 6px 12px; cursor: pointer; }
</style>
<style scoped src="@/components/shadedBoxes.css"></style>
