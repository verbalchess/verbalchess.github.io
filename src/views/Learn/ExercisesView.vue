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
                          :setSquareColor="squareMarks" :arrows="arrows" @board-move="boardMove" :pieceSet="pieceSet" />
          </div>
          <div :style="styleTextArea" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
            <div class="ex-heading" aria-live="polite">{{ heading }}</div>
            <div class="ex-question">{{ question }}</div>
            <div class="ex-line" v-for="(line, i) in infoLines" :key="i">{{ line }}</div>
            <div v-if="pieceLines.length" class="ex-pieces">
              <div v-for="(line, i) in pieceLines" :key="i">{{ line }}</div>
            </div>
            <div v-if="numberButtons" class="ex-numbers">
              <button v-for="n in 6" :key="n" class="ex-number" @click="countAnswer(n - 1)">{{ n - 1 }}</button>
            </div>
            <div class="ex-feedback" :class="feedbackClass" aria-live="polite">{{ feedback }}</div>
            <div v-if="detail" class="ex-detail">{{ detail }}</div>
          </div>
        </div>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  // Exercises (Learn & My Games), from "Learn screens: checks, captures and threats":
  // real positions from Lichess games. The opponent's move is played, then:
  //   Their Threats  "What does their move threaten?" A move that meets the threat,
  //                  or None when there's nothing to meet.
  //   Count Them     "How many checks do you have?" (or captures, pieces attacked,
  //                  pieces hanging): a number, 0 to 5. Wrong about checks or
  //                  captures: the player plays them out one by one to find them.
  // About a quarter of the positions have nothing to find (Options: 0 to 75%).
  // Right or wrong, the rating changes once per position, and the answer waits on
  // the board for Next (Again: the same position, not rated). Board or blindfold,
  // rated separately. Quiet, as the review screens: only the moves are spoken.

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
  import { buildWordList, parseGameWordsSaid, processDescribe } from '@/composables/parsePlay.js'
  import { buildAvailableMoves, buildVerbalSan, buildPieceLocationStrings } from '@/composables/blindfoldSupport.js'
  import { fenToPosition, positionWords } from '@/composables/boardRebuild.js'
  import { numberFromWords } from '@/composables/numberWords.js'
  import { EXERCISE_LIST, NONE_SHARES, loadExerciseIndex, nextExercise, loadExerciseSettings, saveExerciseSettings,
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
  const NAMES = { threats : "Their Threats", count : "Count Them" }
  const name = (exercise) => translatePhrase(NAMES[exercise])
  const listTitle = translateEnglishWords("Exercises")

  // ---- voice
  const NUMBER_WORDS = "zero one two three four five"
  const LIST_WORDS = "command done explain mute listen scroll up down board blindfold none threats threat count " + NUMBER_WORDS
  const EXERCISE_WORDS = buildWordList("computer", languageInUse) +
        " command done explain mute listen none show next again repeat read " + NUMBER_WORDS
  emit("word-list", LIST_WORDS)

  // quiet (App.vue QUIET_SCREENS), except the moves played and what the player asks for
  var lastSpoken = ""
  function say(text) {                 // kept for when this screen speaks (not now)
    lastSpoken = text
    emit('string-to-speak', true, text, false)
  }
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
  const settingsLine = computed(() => translatePhrase("Mode") + ": " + modeName(settings.value.mode) + " · " +
                                      translatePhrase("Nothing to find") + ": " + settings.value.noneShare + "%")
  const listToolbar = ref([])
  const listToolbarTrigger = ref(0)
  const L_MODE = 0, L_NONE = 1, L_EXPLAIN = 2
  function setListToolbar() {
    listToolbar.value = [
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
  function nextNoneShare() {
    const i = NONE_SHARES.indexOf(settings.value.noneShare)
    settings.value = { ...settings.value, noneShare : NONE_SHARES[(i + 1) % NONE_SHARES.length] }
    saveExerciseSettings(settings.value)
    setListToolbar()
  }
  function listToolbarClick(i) {
    if (i == L_MODE) setMode(settings.value.mode == "board" ? "blindfold" : "board")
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
  const LOADING = 0, ANSWER = 1, FIND = 2, RESULT = 3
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
  const infoLines = ref([])
  const feedback = ref("")
  const feedbackClass = ref("")
  const detail = ref("")
  const shownExercise = ref("")          // (exercise, for the template)
  const numberButtons = computed(() => shownExercise.value == "count" && phase.value == ANSWER)
  var found = []                       // Count Them, finding them: the moves found so far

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

  // the questions
  const COUNT_QUESTIONS = {
    count_checks : "How many checks do you have?",
    count_captures : "How many captures do you have?",
    count_attacked : "How many of your pieces are attacked?",
    count_attacked_none : "How many of your pieces are attacked?",
    count_hanging : "How many of your pieces are hanging (attacked and not defended)?",
    count_hanging_none : "How many of your pieces are hanging (attacked and not defended)?" }
  const questionFor = (bucket) => translatePhrase(exercise == "threats" ? "What does their move threaten?" : COUNT_QUESTIONS[bucket])

  // the toolbar
  const toolbarElements = ref([])
  const toolbarTrigger = ref(0)
  const T_NONE = 0, T_SHOW = 1, T_NEXT = 2, T_AGAIN = 3, T_EXPLAIN = 4
  const LABELS = ["None", "Show", "Next", "Again", "Explain"]
  function setToolbar() {
    const list = phase.value == ANSWER ? (exercise == "threats" ? [T_NONE, T_SHOW, T_EXPLAIN] : [T_SHOW, T_EXPLAIN])
               : phase.value == FIND ? [T_SHOW, T_NEXT, T_EXPLAIN]
               : phase.value == RESULT ? [T_NEXT, T_AGAIN, T_EXPLAIN]
               : [T_EXPLAIN]
    toolbarElements.value = list.map((i) => ({ index : i, label : translateEnglishWords(LABELS[i]), disabled : false }))
    toolbarTrigger.value++
  }
  function toolbarClick(i) {
    switch (i) {
      case T_NONE : noneAnswer(); break
      case T_SHOW : showAnswer(); break
      case T_NEXT : startPosition(); break
      case T_AGAIN : startPosition(record); break
      case T_EXPLAIN : explainTourInitialize(); break
    }
  }

  async function openExercise(i) {
    exercise = EXERCISE_LIST[i]
    if (!exercise) return
    exerciseTitle.value = name(exercise)
    shownExercise.value = exercise
    player = await playerRating(exercise, settings.value.mode)
    seen = loadSeen(exercise)
    showState.value = SHOW_EXERCISE
    emit("word-list", EXERCISE_WORDS)
    nextTick(updateWidthHeights)
    startPosition()
  }

  // the next position, or (again) this one
  async function startPosition(again = null) {
    phase.value = LOADING
    practice = !!again
    feedback.value = translatePhrase("Loading") + "..."
    feedbackClass.value = ""
    detail.value = ""
    question.value = ""
    infoLines.value = []
    availableMoves.value = []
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
    record = next
    chess = new Chess(record.fen)
    playerColour = chess.turn() == "w" ? "b" : "w"
    orientation.value = playerColour == "w" ? "white" : "black"
    heading.value = name(exercise) + " · " + record.rating.toLocaleString() + (practice ? " · " + translatePhrase("not rated") : "")
    infoLines.value = [translatePhrase("You play") + " " + colourName(playerColour) + " · " + translatePhrase("Your rating") + ": " + Math.round(player.r)]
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
        question.value = questionFor(record.bucket)
        if (exercise == "threats")
          availableMoves.value = buildAvailableMoves(chess.moves({ verbose : true }), false)
        blindPieces(true)
        setToolbar()
        sayAloud(lastMoveText)
      }, 500)
    }, 700)
  }

  // ---- Their Threats
  const isNone = () => record.bucket.endsWith("_none")
  const sanOf = (fen, uci) => {
    try { return new Chess(fen).move({ from : uci.slice(0, 2), to : uci.slice(2, 4), promotion : uci[4] || undefined }) }
    catch (error) { return null }
  }
  // the threat, as their move if the player passed
  function threatMove() {
    const parts = chess.fen().split(" ")
    parts[1] = parts[1] == "w" ? "b" : "w"
    parts[3] = "-"
    return sanOf(parts.join(" "), record.threat)
  }
  const THREAT_KINDS = { threat_mate_in_one : "mate in one", threat_mate : "a mating attack", threat_capture : "to win material",
                         threat_fork : "a fork", threat_double : "two of your pieces at once" }
  function threatText() {
    const kind = THREAT_KINDS[record.bucket]
    return translatePhrase("They threatened") + " " + (kind ? translatePhrase(kind) + " (" + record.threatSan + ")" : record.threatSan) + "."
  }
  function meetsText() {
    const best = sanOf(chess.fen(), record.accept[0])
    return best ? best.san + " " + translatePhrase("meets it.") : ""
  }
  function threatArrows(played) {
    const list = []
    if (played) list.push(played.from + "-" + played.to + "-yellow")
    if (!isNone()) {
      const threat = threatMove()
      if (threat) list.push(threat.from + "-" + threat.to + "-red")
      const best = sanOf(chess.fen(), record.accept[0])
      if (best && (!played || best.san != played.san)) list.push(best.from + "-" + best.to + "-blue")
    }
    return list
  }

  function noneAnswer() {
    if (phase.value != ANSWER || exercise != "threats") return
    if (isNone())
      finish(true, translatePhrase("Yes: their move threatens nothing."))
    else
      finish(false, translatePhrase("There was a threat.") + " " + threatText() + " " + meetsText(), threatArrows(null))
  }

  function boardMove(i) {
    if (i == null || i < 0 || i >= availableMoves.value.length) return
    const chosen = availableMoves.value[i].chessJS
    if (phase.value == FIND) { findMove(chosen); return }
    if (phase.value != ANSWER || exercise != "threats") return
    const uci = chosen.from + chosen.to + (chosen.promotion || "")
    sayAloud(spoken(chosen) + ".")
    if (isNone())
      finish(false, chosen.san + ". " + translatePhrase("Their move threatens nothing: the answer was None."), threatArrows(chosen))
    else if (record.accept.includes(uci))
      finish(true, translatePhrase("Yes:") + " " + threatText() + " " + chosen.san + " " + translatePhrase("meets it."), threatArrows(chosen))
    else
      finish(false, chosen.san + " " + translatePhrase("doesn't meet it.") + " " + threatText() + " " + meetsText(), threatArrows(chosen))
  }

  // ---- Count Them
  const countIsMoves = () => record.bucket == "count_checks" || record.bucket == "count_captures"
  const NOUNS = { count_checks : ["check", "checks"], count_captures : ["capture", "captures"],
                  count_attacked : ["piece attacked", "pieces attacked"], count_attacked_none : ["piece attacked", "pieces attacked"],
                  count_hanging : ["piece hanging", "pieces hanging"], count_hanging_none : ["piece hanging", "pieces hanging"] }
  const countText = () => record.count + " " + translatePhrase(NOUNS[record.bucket][record.count == 1 ? 0 : 1]) +
                          (record.count ? ": " + record.answer.join(", ") : "") + "."
  // the answer on the board: arrows for the moves, the pieces' squares marked
  function countMarks(list = record.answer) {
    if (countIsMoves()) {
      setArrows(list.map(moveBySan).filter(Boolean).map((m) => m.from + "-" + m.to + "-green"))
      setMarks([])
    }
    else {
      setArrows([])
      setMarks(list.map((p) => ({ square : p.slice(1), color : "red" })))
    }
  }
  function moveBySan(san) {
    try { return new Chess(chess.fen()).move(san) } catch (error) { return null }
  }

  function countAnswer(n) {
    if (phase.value != ANSWER || exercise != "count") return
    if (n == record.count) {
      countMarks()
      finish(true, translatePhrase("Yes:") + " " + countText())
      return
    }
    record_(false)
    if (countIsMoves()) {
      // the player finds them, playing each one on the board
      phase.value = FIND
      found = []
      feedback.value = translatePhrase("Not") + " " + n + ". " + translatePhrase("Play each one on the board to find them.") + " " +
                       translatePhrase("Found") + ": 0 / " + record.count
      feedbackClass.value = "ex-bad"
      detail.value = ratingChangeText()
      infoLines.value = [translatePhrase("You play") + " " + colourName(playerColour)]
      availableMoves.value = buildAvailableMoves(chess.moves({ verbose : true }), false)
      setToolbar()
      return
    }
    countMarks()
    finish(false, translatePhrase("Not") + " " + n + ". " + countText())
  }

  function findMove(chosen) {
    const san = chosen.san
    sayAloud(spoken(chosen) + ".")
    showFen(chess.fen())                  // the board takes the move back
    if (record.answer.includes(san) && !found.includes(san)) {
      found.push(san)
      setArrows(found.map((s) => moveBySan(s)).filter(Boolean).map((m) => m.from + "-" + m.to + "-green"))
      setMarks([])
    }
    else if (!record.answer.includes(san))
      setMarks([{ square : chosen.to, color : "red" }])
    feedback.value = (record.answer.includes(san) ? san + " ✓" : san + " ✗") + " · " + translatePhrase("Found") + ": " + found.length + " / " + record.count
    if (found.length == record.count) {
      phase.value = RESULT
      availableMoves.value = []
      feedback.value = translatePhrase("All found:") + " " + countText()
      setToolbar()
    }
  }

  // ---- Show: the answer, counted as wrong
  function showAnswer() {
    if (phase.value == FIND) {
      countMarks()
      phase.value = RESULT
      availableMoves.value = []
      feedback.value = countText()
      setToolbar()
      return
    }
    if (phase.value != ANSWER) return
    if (exercise == "threats")
      finish(false, isNone() ? translatePhrase("Their move threatens nothing: the answer was None.") : threatText() + " " + meetsText(), threatArrows(null))
    else {
      countMarks()
      finish(false, countText())
    }
  }

  // ---- the result: the rating changes once per position (not on Again)
  var lastChange = null
  function record_(right) {
    if (practice || lastChange != null) return
    const before = Math.round(player.r)
    player = rateAnswer(player, record.rating, right)
    saveExerciseRating(exercise, settings.value.mode, player)
    lastChange = Math.round(player.r) - before
    seen.add(record.id)
    addSeen(exercise, record.id)
  }
  function ratingChangeText() {
    if (practice) return translatePhrase("Not rated (again).")
    return translatePhrase("Your rating") + ": " + Math.round(player.r) + " (" + (lastChange >= 0 ? "+" : "") + lastChange + ")"
  }
  function finish(right, text, arrowList = null) {
    record_(right)
    infoLines.value = [translatePhrase("You play") + " " + colourName(playerColour)]     // (the new rating is below)
    phase.value = RESULT
    availableMoves.value = []
    blindPieces(false)
    if (arrowList) setArrows(arrowList)
    feedback.value = (right ? "✓ " : "✗ ") + text
    feedbackClass.value = right ? "ex-good" : "ex-bad"
    detail.value = ratingChangeText()
    lastSpoken = feedback.value
    setToolbar()
  }
  watch(phase, (p) => { if (p == LOADING) lastChange = null })

  function readBoard() {
    if (!chess) return
    sayAloud(positionWords(fenToPosition(chess.fen()), fileWords) + " " + colourName(chess.turn()) + " " + translatePhrase("to move") + ".")
  }

  // ---- what was said
  function exerciseWords(words) {
    const at = words.indexOf("command")
    if (at >= 0) {
      const said = words.slice(at + 1)
      const has = (w) => said.includes(w)
      const n = numberFromWords(said.map((w) => w == "zero" ? "0" : w))
      if (has("explain")) explainTourInitialize()
      else if (has("done")) backToList()
      else if (has("mute")) setMuted(true)
      else if (has("listen")) setMuted(false)
      else if (has("none")) noneAnswer()
      else if (has("show")) showAnswer()
      else if (has("next")) { if (phase.value == RESULT || phase.value == FIND) startPosition() }
      else if (has("again")) { if (phase.value == RESULT && record) startPosition(record) }
      else if (has("repeat")) sayAloud([lastMoveText, question.value, feedback.value].filter(Boolean).join(" "))
      else if (has("read")) readBoard()
      else if (n >= 0 && exercise == "count") countAnswer(n)
      return
    }
    // Count Them: a number alone
    if (exercise == "count" && phase.value == ANSWER) {
      const n = numberFromWords(words.map((w) => w == "zero" ? "0" : w))
      if (n >= 0) countAnswer(n)
      return
    }
    if (phase.value != ANSWER && phase.value != FIND) return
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
    else if (has("none")) nextNoneShare()
    else if (has("threats") || has("threat")) openExercise(EXERCISE_LIST.indexOf("threats"))
    else if (has("count")) openExercise(EXERCISE_LIST.indexOf("count"))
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
    record = null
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
  const BELOW_BOARD = 170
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
.ex-line { font-size: 15px; margin: 2px 0; }
.ex-pieces { font-size: 17px; margin: 8px 0; word-spacing: 2px; line-height: 1.5; }
.ex-numbers { display: flex; justify-content: center; gap: 8px; margin: 10px 0; flex-wrap: wrap; }
.ex-number { width: 48px; height: 48px; font-size: 22px; font-weight: 700; border-radius: 8px; border: 1px solid #888;
             background: var(--ion-color-step-100, #f0f0f0); color: inherit; cursor: pointer; }
.ex-feedback { margin-top: 8px; font-size: 17px; line-height: 1.4; font-weight: 600; }
.ex-detail { margin-top: 6px; font-size: 15px; opacity: 0.9; }
.ex-good { color: #2fb14f; }
.ex-bad { color: #e05252; }
</style>
