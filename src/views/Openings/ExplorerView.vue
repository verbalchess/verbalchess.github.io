<template>
  <ion-page id="explorer-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <!-- the rating range: a two-knob slider, as in ChessVis -->
      <div v-if="showState == SHOW_RANGE" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
        <TopLine :style="styleTopline" :title="rangeTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="rangeTopline" />
        <div :style="styleMiddle" class="ex-range">
          <div class="ex-range-value" aria-live="polite">{{ rangeDraft.lower }} - {{ rangeDraft.upper }}</div>
          <ion-range :dual-knobs="true" :min="span.low" :max="span.high" :step="50" :pin="true" :snaps="false"
                     :value="rangeDraft" :aria-label="rangeTitle" @ionInput="(e) => rangeDraft = e.detail.value">
            <div slot="start">{{ span.low }}</div>
            <div slot="end">{{ span.high }}</div>
          </ion-range>
          <p class="ex-range-note">{{ rangeNote }}</p>
        </div>
        <ToolBar :style="styleToolbar" :elements="rangeToolbar" :trigger="rangeToolbarTrigger" @toolbar-click="rangeToolbarClick" />
      </div>

      <div v-show="showState == SHOW_EXPLORER">
        <TopLine :style="styleTopline" :title="topLineTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
        <div :style="styleMiddle">
          <div :style="styleBoard" aria-hidden="true">
            <CMChessboard :fen="boardFen" :validMoves="availableMoves" :orientation="orientation" :boardSize="boardSize"
                          :flagBadMove="false" :canPromoteToAnyPiece="true" @board-move="boardMove" />
          </div>

          <div :style="styleTextArea" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
            <div class="ex-line" v-if="lineText">{{ lineText }}</div>
            <div class="ex-status" aria-live="polite">{{ status }}</div>
            <table class="ex-moves" v-if="moves.length">
              <thead>
                <tr>
                  <th></th><th></th><th class="ex-num">{{ gamesLabel }}</th>
                  <th class="ex-num">{{ whiteLabel }}</th><th class="ex-num">{{ scoreLabel }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(m, i) in moves" :key="m.uci" :class="{ 'ex-picked' : m.selected }">
                  <td>
                    <input type="checkbox" :checked="m.selected" @change="toggleCompare(i)"
                           :aria-label="compareLabel + ' ' + m.san" />
                  </td>
                  <td class="ex-move" @click="playListed(i)">{{ i + 1 }}. {{ m.san }}</td>
                  <td class="ex-num" @click="playListed(i)">{{ m.percent.toFixed(1) }}%</td>
                  <td class="ex-num" @click="playListed(i)">{{ Math.round(m.whitePercent) }}%</td>
                  <td class="ex-num" @click="playListed(i)">{{ m.score == null ? "" : signed(m.score) }}</td>
                </tr>
              </tbody>
            </table>
            <div class="ex-chart" v-if="chartOptions">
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

  import { IonPage, IonContent, IonRange } from '@ionic/vue'
  import { computed } from "@vue/reactivity"
  import { ref, watch } from 'vue'
  import { Chess } from 'chess.js'
  import { AgCharts } from 'ag-charts-vue3'
  import { ModuleRegistry, BarSeriesModule, CategoryAxisModule, NumberAxisModule, LegendModule } from 'ag-charts-community'

  import CMChessboard from '@/components/CMChessboard.vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { doStartupCheck } from '@/composables/startupCheck.js'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { buildStyleToolbar, buildStyleTopline, availableWidthHeight, buildStyleMiddle,
           calculateChessBoardRect, isScreenPortraitOrientation } from '@/composables/screenSize'
  import { buildAvailableMoves } from '@/composables/blindfoldSupport.js'
  import { numbersFromWords } from '@/composables/numberWords.js'
  import { positionRows, summarizeMoves, ratingSpan, loadOpenings, loadExplorerIndex, positionKey, BIN_LABELS } from '@/composables/explorerData.js'
  import { loadExplorerSettings, saveExplorerSettings } from '@/composables/explorerSettings.js'

  ModuleRegistry.registerModules([BarSeriesModule, CategoryAxisModule, NumberAxisModule, LegendModule])

  const emit = defineEmits(['where-next', 'word-list', 'mic-is-muted'])
  const props = defineProps({
    wordsSaid : { type : String, default : "" },
    wordsSaidTrigger : { type : Number, default : 0 }
  })
  const wordsSaidTrigger = computed({ get() { return props.wordsSaidTrigger } })

  const connectionStore = useConnectionStore()
  const windowSizeStore = useWindowSizeStore()
  const isDark = ref(connectionStore.getDarkmode != "light")

  const SHOW_EXPLORER = 0, SHOW_EXPLAINTOUR = 1, SHOW_RANGE = 2
  const showState = ref(SHOW_EXPLORER)

  const TITLE = translatePhrase("Opening Explorer")
  const topLineTitle = ref(TITLE)
  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted", microphoneIsMuted.value)

  const gamesLabel = translateEnglishWords("Games")
  const whiteLabel = translateEnglishWords("White")
  const scoreLabel = translateEnglishWords("Score")
  const compareLabel = translateEnglishWords("Compare")
  const rangeTitle = translatePhrase("Rating Range")
  const rangeNote = translatePhrase("Only games where both players were in this range are counted.")

  // ---- voice: a move's number plays it; "compare" and a number puts it on the chart
  const WORDS = "command back start flip turn range compare explain done mute listen " +
                "one two three four five six seven eight nine ten eleven twelve"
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
  var openings = {}
  var openingName = ""
  var lastRows = []

  const settings = ref(loadExplorerSettings())
  const span = ref({ low : 600, high : 2900 })
  const rangeDraft = ref({ lower : settings.value.low, upper : settings.value.high })

  // ---- screen
  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))
  const styleBoard = ref({ position : "absolute", top : "0px", left : "0px", width : "0px", height : "0px" })
  const styleTextArea = ref({ position : "absolute", "overflow-y" : "auto", top : "0px", left : "0px", width : "0px", height : "0px" })
  const boardSize = ref(100)
  const BELOW_BOARD = 260

  function updateWidthHeights() {
    const space = availableWidthHeight()
    styleToolbar.value = buildStyleToolbar(space)
    styleTopline.value = buildStyleTopline(space)
    styleMiddle.value = buildStyleMiddle(space)
    const portrait = isScreenPortraitOrientation(space)
    const boardSpace = portrait
      ? { width : space.width, height : space.height - space.topIndent - 56 - BELOW_BOARD, isPortrait : true }
      : { width : space.width * 0.45, height : space.height - space.topIndent - 56, isPortrait : false }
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
  updateWidthHeights()
  watch(() => windowSizeStore.getWindowSize, () => updateWidthHeights())

  const toolbarElements = [
    { index : 0, label : translateEnglishWords("Back"), disabled : false },
    { index : 1, label : translateEnglishWords("Start"), disabled : false },
    { index : 2, label : translateEnglishWords("Flip"), disabled : false },
    { index : 3, label : translateEnglishWords("Range"), disabled : false },
    { index : 4, label : translateEnglishWords("Explain"), disabled : false },
  ]
  const toolbarTrigger = ref(0)
  const rangeToolbar = [
    { index : 0, label : translateEnglishWords("Save"), disabled : false },
    { index : 1, label : translateEnglishWords("Cancel"), disabled : false },
  ]
  const rangeToolbarTrigger = ref(0)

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
    const s = ratingSpan(rows)
    if (s)
      span.value = { low : Math.min(s.low, settings.value.low), high : Math.max(s.high, settings.value.high) }
    const { moves : found, total } = summarizeMoves(rows, settings.value.low, settings.value.high)
    const picked = keepPicked || []
    const listed = found.slice(0, 12).map((m, i) => {
      const test = new Chess(chess.fen())
      let san = m.uci
      try { san = test.move({ from : m.uci.slice(0, 2), to : m.uci.slice(2, 4), promotion : m.uci[4] }).san } catch (e) {}
      return { ...m, san, selected : picked.length ? picked.includes(m.uci) : i < 2 }
    })
    moves.value = listed
    status.value = total == 0
      ? (rows.length ? translatePhrase("No games in this rating range.") : translatePhrase("No games reached this position."))
      : total.toLocaleString() + " " + translateEnglishWords("games") + " (" + settings.value.low + "-" + settings.value.high + ")"
    buildChart()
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
      height : 230,
      series : chosen.map((m) => ({ type : "bar", xKey : "bin", yKey : m.uci, yName : m.san })),
      axes : [
        { type : "category", position : "bottom", label : { rotation : -60, fontSize : 9, color : text } },
        { type : "number", position : "left", label : { fontSize : 9, color : text, formatter : (p) => p.value + "%" } },
      ],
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

  function restart() {
    chess = new Chess()
    history = []
    openingName = ""
    showPosition()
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

  // ---- the rating range

  function openRange() {
    rangeDraft.value = { lower : settings.value.low, upper : settings.value.high }
    showState.value = SHOW_RANGE
    emit("word-list", "command save cancel done")
  }

  function closeRange(save) {
    if (save) {
      settings.value = { ...settings.value, low : rangeDraft.value.lower, high : rangeDraft.value.upper }
      saveExplorerSettings(settings.value)
    }
    showState.value = SHOW_EXPLORER
    emit("word-list", WORDS)
    showPosition(moves.value.filter((m) => m.selected).map((m) => m.uci))
  }

  function rangeToolbarClick(index) { closeRange(index == 0) }
  function rangeTopline(what) {
    if (what == "done") closeRange(false)
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }

  // ---- toolbar, top line, explain, voice

  function toolbarClick(index) {
    if (index == 0) back()
    else if (index == 1) restart()
    else if (index == 2) orientation.value = orientation.value == "white" ? "black" : "white"
    else if (index == 3) openRange()
    else if (index == 4) explainTourInitialize()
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

  function explainTourInitialize() {
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = "opening_explorer"
    emit("word-list", connectionStore.getExplainTourWords)
  }

  function explainTourToolbarClick(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "done") {
      showState.value = SHOW_EXPLORER
      emit("word-list", WORDS)
    }
  }

  watch(wordsSaidTrigger, () => processWords(props.wordsSaid))

  function processWords(text) {
    if (showState.value == SHOW_EXPLAINTOUR) {
      explainTourWordsSpoken.value = text
      explainTourWordsSpokenTrigger.value++
      return
    }
    const words = text.toLowerCase().split(" ")
    const at = words.indexOf("command")
    if (at < 0)
      return
    const said = words.slice(at + 1)
    const has = (word) => said.includes(word)
    if (showState.value == SHOW_RANGE) {
      if (has("save")) closeRange(true)
      else if (has("cancel") || has("done")) closeRange(false)
      return
    }
    const numbers = numbersFromWords(said)
    if (has("compare") && numbers.length) toggleCompare(numbers[0] - 1)
    else if (numbers.length) playListed(numbers[0] - 1)
    else if (has("back")) back()
    else if (has("start")) restart()
    else if (has("flip") || has("turn")) toolbarClick(2)
    else if (has("range")) openRange()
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
.ex-picked { background: rgba(120, 160, 255, 0.15); }
.ex-chart { margin-top: 6px; }
.ex-range { padding: 16px; }
.ex-range-value { font-size: 1.4em; text-align: center; margin-bottom: 8px; }
.ex-range-note { font-size: 0.9em; opacity: 0.8; }
</style>
