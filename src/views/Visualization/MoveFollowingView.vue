<template>
  <ion-page id="movefollowing-page">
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
        <SingleOption :displayArray="singleOptionArray"
                        :descriptionHeading="singleOptionHeading"
                        :initialSelected="singleOptionSelected"
                        :wordsSpoken="optionsWordsSpoken"
                        :wordsSpokenTrigger="optionsWordsSpokenTrigger"
                        @item-selected="singleOptionClick"
                        @toolbar-click="singleOptionToolbarClick"/>
      </div>

      <div v-show="showState == SHOW_EXERCISE">
        <TopLine :style="styleTopline" :title="topLineTitle" :microphoneIsMuted="microphoneIsMuted"
                      @topline-click="toplineClick"/>
        <div :style="styleMiddle">
          <div :style="styleBoard" aria-hidden="true">
            <CMChessboard :fen="boardFen" :validMoves="boardMoves" orientation="white" :boardSize="boardSize"
                          pieceSet="regular" :sideCarPiece="boardSideCar" :doEmitEveryMove="true" sparePieces="move"
                          :setSquareColor="squareMarks" @move-made="boardTapped" />
          </div>

          <div :style="styleTextArea" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
            <div class="mf-heading" aria-live="polite">{{ heading }}</div>
            <div class="mf-summary">{{ summary }}</div>

            <!-- the moves to follow -->
            <div v-if="movesShown" class="mf-moves" aria-live="polite">{{ movesShown }}</div>

            <!-- updating the board: move a piece (tap it, then where it goes), remove one, or put one down -->
            <div v-if="phase == UPDATE" class="mf-palette" role="group" :aria-label="translatePhrase('Choose a piece, then tap a square')">
              <button v-for="code in PALETTE" :key="code" type="button" class="mf-piece"
                      :class="{ 'mf-on' : selected == code, 'mf-tool' : TOOLS.includes(code), ['mf-' + code] : TOOLS.includes(code) }"
                      :aria-pressed="selected == code ? 'true' : 'false'"
                      :aria-label="toolLabel(code)"
                      @click="choose(code)">
                <svg v-if="!TOOLS.includes(code)" viewBox="0 0 40 40" class="mf-piece-image" aria-hidden="true"><use :href="'#' + code"/></svg>
                <span v-else class="mf-tool-label" aria-hidden="true">{{ code == "move" ? "&#x2725;" : "&#x2715;" }}<br><small>{{ toolLabel(code) }}</small></span>
              </button>
            </div>

            <div class="mf-feedback" aria-live="polite" v-html="feedbackHtml"></div>
          </div>
        </div>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  import { roomUnderBoard } from '@/composables/phoneSqueeze.js'
  // Move Following, from ChessVis. A position is shown and the next few moves
  // are given, shown and read aloud, while the board stays as it is. The
  // player follows them in their head, then updates the board to match
  // (tapping, or by voice: "g one to f three", "remove d five", "white queen
  // d eight") and checks. Then the next moves, from there, to the end of the
  // game. Or Show, to just see where the pieces went.
  // Games come from public/move_games and public/move_random, or are made up
  // here (Specific Pieces); see moveFollowing.js.

  import { IonPage, IonContent } from '@ionic/vue'
  import { computed } from "@vue/reactivity"
  import { ref, watch, onMounted, nextTick } from 'vue'

  import CMChessboard from '@/components/CMChessboard.vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import MultiOptions from '@/components/MultiOptions.vue'
  import SingleOption from '@/components/SingleOption.vue'
  import { buildWordListFromChoiceList } from '@/composables/wordlistSupport.js'

  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { doStartupCheck } from '@/composables/startupCheck.js'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { buildStyleToolbar, buildStyleTopline, availableWidthHeight, buildStyleMiddle,
           calculateChessBoardRect, isScreenPortraitOrientation } from '@/composables/screenSize'
  import { SQUARE_WORD_LIST } from '@/composables/parsePlay.js'
  import { fenToPosition, positionToFen, comparePositions, positionWords, pieceWords, squareWords,
           parsePlacement, PLACE_WORD_LIST } from '@/composables/boardRebuild.js'
  import { realGame, specificPiecesGame, movesText, movesWords, SPECIFIC_PIECES, MAX_SPECIFIC } from '@/composables/moveFollowing.js'
  import { saveRun, loadSettings, saveSettings } from '@/composables/visualizationProgress.js'
  import { numberFromWords, wordsForNumber, NUMBER_WORD_LIST } from '@/composables/numberWords.js'

  const emit = defineEmits(['where-next', 'word-list', 'mic-is-muted', 'string-to-speak'])
  const props = defineProps({
    source : { type : String, default : "beginning" },      // beginning, random, specific: from the menu
    wordsSaid : { type : String, default : "" },
    wordsSaidTrigger : { type : Number, default : 0 }
  })
  const wordsSaidTrigger = computed({ get() { return props.wordsSaidTrigger } })

  const connectionStore = useConnectionStore()
  const windowSizeStore = useWindowSizeStore()
  const isDark = ref(connectionStore.getDarkmode != "light")
  const fileWords = connectionStore.getFileWords

  const SHOW_EXERCISE = 0, SHOW_EXPLAINTOUR = 1, SHOW_MULTI_OPTIONS = 2, SHOW_SINGLE_OPTION = 3
  const showState = ref(SHOW_EXERCISE)
  const SOURCE_NAMES = { beginning : "Game Beginning Moves", random : "Random Location Moves", specific : "Follow Specific Pieces" }
  const source = ref(SOURCE_NAMES[props.source] ? props.source : "beginning")
  // the menu's names are too long for the title bar on a phone
  const SHORT_TITLES = { beginning : "Game Beginning", random : "Random Location", specific : "Specific Pieces" }
  const topLineTitle = ref(translatePhrase(SHORT_TITLES[source.value]))
  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted", microphoneIsMuted.value)

  // ---- voice
  const wordlistExercise = "command start replicate update ready check work give up show get next undo new game repeat moves read actual " +
        "options option explain done mute listen ignore mine correct " +
        PLACE_WORD_LIST + " " + SQUARE_WORD_LIST + " " + NUMBER_WORD_LIST
  emit("word-list", wordlistExercise)

  // ---- options
  const PIECE_COUNTS = Array.from({ length : 30 }, (_, i) => i + 3)        // move_random/3.json .. 32.json
  const GAME_FILES = 10                                                    // move_games/1.json .. 10.json
  const PLURAL = { b : "bishops", n : "knights", r : "rooks", q : "queens" }
  const SINGULAR = { b : "bishop", n : "knight", r : "rook", q : "queen" }
  const DEFAULT_SPECIFIC = { w : { b : 1, n : 1, r : 0, q : 0 }, b : { b : 1, n : 1, r : 0, q : 0 } }
  const saved = loadSettings("moves", { moves : 3, pieces : 12, specific : DEFAULT_SPECIFIC })
  const movesAtATime = ref(Math.min(10, Math.max(1, saved.moves || 3)))
  const pieces = ref(PIECE_COUNTS.includes(saved.pieces) ? saved.pieces : 12)
  const specific = ref(JSON.parse(JSON.stringify(saved.specific || DEFAULT_SPECIFIC)))
  const keepSettings = () => saveSettings("moves", { moves : movesAtATime.value,
                                                     pieces : pieces.value, specific : specific.value })
  const optionsKey = () => JSON.stringify([movesAtATime.value, pieces.value, specific.value])

  const ASSETS = import.meta.env.BASE_URL
  const loaded = {}                // file -> Promise of its JSON
  function load(file) {
    if (!loaded[file])
      loaded[file] = fetch(ASSETS + file).then((r) => {
        if (!r.ok) throw new Error(file + ": " + r.status)
        return r.json()
      }).catch((error) => { delete loaded[file]; throw error })
    return loaded[file]
  }
  const pickFrom = (list) => list[Math.floor(Math.random() * list.length)]

  // ---- the game being followed
  // READY: a game is loaded, before its moves (Start, Options, Explain)
  // LOOK: the moves are shown; UPDATE: the player updates the board; RESULT: after Check or Give Up
  const LOOK = 0, UPDATE = 1, RESULT = 2, READY = 3
  const phase = ref(READY)
  var game = null
  var at = 0                        // half-moves already played
  var rebuilt = {}                  // the player's board while updating
  var history = []                  // the player's board before each change, for Undo
  var resultSummary = null
  var showingMine = false
  var checked = false               // RESULT came from Check (not Show)
  var lastColour = "w"
    var lastSpoken = ""
  const boardFen = ref("8/8/8/8/8/8/8/8 w - - 0 1")
  const boardSideCar = ref("markup")
  const squareMarks = ref([])
  const heading = ref("")
  const summary = ref("")
  const movesShown = ref("")
  const feedbackHtml = ref("")
  const TOOLS = ["move", "erase"]
  const PALETTE = ["wk", "wq", "wr", "wb", "wn", "wp", "move", "bk", "bq", "br", "bb", "bn", "bp", "erase"]
  const selected = ref("move")

  const chunk = () => movesAtATime.value * 2
  const positionAt = (n) => (n == 0) ? game.start : game.steps[n - 1].position
  const current = () => positionAt(at)
  const after = () => positionAt(Math.min(at + chunk(), game.steps.length))
  const atEnd = () => !game || at >= game.steps.length
  const toolLabel = (code) => code == "move" ? translateEnglishWords("Move") :
                              code == "erase" ? translateEnglishWords("Remove") : pieceWords(code)
  // Move: the board's own move input (drag a piece, or tap it then its square);
  // Remove: the board reports the square tapped; a piece: the board puts it down
  const sideCarFor = (code) => (code == "move") ? "" : (code == "erase") ? "markup" : code
  const ANY_MOVE = [{ from : "any", to : "any" }]
  const boardMoves = ref([])
  watch([phase, selected], () => {
    boardMoves.value = (phase.value == UPDATE && selected.value == "move") ? ANY_MOVE : []
    if (phase.value != UPDATE)
      boardSideCar.value = "markup"          // taps outside updating do nothing
  }, { immediate : true })

  function choose(code) {
    selected.value = code
    if (phase.value == UPDATE)
      boardSideCar.value = sideCarFor(code)
  }

  // asked: an answer to Repeat, spoken even while this screen is quiet (App.vue QUIET_SCREENS)
  // a line the player asked for (Read, List, Time...): spoken even while this screen is quiet
  const sayAsked = (text) => say(text, true)
  function say(text, asked = false) {
    lastSpoken = text
    emit('string-to-speak', true, text, asked)
  }

  var redrawSpaces = ""
  function showPosition(position) {
    redrawSpaces = (redrawSpaces.length > 32) ? "" : redrawSpaces + " "
    boardFen.value = positionToFen(position) + " w - - 0 1" + redrawSpaces
  }

  function summaryText() {
    const moves = movesAtATime.value + " " + translateEnglishWords(movesAtATime.value == 1 ? "move" : "moves")
    // the kind is the title; this says what's chosen within it
    if (source.value == "random")
      return pieces.value + " " + translateEnglishWords("pieces") + " · " + moves
    if (source.value == "specific")
      return specificText() + " · " + moves
    return moves
  }
  // "White 1 bishop, 1 knight; Black 2 rooks"
  function specificText() {
    return ["w", "b"].map((colour) => {
      const list = SPECIFIC_PIECES.filter((p) => specific.value[colour][p] > 0)
        .map((p) => specific.value[colour][p] + " " + translateEnglishWords(specific.value[colour][p] == 1 ? PIECE_NAME[p] : PLURAL[p]))
      return translateEnglishWords(colour == "w" ? "White" : "Black") + " " + (list.length ? list.join(", ") : "1 " + translateEnglishWords("knight"))
    }).join("; ")
  }
  const PIECE_NAME = { b : "bishop", n : "knight", r : "rook", q : "queen" }

  // ---- toolbar, by phase: no more than four buttons
  //   READY   Start      Options      Explain
  //   LOOK    Give Up    Replicate    Undo (off)   Explain
  //   UPDATE  Give Up    Check Work   Undo         Explain
  //   RESULT  Get Next   Show Mine / Show Actual (off after Give Up)   Undo (off)   Explain
  const T_START = 0, T_OPTIONS = 1, T_EXPLAIN = 2, T_GIVE_UP = 3, T_REPLICATE = 4, T_UNDO = 5, T_CHECK = 6, T_NEXT = 7, T_MINE = 8
  const LABELS = { [T_START] : "Start", [T_OPTIONS] : "Options", [T_EXPLAIN] : "Explain", [T_GIVE_UP] : "Give Up",
                   [T_REPLICATE] : "Replicate", [T_UNDO] : "Undo", [T_CHECK] : "Check Work", [T_NEXT] : "Get Next" }
  const toolbarElements = ref([])
  const toolbarTrigger = ref(0)
  function setToolbar() {
    const list = (phase.value == READY) ? [T_START, T_OPTIONS, T_EXPLAIN]
               : (phase.value == LOOK) ? [T_GIVE_UP, T_REPLICATE, T_UNDO, T_EXPLAIN]
               : (phase.value == UPDATE) ? [T_GIVE_UP, T_CHECK, T_UNDO, T_EXPLAIN]
               : [T_NEXT, T_MINE, T_UNDO, T_EXPLAIN]
    toolbarElements.value = list.map((index) => ({ index,
      label : translateEnglishWords(index == T_MINE ? (showingMine ? "Show Actual" : "Show Mine") : LABELS[index]),
      disabled : (index == T_START && !game) ||
                 (index == T_REPLICATE && phase.value != LOOK) ||
                 (index == T_MINE && !checked) ||
                 (index == T_UNDO && (phase.value != UPDATE || history.length == 0)) }))
    toolbarTrigger.value++
  }

  function toolbarClick(index) {
    switch (index) {
      case T_START : look(true); break
      case T_OPTIONS : showOptions(); break
      case T_EXPLAIN : explainTourInitialize("move_following"); break
      case T_GIVE_UP : show(); break
      case T_REPLICATE : startUpdate(); break
      case T_UNDO : undo(); break
      case T_CHECK : check(); break
      case T_NEXT : nextMoves(); break
      case T_MINE : toggleMine(); break
    }
  }

  // ---- the steps
  async function newGame(speak) {
    summary.value = summaryText()
    try {
      if (source.value == "beginning") {
        const file = await load("move_games/" + (1 + Math.floor(Math.random() * GAME_FILES)) + ".json")
        game = realGame(pickFrom(file.games))
      }
      else if (source.value == "random") {
        const file = await load("move_random/" + pieces.value + ".json")
        const [fen, sans] = pickFrom(file.games)
        game = realGame(sans, fen)
      }
      else
        game = specificPiecesGame(specific.value)
    } catch (error) {
      game = null
      heading.value = ""
      movesShown.value = ""
      feedbackHtml.value = translatePhrase("The games could not be loaded.")
      setToolbar()
      say(feedbackHtml.value)
      return
    }
    at = 0
    ready(speak)
  }

  // the game's starting position, before its moves
  function ready(speak) {
    phase.value = READY
    resultSummary = null
    boardSideCar.value = "markup"
    squareMarks.value = []
    feedbackHtml.value = ""
    movesShown.value = ""
    heading.value = translatePhrase("Start when ready")
    showPosition(current())
    setToolbar()
    if (speak) {
      introPending = false
      say(readyWords())
    }
  }
  const readyWords = () => ((source.value == "beginning") ? translatePhrase("The starting position.") : positionWords(current(), fileWords)) +
                           " " + translatePhrase("Say command start when ready.")

  // show the position and the next moves
  function look(speak) {
    if (!game || atEnd())
      return
    phase.value = LOOK
    checked = false
    showingMine = false
    resultSummary = null
    boardSideCar.value = "markup"
    squareMarks.value = []
    feedbackHtml.value = ""
    heading.value = translatePhrase("Follow the moves")
    movesShown.value = movesText(game, at, chunk())
    showPosition(current())
    setToolbar()
    if (!speak)
      return
    introPending = false
    say(translateEnglishWords("Moves") + ": " + movesWords(game, at, chunk(), fileWords) + " " +
        translatePhrase("Say command replicate when ready."))
  }

  function repeatMoves(asked = false) {
    if (game && !atEnd() && phase.value != READY)
      say(movesWords(game, at, chunk(), fileWords), asked)
  }

  function startUpdate() {
    if (phase.value != LOOK || !game)
      return
    phase.value = UPDATE
    rebuilt = { ...current() }
    history = []
    lastColour = "w"
    heading.value = translatePhrase("Update the board")
    boardSideCar.value = sideCarFor(selected.value)
    setToolbar()
    say(translatePhrase("Update the board to match the moves, for example g one to f three. Say command check when done."))
  }

  // while updating: a drag (or tap, tap) with Move, or a piece put down or
  // taken off, reports the board's new position; Remove reports the square
  function boardTapped(fen, square) {
    if (phase.value != UPDATE)
      return
    if (fen == "markup") {
      if (selected.value == "erase" && rebuilt[square]) {
        remember()
        delete rebuilt[square]
        showPosition(rebuilt)
      }
      return
    }
    remember()
    rebuilt = fenToPosition(fen)
  }

  // keep the board as it is now, for Undo
  function remember() {
    history.push({ ...rebuilt })
    if (history.length == 1)
      setToolbar()                  // Undo comes on
  }

  function undo() {
    if (phase.value != UPDATE || history.length == 0)
      return
    rebuilt = history.pop()
    showPosition(rebuilt)
    if (history.length == 0)
      setToolbar()
    say(translateEnglishWords("Undo"))
  }

  function readBoard() {
    if (!game)
      return
    if (phase.value == UPDATE || (phase.value == RESULT && showingMine))
      sayAsked(translatePhrase("Your board") + ": " + positionWords(rebuilt, fileWords))
    else if (phase.value == RESULT)
      sayAsked(positionWords(after(), fileWords))
    else
      sayAsked(positionWords(current(), fileWords))
  }

  const pieceOn = (piece, square, spoken) => pieceWords(piece) + " " + (spoken ? squareWords(square, fileWords) : square)

  function check() {
    if (phase.value != UPDATE)
      return
    const result = comparePositions(after(), rebuilt)
    const errors = result.missing.length + result.wrong.length + result.extra.length
    saveRun("moves", { when : Date.now(), source : source.value, moves : movesAtATime.value,
                       halfMoves : Math.min(chunk(), game.steps.length - at), errors })
    resultSummary = result
    checked = true
    finish(translatePhrase("Board Shows Actual Answer"))
    if (errors == 0) {
      feedbackHtml.value = translatePhrase("Correct!")
      say(translatePhrase("Correct!") + " " + endOrNext())
      return
    }
    const count = errors + " " + translateEnglishWords(errors == 1 ? "Error" : "Errors")
    const lines = ["<b>" + count + "</b>"], spoken = [count + "."]
    if (result.missing.length) {
      lines.push("<span class='mf-wrong'>" + translatePhrase("Missing") + ": " + result.missing.map((m) => pieceOn(m.piece, m.square, false)).join(", ") + "</span>")
      spoken.push(translatePhrase("Missing") + ": " + result.missing.map((m) => pieceOn(m.piece, m.square, true)).join(", ") + ".")
    }
    if (result.wrong.length) {
      lines.push("<span class='mf-wrong'>" + translatePhrase("Wrong piece") + ": " + result.wrong.map((w) => w.square + " " + pieceWords(w.given) + " → " + pieceWords(w.piece)).join(", ") + "</span>")
      spoken.push(translatePhrase("Wrong piece") + ": " + result.wrong.map((w) => squareWords(w.square, fileWords) + ", " + pieceWords(w.given) + ", " + translatePhrase("should be") + " " + pieceWords(w.piece)).join(". ") + ".")
    }
    if (result.extra.length) {
      lines.push("<span class='mf-wrong'>" + translatePhrase("Not there") + ": " + result.extra.map((e) => pieceOn(e.given, e.square, false)).join(", ") + "</span>")
      spoken.push(translatePhrase("Not there") + ": " + result.extra.map((e) => pieceOn(e.given, e.square, true)).join(", ") + ".")
    }
    feedbackHtml.value = lines.join("<br>")
    say(spoken.join(" ") + " " + endOrNext())
  }

  // Show (before updating) or Give Up (while updating): where the pieces went
  function show() {
    if (!game || phase.value == RESULT)
      return
    resultSummary = null
    checked = false
    finish(translatePhrase("Board Shows Actual Answer"))
    say(translatePhrase("After the moves") + ": " + positionWords(after(), fileWords) + " " + endOrNext())
  }

  function finish(title) {
    phase.value = RESULT
    showingMine = false
    boardSideCar.value = "markup"
    heading.value = title
    feedbackHtml.value = ""
    showPosition(after())
    markSquares()
    setToolbar()
  }

  const endOrNext = () => (at + chunk() >= game.steps.length)
        ? translatePhrase("That is the end of the game.") + " " + translatePhrase("Say command next for a new game.")
        : translatePhrase("Say command next for the next moves.")

  // as in ChessVis: after Check, the squares in error filled red (on either
  // board, the actual answer or the player's); nothing else is marked
  function markSquares() {
    squareMarks.value = []
    const r = resultSummary
    if (!r)
      return
    const bad = [...new Set([...r.missing.map((m) => m.square), ...r.wrong.map((w) => w.square), ...r.extra.map((e) => e.square)])]
    nextTick(() => { squareMarks.value = bad.map((square) => ({ square, color : "red" })) })
  }

  function toggleMine() {
    if (phase.value != RESULT || !checked)
      return
    showingMine = !showingMine
    showPosition(showingMine ? rebuilt : after())
    heading.value = translatePhrase(showingMine ? "Board Shows Mine" : "Board Shows Actual Answer")
    markSquares()
    setToolbar()
    say(heading.value)
  }

  function nextMoves() {
    if (phase.value != RESULT || !game)
      return
    at = Math.min(at + chunk(), game.steps.length)
    if (atEnd())
      newGame(true)               // the end of the game: a new one, ready to start
    else
      look(true)
  }

  // ---- what was said
  function updateByVoice(words) {
    const { actions, colour } = parsePlacement(words, lastColour)
    lastColour = colour
    if (actions.length == 0)
      return
    const before = { ...rebuilt }
    const said = []
    for (const action of actions) {
      if (action.move) {
        if (rebuilt[action.from] && action.from != action.square) {
          rebuilt[action.square] = rebuilt[action.from]
          delete rebuilt[action.from]
          said.push(pieceOn(rebuilt[action.square], action.square, true))
        }
        else if (!rebuilt[action.from])
          said.push(translatePhrase("Nothing on") + " " + squareWords(action.from, fileWords))
      }
      else if (action.remove) {
        if (rebuilt[action.square]) {
          delete rebuilt[action.square]
          said.push(translateEnglishWords("removed") + " " + squareWords(action.square, fileWords))
        }
      }
      else {
        rebuilt[action.square] = action.place
        said.push(pieceOn(action.place, action.square, true))
      }
    }
    if (JSON.stringify(before) != JSON.stringify(rebuilt)) {
      history.push(before)
      if (history.length == 1)
        setToolbar()
    }
    squareMarks.value = []
    showPosition(rebuilt)
    if (said.length)
      say(said.join(", ") + ".")
  }

  function processCommand(words) {
    const has = (word) => words.includes(word)
    if (has("explain")) explainTourInitialize("move_following")
    else if (has("done")) done()
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
    else if (phase.value == READY && (has("start") || has("ready"))) look(true)
    else if (has("replicate") || has("update") || has("ready")) startUpdate()
    else if (has("check")) check()
    // (before "show": "command show mine" is the button Show Mine, not Give Up)
    else if (has("mine") || has("actual") || has("correct")) toggleMine()
    else if (has("give") || has("show")) show()
    else if (has("next") || has("get")) nextMoves()
    else if (has("undo")) undo()
    else if (has("read")) readBoard()
    else if (has("new")) newGame(true)
    else if ((phase.value == READY || phase.value == RESULT) && (has("options") || has("option"))) showOptions()
    else if (has("moves") && phase.value != UPDATE) {
      // "command moves three": moves at a time; "command moves": say them again
      const n = numberFromWords(words)
      if (n >= 1 && n <= 10) {
        movesAtATime.value = n
        keepSettings()
        summary.value = summaryText()
        if (phase.value == LOOK && game)
          look(true)
      }
      else
        repeatMoves(true)
    }
    else if (has("repeat")) {
      if ((phase.value == RESULT || phase.value == READY) && lastSpoken) say(lastSpoken, true)
      else repeatMoves(true)
    }
  }

  function processWords(text) {
    if (showState.value == SHOW_MULTI_OPTIONS || showState.value == SHOW_SINGLE_OPTION) {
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
    if (commandAt >= 0)
      processCommand(words.slice(commandAt + 1))
    else if (phase.value == UPDATE)
      updateByVoice(words)
  }
  watch(wordsSaidTrigger, () => processWords(props.wordsSaid))

  function done() {
    emit("where-next", "/visualizationmenu")
  }

  function toplineClick(whatClicked) {
    if (whatClicked == "done") done()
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
      if (explainReturnTo == SHOW_MULTI_OPTIONS)
        showOptions()
      else if (explainReturnTo == SHOW_SINGLE_OPTION)
        multiOptionsClick(singleOptionFor)
      else {
        showState.value = SHOW_EXERCISE
        emit("word-list", wordlistExercise)
        updateWidthHeights()
      }
    }
  }

  // ---- Options: the list of options, then a numbered list for one of them.
  // Which options are listed depends on the kind (from the menu). A new game comes when the
  // player leaves the options with something changed.
  const multipleOptionsArray = ref([])
  const singleOptionArray = ref([])
  const singleOptionHeading = ref("")
  const singleOptionSelected = ref("")
  const optionsWordsSpoken = ref("")
  const optionsWordsSpokenTrigger = ref(0)
  var singleOptionFor = 0
  var explainReturnTo = SHOW_EXERCISE
  var optionsAtStart = ""
  var optionRows = []

  function optionChoices() {
    const numbers = (list, word) => ({ display : list.map(String), displayWords : list.map((n) => (word ? word + " " : "") + wordsForNumber(n)), values : list })
    const rows = [
      { key : "moves", heading : translatePhrase("Moves at a time"), headingWords : "moves",
        ...numbers(Array.from({ length : 10 }, (_, i) => i + 1), "moves"),
        current : movesAtATime.value, currentString : String(movesAtATime.value) },
    ]
    if (source.value == "random")
      rows.push({ key : "pieces", heading : translateEnglishWords("Pieces"), headingWords : "pieces",
                  ...numbers(PIECE_COUNTS, "pieces"), current : pieces.value, currentString : String(pieces.value) })
    // specific pieces: one row for each side ("2 Knights, 1 Rook"), which opens that
    // side's four rows (colourLevel)
    if (source.value == "specific" && colourLevel == null)
      for (const colour of ["w", "b"])
        rows.push({ key : "side", colour, opens : true,
                    heading : translatePhrase(colour == "w" ? "White's Pieces" : "Black's Pieces"),
                    headingWords : (colour == "w" ? "white" : "black") + " pieces",
                    currentString : sideText(colour) })
    optionRows = rows.map((row, index) => ({ ...row, index }))
    return optionRows
  }

  // one side's pieces, a row for each (the level opened from White's or Black's Pieces)
  var colourLevel = null
  function sideRows(colour) {
    const numbers = (list) => ({ display : list.map(String), displayWords : list.map((n) => wordsForNumber(n)), values : list })
    return SPECIFIC_PIECES.map((p, index) => ({ key : colour + p, colour, piece : p, index,
              heading : translateEnglishWords(colour == "w" ? "White" : "Black") + " " + translateEnglishWords(PLURAL[p]),
              headingWords : PLURAL[p],
              ...numbers(Array.from({ length : MAX_SPECIFIC + 1 }, (_, i) => i)),
              current : specific.value[colour][p], currentString : String(specific.value[colour][p]) }))
  }
  function sideText(colour) {
    const list = SPECIFIC_PIECES.filter((p) => specific.value[colour][p] > 0)
    return list.length == 0 ? translateEnglishWords("None") :
      list.map((p) => specific.value[colour][p] + " " + translateEnglishWords(specific.value[colour][p] == 1 ? SINGULAR[p] : PLURAL[p])).join(", ")
  }
  const currentRows = () => colourLevel == null ? optionChoices() : (optionRows = sideRows(colourLevel))

  function showOptions() {
    if (showState.value == SHOW_EXERCISE) {
      optionsAtStart = optionsKey()
      colourLevel = null
    }
    multipleOptionsArray.value = currentRows()
    emit("word-list", buildWordListFromChoiceList(multipleOptionsArray.value.map((o) => o.headingWords)))
    showState.value = SHOW_MULTI_OPTIONS
  }

  function multiOptionsClick(index) {
    singleOptionFor = index
    const option = currentRows()[index]
    if (option.opens) {
      colourLevel = option.colour
      showOptions()
      return
    }
    singleOptionHeading.value = option.heading
    singleOptionArray.value = option.values.map((value, i) => ({ index : i,
        name : option.display[i], words : option.displayWords[i], id : value, radio : "" + value }))
    singleOptionSelected.value = "" + option.current
    emit("word-list", buildWordListFromChoiceList(option.displayWords))
    showState.value = SHOW_SINGLE_OPTION
  }

  function singleOptionClick(index) {
    const option = optionRows[singleOptionFor]
    const value = option.values[index]
    singleOptionSelected.value = "" + value
    if (option.key == "moves") movesAtATime.value = value
    else if (option.key == "pieces") pieces.value = value
    else specific.value[option.colour][option.piece] = value
    keepSettings()
  }

  function optionsToolbarClick(selected, explainPage, returnTo) {
    switch (selected) {
      case "mute" : setMuted(true); break
      case "listen" : setMuted(false); break
      case "explain" :
        explainReturnTo = returnTo
        explainTourInitialize(explainPage)
        break
    }
  }

  function multiOptionsToolbarClick(selected) {
    // done in one side's pieces: back to the options
    if (selected == "done" && colourLevel != null) {
      colourLevel = null
      showOptions()
      return
    }
    if (selected == "done") {
      showState.value = SHOW_EXERCISE
      emit("word-list", wordlistExercise)
      nextTick(updateWidthHeights)
      const before = JSON.parse(optionsAtStart)
      summary.value = summaryText()
      if (optionsKey() == optionsAtStart)
        return
      // only the number of moves changed: keep the game, show that many
      const onlyMoves = before[1] == pieces.value && JSON.stringify(before[2]) == JSON.stringify(specific.value)
      if (!onlyMoves)
        newGame(true)               // a new game, ready to start
      return
    }
    optionsToolbarClick(selected, "options_multiple", SHOW_MULTI_OPTIONS)
  }

  function singleOptionToolbarClick(selected) {
    if (selected == "done") {
      showOptions()
      return
    }
    optionsToolbarClick(selected, "options_single", SHOW_SINGLE_OPTION)
  }

  // ---- layout
  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))
  const styleBoard = ref({ position : "absolute", top : "0px", left : "0px", width : "0px", height : "0px" })
  const styleTextArea = ref({ position : "absolute", "overflow-y" : "auto", top : "0px", left : "0px",
                              width : "0px", height : "0px", "font-size" : "16px", "text-align" : "center" })
  const boardSize = ref(100)
  const BELOW_BOARD = 200      // heading, the moves or the piece palette, feedback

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

  summary.value = summaryText()
  setToolbar()
  // the first game is read once the screen is set up and the game is loaded
  var startupDone = false, introPending = true
  function maybeIntro() {
    if (!introPending || !startupDone || !game)
      return
    introPending = false
    say(translatePhrase(SOURCE_NAMES[source.value]) + ". " + summary.value.replace(" · ", ", ") + ". " + readyWords())
  }
  onMounted(() => nextTick(() => newGame(false).then(maybeIntro)))
  doStartupCheck(false, () => {
    updateWidthHeights()
    setTimeout(() => { startupDone = true; maybeIntro() }, 300)
  })
</script>

<style scoped>
.mf-heading { font-weight: 600; margin: 4px 0 2px; }
.mf-summary { font-size: 14px; opacity: 0.8; margin-bottom: 6px; }
.mf-moves { font-size: 20px; font-weight: 600; line-height: 1.4; margin: 6px 0 10px; word-spacing: 2px; }
/* white pieces over black ones, 2 x 6, then Move and Remove */
.mf-palette { display: grid; grid-template-columns: repeat(6, 1fr) 0.9fr; gap: 4px; max-width: 420px; margin: 0 auto; }
.mf-piece { aspect-ratio: 1; border: 1px dotted currentColor; border-radius: 4px; background: #c8c8c8; color: #222; padding: 2px; font-size: 18px; display: flex; align-items: center; justify-content: center; }
.mf-piece.mf-on { background: #5470a8; color: #fff; border-style: solid; }
.mf-piece.mf-tool { aspect-ratio: auto; }
.mf-piece-image { width: 100%; height: 100%; }
.mf-tool-label { line-height: 1.1; }
.mf-tool-label small { font-size: 11px; }
.mf-feedback { margin-top: 10px; line-height: 1.35; }
.mf-feedback :deep(.mf-wrong) { color: #d64545; }
</style>
