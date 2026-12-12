<template>
  <ion-page id="explorer-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <!-- the level: which band of players' games to show -->
      <div v-if="showState == SHOW_LEVEL" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
        <TopLine :style="styleTopline" :title="levelTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="levelTopline" />
        <ion-list :style="styleMiddle">
          <ion-item v-for="(b, i) in BANDS" :key="i" button @click="tapLevel(i)" :class="{ 'ex-picked' : inLevels(i) }">
            <ion-label class="ion-text-wrap">
              {{ i + 1 }} - {{ translatePhrase(b.name) }} ({{ bandRange(i) }})
              <div class="ex-level-note" v-if="inLevels(i)">{{ currentLabel }}</div>
            </ion-label>
          </ion-item>
          <ion-item>
            <ion-label class="ion-text-wrap ex-level-note">{{ levelNote }}</ion-label>
          </ion-item>
        </ion-list>
        <ToolBar :style="styleToolbar" :elements="levelToolbar" :trigger="levelToolbarTrigger" @toolbar-click="levelTopline('done')" />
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

  import { IonPage, IonContent, IonList, IonItem, IonLabel } from '@ionic/vue'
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
  import { positionRows, summarizeMoves, loadOpenings, loadExplorerIndex, positionKey, BIN_LABELS, BANDS, bandRange,
           scoreSymbol, gamesText, linePercent } from '@/composables/explorerData.js'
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

  const SHOW_EXPLORER = 0, SHOW_EXPLAINTOUR = 1, SHOW_LEVEL = 2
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
  const levelTitle = translatePhrase("Players' Level")
  const levelNote = translatePhrase("The explorer shows games where both players were at this level. Tap the level next to it to add that one too. Your other devices get the same levels.")
  const currentLabel = translatePhrase("Showing now")

  // ---- voice: a move's number plays it; "compare" and a number puts it on the chart
  const WORDS = "command back start flip turn level compare explain done mute listen " +
                "one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen " +
                "sixteen seventeen eighteen nineteen twenty thirty"
  const LEVEL_WORDS = "command one two three four five six and beginner plus intermediate advanced expert master done cancel"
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

  const toolbarElements = [
    { index : 0, label : translateEnglishWords("Back"), disabled : false },
    { index : 1, label : translateEnglishWords("Start"), disabled : false },
    { index : 2, label : translateEnglishWords("Flip"), disabled : false },
    { index : 3, label : translateEnglishWords("Level"), disabled : false },
    { index : 4, label : translateEnglishWords("Explain"), disabled : false },
  ]
  const toolbarTrigger = ref(0)
  const levelToolbar = [{ index : 0, label : translateEnglishWords("Done"), disabled : false }]
  const levelToolbarTrigger = ref(0)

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

  // ---- the level

  function openLevel() {
    showState.value = SHOW_LEVEL
    emit("word-list", LEVEL_WORDS)
  }

  const inLevels = (i) => i >= settings.value.band && i <= settings.value.bandTo

  // "Beginner+ and Intermediate (1200-1599)"
  function levelName() {
    const { band, bandTo } = settings.value
    const names = []
    for (let i = band; i <= bandTo; i++)
      names.push(translatePhrase(BANDS[i].name))
    const joined = names.length > 1 ? names.slice(0, -1).join(", ") + " " + translateEnglishWords("and") + " " + names[names.length - 1] : names[0]
    return joined + " (" + bandRange(band, bandTo) + ")"
  }

  function setLevels(band, bandTo) {
    settings.value = { ...settings.value, band, bandTo }
    saveExplorerSettings(settings.value)
  }

  // a level next to the ones shown is added; an end of several is taken off;
  // any other level is shown by itself
  function tapLevel(i) {
    const { band, bandTo } = settings.value
    if (i == band - 1) setLevels(i, bandTo)
    else if (i == bandTo + 1) setLevels(band, i)
    else if (band < bandTo && i == band) setLevels(band + 1, bandTo)
    else if (band < bandTo && i == bandTo) setLevels(band, bandTo - 1)
    else setLevels(i, i)
  }

  // by voice: one level, or several ("two and three"): the levels from the lowest said to the highest
  function chooseLevels(list) {
    const valid = list.filter((i) => i >= 0 && i < BANDS.length)
    if (!valid.length)
      return
    setLevels(Math.min(...valid), Math.max(...valid))
    levelTopline("done")
  }

  function levelTopline(what) {
    if (what == "microphone") {
      setMuted(!microphoneIsMuted.value)
      return
    }
    showState.value = SHOW_EXPLORER
    emit("word-list", WORDS)
    showPosition(moves.value.filter((m) => m.selected).map((m) => m.uci))
  }

  // ---- toolbar, top line, explain, voice

  function toolbarClick(index) {
    if (index == 0) back()
    else if (index == 1) restart()
    else if (index == 2) {
      orientation.value = orientation.value == "white" ? "black" : "white"
      showPosition(moves.value.filter((m) => m.selected).map((m) => m.uci))
    }
    else if (index == 3) openLevel()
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
    if (showState.value == SHOW_LEVEL) {
      const n = numbersFromWords(said)
      const named = []
      said.forEach((word, j) => {
        if (word == "beginner") named.push(said[j + 1] == "plus" ? 1 : 0)
        const k = ["intermediate", "advanced", "expert", "master"].indexOf(word)
        if (k >= 0) named.push(k + 2)
      })
      if (n.length) chooseLevels(n.map((x) => x - 1))
      else if (named.length) chooseLevels(named)
      else if (has("cancel") || has("done")) levelTopline("done")
      return
    }
    const numbers = numbersFromWords(said)
    if (has("compare") && numbers.length) toggleCompare(numbers[0] - 1)
    else if (numbers.length) playListed(numbers[0] - 1)
    else if (has("back")) back()
    else if (has("start")) restart()
    else if (has("flip") || has("turn")) toolbarClick(2)
    else if (has("level")) openLevel()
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
.ex-level-note { font-size: 0.85em; opacity: 0.75; }
</style>
