<template>
  <ion-page id="exercises-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <!-- the list: each exercise with its ratings, numbered ("command two") -->
      <div v-show="showState == SHOW_LIST">
        <TopLine :style="styleTopline" :title="listTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="listTopline"/>
        <ion-list id="exercise-list" :style="styleMiddle">
          <ion-item v-for="(row, i) in listRows" :key="i" button @click="openExercise(i)">
            <ion-label class="ex-row">
              <div class="ex-name">{{ i + 1 }}. {{ row.name }}</div>
              <div class="ex-ratings">{{ row.ratings }}</div>
            </ion-label>
          </ion-item>
          <ion-item lines="none">
            <ion-label class="ex-settings">{{ settingsLine }}</ion-label>
          </ion-item>
        </ion-list>
        <ToolBar :style="styleToolbar" :elements="listToolbar" :trigger="listToolbarTrigger" @toolbar-click="listToolbarClick" />
      </div>

      <!-- one exercise -->
      <div v-show="showState == SHOW_EXERCISE">
        <TopLine :style="styleTopline" :title="exerciseTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="exerciseTopline"/>
        <div :style="styleMiddle">
          <div :style="styleBoard" aria-hidden="true">
            <CMChessboard :fen="boardFen" :validMoves="availableMoves" :orientation="orientation" :boardSize="boardSize"
                          :animateOnePly="animateFen" :flagBadMove="true" :canPromoteToAnyPiece="false"
                          :setSquareColor="squareMarks" :arrows="arrows" @board-move="boardMove" :pieceSet="pieceSet"
                          :reportFromTo="tapping" :resetFromTo="resetFromTo" @board-from-to-tap="squareTap" />
          </div>
          <div :style="styleTextArea" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
            <div class="ex-heading" aria-live="polite">{{ heading }}</div>
            <div v-if="playsAs" class="ex-plays">{{ playsAs }}</div>
            <div v-if="question" class="ex-question">{{ question }}</div>
            <div v-if="pieceLines.length" class="ex-pieces">
              <div v-for="(line, i) in pieceLines" :key="i">{{ line }}</div>
            </div>
            <div class="ex-feedback" :class="feedbackClass" aria-live="polite">{{ feedback }}</div>
            <div v-if="detail" class="ex-detail">{{ detail }}</div>
            <!-- Explore, after an answer: any moves, with Stockfish's best four -->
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
  // the rating changes once per position, and the answer waits on the board for Next
  // (Again: the same position, not rated). Board or blindfold, rated separately.
  // One colour per session (Play as White or Black, on the list): a board from the
  // other side's game is mirrored, so it's the same position from that side.
  // Quiet, as the review screens: only the moves are spoken.
  // After an answer, Explore plays on from the position, with Stockfish's best four
  // and their scores (as Game Review): Back takes a move back, Exercise returns.

  import { IonPage, IonContent, IonList, IonItem, IonLabel } from '@ionic/vue'
  import { ref, computed, watch, onMounted, nextTick } from 'vue'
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
  import { buildWordList, parseGameWordsSaid, processDescribe, fileFromWord, rankFromWord } from '@/composables/parsePlay.js'
  import { buildAvailableMoves, buildVerbalSan, buildPieceLocationStrings } from '@/composables/blindfoldSupport.js'
  import { fenToPosition, positionWords, squareWords } from '@/composables/boardRebuild.js'
  import { numberFromWords } from '@/composables/numberWords.js'
  import { useExplore } from '@/composables/exploreLines.js'
  import { EXERCISE_LIST, NONE_SHARES, asColour, loadExerciseIndex, nextExercise, loadExerciseSettings, saveExerciseSettings,
           loadExerciseRating, saveExerciseRating, playerRating, rateAnswer, loadSeen, addSeen } from '@/composables/exerciseData.js'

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

  const SHOW_LIST = 0, SHOW_EXERCISE = 1, SHOW_EXPLAINTOUR = 2
  const showState = ref(SHOW_LIST)
  const NAMES = { free : "Free Pieces", threats : "Their Threats", checks : "Your Checks", captures : "Your Captures",
                  attacked : "Attacked Pieces" }
  const name = (exercise) => translatePhrase(NAMES[exercise])
  const listTitle = translateEnglishWords("Exercises")
  // how each exercise is answered
  const KIND = { free : "free", threats : "threat", checks : "moves", captures : "moves", attacked : "squares" }
  const kind = () => KIND[exercise]

  // ---- voice
  const LIST_WORDS = "command done explain mute listen scroll up down board blindfold none white black one two three four five " +
                     "free pieces threats threat checks captures attacked"
  const EXERCISE_WORDS = buildWordList("computer", languageInUse) +
        " command done explain mute listen none all show next again repeat read explore exercise back"
  emit("word-list", LIST_WORDS)

  // quiet (App.vue QUIET_SCREENS), except the moves played and what the player asks for
  const sayAloud = (text) => emit('string-to-speak', true, text, true)

  // ---- settings and the list
  const settings = ref(loadExerciseSettings())
  const listRows = ref([])
  const ratingText = (r) => r ? Math.round(r.r).toLocaleString() : translateEnglishWords("new")
  function buildList() {
    listRows.value = EXERCISE_LIST.map((ex) => ({
      name : name(ex),
      ratings : ratingText(loadExerciseRating(ex, "board")) + " (" + translateEnglishWords("board") + ") · " +
                ratingText(loadExerciseRating(ex, "blindfold")) + " (" + translateEnglishWords("blindfold") + ")" }))
  }
  const modeName = (mode) => translateEnglishWords(mode == "blindfold" ? "Blindfold" : "Board")
  const settingsLine = computed(() => translatePhrase("Play as") + ": " + colourName(settings.value.colour) + " · " +
                                      translatePhrase("Mode") + ": " + modeName(settings.value.mode) + " · " +
                                      translatePhrase("Nothing to find") + ": " + settings.value.noneShare + "%")
  const listToolbar = ref([])
  const listToolbarTrigger = ref(0)
  const L_MODE = 0, L_NONE = 1, L_EXPLAIN = 2, L_COLOUR = 3
  function setListToolbar() {
    listToolbar.value = [
      { index : L_COLOUR, label : colourName(settings.value.colour == "w" ? "b" : "w"), disabled : false },
      { index : L_MODE, label : modeName(settings.value.mode == "board" ? "blindfold" : "board"), disabled : false },
      { index : L_NONE, label : translateEnglishWords("None") + " " + settings.value.noneShare + "%", disabled : false },
      { index : L_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false }]
    listToolbarTrigger.value++
  }
  function setMode(mode) {
    settings.value = { ...settings.value, mode }
    saveExerciseSettings(settings.value)
    setListToolbar()
  }
  function setColour(colour) {
    settings.value = { ...settings.value, colour }
    saveExerciseSettings(settings.value)
    setListToolbar()
  }
  function nextNoneShare() {
    const i = NONE_SHARES.indexOf(settings.value.noneShare)
    settings.value = { ...settings.value, noneShare : NONE_SHARES[(i + 1) % NONE_SHARES.length] }
    saveExerciseSettings(settings.value)
    setListToolbar()
  }
  function listToolbarClick(i) {
    if (i == L_COLOUR) setColour(settings.value.colour == "w" ? "b" : "w")
    else if (i == L_MODE) setMode(settings.value.mode == "board" ? "blindfold" : "board")
    else if (i == L_NONE) nextNoneShare()
    else if (i == L_EXPLAIN) explainTourInitialize()
  }
  function listTopline(what) {
    if (what == "done") emit("where-next", "/learnmenu")
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }

  // ---- one exercise
  var exercise = "threats"
  const exerciseTitle = ref("")
  var player = null                    // the rating for this exercise and mode
  var seen = new Set()
  var record = null
  var chess = null                     // the position after the opponent's move
  var playerColour = "w"
  var practice = false                 // Again: the same position, not rated
  var lastMoveText = ""                // the opponent's move, as said
  const LOADING = 0, ANSWER = 1, RESULT = 2, EXPLORE = 3
  const phase = ref(LOADING)
  const boardFen = ref("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1")
  const orientation = ref("white")
  const boardSize = ref(100)
  const availableMoves = ref([])
  const animateFen = ref(null)
  const squareMarks = ref([])
  const arrows = ref([])
  const pieceSet = ref("regular")
  const pieceLines = ref([])
  const heading = ref("")
  const question = ref("")
  const playsAs = ref("")
  const feedback = ref("")
  const feedbackClass = ref("")
  const detail = ref("")
  const tapping = ref(false)           // the board reports taps (Attacked, Hanging)
  const resetFromTo = ref(0)
  var found = []                       // Checks, Captures: the moves found
  var mistakes = []                    // ... and the moves played that aren't
  var marked = []                      // Attacked, Hanging: the squares marked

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
  const blind = () => settings.value.mode == "blindfold"
  function blindPieces(on) {
    pieceSet.value = (blind() && on) ? "two_disks" : "regular"
    if (blind() && on && chess) {
      const lists = buildPieceLocationStrings(chess.board(), playerColour == "w")
      const line = (text) => text.replace(/^White : /, colourName("w") + ": ").replace(/^Black : /, colourName("b") + ": ")
      pieceLines.value = [line(lists.your), line(lists.opponent)]
    }
    else
      pieceLines.value = []
  }

  const QUESTIONS = { free : "Did their move leave anything to take?", threats : "What does their move threaten?",
                      checks : "Play every check you have.", captures : "Play every capture you have.",
                      attacked : "Tap your pieces that are attacked." }

  // the toolbar
  const toolbarElements = ref([])
  const toolbarTrigger = ref(0)
  const T_NONE = 0, T_ALL = 1, T_SHOW = 2, T_NEXT = 3, T_AGAIN = 4, T_EXPLAIN = 5, T_EXPLORE = 6, T_BACK = 7, T_EXERCISE = 8
  const LABELS = ["None", "That's All", "Show", "Next", "Again", "Explain", "Explore", "Back", "Exercise"]
  function setToolbar() {
    const answering = { free : [T_NONE, T_SHOW, T_EXPLAIN], threat : [T_NONE, T_SHOW, T_EXPLAIN],
                        moves : [T_ALL, T_SHOW, T_EXPLAIN], squares : [T_ALL, T_NONE, T_SHOW, T_EXPLAIN] }
    const list = phase.value == ANSWER ? answering[kind()] : phase.value == RESULT ? [T_NEXT, T_AGAIN, T_EXPLORE, T_EXPLAIN]
               : phase.value == EXPLORE ? [T_BACK, T_EXERCISE, T_EXPLAIN] : [T_EXPLAIN]
    toolbarElements.value = list.map((i) => ({ index : i, label : i == T_ALL ? translatePhrase(LABELS[i]) : translateEnglishWords(LABELS[i]),
                                               disabled : i == T_BACK && !explore.canTakeBack() }))
    toolbarTrigger.value++
  }
  function toolbarClick(i) {
    switch (i) {
      case T_NONE : noneAnswer(); break
      case T_ALL : thatsAll(); break
      case T_SHOW : showAnswer(); break
      case T_NEXT : startPosition(); break
      case T_AGAIN : startPosition(record); break
      case T_EXPLAIN : explainTourInitialize(); break
      case T_EXPLORE : startExplore(); break
      case T_BACK : exploreTakeBack(); break
      case T_EXERCISE : endExplore(); break
    }
  }

  async function openExercise(i) {
    exercise = EXERCISE_LIST[i]
    if (!exercise) return
    exerciseTitle.value = name(exercise)
    player = await playerRating(exercise, settings.value.mode)
    seen = loadSeen(exercise)
    showState.value = SHOW_EXERCISE
    emit("word-list", EXERCISE_WORDS)
    nextTick(updateWidthHeights)
    startPosition()
  }

  // the next position, or (again) this one
  async function startPosition(again = null) {
    explore.stop()
    phase.value = LOADING
    practice = !!again
    lastChange = null
    feedback.value = translatePhrase("Loading") + "..."
    feedbackClass.value = ""
    detail.value = ""
    question.value = ""
    playsAs.value = ""
    availableMoves.value = []
    tapping.value = false
    found = []; mistakes = []; marked = []
    setArrows([])
    setMarks([])
    setToolbar()
    let next = again
    if (!next) {
      try {
        next = await nextExercise(exercise, Math.round(player.r), settings.value.noneShare, seen)
      }
      catch (error) {
        feedback.value = navigator.onLine ? translatePhrase("The exercises could not be loaded.")
                                          : translatePhrase("These exercises aren't on this device yet. Connect to the internet to download them.")
        return
      }
    }
    if (!next) {
      feedback.value = translatePhrase("No positions are left for this exercise.")
      return
    }
    record = asColour(next, settings.value.colour)       // (one colour per session: mirrored if need be)
    chess = new Chess(record.fen)
    playerColour = chess.turn() == "w" ? "b" : "w"
    orientation.value = playerColour == "w" ? "white" : "black"
    setHeading()
    playsAs.value = translatePhrase("You play") + " " + colourName(playerColour)
    feedback.value = ""
    showFen(record.fen)
    blindPieces(false)
    const thisRecord = record
    setTimeout(() => {
      if (record != thisRecord) return
      const before = chess.fen()
      const move = chess.move({ from : record.setup.slice(0, 2), to : record.setup.slice(2, 4), promotion : record.setup[4] || undefined })
      animateFen.value = [before, chess.fen()]
      lastMoveText = colourName(move.color) + ": " + spoken(move) + "."
      setTimeout(() => {
        if (record != thisRecord) return
        showFen(chess.fen())
        phase.value = ANSWER
        question.value = exercise == "free" ? "" : translatePhrase(QUESTIONS[exercise])     // (Free Pieces: the name says it)
        if (kind() == "squares") {
          tapping.value = true
          resetFromTo.value++
        }
        else
          availableMoves.value = buildAvailableMoves(chess.moves({ verbose : true }), false)
        blindPieces(true)
        setToolbar()
        sayAloud(lastMoveText)
      }, 500)
    }, 700)
  }

  const isNone = () => /_none($|_)/.test(record.bucket)      // threat_none, count_attacked_none, free_none_defended
  const moveFrom = (fen, uci) => {
    try { return new Chess(fen).move({ from : uci.slice(0, 2), to : uci.slice(2, 4), promotion : uci[4] || undefined }) }
    catch (error) { return null }
  }
  const moveBySan = (san) => { try { return new Chess(chess.fen()).move(san) } catch (error) { return null } }
  const arrow = (m, colour) => m.from + "-" + m.to + "-" + colour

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
  function freeMove(chosen, uci) {
    if (!isNone() && record.accept.includes(uci))
      finish(true, translatePhrase("Yes:") + " " + chosen.san + " " + translatePhrase("wins material."), freeArrows(chosen))
    else if (isNone())
      finish(false, chosen.san + ". " + (chosen.captured ? translatePhrase("Not free:") + " " + decoyText()
                                                          : translatePhrase("Nothing was free: the answer was None.")), freeArrows(chosen))
    else
      finish(false, chosen.san + " " + (chosen.captured ? translatePhrase("doesn't win anything.") : translatePhrase("takes nothing.")) + " " +
                    translatePhrase("Something was free.") + " " + takeText(), freeArrows(chosen))
  }

  // ---- Their Threats
  // the threat: their move if the player passed
  function threatMove() {
    const parts = chess.fen().split(" ")
    parts[1] = parts[1] == "w" ? "b" : "w"
    parts[3] = "-"
    return moveFrom(parts.join(" "), record.threat)
  }
  const THREAT_KINDS = { threat_mate_in_one : "mate in one", threat_mate : "a mating attack", threat_capture : "to win material",
                         threat_fork : "a fork", threat_double : "two of your pieces at once" }
  function threatText() {
    const k = THREAT_KINDS[record.bucket]
    return translatePhrase("They threatened") + " " + (k ? translatePhrase(k) + " (" + record.threatSan + ")" : record.threatSan) + "."
  }
  function meetsText() {
    const best = moveFrom(chess.fen(), record.accept[0])
    return best ? best.san + " " + translatePhrase("meets it.") : ""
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

  function noneAnswer() {
    if (phase.value != ANSWER) return
    if (kind() == "free") {
      if (isNone()) finish(true, translatePhrase("Yes:") + " " + decoyText())
      else finish(false, translatePhrase("Something was free.") + " " + takeText(), freeArrows(null))
    }
    else if (kind() == "threat") {
      if (isNone()) finish(true, translatePhrase("Yes: their move threatens nothing."))
      else finish(false, translatePhrase("There was a threat.") + " " + threatText() + " " + meetsText(), threatArrows(null))
    }
    else if (kind() == "squares") {
      marked = []
      thatsAll()
    }
  }

  function boardMove(i) {
    if (phase.value == EXPLORE && i != null && availableMoves.value[i]) {
      const chosen = availableMoves.value[i].chessJS
      explorePlay(chosen.from + chosen.to + (chosen.promotion || ""))
      return
    }
    if (phase.value != ANSWER || i == null || i < 0 || i >= availableMoves.value.length) return
    const chosen = availableMoves.value[i].chessJS
    sayAloud(spoken(chosen) + ".")
    if (kind() == "moves") { findMove(chosen); return }
    const uci = chosen.from + chosen.to + (chosen.promotion || "")
    if (kind() == "free") { freeMove(chosen, uci); return }
    if (isNone())
      finish(false, chosen.san + ". " + translatePhrase("Their move threatens nothing: the answer was None."), threatArrows(chosen))
    else if (record.accept.includes(uci))
      finish(true, translatePhrase("Yes:") + " " + threatText() + " " + chosen.san + " " + translatePhrase("meets it."), threatArrows(chosen))
    else
      finish(false, chosen.san + " " + translatePhrase("doesn't meet it.") + " " + threatText() + " " + meetsText(), threatArrows(chosen))
  }

  // ---- Your Checks, Your Captures: play every one
  const NOUNS = { checks : ["check", "checks"], captures : ["capture", "captures"],
                  attacked : ["piece attacked", "pieces attacked"] }
  const countText = () => record.count + " " + translatePhrase(NOUNS[exercise][record.count == 1 ? 0 : 1]) +
                          (record.count ? ": " + record.answer.join(", ") : "") + "."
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
    showFen(after.fen())                  // (a dragged piece is there already; a spoken one is shown)
    setMarks([{ square : chosen.to, color : right ? "green" : "red" }])
    feedback.value = right ? san + " ✓ · " + translatePhrase("Found") + ": " + found.length
                           : san + " " + translatePhrase(NOT_ONE[exercise])
    feedbackClass.value = right ? "ex-good" : "ex-bad"
    flashing = true
    availableMoves.value = []
    const thisRecord = record
    setTimeout(() => {
      flashing = false
      if (record != thisRecord || phase.value != ANSWER) return
      showFen(chess.fen())
      setMarks([])
      if (found.length == record.count) {
        finish(mistakes.length == 0, (mistakes.length ? translatePhrase("All found, with a mistake:") + " " + mistakes.join(", ") + ". "
                                                      : translatePhrase("All found:") + " ") + countText(),
               found.map(moveBySan).filter(Boolean).map((m) => arrow(m, "green")))
        return
      }
      availableMoves.value = buildAvailableMoves(chess.moves({ verbose : true }), false)
    }, FLASH_MS)
  }

  // ---- Attacked Pieces, Hanging Pieces: tap them
  // a tap on the board (the board reports "from", then "to": either one is a tap)
  function squareTap(fromN, toN, fromUci, toUci) {
    resetFromTo.value++                   // every tap starts again
    if (phase.value != ANSWER || kind() != "squares") return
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
  const pieceName = (square) => { const p = chess.get(square); return (p.type == "p" ? "P" : p.type.toUpperCase()) + square }
  const answerSquares = () => record.answer.map((p) => p.slice(1))

  // That's All: the moves found, or the pieces marked, are the answer
  function thatsAll() {
    if (phase.value != ANSWER) return
    if (kind() == "moves") {
      if (flashing) return
      const missed = record.answer.filter((s) => !found.includes(s))
      if (!missed.length) return              // (finding the last one ends it)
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
    if (!missed.length && !extra.length)
      finish(true, translatePhrase("Yes:") + " " + (record.count ? countText() : translatePhrase("none of your pieces.")), null)
    else
      finish(false, (missed.length ? translatePhrase("Missed") + ": " + missed.map(pieceName).join(", ") + ". " : "") +
                    (extra.length ? translatePhrase("Not") + ": " + extra.map(pieceName).join(", ") + ". " : "") +
                    (record.count ? countText() : translatePhrase("None of your pieces.")), null)
  }

  // ---- Show: the answer, counted as wrong
  function showAnswer() {
    if (phase.value != ANSWER || flashing) return
    if (kind() == "free")
      finish(false, isNone() ? translatePhrase("Nothing was free: the answer was None.") + " " + (record.bucket == "free_none_safe" ? "" : decoyText(true)) : takeText(), freeArrows(null))
    else if (kind() == "threat")
      finish(false, isNone() ? translatePhrase("Their move threatens nothing: the answer was None.") : threatText() + " " + meetsText(), threatArrows(null))
    else if (kind() == "moves") {
      setArrows(record.answer.map(moveBySan).filter(Boolean).map((m) => arrow(m, found.includes(m.san) ? "green" : "blue")))
      finish(false, countText(), null)
    }
    else {
      setMarks(answerSquares().map((square) => ({ square, color : "red" })))
      finish(false, record.count ? countText() : translatePhrase("None of your pieces."), null)
    }
  }

  // ---- the result: the rating changes once per position (not on Again)
  var lastChange = null
  function rate(right) {
    if (practice || lastChange != null) return
    const before = Math.round(player.r)
    player = rateAnswer(player, record.rating, right)
    saveExerciseRating(exercise, settings.value.mode, player)
    lastChange = Math.round(player.r) - before
    seen.add(record.id)
    addSeen(exercise, record.id)
  }
  function ratingChangeText() {
    return practice ? translatePhrase("Not rated (again).") : ""
  }
  // "Board Rating 800 - You 711", and after an answer "... - You 694 (-17)" (Henry, Dec 19)
  function setHeading() {
    const change = (lastChange != null && !practice) ? " (" + (lastChange >= 0 ? "+" : "") + lastChange + ")" : ""
    heading.value = translatePhrase("Board Rating") + " " + record.rating + " - " + translatePhrase("You") + " " +
                    Math.round(player.r) + change
  }
  function finish(right, text, arrowList = null) {
    rate(right)
    setHeading()
    phase.value = RESULT
    availableMoves.value = []
    tapping.value = false
    blindPieces(false)
    if (arrowList) setArrows(arrowList)
    feedback.value = (right ? "✓ " : "✗ ") + text
    feedbackClass.value = right ? "ex-good" : "ex-bad"
    detail.value = ratingChangeText()
    setToolbar()
  }

  // ---- Explore, after an answer (never rated)
  const explore = useExplore()
  const exploreHeading = translateEnglishWords("Explore")
  const exploreHint = translatePhrase("Make a move on the board, or tap one of Stockfish's.")
  const thinkingText = translatePhrase("Stockfish is thinking") + "..."
  const exploreNote = translatePhrase("Scores are for White: + White is better, - Black is better.")
  var resultArrows = [], resultMarks = []
  function startExplore() {
    if (phase.value != RESULT || !chess) return
    resultArrows = arrows.value
    resultMarks = squareMarks.value
    setArrows([])
    setMarks([])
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
    setMarks(resultMarks)
    setToolbar()
  }
  function explorePlay(uci) {
    const made = explore.playUci(uci)
    if (made) sayAloud(spoken(made) + ".")
  }
  function exploreTakeBack() {
    explore.takeBack()
  }
  // the board follows the explored position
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
      if (has("done")) { backToList(); return }
      if (has("mute")) { setMuted(true); return }
      if (has("listen")) { setMuted(false); return }
      if (has("none")) { noneAnswer(); return }
      if (has("all")) { thatsAll(); return }
      if (has("show")) { showAnswer(); return }
      if (has("next")) { if (phase.value == RESULT) startPosition(); return }
      if (has("again")) { if (phase.value == RESULT && record) startPosition(record); return }
      if (has("repeat")) { sayAloud([lastMoveText, question.value, feedback.value].filter(Boolean).join(" ")); return }
      if (has("read")) { readBoard(); return }
      if (has("explore")) { startExplore(); return }
      if (has("exercise")) { endExplore(); return }
      if (has("back")) { if (phase.value == EXPLORE) exploreTakeBack(); return }
    }
    if (phase.value == EXPLORE) {
      const result = parseGameWordsSaid(words.join(" "), true, false, availableMoves, "no")
      if (result[0] == "play") boardMove(result[1])
      return
    }
    if (phase.value != ANSWER) return
    // Attacked, Hanging: a square marks or unmarks that piece
    if (kind() == "squares") {
      const square = squareFromWords(said)
      if (square) toggleSquare(square)
      return
    }
    const result = parseGameWordsSaid(words.join(" "), true, false, availableMoves, "no")
    if (result[0] == "play") boardMove(result[1])
    else if (result[0] == "describe")
      sayAloud(processDescribe(result[1], result[2], result[3], result[4], result[5], result[6], fileWords, chess.fen()))
    else if (result[0] == "ambiguous") { feedback.value = result[1] }
  }

  function listWords(words) {
    const at = words.indexOf("command")
    if (at < 0) return
    const said = words.slice(at + 1)
    const has = (w) => said.includes(w)
    const n = numberFromWords(said)
    if (has("scroll")) scrollElement("exercise-list", has("up") ? "up" : "down")
    else if (has("explain")) explainTourInitialize()
    else if (has("done")) emit("where-next", "/learnmenu")
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
    else if (has("blindfold")) setMode("blindfold")
    else if (has("board")) setMode("board")
    else if (has("white")) setColour("w")
    else if (has("black")) setColour("b")
    else if (has("none")) nextNoneShare()
    else if (has("free")) openExercise(EXERCISE_LIST.indexOf("free"))
    else if (has("threats") || has("threat")) openExercise(EXERCISE_LIST.indexOf("threats"))
    else if (has("checks")) openExercise(EXERCISE_LIST.indexOf("checks"))
    else if (has("captures")) openExercise(EXERCISE_LIST.indexOf("captures"))
    else if (has("attacked")) openExercise(EXERCISE_LIST.indexOf("attacked"))
    else if (n >= 1 && n <= EXERCISE_LIST.length) openExercise(n - 1)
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
    else exerciseWords(words)
  })

  function backToList() {
    explore.stop()
    record = null
    tapping.value = false
    showState.value = SHOW_LIST
    buildList()
    emit("word-list", LIST_WORDS)
  }
  function exerciseTopline(what) {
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
    explainTourScreen.value = "exercises"
    emit("word-list", connectionStore.getExplainTourWords)
  }
  function explainTourToolbarClick(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "done") {
      showState.value = explainReturnTo
      emit("word-list", explainReturnTo == SHOW_LIST ? LIST_WORDS : EXERCISE_WORDS)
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
  onMounted(() => nextTick(() => {
    showFen(boardFen.value)
    loadExerciseIndex().catch(() => {})      // ready for the first position
  }))
  doStartupCheck(false, () => updateWidthHeights())
</script>

<style scoped>
.ex-row { white-space: normal; }
.ex-name { font-size: 18px; font-weight: 600; }
.ex-ratings { font-size: 15px; opacity: 0.85; margin-top: 2px; }
.ex-settings { font-size: 15px; opacity: 0.85; white-space: normal; }
.ex-heading { font-weight: 600; font-size: 18px; margin: 6px 0 2px; }
.ex-question { font-size: 19px; font-weight: 700; margin: 6px 0; }
.ex-plays { font-size: 20px; font-weight: 700; margin: 6px 0; }
.ex-pieces { font-size: 17px; margin: 8px 0; word-spacing: 2px; line-height: 1.5; }
.ex-feedback { margin-top: 8px; font-size: 17px; line-height: 1.4; font-weight: 600; }
.ex-detail { margin-top: 6px; font-size: 15px; opacity: 0.9; }
.ex-good { color: #2fb14f; }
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
.ex-bad { color: #e05252; }
</style>
