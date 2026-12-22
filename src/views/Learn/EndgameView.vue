<template>
  <ion-page id="endgames-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <!-- the kinds of ending, the easiest first, and the history -->
      <div v-show="showState == SHOW_LIST">
        <TopLine :style="styleTopline" :title="listTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="listTopline"/>
        <ion-list id="endgame-list" :style="styleMiddle">
          <ion-item lines="none">
            <ion-label class="eg-settings">{{ settingsLine }}</ion-label>
          </ion-item>
          <!-- the kind, and how many have been tried at this level -->
          <ion-item v-for="(row, i) in listRows" :key="i" button @click="pickRow(i)">
            <ion-label class="eg-row"><div class="eg-name">{{ row.name }} <span v-if="row.tried" class="eg-tried">({{ row.tried }})</span></div></ion-label>
          </ion-item>
        </ion-list>
        <ToolBar :style="styleToolbar" :elements="listToolbar" :trigger="listToolbarTrigger" @toolbar-click="listToolbarClick" />
      </div>

      <!-- Options: engine, skill, level -->
      <div v-if="showState == SHOW_MULTI_OPTIONS">
        <MultiOptions :displayArray="multipleOptionsArray" :wordsSpoken="optionsWordsSpoken" :wordsSpokenTrigger="optionsWordsSpokenTrigger"
                      @item-selected="multiOptionsClick" @toolbar-click="multiOptionsToolbarClick" />
      </div>
      <div v-if="showState == SHOW_SINGLE_OPTION">
        <SingleOption :displayArray="singleOptionArray" :descriptionHeading="singleOptionHeading" :initialSelected="singleOptionSelected"
                      :wordsSpoken="optionsWordsSpoken" :wordsSpokenTrigger="optionsWordsSpokenTrigger"
                      @item-selected="singleOptionClick" @toolbar-click="singleOptionToolbarClick" />
      </div>

      <!-- Endgame History: the games played, the newest first -->
      <div v-show="showState == SHOW_HISTORY">
        <TopLine :style="styleTopline" :title="historyTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="historyTopline"/>
        <ion-list id="endgame-history" :style="styleMiddle">
          <ion-item v-if="!historyRows.length" lines="none"><ion-label>{{ noHistory }}</ion-label></ion-item>
          <ion-item v-for="(row, i) in historyRows" :key="row.id" button @click="openGame(i)">
            <BoardDiagram class="eg-diagram" :fen="row.fen" :side="row.side" />
            <ion-label class="eg-row">
              <div class="eg-name">{{ i + 1 }}. <span :class="row.resultClass">{{ row.mark }}</span> {{ row.name }}</div>
              <div class="eg-results">{{ row.about }}</div>
            </ion-label>
          </ion-item>
        </ion-list>
        <ToolBar :style="styleToolbar" :elements="historyToolbar" :trigger="0" @toolbar-click="explainTourInitialize" />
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
            <!-- the moves, to go back or forward to: always to the player's turn -->
            <div v-if="moveRows.length" class="eg-moves" role="list">
              <span v-for="(row, i) in moveRows" :key="i" class="eg-round" role="listitem">
                <span class="eg-number">{{ row.number }}</span>
                <button type="button" v-for="m in row.moves" :key="m.ply" class="eg-move" :aria-label="m.spoken"
                        :aria-current="m.ply == cursor ? 'step' : undefined"
                        :class="{ 'eg-move-now' : m.ply == cursor, 'eg-move-later' : m.ply > cursor }" @click="goToMove(m.ply)">{{ m.san }}</button>
              </span>
            </div>
            <!-- Show Scores: Stockfish's best four for the position on the board -->
            <div v-if="scoresShown" class="scores-panel">
              <div v-if="explore.thinking.value" class="scores-thinking" role="status">{{ thinkingText }}</div>
              <div v-for="l in explore.lines.value" :key="l.uci" class="scores-move">
                <span class="scores-san">{{ l.known ? "✓ " : "" }}{{ l.san }}</span>
                <span class="scores-score" :class="{ 'scores-plus' : l.white > 0, 'scores-minus' : l.white < 0 }">{{ l.text }}</span>
              </div>
              <div v-if="explore.marked.value" class="scores-note">{{ knownNote }}</div>
              <div class="scores-note">{{ scoresNote }}</div>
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
  //   - the opponent is Stockfish at full strength, as a trial (Dec 22; it was Maia at the
  //     level's rating, which now and then plays a move nobody expects)
  //   - the player's first moves (three, or as many as the position has) are judged: any move
  //     that keeps the result counts, not only the engine's. A move that lets it slip ends
  //     the judging (not managed) and shows the moves that kept it
  //   - after that, solved or not, the player just moves to play on, to the end, or takes
  //     Next (no Play On button). Stockfish keeps watching: a move that crashes the score
  //     is pointed out, and the game goes on
  //   - Hint, on any move: up to six good moves, as arrows. On a judged move the position
  //     counts as not managed
  //   - the player only ever plays their own side; the engine always answers (Henry, Dec 22: no
  //     Explore, where the player moved both sides)
  //   - the buttons: Next, Back, Hint, Show/Hide Scores, Explain. Back takes back the
  //     player's last move with its reply, as far as the start (so no Again button). Scores
  //     are Stockfish's for the board; shown on a judged move, that counts as Hint does
  //   - the first line says the task ("White to win"); once the position is decided, how the
  //     player stands on the board ("White is winning", "even", "losing")
  //   - the moves are listed. Back, or a tap on a move, goes to the player's turn there; the
  //     later moves stay in the list until another is played. Each game is kept
  //     (attemptsData.js endgameAttempts), for a history to come
  //   - the list goes from the easiest kind to the hardest (by how often real players managed
  //     them, and how likely Maia is to find the moves), each with how many were tried at the level, then Any Ending and Endgame History:
  //     the games played, to look through and play on from
  //   - one colour for the session (from the list to Done), picked at random: positions for
  //     the other side are mirrored
  //   - at the end: what the real player did in that game, and how often players at that
  //     level managed these endings (the outcomes idea: what's decided at your level)
  // Quiet, as Exercises: the moves are spoken, and the task and the verdicts, briefly.

  import { IonPage, IonContent, IonList, IonItem, IonLabel } from '@ionic/vue'
  import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
  import { Chess } from 'chess.js'

  import CMChessboard from '@/components/CMChessboard.vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import BoardDiagram from '@/components/BoardDiagram.vue'
  import MultiOptions from '@/components/MultiOptions.vue'
  import SingleOption from '@/components/SingleOption.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { doStartupCheck } from '@/composables/startupCheck.js'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { buildStyleToolbar, buildStyleTopline, availableWidthHeight, buildStyleMiddle,
           calculateChessBoardRect, isScreenPortraitOrientation, scrollElement } from '@/composables/screenSize'
  import { buildWordList, parseGameWordsSaid, processDescribe } from '@/composables/parsePlay.js'
  import { buildAvailableMoves, buildVerbalSan } from '@/composables/blindfoldSupport.js'
  import { fenToPosition, positionWords } from '@/composables/boardRebuild.js'
  import { numberFromWords, wordsForNumber, NUMBER_WORD_LIST } from '@/composables/numberWords.js'
  import { buildWordListFromChoiceList } from '@/composables/wordlistSupport.js'
  import { useExplore } from '@/composables/exploreLines.js'
  import { analyseChances, analyseBestMoves, playPosition, scoutMoves, warmUpStockfish } from '@/composables/stockfishEngine.js'
  import { getMaiaMove, maiaRating, warmUpMaia } from '@/composables/maiaEngine.js'
  import { keepOpenEndgame, closeOpenEndgame, loadAttempts } from '@/composables/attemptsData.js'
  import { FAMILIES, BANDS, loadEndgameIndex, nextEndgame, endgameAsColour, loadEndgameSettings, saveEndgameSettings,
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

  const SHOW_LIST = 0, SHOW_GAME = 1, SHOW_EXPLAINTOUR = 2, SHOW_HISTORY = 3, SHOW_MULTI_OPTIONS = 4, SHOW_SINGLE_OPTION = 5
  const showState = ref(SHOW_LIST)

  // from the easiest to the hardest, so the player works down the list; the history is last
  const CHOICES = ["queen", "pawn", "rook", "minor", "mixed", "complex", "any"]
  const FAMILY_NAMES = { any : "Any Ending", pawn : "Pawn Endings", rook : "Rook Endings", minor : "Bishop and Knight Endings",
                         queen : "Queen Endings", mixed : "Mixed Endings", complex : "Complex Endings" }
  const BAND_NAMES = { novice : "Novice", beginner : "Beginner", intermediate : "Intermediate", advanced : "Advanced",
                       expert : "Expert", master : "Master" }
  const familyName = (f) => translatePhrase(FAMILY_NAMES[f])
  const bandName = (b) => translateEnglishWords(BAND_NAMES[b])
  const listTitle = translatePhrase("Endgame Trainer")
  const historyTitle = translatePhrase("Endgame History")

  // ---- voice
  // (the first word of each name says it: no numbers)
  const LIST_WORDS = "command done explain mute listen scroll up down options level any pawn pawns rook rooks bishop knight " +
                     "queen queens mixed complex endgame history novice beginner intermediate advanced expert master"
  const HISTORY_WORDS = "command done explain mute listen scroll up down game " + NUMBER_WORD_LIST + " forty fifty sixty seventy eighty ninety"
  const GAME_WORDS = buildWordList("computer", languageInUse) +
        " command done explain mute listen hint show hide scores next repeat read back"
  emit("word-list", LIST_WORDS)

  // quiet (App.vue QUIET_SCREENS): the moves, the task and the verdicts
  const sayAloud = (text) => emit('string-to-speak', true, text, true)
  const sayAsOpponent = (text) => emit('string-to-speak', false, text, true)   // the opponent's voice

  // ---- the list
  const settings = ref(loadEndgameSettings())
  const band = ref("intermediate")           // (the level in play: the chosen one, or the puzzle rating's)
  const listRows = ref([])
  const settingsLine = ref("")
  var index = null
  function percent(x) { return Math.round(100 * x) + "%" }
  const ENGINE_NAMES = { stockfish : "Stockfish", maia : "Maia" }
  function buildList() {
    const results = loadEndgameResults()
    const tried = (f) => (results[f + "." + band.value] || { tried : 0 }).tried
    listRows.value = [...CHOICES.map((f) => ({ name : familyName(f),
                                               tried : f == "any" ? FAMILIES.reduce((sum, g) => sum + tried(g), 0) : tried(f) })),
                      { name : historyTitle, tried : 0 }]
    settingsLine.value = translatePhrase("Level") + ": " + bandName(band.value) + " · " + translatePhrase("Opponent is") + ": " +
                         ENGINE_NAMES[settings.value.engine] + " " + translatePhrase("at Skill") + " " + settings.value.skill
  }
  function pickRow(i) {
    if (i < CHOICES.length) openFamily(i)
    else showHistory()
  }
  const listToolbar = ref([])
  const listToolbarTrigger = ref(0)
  const L_OPTIONS = 0, L_EXPLAIN = 1
  function setListToolbar() {
    listToolbar.value = [
      { index : L_OPTIONS, label : translateEnglishWords("Options"), disabled : false },
      { index : L_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false }]
    listToolbarTrigger.value++
  }
  function changeSettings(changes) {
    settings.value = { ...settings.value, ...changes }
    saveEndgameSettings(settings.value)
    buildList()
  }
  function setBand(b) {
    band.value = b
    changeSettings({ band : b })
  }
  function listToolbarClick(i) {
    if (i == L_OPTIONS) showOptions()
    else if (i == L_EXPLAIN) explainTourInitialize()
  }
  function showList() {
    showState.value = SHOW_LIST
    buildList()
    emit("word-list", LIST_WORDS)
  }

  // ---- Options, the Verbal Chess way: the options, then a list for the one chosen
  const multipleOptionsArray = ref([])
  const singleOptionArray = ref([])
  const singleOptionHeading = ref("")
  const singleOptionSelected = ref("")
  const optionsWordsSpoken = ref("")
  const optionsWordsSpokenTrigger = ref(0)
  var singleOptionFor = 0
  const STRONGEST = 20
  function optionChoices() {
    const skills = Array.from({ length : STRONGEST + 1 }, (_, i) => i)
    const maia = settings.value.engine == "maia"
    // (Stockfish's ratings as in Play the Engine)
    const skillName = (n) => translatePhrase("Skill") + " " + n + " (" +
      (maia ? maiaRating(n) : n == STRONGEST ? translatePhrase("Maximum") : 1350 + 80 * n) + ")"
    return [
      { heading : translateEnglishWords("Engine"), headingWords : "engine", key : "engine", values : ["stockfish", "maia"],
        display : ["1 : Stockfish", "2 : Maia"], displayWords : ["one", "two maia"], currentString : ENGINE_NAMES[settings.value.engine] },
      { heading : translatePhrase("Skill"), headingWords : "skill", key : "skill", values : skills,
        display : skills.map(skillName), displayWords : skills.map((n) => "skill " + (n ? wordsForNumber(n) : "zero")),
        currentString : skillName(settings.value.skill) },
      { heading : translatePhrase("Level"), headingWords : "level", key : "band", values : BANDS,
        display : BANDS.map(bandName), displayWords : BANDS, currentString : bandName(band.value) },
    ].map((option, index) => ({ ...option, index }))
  }
  function showOptions() {
    multipleOptionsArray.value = optionChoices()
    emit("word-list", buildWordListFromChoiceList(multipleOptionsArray.value.map((o) => o.headingWords)))
    showState.value = SHOW_MULTI_OPTIONS
  }
  function multiOptionsClick(i) {
    singleOptionFor = i
    const option = optionChoices()[i]
    singleOptionHeading.value = option.heading
    singleOptionArray.value = option.values.map((value, n) => ({ index : n, name : option.display[n], words : option.displayWords[n],
                                                                 id : value, radio : "" + value }))
    singleOptionSelected.value = "" + (option.key == "band" ? band.value : settings.value[option.key])
    emit("word-list", buildWordListFromChoiceList(option.displayWords))
    showState.value = SHOW_SINGLE_OPTION
  }
  function singleOptionClick(n) {
    const option = optionChoices()[singleOptionFor]
    singleOptionSelected.value = "" + option.values[n]
    if (option.key == "band") setBand(option.values[n])
    else changeSettings({ [option.key] : option.values[n] })
  }
  function optionsToolbarClick(selected) {
    if (selected == "mute" || selected == "listen") setMuted(selected == "mute")
    else if (selected == "explain") explainTourInitialize()
  }
  function multiOptionsToolbarClick(selected) {
    if (selected == "done") { showList(); nextTick(updateWidthHeights) }
    else optionsToolbarClick(selected)
  }
  function singleOptionToolbarClick(selected) {
    if (selected == "done") showOptions()
    else optionsToolbarClick(selected)
  }

  // ---- Endgame History
  const historyRows = ref([])
  const historyToolbar = [{ index : 0, label : translateEnglishWords("Explain"), disabled : false }]
  const noHistory = translatePhrase("No endgames played yet.")
  var games = []                       // attemptsData.js endgameAttempts, the newest first
  var reviewing = -1                   // the one on the board, or -1
  const whenText = (at) => new Date(at).toLocaleString(languageInUse, { month : "short", day : "numeric", hour : "numeric", minute : "2-digit" })
  function resultOf(g) {
    if (g.managed) return translatePhrase("Solved")
    if (g.managed == null) return translatePhrase("Not finished")
    const why = g.slip || (g.help == "hint" ? translateEnglishWords("Hint") : g.help == "scores" ? translateEnglishWords("Scores") : "")
    return translatePhrase("Not solved") + (why ? " (" + why + ")" : "")
  }
  function buildHistory() {
    games = loadAttempts("endgameAttempts")
    historyRows.value = games.map((g) => ({
      id : g.id, fen : g.fen, side : g.color, name : familyName(g.family) + " · " + bandName(g.band),
      mark : g.managed ? "✓" : g.managed == null ? "–" : "✗",
      resultClass : g.managed ? "eg-good" : g.managed == null ? "" : "eg-bad",
      about : [translatePhrase(TASKS[g.color][g.task]), resultOf(g),
               translateEnglishWords("Moves") + ": " + Math.ceil(g.moves.length / 2), whenText(g.at)].join(" · ") }))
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
  // a game played before, at its first position with its moves in the list. The player can
  // step through it, or play on from anywhere; none of that is counted or kept
  function openGame(i) {
    const g = games[i]
    if (!g) return
    clearBoard()
    reviewing = i
    judging = false
    counted = true
    attempt = { review : true }
    record = { ...g, id : g.position, keep : g.keep || [], line : g.line || [] }
    gameTitle.value = historyTitle
    if (showState.value != SHOW_GAME) enterGame()
    layPosition()
    const replay = new Chess(record.fen)
    const list = []
    for (const san of g.moves) {
      let m = null
      try { m = replay.move(san) } catch (error) { break }
      list.push({ san : m.san, uci : uciOf(m), spoken : spoken(m) })
    }
    gameMoves.value = list
    if (record.success != null) showDetails()
    lastSaid = taskText.value + "."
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
  const gameMoves = ref([])            // { san, uci, spoken }: the game, the moves gone back over included
  const cursor = ref(0)                // how many of them are on the board
  var attempt = null                   // what's kept of it (attemptsData.js)
  var history = []                     // the positions so far, for Maia (it plays more like a person when it sees them)
  var playerColour = "w"
  var sessionColour = "w"              // the player's colour in every position until Done
  var turn = 0                         // the player's judged turns done
  var judging = true                   // still judging the player's moves
  var counted = false                  // this position's result is in the player's results
  var lastSaid = ""
  var lastMove = null
  var solvedToTell = false             // solved, and said after the opponent's reply
  var markTimer = null               // the green or red square goes
  var toldNext = false                 // what comes after solving one has been said, this visit
  const LOADING = 0, PLAYING = 1, THINKING = 2, RESULT = 3
  const phase = ref(LOADING)
  var moveCheck = 0                    // the latest check of a move by Stockfish; an older one is dropped
  var checkedFens = []                 // the positions record.keep's lists are for, in order
  const scoresShown = ref(false)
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
  // a hint's arrows go after a second, or two when there are three or more to take in
  // (Henry, Dec 21 and 22); the others stay
  const HINT_ARROWS_MS = 1000, MANY_ARROWS = 3
  var hintArrowsTimer = null
  function flashArrows(list) {
    setArrows(list)
    hintArrowsTimer = setTimeout(() => setArrows([]), HINT_ARROWS_MS * (list.length >= MANY_ARROWS ? 2 : 1) + 50)
  }
  function setArrows(list) {
    clearTimeout(hintArrowsTimer)
    hintArrowsTimer = null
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
  const T_BACK = 0, T_NEXT = 1, T_HINT = 2, T_SCORES = 3, T_EXPLAIN = 4
  function setToolbar() {
    const playing = phase.value == PLAYING
    toolbarElements.value = [
      { index : T_NEXT, label : translateEnglishWords("Next"), disabled : reviewing >= 0 && reviewing >= games.length - 1 },
      { index : T_BACK, label : translateEnglishWords("Back"), disabled : !canGoBack() },
      { index : T_HINT, label : translateEnglishWords("Hint"), disabled : !playing },
      { index : T_SCORES, label : scoresShown.value ? translatePhrase("Hide Scores") : translatePhrase("Show Scores"),
        disabled : !playing && !scoresShown.value },
      { index : T_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false }]
    toolbarTrigger.value++
  }
  function toolbarClick(i) {
    switch (i) {
      case T_BACK : goBack(); break
      case T_NEXT : nextPosition(); break
      case T_HINT : hint(); break
      case T_SCORES : showScores(!scoresShown.value); break
      case T_EXPLAIN : explainTourInitialize(); break
    }
  }

  function openFamily(i) {
    family = CHOICES[i]
    if (!family) return
    gameTitle.value = familyName(family)
    sessionColour = Math.random() < 0.5 ? "w" : "b"
    seen = loadEndgameSeen()
    saveEndgameSettings(settings.value)    // (with the opponent, so it's there to see)
    enterGame()
    startPosition()
  }
  function enterGame() {
    showState.value = SHOW_GAME
    emit("word-list", GAME_WORDS)
    warmUpStockfish()                  // (it checks the moves that aren't in a position's list)
    if (settings.value.engine == "maia")
      warmUpMaia()                     // (its first download is about 35 MB: started now, not at the first reply)
    nextTick(updateWidthHeights)
  }
  // Next: another position, or the next game of the history
  function nextPosition() {
    if (reviewing >= 0) openGame(reviewing + 1)
    else startPosition()
  }

  var starts = 0
  // the first line: the task, then how the player stands
  const TASKS = { w : { win : "White to win", hold : "White to draw" }, b : { win : "Black to win", hold : "Black to draw" } }
  const STANDINGS = { w : ["White is losing", "White is even", "White is winning"], b : ["Black is losing", "Black is even", "Black is winning"] }
  var standing = 1                     // lost, drawn, won (standingOf)
  var standingTimer = null
  function setTask() {
    taskText.value = translatePhrase(judging ? TASKS[playerColour][record.task] : STANDINGS[playerColour][standing])
  }
  // At a checked position, and right after a move known to keep the result, the task's result
  // stands (it was searched in more depth). Elsewhere it's what the scout finds, and until
  // then what it was
  function followStanding() {
    clearInterval(standingTimer)
    if (judging) { setTask(); return }
    const taskStanding = record.task == "win" ? 2 : 1
    const before = checkedFens.indexOf(history[cursor.value - 2])
    const known = keepHere() || (before >= 0 && record.keep[before].includes(gameMoves.value[cursor.value - 2].uci))
    if (known) standing = taskStanding
    setTask()
    if (keepHere() || !scout) return
    const mine = scout
    standingTimer = setInterval(() => {
      if (scout != mine || phase.value != PLAYING) { clearInterval(standingTimer); return }
      const best = scoutedMoves(1)[0]
      if (best) {
        standing = known ? Math.max(taskStanding, standingOf(best)) : standingOf(best)
        setTask()
      }
      if (mine.done) clearInterval(standingTimer)
    }, 150)
  }

  // everything about the position before goes
  function clearBoard() {
    leavePosition()
    starts++                             // (one still loading is dropped)
    reviewing = -1
    explore.stop()
    scoresShown.value = false            // (shown, they'd give the new one away)
    chess = null
    moveCheck++
    replies++
    stopScout()
    clearTimeout(markTimer)
    clearInterval(standingTimer)
    solvedToTell = false
    gameMoves.value = []
    cursor.value = 0
    phase.value = LOADING
    counted = false
    over = false
    turn = 0
    judging = true
    feedback.value = ""
    feedbackClass.value = ""
    detailLines.value = []
    taskText.value = ""
    progressText.value = ""
    availableMoves.value = []
    setArrows([])
    setMarks([])
    setToolbar()
  }
  async function startPosition() {
    clearBoard()
    feedback.value = translatePhrase("Loading") + "..."
    let next = null
    const thisStart = starts
    try {
      next = await nextEndgame(family, band.value, seen)
    }
    catch (error) {
      if (thisStart != starts) return
      feedback.value = navigator.onLine ? translatePhrase("The endgames could not be loaded.")
                                        : translatePhrase("These endgames aren't on this device yet. Connect to the internet to download them.")
      return
    }
    if (thisStart != starts) return      // (Next again, or Done, while it loaded)
    if (!next) {
      feedback.value = translatePhrase("No positions are left at this level.")
      return
    }
    record = endgameAsColour(next, sessionColour)
    attempt = { managed : null, help : null, slip : null, checked : null, end : null }
    layPosition()
    lastSaid = taskText.value + "."
    sayAloud(lastSaid)
  }
  // the record's first position on the board
  function layPosition() {
    // (a pawn always becomes a queen here, so the lists don't offer anything else)
    record = { ...record, keep : record.keep.map((moves) => moves.filter((u) => !u[4] || u[4] == "q")) }
    chess = new Chess(record.fen)
    history = [record.fen]
    checkedFens = [record.fen]
    const line = new Chess(record.fen)
    for (let t = 1; t < record.keep.length; t++) {
      try { for (const u of record.line.slice(2 * t - 2, 2 * t)) line.move({ from : u.slice(0, 2), to : u.slice(2, 4), promotion : u[4] }) }
      catch (error) { break }
      checkedFens.push(line.fen())
    }
    playerColour = chess.turn()
    orientation.value = playerColour == "w" ? "white" : "black"
    heading.value = familyName(record.family) + " · " + bandName(record.band)
    standing = record.task == "win" ? 2 : 1
    setTask()
    feedback.value = ""
    setProgress()
    showFen(record.fen)
    playersTurn()
  }
  // the moves known to keep the result in the position on the board, or null if it isn't one
  // of the checked ones (Back can return to any of them)
  const checkedTurn = () => checkedFens.indexOf(chess.fen())
  const keepHere = () => record.keep[checkedTurn()] || null
  function setProgress() {
    const total = record.keep.length
    progressText.value = judging ? translatePhrase("Checked moves") + ": " + turn + " / " + total
                       : reviewing >= 0 ? resultOf(games[reviewing]) + " · " + whenText(games[reviewing].at) : ""
  }

  // a move: on the board, or said. Either way it's announced in the player's voice (Henry,
  // Dec 21), so the game can be followed without looking at the screen
  function boardMove(i, said = false) {
    if (phase.value != PLAYING || i == null || i < 0 || i >= availableMoves.value.length) return
    const chosen = availableMoves.value[i].chessJS
    const uci = uciOf(chosen)
    if (judging && !(keepHere() || []).includes(uci)) {
      checkMove(chosen, said)
      return
    }
    acceptMove(chosen, said)
  }

  // A move that isn't in the position's list. The tablebase's lists are complete, so it lets
  // the result slip. Stockfish's aren't: the harvest looked at its five best moves only, and
  // left out moves a little under its mark. So Stockfish looks at the position after the
  // move, and only a move that more likely than not gives the result away is a slip.
  // It has usually looked already, while the player was thinking (the scout): then the verdict
  // comes at once (Henry, Dec 21). It takes the 0.6 seconds only when that isn't clear yet.
  const CHECK_MS = 600, KEEPS = 0.5, LISTED = 5
  const SCOUT_DEPTH = 10, CLEAR = 0.2  // deep enough; and over 80% or under 20% is clear
  var scout = null
  const playable = () => chess.moves({ verbose : true }).filter((m) => !m.promotion || m.promotion == "q").length
  function startScout() {
    stopScout()
    if (judging && record.judge == "tb") return    // (its lists are complete)
    // (with the scores shown, they need the engine too: a shorter look)
    scout = scoresShown.value ? scoutMoves(chess.fen(), playable(), 1000) : scoutMoves(chess.fen(), playable())
  }
  function stopScout() {
    if (scout) scout.stop()
    scout = null
  }
  const scouted = (uci) => {
    const found = scout && scout.fen == chess.fen() ? scout.moves[uci] : null
    return found && found.depth >= SCOUT_DEPTH ? found : null
  }
  // the scout's moves, best first; [] when it hasn't looked deep enough yet at enough of them
  function scoutedMoves(needed) {
    if (!scout || scout.fen != chess.fen()) return []
    const list = Object.keys(scout.moves).map((uci) => ({ uci, ...scout.moves[uci] })).filter((m) => m.depth >= SCOUT_DEPTH)
                       .sort((a, b) => (scoreOf(b) - scoreOf(a)) || (b.depth - a.depth) || (a.rank - b.rank))
    return list.length >= Math.min(needed, playable()) ? list : []
  }
  const listIsFull = () => record.judge != "tb" && (keepHere() || []).length == LISTED && chess.moves().length > LISTED
  async function checkMove(chosen, said) {
    if (record.judge == "tb") {
      slipped(chosen)
      return
    }
    const looked = scouted(uciOf(chosen))
    if (looked) {
      const chance = record.task == "win" ? looked.win : 1 - looked.loss
      if (chance >= 1 - CLEAR) { acceptMove(chosen, said); return }
      if (chance <= CLEAR) { slipped(chosen); return }
    }
    stopScout()
    explore.stop()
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
    moveCheck++                          // (a hint still being worked out is for the position before)
    setArrows([])
    explore.stop()
    const watched = judging ? null : watchMove(chosen)
    stopScout()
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
        markSquare(chosen.to, "green")
      }
      feedback.value = "✓ " + chosen.san
      feedbackClass.value = "eg-good"
      setProgress()
    }
    else {
      feedback.value = ""
      detailLines.value = []
    }
    if (gameOver()) return
    opponentMove(watched)
  }

  // ---- playing on: Stockfish compares the player's chances before and after each move, and
  // a move is pointed out when they crash: a win becomes a draw or worse, or a draw is lost
  const CRASH = 0.2
  const standingOf = (c) => c.win >= 0.5 ? 2 : c.loss >= 0.5 ? 0 : 1        // won, drawn, lost
  const scoreOf = (c) => c.win + c.draw / 2
  // resolves to { standing, text } when the move spoils it, or null if it's fine (or can't be told)
  async function watchMove(chosen) {
    const fen = chess.fen()
    // at the checked position its own list knows best: it was searched in more depth
    const checked = keepHere()
    if (checked && checked.includes(uciOf(chosen))) { stopScout(); return null }
    const best = checked ? (record.task == "win" ? { win : 1, draw : 0, loss : 0 } : { win : 0, draw : 1, loss : 0 })
                         : scoutedMoves(1)[0]
    const looked = scouted(uciOf(chosen))
    stopScout()
    const after = new Chess(fen)
    after.move({ from : chosen.from, to : chosen.to, promotion : chosen.promotion })
    if (after.isGameOver()) return null    // (the end says it)
    const verdict = (was, now) => (standingOf(now) >= standingOf(was) || scoreOf(was) - scoreOf(now) < CRASH) ? null
      : { standing : standingOf(now), text : standingOf(now) == 1 ? translatePhrase("Now a draw.") : translatePhrase("Now losing.") }
    // seen already, and clear: at once
    if (best && looked) {
      if (scoreOf(best) - scoreOf(looked) < CRASH / 2) return null
      const chance = standingOf(best) == 2 ? looked.win : 1 - looked.loss
      if (chance <= CLEAR || chance >= 1 - CLEAR) return verdict(best, looked)
    }
    const thisRecord = record
    try {
      const wanted = () => record == thisRecord
      const theirs = await analyseChances(after.fen(), CHECK_MS, wanted)
      const was = best || await analyseChances(fen, CHECK_MS, wanted)
      return was && theirs ? verdict(was, { win : theirs.loss, draw : theirs.draw, loss : theirs.win }) : null
    }
    catch (error) { return null }
  }
  // the square goes green (solved) or red (a move that crashes the score) for two seconds
  const MARK_MS = 2000
  function markSquare(square, color) {
    clearTimeout(markTimer)
    setMarks([{ square, color }])
    // (only this square: the player may have picked up the next piece)
    markTimer = setTimeout(() => { squareMarks.value = [{ square, color : "ignore" }] }, MARK_MS)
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
    lastMove = chosen
    gameMoves.value = [...gameMoves.value.slice(0, cursor.value), { san : chosen.san, uci : uciOf(chosen), spoken : spoken(chosen) }]
    cursor.value++
    attempt.end = null
    chess.move({ from : chosen.from, to : chosen.to, promotion : chosen.promotion })
    history.push(chess.fen())
    if (animate) {
      animateFen.value = [before, chess.fen()]
      setTimeout(() => showFen(chess.fen()), 250)
    }
    else
      showFen(chess.fen())               // (castling's rook, a promoted piece)
    availableMoves.value = []
    keepGame()
  }

  // the list, two moves a round, numbered as in the game it comes from
  const moveRows = computed(() => {
    if (!gameMoves.value.length || !record) return []
    const parts = record.fen.split(" ")
    let number = parseInt(parts[5]) || 1
    const rows = []
    gameMoves.value.forEach((m, i) => {
      const white = (parts[1] == "w") == (i % 2 == 0)
      if (white || i == 0) rows.push({ number : number + (white ? "." : "..."), moves : [] })
      rows[rows.length - 1].moves.push({ ...m, ply : i + 1 })
      if (!white) number++
    })
    return rows
  })
  // kept on the device as it goes, once the player has done something
  function keepGame() {
    if (!record || !attempt || attempt.review || (!gameMoves.value.length && attempt.managed == null)) return
    keepOpenEndgame({ position : record.id, fen : record.fen, task : record.task, family : record.family, band : record.band,
                      judge : record.judge, color : playerColour, keep : record.keep, line : record.line,
                      elo : record.elo, opp : record.opp, success : record.success, ...attempt, moves : gameMoves.value.map((m) => m.san),
                      engine : settings.value.engine, skill : settings.value.skill })
  }
  function leavePosition() {
    closeOpenEndgame()
    attempt = null
  }

  // the keeping moves, ending in "..." when there may be more than the five listed
  const sanList = (moves) => moves.map((m) => m.san).join(", ") + (listIsFull() ? ", ..." : ".")

  // a move that lets the result slip: the judging ends (not managed); the board goes back,
  // with the move played (yellow) and the moves that kept it (blue)
  function slipped(chosen) {
    judging = false
    attempt.slip = chosen.san
    count(false)
    const keeping = (keepHere() || []).map((u) => moveFrom(chess.fen(), u)).filter(Boolean)
    showFen(chess.fen())
    setArrows([arrow(chosen, "yellow"), ...keeping.slice(0, HINTS).map((m) => arrow(m, "blue"))])
    const verdict = record.task == "win" ? translatePhrase("lets the win slip.") : translatePhrase("loses the draw.")
    feedback.value = "✗ " + chosen.san + " " + verdict + " " + translatePhrase("Moves that kept it") + ": " +
                     sanList(keeping) + " " + translatePhrase("Play it out, or Next.")
    feedbackClass.value = "eg-bad"
    sayAloud(spoken(chosen) + " " + verdict + (toldNext ? "" : " " + translatePhrase("Play it out, or Next.")))
    toldNext = true
    setProgress()
    showDetails()
    playersTurn()
  }
  // Hint: up to six good moves here, as arrows (the first three are also said). On a judged
  // move the position counts as not managed; the player plays on either way
  const HINTS = 6, HINTS_SAID = 3
  // help on a judged move: the position counts as not managed. True if it was one
  function giveAway(help) {
    if (!judging) return false
    judging = false
    attempt.help = help
    count(false)
    setProgress()
    followStanding()
    return true
  }
  async function hint() {
    if (phase.value != PLAYING) return
    hintUsed = giveAway("hint") ? translatePhrase("Hint used: not solved.") + " " : ""
    const thisHint = ++moveCheck
    const fen = chess.fen()
    let good, more
    const keep = keepHere()
    if (keep) {                          // the position's own list, the best line's move first
      const best = (record.line || [])[2 * checkedTurn()]
      const list = [...keep.filter((u) => u == best), ...keep.filter((u) => u != best)]
      good = list.slice(0, HINTS)
      more = list.length > HINTS || listIsFull()
    }
    else {
      let moves = scoutedMoves(HINTS)
      const search = !moves.length
      if (search) {
        stopScout()
        explore.stop()
        feedback.value = hintUsed + thinkingText
        feedbackClass.value = ""
      }
      if (search) try { moves = await analyseBestMoves(fen, HINTS, 1000, () => moveCheck == thisHint) } catch (error) { moves = [] }
      if (moveCheck != thisHint || phase.value != PLAYING) return
      if (search) updateScores()
      // as good as the best one: the same result, and near its score. When lost, only the best
      const best = moves[0]
      good = moves.filter((m, i) => i == 0 || (standingOf(best) > 0 && standingOf(m) == standingOf(best) &&
                                               scoreOf(best) - scoreOf(m) < CRASH)).slice(0, HINTS).map((m) => m.uci)
      more = good.length == HINTS && chess.moves().length > HINTS
    }
    const list = good.map((u) => moveFrom(fen, u)).filter(Boolean)
    if (!list.length) { feedback.value = hintUsed; return }
    flashArrows(list.map((m) => arrow(m, "blue")))
    const goodMoves = translatePhrase("Good moves") + ": "
    feedback.value = hintUsed + goodMoves + list.map((m) => m.san).join(", ") + (more ? ", ..." : ".")
    feedbackClass.value = ""
    sayAloud(hintUsed + goodMoves + list.slice(0, HINTS_SAID).map(spoken).join(", ") + ".")
  }
  var hintUsed = ""

  // the opponent's reply: Stockfish or Maia (settings: engine and skill)
  const REPLY_MS = 800
  var replies = 0                      // (also raised to drop a reply still being thought about)
  async function opponentMove(watched = null) {
    phase.value = THINKING
    setToolbar()
    const thisRecord = record
    const started = Date.now()
    const thisReply = ++replies
    // a move that crashes the score is pointed out as soon as it's known, before the reply
    const played = lastMove
    const warned = Promise.resolve(watched).then((crashed) => {
      if (!crashed || thisReply != replies || record != thisRecord || phase.value != THINKING) return
      standing = crashed.standing
      setTask()
      feedback.value = "✗ " + played.san + ": " + crashed.text
      feedbackClass.value = "eg-bad"
      markSquare(played.to, "red")
      sayAloud(crashed.text)                  // (the move itself has just been said)
    })
    let uci = ""
    // while the moves are checked, the opponent plays the best line's reply: the keeping
    // moves of the next check are for that position
    const reply = judging ? (record.line || [])[2 * turn - 1] : ""
    if (reply && moveFrom(chess.fen(), reply)) uci = reply
    else try {
      if (settings.value.engine == "maia")
        uci = await getMaiaMove(chess.fen(), maiaRating(settings.value.skill), history.slice(0, -1))
      else
        uci = (await playPosition(chess.fen(), settings.value.skill, REPLY_MS)).move
    }
    catch (error) {
      uci = ""
    }
    // the player's move is seen to finish first
    await new Promise((resolve) => setTimeout(resolve, Math.max(0, REPLY_MS - (Date.now() - started))))
    if (thisReply != replies || record != thisRecord || phase.value != THINKING) return
    await warned
    if (thisReply != replies || record != thisRecord || phase.value != THINKING) return
    let move = uci ? moveFrom(chess.fen(), uci) : null
    // the opponent takes a queen too, unless that's stalemate (or the knight has a point)
    if (move && (move.promotion == "r" || move.promotion == "b")) {
      const queen = moveFrom(chess.fen(), uci.slice(0, 4) + "q")
      const after = new Chess(chess.fen())
      after.move(queen)
      if (!after.isStalemate()) move = queen
    }
    if (!move) {
      const solved = solvedToTell          // (solved all the same)
      tellSolved()
      const noReply = translatePhrase("The opponent couldn't move. Check your connection, then go Back and try again.")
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
    playersTurn()
  }
  function playersTurn() {
    phase.value = PLAYING
    availableMoves.value = buildAvailableMoves(chess.moves({ verbose : true }), false)
    setToolbar()
    startScout()
    updateScores()
    followStanding()
  }

  // Back: the player's last move and the reply to it, as many times as the player likes. On
  // the judged moves the check goes back with it: the move was right, so nothing is lost
  const canGoBack = () => phase.value != LOADING && !!chess && cursor.value > 0
  function goBack() {
    if (!canGoBack()) return
    // (a move still being checked isn't on the board yet: only the check is dropped)
    const checking = phase.value == THINKING && chess.turn() == playerColour
    goTo(checking ? cursor.value : Math.max(0, cursor.value - (chess.turn() == playerColour ? 2 : 1)))
  }
  // a tap in the list: the player's turn after that move and its reply
  function goToMove(ply) {
    if (phase.value == LOADING || !chess) return
    goTo(ply % 2 == 1 && ply < gameMoves.value.length ? ply + 1 : ply)
  }
  function goTo(ply) {
    replies++                            // (a reply on its way, or a move being checked, is dropped)
    moveCheck++
    stopScout()
    explore.stop()
    clearTimeout(markTimer)
    chess = new Chess(record.fen)
    history = [record.fen]
    for (const m of gameMoves.value.slice(0, ply)) {
      lastMove = chess.move({ from : m.uci.slice(0, 2), to : m.uci.slice(2, 4), promotion : m.uci[4] })
      history.push(chess.fen())
    }
    cursor.value = ply
    if (judging) turn = Math.floor(ply / 2)
    over = false
    feedback.value = ""
    feedbackClass.value = ""
    detailLines.value = []
    setArrows([])
    setMarks([])
    setProgress()
    showFen(chess.fen())
    if (gameOver()) return
    if (chess.turn() == playerColour) playersTurn()
    else opponentMove()                  // (the reply never came: it was gone back from, or offline)
  }

  // the game's end: mate, stalemate or a draw by the rules
  function gameOver() {
    if (!chess.isGameOver()) return false
    over = true
    solvedToTell = false                 // (the end says it all)
    clearInterval(standingTimer)
    taskText.value = ""
    attempt.end = chess.isCheckmate() ? "mate" : "draw"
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
    keepGame()
    toResult()
    return true
  }

  function count(managed) {
    if (counted) return
    counted = true
    attempt.managed = managed
    attempt.checked = gameMoves.value.slice(0, cursor.value).map((m) => m.san)
    keepGame()
    addEndgameResult(record.family, record.band, managed)
    seen.add(record.id)
    addEndgameSeen(record.id)
  }

  // the result: what the real player did, and how often players at this level manage these
  function toResult() {
    phase.value = RESULT
    availableMoves.value = []
    explore.stop()
    setProgress()
    showDetails()
    setToolbar()
  }
  function showDetails() {
    const real = record.task == "win"
      ? (record.success ? translatePhrase("In the real game, the player won it.") : translatePhrase("In the real game, the player didn't win it."))
      : (record.success ? translatePhrase("In the real game, the player held it.") : translatePhrase("In the real game, the player lost it."))
    const lines = [real + " (" + record.elo + " - " + record.opp + ", lichess.org/" + record.id.split("-")[0] + ")"]
    const entry = index ? (((index.families[record.family] || {}).bands || {})[record.band]) : null
    if (entry)
      lines.push(translatePhrase("Players manage") + " " + percent(entry.success) + " " +
                 translatePhrase("of these endings."))
    lines.push(record.judge == "tb" ? translatePhrase("Judged by the tablebase: exact.") : translatePhrase("Judged by Stockfish."))
    detailLines.value = lines
  }

  // ---- Show Scores: Stockfish's best four for the position on the board, whenever it's the
  // player's turn, thinking on for a while. For looking at only
  const explore = useExplore({ keepThinking : true })
  // the moves that keep the result here were checked ahead of time, by a longer search than
  // the one on the device, or the tablebase: a deep win can look level to it
  const knownNote = ref("")
  const thinkingText = translatePhrase("Stockfish is thinking") + "..."
  const scoresNote = translatePhrase("Scores are for White: + White is better, - Black is better.")
  function updateScores() {
    if (!scoresShown.value || phase.value != PLAYING) return
    knownNote.value = "✓ " + (record.task == "win" ? translatePhrase("Keeps the win (checked ahead of time, in more depth).") : translatePhrase("Keeps the draw (checked ahead of time, in more depth)."))
    const keep = keepHere()
    explore.start(chess.fen(), keep ? { fen : chess.fen(), moves : keep } : null)
  }
  function showScores(show) {
    if (show == scoresShown.value || (show && phase.value != PLAYING)) return
    scoresShown.value = show
    if (show) {
      if (giveAway("scores")) {
        feedback.value = translatePhrase("Scores shown: not solved.")
        feedbackClass.value = ""
        sayAloud(feedback.value)
      }
      if (scout) scout.stop()            // (what it has found so far is kept)
      updateScores()
    }
    else
      explore.stop()
    setToolbar()
  }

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
      if (has("scores") || has("hide")) { showScores(has("hide") ? false : has("show") ? true : !scoresShown.value); return }
      if (has("hint") || has("show")) { hint(); return }
      if (has("next")) { if (phase.value != LOADING && !toolbarElements.value.find((e) => e.index == T_NEXT).disabled) nextPosition(); return }
      if (has("repeat")) { sayAloud([lastSaid, taskText.value, feedback.value].filter(Boolean).join(" ")); return }
      if (has("read")) { readBoard(); return }
      if (has("back")) { goBack(); return }
    }
    if (phase.value != PLAYING) return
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
    const familySaid = said.map((w) => SAID_FAMILY[w]).find(Boolean)
    const bandSaid = BANDS.find(has)
    if (has("scroll")) scrollElement("endgame-list", has("up") ? "up" : "down")
    else if (has("explain")) explainTourInitialize()
    else if (has("done")) emit("where-next", "/learnmenu")
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
    else if (bandSaid) setBand(bandSaid)
    else if (has("options")) showOptions()
    else if (has("level")) multiOptionsClick(2)
    else if (has("endgame") || has("history")) showHistory()
    else if (familySaid) openFamily(CHOICES.indexOf(familySaid))
  }
  // "command game five", or just the number
  function historyWords(words) {
    const at = words.indexOf("command")
    if (at < 0) return
    const said = words.slice(at + 1)
    const has = (w) => said.includes(w)
    const n = numberFromWords(said)
    if (has("scroll")) scrollElement("endgame-history", has("up") ? "up" : "down")
    else if (has("explain")) explainTourInitialize()
    else if (has("done")) showList()
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
    else if (n >= 1 && n <= games.length) openGame(n - 1)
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
    else gameWords(words)
  })

  function backToList() {
    const from = reviewing
    clearBoard()
    record = null
    if (from >= 0) showHistory()
    else showList()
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

  // a game the app was closed on
  closeOpenEndgame()
  onBeforeUnmount(leavePosition)

  // ---- explanation page
  const explainTourWordsSpoken = ref("")
  const explainTourWordsSpokenTrigger = ref(0)
  const explainTourScreen = ref("")
  var explainReturnTo = SHOW_LIST
  function explainTourInitialize() {
    explainReturnTo = showState.value
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = explainReturnTo == SHOW_MULTI_OPTIONS ? "options_multiple" :
                              explainReturnTo == SHOW_SINGLE_OPTION ? "options_single" : "endgames"
    emit("word-list", connectionStore.getExplainTourWords)
  }
  function explainTourToolbarClick(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "done") {
      if (explainReturnTo == SHOW_MULTI_OPTIONS) { showOptions(); return }
      if (explainReturnTo == SHOW_SINGLE_OPTION) { multiOptionsClick(singleOptionFor); return }
      showState.value = explainReturnTo
      emit("word-list", explainReturnTo == SHOW_LIST ? LIST_WORDS : explainReturnTo == SHOW_HISTORY ? HISTORY_WORDS : GAME_WORDS)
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
    try { index = await loadEndgameIndex() } catch (error) {}     // (how often real players manage them)
  }))
  doStartupCheck(false, () => updateWidthHeights())
</script>

<style scoped>
.eg-row { white-space: normal; }
.eg-name { font-size: 18px; font-weight: 600; }
.eg-tried { font-weight: 400; opacity: 0.75; }
.eg-diagram { margin: 8px 14px 8px 0; }
.eg-results { font-size: 15px; opacity: 0.85; margin-top: 2px; }
.eg-moves { display: flex; flex-wrap: wrap; justify-content: flex-start; gap: 2px 10px; margin: 10px 4px; text-align: left; }
.eg-round { display: inline-flex; align-items: baseline; gap: 2px; }
.eg-number { opacity: 0.65; }
.eg-move { background: none; color: inherit; font: inherit; border: none; border-radius: 5px; padding: 5px 6px; cursor: pointer; }
.eg-move-now { background: var(--ion-color-primary); color: var(--ion-color-primary-contrast); }
.eg-move-later { opacity: 0.45; }
.eg-settings { font-style: italic; font-size: 15px; opacity: 0.85; white-space: normal; }
.eg-heading { font-weight: 600; font-size: 17px; margin: 6px 0 2px; opacity: 0.9; }
.eg-task { font-size: 20px; font-weight: 700; margin: 6px 0; }
.eg-progress { font-size: 15px; opacity: 0.85; }
.eg-feedback { margin-top: 8px; font-size: 17px; line-height: 1.4; font-weight: 600; }
.eg-detail { margin-top: 6px; font-size: 15px; opacity: 0.9; }
.eg-good { color: #2fb14f; }
.eg-bad { color: #e05252; }
.scores-panel { padding: 8px 2px; text-align: left; }
.scores-heading { font-weight: 700; margin-bottom: 4px; }
.scores-line { margin-bottom: 8px; min-height: 1.2em; }
.scores-thinking, .explore-over { font-style: italic; margin: 6px 0; }
.scores-over { font-weight: 700; font-style: normal; }
.scores-move { display: flex; width: 100%; box-sizing: border-box; justify-content: space-between; padding: 8px 10px; margin: 4px 0; border: none;
                border-radius: 6px; cursor: pointer; color: inherit; font-size: 1em; background: rgba(var(--ion-color-primary-rgb), 0.12); }
.scores-san { font-weight: 600; }
.scores-score { font-variant-numeric: tabular-nums; }
.scores-plus { color: var(--ion-color-success); }
.scores-minus { color: var(--ion-color-danger); }
.scores-note { font-size: 0.8em; opacity: 0.7; margin-top: 8px; }
</style>
