<template>
  <ion-page id="staticboard-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <!-- Options, the Verbal Chess way: the list of options, then a numbered
           list for the one chosen; both scroll and answer to voice -->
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
                          pieceSet="regular" :sideCarPiece="boardSideCar" :doEmitEveryMove="true" sparePieces="static"
                          :setSquareColor="squareMarks" @move-made="boardTapped" />
          </div>

          <div :style="styleTextArea" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
            <div class="sb-heading" aria-live="polite">{{ heading }}</div>

            <!-- looking: the options -->
            <div v-if="phase == LOOK" class="sb-options">
              <label class="sb-option">{{ translateEnglishWords("Pieces") }}
                <select v-model.number="pieces" @change="optionsChanged(true)">
                  <option v-for="n in 32" :key="n" :value="n">{{ n }}</option>
                </select>
              </label>
              <div class="sb-option" role="group" :aria-label="translateEnglishWords('Spread')">
                {{ translateEnglishWords("Spread") }}
                <button v-for="a in AREAS" :key="a" type="button" class="sb-area"
                        :class="{ 'sb-on' : area == a }" :disabled="!availableAreas.includes(a)"
                        :aria-pressed="area == a ? 'true' : 'false'" @click="chooseArea(a)">
                  {{ areaName(a) }}
                </button>
              </div>
              <div class="sb-note">{{ optionsNote }}</div>
            </div>

            <!-- rebuilding: the pieces to put on the board -->
            <div v-if="phase == REBUILD" class="sb-palette" role="group" :aria-label="translatePhrase('Choose a piece, then tap a square')">
              <button v-for="code in PALETTE" :key="code" type="button" class="sb-piece"
                      :class="{ 'sb-on' : selected == code, 'sb-tool' : TOOLS.includes(code) }" :aria-pressed="selected == code ? 'true' : 'false'"
                      :aria-label="toolLabel(code)"
                      @click="selected = code">
                <svg v-if="!TOOLS.includes(code)" viewBox="0 0 40 40" class="sb-piece-image" aria-hidden="true"><use :href="'#' + code"/></svg>
                <span v-else class="sb-tool-label" aria-hidden="true">{{ code == "move" ? "&#x2725;" : "&#x2715;" }}<br><small>{{ toolLabel(code) }}</small></span>
              </button>
            </div>

            <div class="sb-feedback" aria-live="polite" v-html="feedbackHtml"></div>
          </div>
        </div>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  // Static Board, from ChessVis: a real position is shown (and read aloud);
  // when the player is ready the board is wiped and they put the pieces back,
  // by tapping or by voice ("white rook f one"). Then Check shows what was
  // right, missing or wrong. Positions come from public/static_boards/<pieces>.json
  // (exported from ChessVis's fen_subsets by cli_export_visualization.php),
  // chosen by number of pieces and spread (the rectangle around them).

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
  import { saveRun, loadSettings, saveSettings } from '@/composables/visualizationProgress.js'
  import { numberFromWords, wordsForNumber, NUMBER_WORD_LIST } from '@/composables/numberWords.js'

  const emit = defineEmits(['where-next', 'word-list', 'mic-is-muted', 'string-to-speak'])
  const props = defineProps({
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
  const topLineTitle = ref(translatePhrase("Static Board"))
  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted", microphoneIsMuted.value)

  // ---- voice
  const wordlistExercise = "command replicate ready check give up show clear board read new position " +
        "pieces piece spread eighth quarter half full options option repeat explain done mute listen ignore mine correct " +
        PLACE_WORD_LIST + " " + SQUARE_WORD_LIST + " " + NUMBER_WORD_LIST
  emit("word-list", wordlistExercise)

  // ---- options and data
  const AREAS = [9, 16, 32, 64]
  const AREA_NAMES = { 9 : "Eighth", 16 : "Quarter", 32 : "Half", 64 : "Full" }
  const areaName = (a) => translateEnglishWords(AREA_NAMES[a])
  const saved = loadSettings("static", { pieces : 5, area : 16 })
  const pieces = ref(saved.pieces)
  const area = ref(saved.area)
  const availableAreas = ref([])
  const optionsNote = ref("")
  var boards = {}                 // area -> [fen board] for the current number of pieces
  const loaded = {}               // pieces -> Promise of its file
  const ASSETS = import.meta.env.BASE_URL

  function loadPieces(n) {
    if (!loaded[n])
      loaded[n] = fetch(ASSETS + "static_boards/" + n + ".json").then((r) => {
        if (!r.ok) throw new Error("static_boards/" + n + ".json: " + r.status)
        return r.json()
      }).catch((error) => { delete loaded[n]; throw error })
    return loaded[n]
  }

  // ---- phases: look at the position, rebuild it, see the result
  const LOOK = 0, REBUILD = 1, RESULT = 2
  const phase = ref(LOOK)
  var original = {}             // the position to remember
  var rebuilt = {}              // what the player has put back
  var lastColour = "w"
  var showingMine = false
  const boardFen = ref("8/8/8/8/8/8/8/8 w - - 0 1")
  const boardSideCar = ref("markup")
  const squareMarks = ref([])
  const heading = ref("")
  const feedbackHtml = ref("")
  const TOOLS = ["move", "erase"]
  const PALETTE = ["wk", "wq", "wr", "wb", "wn", "wp", "move", "bk", "bq", "br", "bb", "bn", "bp", "erase"]
  const toolLabel = (code) => code == "move" ? translateEnglishWords("Move") :
                              code == "erase" ? translateEnglishWords("Remove") : pieceWords(code)
  const selected = ref("wp")
  var lastSpoken = ""
  var resultSummary = null

  // Move: the board's own move input (drag a piece, or tap it then an empty
  // square); Remove: the board reports the square tapped; a piece: the board
  // puts it down (or takes it off). Outside rebuilding, taps do nothing.
  const sideCarFor = (code) => (code == "move") ? "" : (code == "erase") ? "markup" : code
  const ANY_MOVE = [{ from : "any", to : "any" }]
  const boardMoves = ref([])
  watch([phase, selected], () => {
    boardMoves.value = (phase.value == REBUILD && selected.value == "move") ? ANY_MOVE : []
    boardSideCar.value = (phase.value == REBUILD) ? sideCarFor(selected.value) : "markup"
  })

  function say(text) {
    lastSpoken = text
    emit('string-to-speak', true, text)
  }

  var redrawSpaces = ""
  function showPosition(position) {
    redrawSpaces = (redrawSpaces.length > 32) ? "" : redrawSpaces + " "
    boardFen.value = positionToFen(position) + " w - - 0 1" + redrawSpaces
  }

  const piecesWords = () => pieces.value + " " + translateEnglishWords(pieces.value == 1 ? "piece" : "pieces") +
                            ", " + areaName(area.value).toLowerCase()

  // ---- toolbar, by phase
  const T_REPLICATE = 0, T_NEW = 1, T_READ = 2, T_EXPLAIN = 3, T_CHECK = 4, T_GIVE_UP = 5, T_CLEAR = 6, T_MINE = 7, T_OPTIONS = 8
  const LABELS = { [T_REPLICATE] : "Replicate!", [T_NEW] : "New Position", [T_READ] : "Read", [T_EXPLAIN] : "Explain",
                   [T_CHECK] : "Check", [T_GIVE_UP] : "Give Up", [T_CLEAR] : "Clear", [T_MINE] : "Mine", [T_OPTIONS] : "Options" }
  const toolbarElements = ref([])
  const toolbarTrigger = ref(0)
  function setToolbar() {
    const list = (phase.value == LOOK) ? [T_REPLICATE, T_NEW, T_OPTIONS, T_READ, T_EXPLAIN]
               : (phase.value == REBUILD) ? [T_CHECK, T_GIVE_UP, T_CLEAR, T_READ, T_EXPLAIN]
               : [T_NEW, T_MINE, T_READ, T_EXPLAIN]
    toolbarElements.value = list.map((index) => ({ index, disabled : false,
      label : (index == T_MINE) ? translateEnglishWords(showingMine ? "Correct" : "Mine") : translateEnglishWords(LABELS[index]) }))
    toolbarTrigger.value++
  }

  function toolbarClick(index) {
    switch (index) {
      case T_REPLICATE : startRebuild(); break
      case T_NEW : newPosition(true); break
      case T_READ : readBoard(); break
      case T_EXPLAIN : explainTourInitialize("static_board"); break
      case T_CHECK : check(); break
      case T_GIVE_UP : giveUp(); break
      case T_CLEAR : clearBoard(); break
      case T_MINE : toggleMine(); break
      case T_OPTIONS : showOptions(); break
    }
  }

  // ---- the steps
  // load the file for this many pieces; as ChessVis does, a spread too small
  // for this many pieces moves up. False if the file can't be loaded.
  async function settleArea() {
    let file
    try {
      file = await loadPieces(pieces.value)
    } catch (error) {
      optionsNote.value = translatePhrase("The positions could not be loaded.")
      return false
    }
    availableAreas.value = AREAS.filter((a) => file.areas[a] && file.areas[a].length)
    if (!availableAreas.value.includes(area.value))
      area.value = availableAreas.value.find((a) => a > area.value) || availableAreas.value.at(-1)
    boards = file.areas
    return true
  }

  async function optionsChanged(speak) {
    if (!await settleArea())
      return
    saveSettings("static", { pieces : pieces.value, area : area.value })
    const count = boards[area.value].length
    optionsNote.value = (count < 50) ? translatePhrase("Positions available") + ": " + count : ""
    newPosition(speak)
  }

  function chooseArea(a) {
    if (!availableAreas.value.includes(a))
      return
    area.value = a
    optionsChanged(true)
  }

  function newPosition(speak) {
    const list = boards[area.value] || []
    if (list.length == 0)
      return
    original = fenToPosition(list[Math.floor(Math.random() * list.length)])
    rebuilt = {}
    phase.value = LOOK
    showingMine = false
    boardSideCar.value = "markup"
    squareMarks.value = []
    feedbackHtml.value = ""
    heading.value = translatePhrase("Visualize the Board")
    showPosition(original)
    setToolbar()
    if (speak)
      say(piecesWords() + ". " + positionWords(original, fileWords) + " " + translatePhrase("Say command replicate when ready."))
  }

  function startRebuild() {
    if (phase.value != LOOK)
      return
    phase.value = REBUILD
    rebuilt = {}
    lastColour = "w"
    heading.value = translatePhrase("Put the pieces back")
    boardSideCar.value = sideCarFor(selected.value)
    showPosition(rebuilt)
    setToolbar()
    say(translatePhrase("Board cleared. Put the pieces back, for example white rook f one. Say command check when done."))
  }

  // a tap on the board while rebuilding: the board placed (or took off) the
  // chosen piece and reports the new position; the eraser reports the square
  function boardTapped(fen, square) {
    if (phase.value != REBUILD)
      return
    if (fen == "markup") {
      delete rebuilt[square]
      showPosition(rebuilt)
      return
    }
    rebuilt = fenToPosition(fen)
  }

  function clearBoard() {
    if (phase.value != REBUILD)
      return
    rebuilt = {}
    showPosition(rebuilt)
    say(translatePhrase("Board cleared."))
  }

  function readBoard() {
    if (phase.value == REBUILD)
      say(translatePhrase("Your board") + ": " + positionWords(rebuilt, fileWords))
    else if (phase.value == RESULT && showingMine)
      say(translatePhrase("Your board") + ": " + positionWords(rebuilt, fileWords))
    else
      say(positionWords(original, fileWords))
  }

  const pieceOn = (piece, square, say) => pieceWords(piece) + " " + (say ? squareWords(square, fileWords) : square)

  function check() {
    if (phase.value != REBUILD)
      return
    const result = comparePositions(original, rebuilt)
    const total = Object.keys(original).length
    saveRun("static", { when : Date.now(), pieces : pieces.value, area : area.value, total,
                        correct : result.correct.length,
                        errors : result.missing.length + result.wrong.length + result.extra.length })
    resultSummary = result
    phase.value = RESULT
    boardSideCar.value = "markup"
    showingMine = false
    heading.value = translatePhrase("Result")
    showPosition(original)
    markSquares()
    setToolbar()

    const perfect = result.missing.length + result.wrong.length + result.extra.length == 0
    if (perfect) {
      feedbackHtml.value = translatePhrase("Correct!")
      say(translatePhrase("Correct!") + " " + translatePhrase("All pieces are right."))
      return
    }
    const lines = [], spoken = []
    const right = translateEnglishWords("Correct") + ": " + result.correct.length + " " + translateEnglishWords("of") + " " + total
    lines.push(right); spoken.push(right + ".")
    if (result.missing.length) {
      lines.push("<span class='sb-missing'>" + translatePhrase("Missing") + ": " + result.missing.map((m) => pieceOn(m.piece, m.square, false)).join(", ") + "</span>")
      spoken.push(translatePhrase("Missing") + ": " + result.missing.map((m) => pieceOn(m.piece, m.square, true)).join(", ") + ".")
    }
    if (result.wrong.length) {
      lines.push("<span class='sb-wrong'>" + translatePhrase("Wrong piece") + ": " + result.wrong.map((w) => w.square + " " + pieceWords(w.given) + " → " + pieceWords(w.piece)).join(", ") + "</span>")
      spoken.push(translatePhrase("Wrong piece") + ": " + result.wrong.map((w) => squareWords(w.square, fileWords) + ", " + pieceWords(w.given) + ", " + translatePhrase("should be") + " " + pieceWords(w.piece)).join(". ") + ".")
    }
    if (result.extra.length) {
      lines.push("<span class='sb-wrong'>" + translatePhrase("Not there") + ": " + result.extra.map((e) => pieceOn(e.given, e.square, false)).join(", ") + "</span>")
      spoken.push(translatePhrase("Not there") + ": " + result.extra.map((e) => pieceOn(e.given, e.square, true)).join(", ") + ".")
    }
    feedbackHtml.value = lines.join("<br>")
    say(spoken.join(" "))
  }

  // after Check: right pieces framed green, missing yellow, wrong and extra red
  function markSquares() {
    const r = resultSummary
    if (!r)
      return
    squareMarks.value = []
    nextTick(() => {
      squareMarks.value = [
        ...r.correct.map((square) => ({ square, color : "green_frame" })),
        ...r.missing.map((m) => ({ square : m.square, color : "yellow_frame" })),
        ...r.wrong.map((w) => ({ square : w.square, color : "red_frame" })),
        ...r.extra.map((e) => ({ square : e.square, color : "red_frame" })),
      ]
    })
  }

  function toggleMine() {
    if (phase.value != RESULT)
      return
    showingMine = !showingMine
    showPosition(showingMine ? rebuilt : original)
    markSquares()
    setToolbar()
    say(showingMine ? translatePhrase("Your board") : translatePhrase("The correct board"))
  }

  function giveUp() {
    if (phase.value != REBUILD)
      return
    phase.value = RESULT
    resultSummary = comparePositions(original, rebuilt)
    showingMine = false
    boardSideCar.value = "markup"
    heading.value = translatePhrase("The correct board")
    showPosition(original)
    markSquares()
    feedbackHtml.value = ""
    setToolbar()
    say(translatePhrase("The correct board") + ": " + positionWords(original, fileWords))
  }

  // ---- what was said
  function placeByVoice(words) {
    const { actions, colour } = parsePlacement(words, lastColour)
    lastColour = colour
    if (actions.length == 0)
      return false
    const said = []
    for (const action of actions) {
      if (action.move) {
        if (rebuilt[action.from]) {
          rebuilt[action.square] = rebuilt[action.from]
          delete rebuilt[action.from]
          said.push(pieceOn(rebuilt[action.square], action.square, true))
        }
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
    showPosition(rebuilt)
    if (said.length)
      say(said.join(", ") + ".")
    return true
  }

  function processCommand(words) {
    const has = (word) => words.includes(word)
    if (has("explain")) explainTourInitialize("static_board")
    else if (has("done")) done()
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
    else if (has("replicate") || has("ready")) startRebuild()
    else if (has("check")) check()
    else if (has("give") || has("show")) giveUp()
    else if (has("clear")) clearBoard()
    else if (has("read")) readBoard()
    else if (has("mine") || has("correct")) toggleMine()
    else if (has("new")) newPosition(true)
    else if (phase.value == LOOK && (has("options") || has("option"))) showOptions()
    else if (has("repeat") && lastSpoken) say(lastSpoken)
    else if (phase.value == LOOK && (has("pieces") || has("piece"))) {
      const n = numberFromWords(words)
      if (n >= 1 && n <= 32) {
        pieces.value = n
        optionsChanged(true)
      }
    }
    else if (phase.value == LOOK) {
      const named = AREAS.find((a) => has(AREA_NAMES[a].toLowerCase()))
      if (named)
        chooseArea(named)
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
    const at = words.indexOf("command")
    if (at >= 0)
      processCommand(words.slice(at + 1))
    else if (phase.value == REBUILD)
      placeByVoice(words)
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
  // Changes are kept as they are made; the new position comes when the
  // player leaves the options, so stepping through them reads nothing.
  const multipleOptionsArray = ref([])
  const singleOptionArray = ref([])
  const singleOptionHeading = ref("")
  const singleOptionSelected = ref("")
  const optionsWordsSpoken = ref("")
  const optionsWordsSpokenTrigger = ref(0)
  var singleOptionFor = 0
  var explainReturnTo = SHOW_EXERCISE
  var optionsAtStart = ""

  function optionChoices() {
    const pieceNumbers = Array.from({ length : 32 }, (_, i) => i + 1)
    return [
      { heading : translateEnglishWords("Pieces"), headingWords : "pieces",
        display : pieceNumbers.map(String), displayWords : pieceNumbers.map((n) => "pieces " + wordsForNumber(n)),
        values : pieceNumbers, current : pieces.value, currentString : String(pieces.value) },
      { heading : translateEnglishWords("Spread"), headingWords : "spread",
        display : availableAreas.value.map((a) => AREA_NAMES[a]),
        displayWords : availableAreas.value.map((a) => AREA_NAMES[a].toLowerCase()),
        values : availableAreas.value, current : area.value, currentString : areaName(area.value) },
    ].map((option, index) => ({ ...option, index }))
  }

  function showOptions() {
    if (showState.value == SHOW_EXERCISE)
      optionsAtStart = pieces.value + "-" + area.value
    multipleOptionsArray.value = optionChoices()
    emit("word-list", buildWordListFromChoiceList(multipleOptionsArray.value.map((o) => o.headingWords)))
    showState.value = SHOW_MULTI_OPTIONS
  }

  function multiOptionsClick(index) {
    singleOptionFor = index
    const option = optionChoices()[index]
    singleOptionHeading.value = option.heading
    singleOptionArray.value = option.values.map((value, i) => ({ index : i,
        name : translateEnglishWords(option.display[i]), words : option.displayWords[i], id : value, radio : "" + value }))
    singleOptionSelected.value = "" + option.current
    emit("word-list", buildWordListFromChoiceList(option.displayWords))
    showState.value = SHOW_SINGLE_OPTION
  }

  async function singleOptionClick(index) {
    const value = Number(singleOptionArray.value[index].radio)
    singleOptionSelected.value = "" + value
    if (singleOptionFor == 0) {
      pieces.value = value
      await settleArea()            // a spread too small for this many pieces moves up
    }
    else
      area.value = value
    saveSettings("static", { pieces : pieces.value, area : area.value })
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
    if (selected == "done") {
      showState.value = SHOW_EXERCISE
      emit("word-list", wordlistExercise)
      nextTick(updateWidthHeights)
      // a new position only if something changed
      if (pieces.value + "-" + area.value != optionsAtStart)
        optionsChanged(true)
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
  const BELOW_BOARD = 190      // heading, options or the piece palette, feedback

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

  setToolbar()
  onMounted(() => nextTick(() => optionsChanged(false)))
  doStartupCheck(false, () => {
    updateWidthHeights()
    // the first position is read once it's loaded
    loadPieces(pieces.value).then(() => setTimeout(() => {
      say(translatePhrase("Static Board") + ". " + piecesWords() + ". " + positionWords(original, fileWords) + " " +
          translatePhrase("Say command replicate when ready."))
    }, 300)).catch(() => {})
  })
</script>

<style scoped>
.sb-heading { font-weight: 600; margin: 4px 0 8px; }
.sb-options { display: flex; flex-direction: column; gap: 8px; align-items: center; }
.sb-option { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; justify-content: center; }
.sb-option select { font-size: 16px; padding: 4px 8px; color: inherit; background: transparent; border: 1px solid currentColor; border-radius: 4px; }
.sb-option select option { color: #000; }
.sb-area { padding: 6px 10px; border: 1px dotted currentColor; border-radius: 4px; background: transparent; color: inherit; font-size: 15px; }
.sb-area.sb-on, .sb-piece.sb-on { background: #5470a8; color: #fff; border-style: solid; }
.sb-area:disabled { opacity: 0.35; }
.sb-note { font-size: 14px; opacity: 0.8; }
/* white pieces over black ones, 2 x 6, then Move and Remove */
.sb-palette { display: grid; grid-template-columns: repeat(6, 1fr) 0.9fr; gap: 4px; max-width: 420px; margin: 0 auto; }
.sb-piece.sb-tool { aspect-ratio: auto; }
.sb-tool-label { line-height: 1.1; }
.sb-tool-label small { font-size: 11px; }
.sb-piece { aspect-ratio: 1; border: 1px dotted currentColor; border-radius: 4px; background: #c8c8c8; color: #222; padding: 2px; font-size: 20px; display: flex; align-items: center; justify-content: center; }
.sb-piece-image { width: 100%; height: 100%; }
.sb-feedback { margin-top: 10px; line-height: 1.35; }
.sb-feedback :deep(.sb-missing) { color: #b07d00; }
.sb-feedback :deep(.sb-wrong) { color: #d64545; }
</style>
