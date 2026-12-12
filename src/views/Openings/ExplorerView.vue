<template>
  <ion-page id="explorer-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <!-- Options, two levels as elsewhere in the app: the list of options, then one option's choices -->
      <div v-if="showState == SHOW_MULTIPLE_OPTIONS">
        <MultiOptions :displayArray="multipleOptionsArray"
                      :wordsSpoken="multiOptionsWordsSpoken"
                      :wordsSpokenTrigger="multiOptionsWordsSpokenTrigger"
                      @item-selected="multipleOptionSelected"
                      @toolbar-click="multiOptionsToolbarClick" />
      </div>

      <!-- Rating Band: checkboxes, bands next to each other (RatingBandPicker.vue) -->
      <div v-if="showState == SHOW_BAND_PICKER">
        <RatingBandPicker :band="settings.band" :bandTo="settings.bandTo"
                          :wordsSpoken="bandWordsSpoken" :wordsSpokenTrigger="bandWordsSpokenTrigger"
                          @change="(band, bandTo) => saveSettings({ band, bandTo })" @toolbar-click="bandPickerToolbarClick"
                          @word-list="(list) => emit('word-list', list)" @string-to-speak="(a, text) => emit('string-to-speak', true, text)" />
      </div>

      <div v-if="showState == SHOW_SINGLE_OPTION">
        <SingleOption :displayArray="singleOptionArray"
                      :descriptionHeading="singleOptionHeading"
                      :initialSelected="singleOptionSelected"
                      :wordsSpoken="singleOptionWordsSpoken"
                      :wordsSpokenTrigger="singleOptionWordsSpokenTrigger"
                      @item-selected="singleOptionClick"
                      @toolbar-click="singleOptionToolbarClick" />
      </div>

      <div v-show="showState == SHOW_EXPLORER">
        <TopLine :style="styleTopline" :title="topLineTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
        <div :style="styleMiddle">
          <div :style="styleBoard" aria-hidden="true">
            <CMChessboard :fen="boardFen" :validMoves="availableMoves" :orientation="orientation" :boardSize="boardSize"
                          :flagBadMove="false" :canPromoteToAnyPiece="true" @board-move="boardMove" />
          </div>

          <!-- portrait: one scrolling area under the board; landscape (as ChessVis): the line
               under the board, the list a strip in the middle, the chart the rest -->
          <div :style="styleTextArea" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
           <div :style="styleInfo">
            <div class="ex-line" v-if="lineText">{{ lineText }}</div>
            <div class="ex-status" aria-live="polite">{{ status }}</div>
           </div>
           <div :style="styleList">
            <div class="ex-whose" v-if="moves.length">{{ opponentsTurn ? opponentsChoice : yourChoice }}</div>
            <table class="ex-moves" v-if="moves.length">
              <thead>
                <tr>
                  <th></th><th></th>
                  <th class="ex-num">{{ lineLabel }}</th>
                  <th class="ex-num">{{ hereLabel }}</th>
                  <th class="ex-sym"></th>
                  <th class="ex-num">{{ gamesLabel }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(m, i) in moves" :key="m.uci" :class="{ 'ex-picked' : m.selected }">
                  <td>
                    <input type="checkbox" :checked="m.selected" @change="toggleCompare(i)"
                           :aria-label="compareLabel + ' ' + m.san" />
                  </td>
                  <td class="ex-move" @click="playListed(i)">{{ i + 1 }}. {{ m.san }}</td>
                  <td class="ex-num" @click="playListed(i)">{{ (opponentsTurn ? reachPercent * m.percent / 100 : reachPercent).toFixed(2) }}%</td>
                  <td class="ex-num" @click="playListed(i)">{{ m.percent.toFixed(1) }}%</td>
                  <td class="ex-sym" @click="playListed(i)">{{ scoreSymbol(m.score) }}</td>
                  <td class="ex-num" @click="playListed(i)">{{ gamesText(m.games) }}</td>
                </tr>
              </tbody>
            </table>
           </div>
            <div class="ex-chart" :style="styleChart" v-if="chartOptions">
              <ag-charts :options="chartOptions" />
            </div>
          </div>
        </div>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  // The opening explorer, from ChessVis, on static files (explorerData.js):
  // for the position on the board, the moves played in Lichess rapid games
  // between players of the same strength, how often White won, and how the
  // games stood at move 15 by Stockfish. Tapping a move (or saying its number)
  // plays it; its checkbox (or "compare" and its number) puts it on the chart,
  // the top two to start with. Any move can also be played on the board.

  import { IonPage, IonContent } from '@ionic/vue'
  import { computed } from "@vue/reactivity"
  import { ref, watch } from 'vue'
  import { Chess } from 'chess.js'
  import { AgCharts } from 'ag-charts-vue3'
  import { ModuleRegistry, BarSeriesModule, CategoryAxisModule, NumberAxisModule, LegendModule } from 'ag-charts-community'

  import CMChessboard from '@/components/CMChessboard.vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import MultiOptions from '@/components/MultiOptions.vue'
  import SingleOption from '@/components/SingleOption.vue'
  import RatingBandPicker from '@/components/RatingBandPicker.vue'
  import { buildWordListFromChoiceList } from '@/composables/wordlistSupport.js'
  import { buildExplorerPrompt, PERSONAS } from '@/composables/explorerPrompt.js'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { doStartupCheck } from '@/composables/startupCheck.js'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { buildStyleToolbar, buildStyleTopline, availableWidthHeight, buildStyleMiddle,
           calculateChessBoardRect, isScreenPortraitOrientation } from '@/composables/screenSize'
  import { buildAvailableMoves } from '@/composables/blindfoldSupport.js'
  import { numbersFromWords } from '@/composables/numberWords.js'
  import { positionRows, summarizeMoves, loadOpenings, loadExplorerIndex, positionKey, BIN_LABELS, BANDS, bandRange,
           scoreSymbol, gamesText, linePercent } from '@/composables/explorerData.js'
  import { loadExplorerSettings, saveExplorerSettings } from '@/composables/explorerSettings.js'

  ModuleRegistry.registerModules([BarSeriesModule, CategoryAxisModule, NumberAxisModule, LegendModule])

  const emit = defineEmits(['where-next', 'word-list', 'mic-is-muted', 'string-to-speak'])
  const props = defineProps({
    wordsSaid : { type : String, default : "" },
    wordsSaidTrigger : { type : Number, default : 0 }
  })
  const wordsSaidTrigger = computed({ get() { return props.wordsSaidTrigger } })

  const connectionStore = useConnectionStore()
  const windowSizeStore = useWindowSizeStore()
  const isDark = ref(connectionStore.getDarkmode != "light")

  const SHOW_EXPLORER = 0, SHOW_EXPLAINTOUR = 1, SHOW_MULTIPLE_OPTIONS = 2, SHOW_SINGLE_OPTION = 3, SHOW_BAND_PICKER = 4
  const showState = ref(SHOW_EXPLORER)

  const TITLE = translatePhrase("Opening Explorer")
  const topLineTitle = ref(TITLE)
  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted", microphoneIsMuted.value)

  const gamesLabel = translateEnglishWords("Games")
  const lineLabel = translatePhrase("Your games")
  const hereLabel = translateEnglishWords("Here")
  const opponentsChoice = translatePhrase("Opponent's choice: how often your games get here, and the share of games here")
  const yourChoice = translatePhrase("Your choice: your games get here this often whichever you play; the share of games here")
  const compareLabel = translateEnglishWords("Compare")

  // ---- voice: a move's number plays it; "compare" and a number puts it on the chart
  const WORDS = "command back flip turn ask options option compare explain done mute listen " +
                "one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen " +
                "sixteen seventeen eighteen nineteen twenty thirty"
  emit("word-list", WORDS)

  // ---- the line being explored
  const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
  var chess = new Chess()
  var history = []                     // per move played: the moves picked for the chart before it
  const boardFen = ref(START)
  const orientation = ref("white")
  const availableMoves = ref([])
  const moves = ref([])                // the explorer's moves for this position
  const status = ref("")
  const lineText = ref("")
  const chartOptions = ref(null)
  // the side being played is the board's orientation; on the opponent's turn the
  // list says how often the player's games reach each move (as in ChessVis)
  const opponentsTurn = ref(false)
  const reachPercent = ref(100)        // how often the player's games reach this position
  var openings = {}
  var openingName = ""
  var lastRows = []

  const settings = ref(loadExplorerSettings())

  // ---- screen
  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))
  const styleBoard = ref({ position : "absolute", top : "0px", left : "0px", width : "0px", height : "0px" })
  const styleTextArea = ref({ position : "absolute", "overflow-y" : "auto", top : "0px", left : "0px", width : "0px", height : "0px" })
  const styleInfo = ref({})
  const styleList = ref({})
  const styleChart = ref({})
  const chartHeight = ref(230)
  const boardSize = ref(100)

  function updateWidthHeights() {
    const space = availableWidthHeight()
    styleToolbar.value = buildStyleToolbar(space)
    styleTopline.value = buildStyleTopline(space)
    styleMiddle.value = buildStyleMiddle(space)
    const portrait = isScreenPortraitOrientation(space)
    const middleHeight = space.height - 56
    if (portrait) {
      // as ChessVis: the board at most 40% of the height, centred, the line and
      // status under it; below, the list as wide as it needs and the chart the rest.
      // On a phone there isn't room for both side by side: the list, then the chart.
      const side = Math.floor(Math.min(space.width - space.leftRightIndent * 2, middleHeight * 0.4))
      boardSize.value = side
      styleBoard.value = { ...styleBoard.value, top : "0px", left : Math.floor((space.width - side) / 2) + "px", width : side + "px", height : side + "px" }
      const left = space.leftRightIndent
      const width = space.width - left * 2
      const infoTop = side + 4, infoHeight = 40
      const restTop = infoTop + infoHeight, restHeight = middleHeight - restTop
      const LIST_WIDTH = 340
      if (width >= LIST_WIDTH + 300) {
        styleTextArea.value = { position : "absolute", top : "0px", left : "0px", width : space.width + "px", height : middleHeight + "px",
                                "pointer-events" : "none", background : "transparent" }
        styleInfo.value = { position : "absolute", top : infoTop + "px", left : left + "px", width : width + "px", height : infoHeight + "px",
                            overflow : "hidden", "pointer-events" : "auto" }
        styleList.value = { position : "absolute", top : restTop + "px", left : left + "px", width : LIST_WIDTH + "px",
                            height : restHeight + "px", "overflow-y" : "auto", "pointer-events" : "auto" }
        styleChart.value = { position : "absolute", top : restTop + "px", left : (left + LIST_WIDTH + 10) + "px",
                             width : (width - LIST_WIDTH - 10) + "px", height : restHeight + "px", "pointer-events" : "auto", "margin-top" : "0px" }
        chartHeight.value = restHeight - 4
      }
      else {
        styleTextArea.value = { position : "absolute", "overflow-y" : "auto", top : infoTop + "px", left : left + "px",
                                width : width + "px", height : (middleHeight - infoTop) + "px" }
        styleInfo.value = {}
        styleList.value = {}
        styleChart.value = {}
        chartHeight.value = Math.max(220, Math.min(320, restHeight - 40))
      }
    }
    else {
      // the board at most a quarter of the width and three quarters of the height
      const side = Math.floor(Math.min(space.width * 0.25, middleHeight * 0.75))
      const left = space.leftRightIndent
      boardSize.value = side
      styleBoard.value = { ...styleBoard.value, top : "0px", left : left + "px", width : side + "px", height : side + "px" }
      // the area right of and under the board; it lets taps through to the board
      styleTextArea.value = { position : "absolute", top : "0px", left : "0px", width : space.width + "px", height : middleHeight + "px",
                              "pointer-events" : "none", background : "transparent" }
      const listLeft = left + side + 10
      const listWidth = Math.max(300, Math.floor(space.width * 0.24))
      styleInfo.value = { position : "absolute", top : (side + 6) + "px", left : left + "px", width : side + "px",
                          height : (middleHeight - side - 6) + "px", "overflow-y" : "auto", "pointer-events" : "auto" }
      styleList.value = { position : "absolute", top : "0px", left : listLeft + "px", width : listWidth + "px",
                          height : middleHeight + "px", "overflow-y" : "auto", "pointer-events" : "auto" }
      const chartLeft = listLeft + listWidth + 10
      styleChart.value = { position : "absolute", top : "0px", left : chartLeft + "px", width : (space.width - chartLeft - space.leftRightIndent) + "px",
                           height : middleHeight + "px", "pointer-events" : "auto", "margin-top" : "0px" }
      chartHeight.value = middleHeight - 4
    }
    if (chartOptions.value)
      buildChart()
  }
  updateWidthHeights()
  watch(() => windowSizeStore.getWindowSize, () => updateWidthHeights())

  const TOOLBAR_BACK = 0, TOOLBAR_FLIP = 1, TOOLBAR_AI = 2, TOOLBAR_OPTIONS = 3, TOOLBAR_EXPLAIN = 4
  const toolbarElements = ref([
    { index : TOOLBAR_BACK, label : translateEnglishWords("Back"), disabled : true },     // at the starting position
    { index : TOOLBAR_FLIP, label : translateEnglishWords("Flip"), disabled : false },
    { index : TOOLBAR_AI, label : "AI", disabled : false },
    { index : TOOLBAR_OPTIONS, label : translateEnglishWords("Options"), disabled : false },
    { index : TOOLBAR_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false },
  ])
  const toolbarTrigger = ref(0)

  doStartupCheck(true, () => {})
  start()

  async function start() {
    try {
      const index = await loadExplorerIndex()
      if (!index) {
        status.value = translatePhrase("The opening explorer's data isn't published yet.")
        return
      }
      openings = await loadOpenings()
    } catch (e) {
      status.value = translatePhrase("The opening explorer needs the internet the first time you look at a position.")
      return
    }
    showPosition()
  }

  // ---- the position

  const signed = (n) => (n > 0 ? "+" : "") + n.toFixed(2)

  async function showPosition(keepPicked = null) {
    boardFen.value = chess.fen()
    // nothing to take back at the starting position
    toolbarElements.value[TOOLBAR_BACK].disabled = history.length == 0
    toolbarTrigger.value++
    availableMoves.value = buildAvailableMoves(chess.moves({ verbose : true }), true)
    lineText.value = lineString()
    const name = openings[positionKey(chess.fen())]
    if (name)
      openingName = name
    topLineTitle.value = openingName || TITLE
    let rows
    try {
      rows = await positionRows(chess.fen())
    } catch (e) {
      moves.value = []
      chartOptions.value = null
      status.value = translatePhrase("This position isn't on the device yet. It needs the internet once.")
      return
    }
    lastRows = rows
    const playerIsWhite = orientation.value == "white"
    opponentsTurn.value = (chess.turn() == "w") != playerIsWhite
    try {
      reachPercent.value = await linePercent(chess.history(), playerIsWhite, shareAt, Chess)
    } catch (e) {
      reachPercent.value = 0
    }
    const { moves : found, total } = summarizeMoves(rows, settings.value.band, settings.value.bandTo)
    const picked = keepPicked || []
    const listed = found.slice(0, 30).map((m, i) => {
      const test = new Chess(chess.fen())
      let san = m.uci
      try { san = test.move({ from : m.uci.slice(0, 2), to : m.uci.slice(2, 4), promotion : m.uci[4] }).san } catch (e) {}
      return { ...m, san, selected : picked.length ? picked.includes(m.uci) : i < 2 }
    })
    moves.value = listed
    const level = levelName()
    status.value = total == 0
      ? (rows.length ? translatePhrase("No games at this level") + ": " + level : translatePhrase("No games reached this position."))
      : total.toLocaleString() + " " + translateEnglishWords("games") + ", " + level
    buildChart()
  }

  // a move's share of a position's games, at the levels shown
  async function shareAt(fen, uci) {
    const { moves : found } = summarizeMoves(await positionRows(fen), settings.value.band, settings.value.bandTo)
    const move = found.find((m) => m.uci == uci)
    return move ? move.percent : 0
  }

  function lineString() {
    const sans = chess.history()
    const parts = []
    for (let i = 0; i < sans.length; i += 2)
      parts.push((i / 2 + 1) + ". " + sans[i] + (sans[i + 1] ? " " + sans[i + 1] : ""))
    return parts.join(" ")
  }

  function buildChart() {
    const chosen = moves.value.filter((m) => m.selected && m.binTotal > 0)
    if (!chosen.length) {
      chartOptions.value = null
      return
    }
    const data = BIN_LABELS.map((label, bin) => {
      const point = { bin : translatePhrase(label) }
      for (const m of chosen)
        point[m.uci] = Math.round(m.binPercents[bin] * 10) / 10
      return point
    })
    const text = isDark.value ? "#dddddd" : "#333333"
    chartOptions.value = {
      data,
      background : { visible : false },
      height : chartHeight.value,
      // as ChessVis: hovering changes only the bar under the pointer, not the others
      series : chosen.map((m) => ({ type : "bar", xKey : "bin", yKey : m.uci, yName : m.san,
        highlight : { highlightedItem : { fill : "#ffd54a" }, unhighlightedItem : { opacity : 1 },
                      highlightedSeries : { opacity : 1 }, unhighlightedSeries : { opacity : 1 }, bringToFront : false } })),
      axes : {
        x : { type : "category", position : "bottom", label : { fontSize : 10, color : text } },
        y : { type : "number", position : "left", label : { fontSize : 10, color : text, formatter : (p) => p.value + "%" } },
      },
      legend : { position : "top", item : { label : { color : text } } },
    }
  }

  // ---- playing and comparing

  function play(move) {
    const before = moves.value.filter((m) => m.selected).map((m) => m.uci)
    try {
      chess.move(move)
    } catch (e) {
      return false
    }
    history.push(before)
    showPosition()
    return true
  }

  function playListed(i) {
    const m = moves.value[i]
    if (m)
      play({ from : m.uci.slice(0, 2), to : m.uci.slice(2, 4), promotion : m.uci[4] })
  }

  function boardMove(i) {
    const chosen = availableMoves.value[i] && availableMoves.value[i].chessJS
    if (chosen)
      play({ from : chosen.from, to : chosen.to, promotion : chosen.promotion })
  }

  function toggleCompare(i) {
    const m = moves.value[i]
    if (!m)
      return
    m.selected = !m.selected
    buildChart()
  }

  function back() {
    if (!history.length)
      return
    chess.undo()
    const picked = history.pop()
    recomputeOpening()
    showPosition(picked)
  }

  // after taking a move back, the name is the last one along the line
  function recomputeOpening() {
    const replay = new Chess()
    openingName = ""
    for (const san of chess.history()) {
      replay.move(san)
      const name = openings[positionKey(replay.fen())]
      if (name)
        openingName = name
    }
  }

  // ---- the rating band: which players' games are shown (explorerSettings.js)

  // "Intermediate (1400-1599)", "Beginner+ and Intermediate (1200-1599)", "Beginner - Advanced (under 1800)"
  function levelName() {
    const { band, bandTo } = settings.value
    const names = []
    for (let i = band; i <= bandTo; i++)
      names.push(translatePhrase(BANDS[i].name))
    // two: "Beginner+ and Intermediate"; more: "Beginner - Advanced"
    const joined = names.length > 2 ? names[0] + " - " + names[names.length - 1]
                 : names.length == 2 ? names[0] + " " + translateEnglishWords("and") + " " + names[1] : names[0]
    return joined + " (" + bandRange(band, bandTo) + ")"
  }

  function saveSettings(changes) {
    settings.value = { ...settings.value, ...changes }
    saveExplorerSettings(settings.value)
  }

  const personaOf = (value) => PERSONAS.find((p) => p.value == value) || PERSONAS[0]

  // ---- Options: Rating Band is checkboxes (RatingBandPicker.vue), Persona a
  // list to choose from; FEN and PGN to Clipboard copy at once and stay on the list

  const OPTIONS = [
    { heading : "Rating Band", words : "rating band" },
    { heading : "Persona", words : "persona" },
    { heading : "FEN to Clipboard", words : "fen" },
    { heading : "PGN to Clipboard", words : "pgn" },
  ]
  const OPTION_BAND = 0, OPTION_PERSONA = 1, OPTION_FEN = 2, OPTION_PGN = 3

  const multipleOptionsArray = ref([])
  const multiOptionsWordsSpoken = ref("")
  const multiOptionsWordsSpokenTrigger = ref(0)
  const singleOptionArray = ref([])
  const singleOptionHeading = ref("")
  const singleOptionSelected = ref("")
  const singleOptionWordsSpoken = ref("")
  const singleOptionWordsSpokenTrigger = ref(0)
  var singleOptionWhich = OPTION_PERSONA
  var copiedNote = ["", "", "", ""]         // "Copied" under FEN / PGN once done

  function optionChoices(which) {
    return PERSONAS.map((p) => ({ name : translatePhrase(p.label), words : p.words, value : p.value }))
  }

  function openOptions() {
    const current = [levelName(), translatePhrase(personaOf(settings.value.persona).label), copiedNote[OPTION_FEN], copiedNote[OPTION_PGN]]
    multipleOptionsArray.value = OPTIONS.map((o, i) => ({
      index : i, heading : translatePhrase(o.heading), headingWords : o.words, varname : "" + i,
      display : [], displayWords : [], values : [], current : "", currentString : current[i]
    }))
    showState.value = SHOW_MULTIPLE_OPTIONS
    emit("word-list", buildWordListFromChoiceList(OPTIONS.map((o) => o.words)))
  }

  async function multipleOptionSelected(i) {
    if (i == OPTION_FEN || i == OPTION_PGN) {
      // the PGN without chess.js's empty "?" headers: just the moves, as sites import it
      const copied = await copyText(i == OPTION_FEN ? chess.fen() : chess.pgn().replace(/^\[.*\]\s*$/gm, "").trim())
      copiedNote[i] = copied ? translateEnglishWords("Copied") : translatePhrase("Couldn't copy")
      openOptions()
      return
    }
    if (i == OPTION_BAND) {
      showState.value = SHOW_BAND_PICKER
      return
    }
    singleOptionWhich = i
    const choices = optionChoices(i)
    singleOptionHeading.value = translatePhrase(OPTIONS[i].heading)
    singleOptionArray.value = choices.map((c, j) => ({ index : j, name : c.name, id : c.value, words : c.words, radio : c.value }))
    singleOptionSelected.value = personaOf(settings.value.persona).value
    showState.value = SHOW_SINGLE_OPTION
    emit("word-list", buildWordListFromChoiceList(choices.map((c) => c.words)))
  }

  function singleOptionClick(j) {
    const value = singleOptionArray.value[j].radio
    singleOptionSelected.value = value
    saveSettings({ persona : value })
  }

  function optionsToolbar(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "explain") explainTourInitialize(showState.value == SHOW_SINGLE_OPTION ? "options_single" : "options_multiple")
    return what == "done"
  }

  function multiOptionsToolbarClick(what) {
    if (optionsToolbar(what))
      backToExplorer()
  }

  function singleOptionToolbarClick(what) {
    if (optionsToolbar(what))
      openOptions()
  }

  const bandWordsSpoken = ref("")
  const bandWordsSpokenTrigger = ref(0)

  function bandPickerToolbarClick(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "explain") explainTourInitialize()
    else if (what == "done") openOptions()
  }

  function backToExplorer() {
    copiedNote = ["", "", "", ""]
    showState.value = SHOW_EXPLORER
    emit("word-list", WORDS)
    showPosition(moves.value.filter((m) => m.selected).map((m) => m.uci))
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch (e) {
      return false
    }
  }

  // ---- AI: a prompt for the ticked moves (ChessVis's), copied to paste into any AI

  async function askAI() {
    const chosen = moves.value.filter((m) => m.selected && m.binTotal > 0)
    if (!chosen.length) {
      status.value = translatePhrase("Tick a move on the list to ask the AI about it.")
      return
    }
    const prompt = buildExplorerPrompt({
      persona : personaOf(settings.value.persona).value,
      ratingRange : bandRange(settings.value.band, settings.value.bandTo),
      color : chess.turn() == "w" ? "White" : "Black",
      openingName : openingName,
      movesPlayed : chess.history(),
      moves : chosen.map((m) => ({ san : m.san, gamesText : gamesText(m.games), binPercents : m.binPercents })),
      language : connectionStore.getLanguageInUse || "en"
    })
    status.value = (await copyText(prompt))
      ? translatePhrase("AI prompt copied. Paste it into ChatGPT, Claude or another AI.")
      : translatePhrase("Couldn't copy the AI prompt.")
  }

  // ---- toolbar, top line, explain, voice

  function toolbarClick(index) {
    if (index == TOOLBAR_BACK) back()
    else if (index == TOOLBAR_FLIP) {
      orientation.value = orientation.value == "white" ? "black" : "white"
      showPosition(moves.value.filter((m) => m.selected).map((m) => m.uci))
    }
    else if (index == TOOLBAR_AI) askAI()
    else if (index == TOOLBAR_OPTIONS) openOptions()
    else if (index == TOOLBAR_EXPLAIN) explainTourInitialize()
  }

  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  function toplineClick(what) {
    if (what == "done") emit("where-next", "/")
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }

  const explainTourWordsSpoken = ref("")
  const explainTourScreen = ref("")
  const explainTourWordsSpokenTrigger = ref(0)

  // the explorer's page, or the options' pages; Done goes back to where it was asked
  var explainFrom = SHOW_EXPLORER

  function explainTourInitialize(screen = "opening_explorer") {
    explainFrom = showState.value
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = screen
    emit("word-list", connectionStore.getExplainTourWords)
  }

  function explainTourToolbarClick(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "done") {
      if (explainFrom == SHOW_MULTIPLE_OPTIONS) openOptions()
      else if (explainFrom == SHOW_BAND_PICKER) showState.value = SHOW_BAND_PICKER
      else if (explainFrom == SHOW_SINGLE_OPTION) multipleOptionSelected(singleOptionWhich)
      else {
        showState.value = SHOW_EXPLORER
        emit("word-list", WORDS)
      }
    }
  }

  watch(wordsSaidTrigger, () => processWords(props.wordsSaid))

  function processWords(text) {
    if (showState.value == SHOW_EXPLAINTOUR) {
      explainTourWordsSpoken.value = text
      explainTourWordsSpokenTrigger.value++
      return
    }
    if (showState.value == SHOW_MULTIPLE_OPTIONS) {
      multiOptionsWordsSpoken.value = text
      multiOptionsWordsSpokenTrigger.value++
      return
    }
    if (showState.value == SHOW_SINGLE_OPTION) {
      singleOptionWordsSpoken.value = text
      singleOptionWordsSpokenTrigger.value++
      return
    }
    if (showState.value == SHOW_BAND_PICKER) {
      bandWordsSpoken.value = text
      bandWordsSpokenTrigger.value++
      return
    }
    const words = text.toLowerCase().split(" ")
    const at = words.indexOf("command")
    if (at < 0)
      return
    const said = words.slice(at + 1)
    const has = (word) => said.includes(word)
    const numbers = numbersFromWords(said)
    if (has("compare") && numbers.length) toggleCompare(numbers[0] - 1)
    else if (numbers.length) playListed(numbers[0] - 1)
    else if (has("back")) back()
    else if (has("flip") || has("turn")) toolbarClick(TOOLBAR_FLIP)
    else if (has("ask")) askAI()
    else if (has("options") || has("option")) openOptions()
    else if (has("explain")) explainTourInitialize()
    else if (has("done")) emit("where-next", "/")
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
  }
</script>

<style scoped>
.ex-line { font-size: 0.85em; opacity: 0.8; margin-bottom: 2px; }
.ex-status { font-size: 0.9em; margin-bottom: 4px; }
.ex-moves { width: 100%; border-collapse: collapse; font-size: 0.95em; }
.ex-moves th { font-weight: normal; font-size: 0.8em; opacity: 0.7; text-align: left; }
.ex-moves td { padding: 3px 4px; cursor: pointer; }
.ex-move { font-weight: bold; }
.ex-num { text-align: right; }
.ex-sym { text-align: center; font-weight: bold; }
.ex-whose { font-size: 0.8em; opacity: 0.75; margin: 2px 0; }
.ex-picked { background: rgba(120, 160, 255, 0.15); }
.ex-chart { margin-top: 6px; }
</style>
