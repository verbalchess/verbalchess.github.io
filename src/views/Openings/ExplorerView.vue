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

      <!-- the builder: a comment for the move just played (typed) -->
      <div v-if="showState == SHOW_COMMENT" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
        <TopLine :style="styleTopline" :title="commentTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="commentTopline"/>
        <div :style="styleMiddle" class="ex-comment-edit">
          <textarea ref="commentInput" class="ex-comment-input" maxlength="500" v-model="commentText" :aria-label="commentTitle"></textarea>
          <p class="ex-comment-note">{{ commentNote }}</p>
        </div>
        <ToolBar :style="styleToolbar" :elements="commentToolbar" :trigger="toolbarTrigger" @toolbar-click="commentDone" />
      </div>

      <div v-show="showState == SHOW_EXPLORER">
        <TopLine :style="styleTopline" :title="topLineTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
        <div :style="styleMiddle">
          <div :style="styleBoard" aria-hidden="true">
            <CMChessboard :fen="boardFen" :validMoves="availableMoves" :orientation="orientation" :boardSize="boardSize"
                          :flagBadMove="false" :canPromoteToAnyPiece="false" @board-move="boardMove" />
          </div>

          <!-- portrait: the line, then the list over the chart (a wide screen: side by side); landscape (as ChessVis): the line
               under the board, the list a strip in the middle, the chart the rest -->
          <div id="explorer-text" :style="styleTextArea" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
           <div :style="styleInfo">
            <div class="ex-line" v-if="lineText">{{ lineText }}</div>
            <div class="ex-comment" v-if="building && comment">{{ comment }}</div>
            <div class="ex-status" aria-live="polite">{{ status }}</div>
            <!-- voice on, at the start: how moves are said -->
            <div class="ex-voice-hint" v-if="voiceOn && lineSans.length == 0">{{ voiceHint }}</div>
            <!-- after AI: what was copied and what to do with it, so it's noticed -->
            <div class="ex-ai-note" v-if="aiNote" role="status">{{ aiNote }}</div>
           </div>
           <div id="explorer-list" :style="styleList">
            <!-- as ChessVis: whose choice it is, in a bar over the list -->
            <div class="ex-whose" v-if="moves.length">{{ myGames ? (opponentsTurn ? opponentsChoiceMine : yourChoiceMine)
                                                          : (opponentsTurn ? opponentsChoice : yourChoice) }}</div>
            <div class="ex-two-legend" v-if="combinedMode && moves.length" aria-hidden="true">
              <span><i class="ex-two-behind"></i>{{ stepWords.behind }}</span>
              <span><i class="ex-two-level"></i>{{ stepWords.level }}</span>
              <span><i class="ex-two-ahead"></i>{{ stepWords.ahead }}</span>
              <span>{{ stepLegend }}</span>
            </div>
            <table class="ex-moves" v-if="moves.length">
              <tbody>
               <template v-for="(m, i) in moves" :key="m.uci">
                <!-- moves played only at other levels come after a heading -->
                <tr v-if="m.firstOther" class="ex-other-head"><td colspan="6">{{ otherLevelsText }}</td></tr>
                <tr v-if="m.firstEngine" class="ex-other-head"><td colspan="6">{{ stockfishText }}</td></tr>
                <tr :class="{ 'ex-picked' : m.selected && !barsMode, 'ex-mine' : m.mine, 'ex-needed' : m.needed, 'ex-answered' : m.answered,
                              'ex-plain' : building && !m.needed && !m.mine }">
                  <!-- the chart's ticks: not with the bars, which show every move -->
                  <td v-if="!barsMode">
                    <input type="checkbox" :checked="m.selected" @change="toggleCompare(i)"
                           :aria-label="compareLabel + ' ' + m.san" />
                  </td>
                  <td class="ex-move" @click="playListed(i)">{{ m.san }}</td>
                  <td class="ex-num" v-if="!myGames && !(barsMode && narrowBars)" @click="playListed(i)">{{ m.noGames || m.otherLevels ? "–" : (opponentsTurn ? reachPercent * m.percent / 100 : reachPercent).toFixed(2) + "%" }}</td>
                  <td class="ex-sym" v-if="!barsMode || m.engineScore" @click="playListed(i)">{{ m.engineScore || scoreSymbol(m.score) }}</td>
                  <td class="ex-num" @click="playListed(i)">{{ m.noGames ? "–" : gamesText(m.games) }}</td>
                  <!-- Win / Loss Bars: White's share of the decided games, then Black's (draws aren't in the files) -->
                  <td v-if="barsMode && !m.engineScore" class="ex-bar-cell" @click="playListed(i)">
                    <!-- Combined: Middle Game & Final Result (Henry, Jan 1): one bar in three pieces, behind,
                         level and ahead at move 15 for the player to move. A piece is as wide as how often it
                         happened, and the number in it is how often that was then won. -->
                    <div class="ex-bar ex-two" v-if="combinedMode && m.steps" role="img" :aria-label="stepsLabel(m.steps)">
                      <div v-for="g in STEP_GROUPS" :key="g" :class="'ex-two-' + g" :style="{ width : m.steps[g].share + '%' }">{{ stepText(m.steps[g]) }}</div>
                    </div>
                    <div class="ex-bar" v-else-if="!combinedMode && !m.noGames && m.games > 0" role="img"
                         :aria-label="barLabel(m)">
                      <div class="ex-bar-white" :style="{ width : m.whitePercent + '%' }">{{ barText(m.whitePercent) }}</div>
                      <div class="ex-bar-black" :style="{ width : (100 - m.whitePercent) + '%' }">{{ barText(100 - m.whitePercent) }}</div>
                    </div>
                  </td>
                </tr>
               </template>
              </tbody>
            </table>
            <div class="ex-other-head" v-if="engineThinking">{{ thinkingText }}…</div>
           </div>
            <!-- the builder can show the repertoire's tree in the chart's place -->
            <div class="ex-chart ex-tree" :style="styleChart" v-if="building && showTree">
              <RepertoireTree :repertoireId="props.repertoireId" :line="lineSans" :version="treeVersion"
                              :coverage="treeCoverage()" @go="goToLine" />
            </div>
            <div class="ex-chart" :style="styleChart" v-else-if="chartOptions && !barsMode">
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
  // games stood at move 15 by Stockfish. Tapping a move
  // plays it ("play" and the move, by voice); its checkbox (or "compare" and the move) puts it on the chart,
  // the top two to start with. Any move can also be played on the board.
  // (The builder's Options also has Coverage in Tree: the tree with each
  // opponent move's % of games, and the gaps still to answer.)
  //
  // Opened on a repertoire (props.repertoireId) it's the repertoire builder,
  // as ChessVis's: the board is the repertoire's side and its rating bands;
  // a move played is added to the repertoire at once (changing the
  // repertoire's move asks first, by a Yes / No list that can be spoken);
  // the list marks the repertoire's move on its turn, and on the opponent's
  // turn the moves still needing an answer at or above the Percent Target
  // (bold) and those answered (italic). Where no games at any level reached
  // the position, Stockfish's best 5 moves come last. The repertoire's own moves that the
  // explorer has no games for are listed after its moves, with no figures,
  // so a line can be followed to its end. Tree shows the repertoire's moves in
  // the chart's place. Comment types a note on the move just played; Options
  // also removes it (and the moves after it).
  //
  // With props.myGames it's ChessVis's "Analyzing Your Downloaded Games": the
  // same list and chart over all the player's own games (My Games,
  // userGames.js), no rating bands, the side being the board's orientation
  // (Flip); Back, Rewind (to the start), Flip and Explain; Done goes back to
  // My Games.

  import { bandText } from '@/composables/bandText.js'
  import { IonPage, IonContent } from '@ionic/vue'
  import { computed } from "@vue/reactivity"
  import { ref, watch, nextTick } from 'vue'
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
  import RepertoireTree from '@/components/RepertoireTree.vue'
  import { loadRepertoires, movesAt, addMove, removeMove, movesDropped, setComment, nextKey, markUsed } from '@/composables/repertoireData.js'
  import { buildWordListFromChoiceList } from '@/composables/wordlistSupport.js'
  import { buildExplorerPrompt, PERSONAS } from '@/composables/explorerPrompt.js'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { doStartupCheck } from '@/composables/startupCheck.js'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { buildStyleToolbar, buildStyleTopline, availableWidthHeight, buildStyleMiddle,
           calculateChessBoardRect, isScreenPortraitOrientation, scrollElement } from '@/composables/screenSize'
  import { buildAvailableMoves } from '@/composables/blindfoldSupport.js'
  import { parsePlay, SQUARE_WORD_LIST } from '@/composables/parsePlay.js'
  import { positionRows, summarizeMoves, twoStep, explorerHasGroups, loadOpenings, loadExplorerIndex, positionKey, BIN_LABELS, BANDS, bandRange,
           scoreSymbol, gamesText, linePercent } from '@/composables/explorerData.js'
  import { currentGames, myGamesMoves } from '@/composables/userGames.js'
  import { analyseLinesRemembered, stopSearch } from '@/composables/stockfishEngine.js'
  import { loadExplorerSettings, saveExplorerSettings } from '@/composables/explorerSettings.js'
import { storage } from '@/composables/profileStorage.js'

  ModuleRegistry.registerModules([BarSeriesModule, CategoryAxisModule, NumberAxisModule, LegendModule])

  const emit = defineEmits(['where-next', 'word-list', 'mic-is-muted', 'string-to-speak'])
  const props = defineProps({
    wordsSaid : { type : String, default : "" },
    wordsSaidTrigger : { type : Number, default : 0 },
    repertoireId : { type : String, default : "" },     // the builder: this repertoire
    myGames : { type : Boolean, default : false }       // the player's own games (My Games)
  })
  const wordsSaidTrigger = computed({ get() { return props.wordsSaidTrigger } })

  const connectionStore = useConnectionStore()
  const windowSizeStore = useWindowSizeStore()
  const isDark = ref(connectionStore.getDarkmode != "light")

  const SHOW_EXPLORER = 0, SHOW_EXPLAINTOUR = 1, SHOW_MULTIPLE_OPTIONS = 2, SHOW_SINGLE_OPTION = 3, SHOW_BAND_PICKER = 4,
        SHOW_COMMENT = 5
  const showState = ref(SHOW_EXPLORER)

  const myGames = props.myGames
  const TITLE = translatePhrase(myGames ? "Analyzing Your Downloaded Games" : "Opening Explorer")
  const topLineTitle = ref(TITLE)
  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted", microphoneIsMuted.value)

  const opponentsChoice = translatePhrase("% of games - Opponent's Choice")
  const yourChoice = translatePhrase("% of games - Your Choice")
  const opponentsChoiceMine = translatePhrase("Opponent's Choice")
  const yourChoiceMine = translatePhrase("Your Choice")
  const compareLabel = translatePhrase("Compare")

  // ---- the builder: the repertoire being built (none: the explorer)
  const building = props.repertoireId != ""
  var repertoire = building ? loadRepertoires().find((r) => r.id == props.repertoireId) : null
  if (building && !repertoire)
    emit("where-next", "/repertoires")
  if (repertoire)
    markUsed(repertoire.id)
  const exitTo = myGames ? "/mygames" : "/openingsmenu"   // the builder opens from the Openings menu too

  // ---- voice: "play" and a move plays it ("play knight f three", "play e four",
  // "play g one f three"); "compare" and a move puts it on the chart or takes it off
  const voiceOn = connectionStore.getUseVoice != "no"
  const voiceHint = translateEnglishWords("play") + " " + translateEnglishWords("move") + " / " +
                    translateEnglishWords("compare") + " " + translateEnglishWords("move")
  const MOVE_WORDS = "play compare rook bishop knight king queen pawn takes capture castle short long to " + SQUARE_WORD_LIST
  const WORDS = building ? "command back tree graph bars comment options option remove explain done mute listen scroll up down " + MOVE_WORDS
              : myGames ? "command back rewind start flip turn explain done mute listen scroll up down " + MOVE_WORDS
                        : "command back flip turn ask options option explain done mute listen scroll up down " + MOVE_WORDS
  emit("word-list", WORDS)

  // ---- the line being explored
  const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
  var chess = new Chess()
  var history = []                     // per move played: the moves picked for the chart before it
  const boardFen = ref(START)
  const orientation = ref(building && repertoire && repertoire.color == "b" ? "black" : "white")
  const lineSans = ref([])
  const availableMoves = ref([])
  const moves = ref([])                // the explorer's moves for this position
  const otherLevelsText = translatePhrase("Played only at other levels")
  const stockfishText = translatePhrase("Stockfish Engine")
  const thinkingText = translatePhrase("Stockfish is thinking")
  const engineThinking = ref(false)    // Stockfish looking at a position no games reached
  var positionCount = 0                // which showPosition() a late Stockfish answer belongs to
  const status = ref("")
  const aiNote = ref("")              // after AI (cleared when the position changes)
  const lineText = ref("")
  const chartOptions = ref(null)
  // the side being played is the board's orientation; on the opponent's turn the
  // list says how often the player's games reach each move (as in ChessVis)
  const opponentsTurn = ref(false)
  const reachPercent = ref(100)        // how often the player's games reach this position
  var openings = {}
  var openingName = ""
  var lastRows = []
  var myGamesList = []                 // My Games: the player's games (userGames.js)

  const settings = ref(loadExplorerSettings())
  // Show Outcomes As (Options): "standing", the move-15 chart; or "bars", each move's
  // Win / Loss bar beside it, the chart gone and the list as wide as the screen allows.
  // Not in My Games, whose rows are the player's own results.
  // or "combined" (Combined: Middle Game & Final Result): the same layout as the bars, with
  // the two-step bar in the Win / Loss bar's place. Only when the files have the groups.
  const groupsInFiles = ref(false)
  explorerHasGroups().then((has) => {
    groupsInFiles.value = has
    if (has && settings.value.outcomes == "combined") {
      updateWidthHeights()
      buildChart()
    }
  })
  const combinedMode = computed(() => !myGames && groupsInFiles.value && settings.value.outcomes == "combined")
  const barsMode = computed(() => !myGames && (settings.value.outcomes == "bars" || combinedMode.value))
  const STEP_GROUPS = ["behind", "level", "ahead"]
  const stepWords = { behind : translatePhrase("Behind at move 15"), level : translatePhrase("Level at move 15"), ahead : translatePhrase("Ahead at move 15") }
  const stepLegend = translatePhrase("Number: % then won")
  const stepText = (step) => step.share >= 12 ? Math.round(step.won) + "" : ""
  const stepsLabel = (steps) => STEP_GROUPS.map((g) => stepWords[g] + " " + Math.round(steps[g].share) + "%, " +
                                                       translatePhrase("then won") + " " + Math.round(steps[g].won) + "%").join(". ")
  const narrowBars = ref(false)        // a phone held upright: the bars without the % column
  var treeOpen = false                 // the builder's tree is in the chart's place (showTree)
  // the list takes the chart's room: the bars, unless the builder's tree is showing
  const wideList = () => barsMode.value && !(building && treeOpen)
  const barText = (p) => p >= 12 ? Math.round(p) + "%" : ""
  const barLabel = (m) => translateEnglishWords("White") + " " + Math.round(m.whitePercent) + "%, " +
                          translateEnglishWords("Black") + " " + Math.round(100 - m.whitePercent) + "%"

  // the rating bands shown: the repertoire's in the builder, the explorer's otherwise
  const bands = () => building ? { band : repertoire.band, bandTo : repertoire.bandTo }
                               : { band : settings.value.band, bandTo : settings.value.bandTo }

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
    narrowBars.value = space.width < 500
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
        styleList.value = { position : "absolute", top : restTop + "px", left : left + "px",
                            width : (wideList() ? Math.min(width, 760) : LIST_WIDTH) + "px",
                            height : restHeight + "px", "overflow-y" : "auto", "pointer-events" : "auto" }
        styleChart.value = { position : "absolute", top : restTop + "px", left : (left + LIST_WIDTH + 10) + "px",
                             width : (width - LIST_WIDTH - 10) + "px", height : restHeight + "px", "pointer-events" : "auto", "margin-top" : "0px" }
        chartHeight.value = restHeight - 4
      }
      else {
        // a phone (Henry, Dec 21): the line and status, then the space split between the list
        // (scrolling) and the chart (or the builder's tree); with no chart, the list has it all
        const areaHeight = middleHeight - infoTop
        const half = Math.max(140, Math.floor((areaHeight - 44) / 2))
        styleTextArea.value = { position : "absolute", top : infoTop + "px", left : left + "px", width : width + "px",
                                height : areaHeight + "px", display : "flex", "flex-direction" : "column", overflow : "hidden" }
        styleInfo.value = { flex : "0 0 auto" }
        styleList.value = { flex : "1 1 0", "min-height" : "0", "overflow-y" : "auto" }
        styleChart.value = { flex : "0 0 " + half + "px", height : half + "px", "margin-top" : "4px" }
        chartHeight.value = half - 4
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
      const listWidth = wideList() ? Math.min(760, space.width - listLeft - space.leftRightIndent)
                                   : Math.max(300, Math.floor(space.width * 0.24))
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

  const TOOLBAR_BACK = 0, TOOLBAR_FLIP = 1, TOOLBAR_AI = 2, TOOLBAR_OPTIONS = 3, TOOLBAR_EXPLAIN = 4,
        TOOLBAR_TREE = 5, TOOLBAR_COMMENT = 6, TOOLBAR_REWIND = 7
  // the builder: Back, Tree / Graph, Comment, Options, Explain
  const toolbarElements = ref(building ? [
    { index : TOOLBAR_BACK, label : translateEnglishWords("Back"), disabled : true },
    { index : TOOLBAR_TREE, label : translateEnglishWords("Tree"), disabled : false },
    { index : TOOLBAR_COMMENT, label : translateEnglishWords("Comment"), disabled : true },
    { index : TOOLBAR_OPTIONS, label : translateEnglishWords("Options"), disabled : false },
    { index : TOOLBAR_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false },
  ] : myGames ? [
    // My Games: Back, Rewind, Flip, Explain
    { index : TOOLBAR_BACK, label : translateEnglishWords("Back"), disabled : true },
    { index : TOOLBAR_REWIND, label : translateEnglishWords("Rewind"), disabled : true },
    { index : TOOLBAR_FLIP, label : translateEnglishWords("Flip"), disabled : false },
    { index : TOOLBAR_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false },
  ] : [
    { index : TOOLBAR_BACK, label : translateEnglishWords("Back"), disabled : true },     // at the starting position
    { index : TOOLBAR_FLIP, label : translateEnglishWords("Flip"), disabled : false },
    { index : TOOLBAR_AI, label : "AI", disabled : false },
    { index : TOOLBAR_OPTIONS, label : translateEnglishWords("Options"), disabled : false },
    { index : TOOLBAR_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false },
  ])
  const toolbarAt = (index) => toolbarElements.value.find((t) => t.index == index)
  const toolbarTrigger = ref(0)

  doStartupCheck(true, () => {})
  start()

  async function start() {
    if (myGames) {
      myGamesList = await currentGames()
      try { openings = await loadOpenings() } catch (e) {}        // the names only
      showPosition()
      return
    }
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
    // the explorer opens where it was left (not the builder, which has its repertoire's tree)
    const line = building ? [] : lastLine()
    if (line.length > 0) {
      try {
        goToLine(line)
        return
      } catch (e) {
        chess = new Chess()
      }
    }
    showPosition()
  }

  // the line the explorer was last at (this device only)
  const LAST_LINE_KEY = "explorerLastLine"
  function lastLine() {
    try { return JSON.parse(storage.getItem(LAST_LINE_KEY)) || [] } catch (e) { return [] }
  }
  function keepLine() {
    if (building || myGames)
      return
    try { storage.setItem(LAST_LINE_KEY, JSON.stringify(chess.history())) } catch (e) {}
  }

  // ---- the position

  const signed = (n) => (n > 0 ? "+" : "") + n.toFixed(2)

  async function showPosition(keepPicked = null) {
    const thisPosition = ++positionCount
    if (engineThinking.value)
      stopSearch()                     // a position already left
    engineThinking.value = false
    boardFen.value = chess.fen()
    keepLine()
    // nothing to take back at the starting position
    toolbarAt(TOOLBAR_BACK).disabled = history.length == 0
    if (myGames)
      toolbarAt(TOOLBAR_REWIND).disabled = history.length == 0
    lineSans.value = chess.history()
    if (building) {
      // a comment goes on a repertoire move: the one just played
      const last = lastRepertoireMove()
      toolbarAt(TOOLBAR_COMMENT).disabled = !last || repertoire.locked
      comment.value = last ? last.comment : ""
    }
    toolbarTrigger.value++
    availableMoves.value = buildAvailableMoves(chess.moves({ verbose : true }), false)
    lineText.value = lineString()
    const name = openings[positionKey(chess.fen())]
    if (name)
      openingName = name
    topLineTitle.value = building ? repertoire.name + (openingName ? " - " + openingName : "") : (openingName || TITLE)
    if (myGames)
      return showMyGames(keepPicked)
    const playerIsWhite = building ? repertoire.color == "w" : orientation.value == "white"
    opponentsTurn.value = (chess.turn() == "w") != playerIsWhite
    let rows
    try {
      rows = await positionRows(chess.fen())
    } catch (e) {
      moves.value = ownMovesNotListed([])
      chartOptions.value = null
      status.value = translatePhrase("This position isn't on the device yet. It needs the internet once.")
      return
    }
    lastRows = rows
    try {
      reachPercent.value = await linePercent(chess.history(), playerIsWhite, shareAt, Chess)
    } catch (e) {
      reachPercent.value = 0
    }
    const { band, bandTo } = bands()
    const { moves : found, total } = summarizeMoves(rows, band, bandTo)
    const picked = keepPicked || []
    const listed = found.slice(0, 30).map((m, i) => {
      const san = sanOf(m.uci)
      return { ...m, san, steps : twoStep(m, chess.turn() == "w"), selected : picked.length ? picked.includes(m.uci) : i < 2, ...coverage(m) }
    })
    // then the moves played only at other levels (their games and score are
    // those levels'), after a heading; the repertoire's own moves with no
    // games at all go before them
    const others = summarizeMoves(rows, 0, BANDS.length - 1).moves
      .filter((m) => !found.some((f) => f.uci == m.uci)).slice(0, 10)
      .map((m, i) => ({ ...m, san : sanOf(m.uci), selected : false, otherLevels : true, firstOther : i == 0,
                        ...coverage({ uci : m.uci, percent : 0 }) }))
    moves.value = ownMovesNotListed(listed, others).concat(others)
    if (!found.length && !others.length)
      addEngineMoves(thisPosition)
    aiNote.value = ""
    const level = levelName()
    status.value = total == 0
      ? (rows.length ? translatePhrase("No games at this level") + ": " + level : translatePhrase("No games reached this position."))
        + (building && !repertoire.locked ? " " + translatePhrase("Any move played here goes into the repertoire.") : "")
      : (chess.history().length == 0 ? level : "")       // the rating band at the starting position only
    buildChart()
  }

  // The builder: the repertoire's own moves here that the explorer has no
  // games for (an imported or hand-built line that goes on past the
  // explorer) are listed after the explorer's, so the line can be followed,
  // changed or trimmed to its end.
  function ownMovesNotListed(listed, others = []) {
    if (!building)
      return listed
    const own = movesAt(repertoire.id, chess.fen())
      .filter((r) => !listed.some((m) => m.uci == r.uci) && !others.some((m) => m.uci == r.uci))
    return listed.concat(own.map((r) => ({ uci : r.uci, san : r.san, games : 0, percent : 0, score : null, binTotal : 0,
                                           noGames : true, selected : false, ...coverage({ uci : r.uci, percent : 0 }) })))
  }

  // Where no games at any level reached the position: Stockfish's best 5
  // moves, after a heading, with its score from White's side (+1.20, #3).
  const ENGINE_LINES = 5
  const ENGINE_TIME_MS = 2000
  async function addEngineMoves(thisPosition) {
    const fen = chess.fen()
    const whiteToMove = chess.turn() == "w"
    engineThinking.value = true
    let lines = []
    try {
      lines = await analyseLinesRemembered(fen, ENGINE_LINES, ENGINE_TIME_MS, () => thisPosition == positionCount)
    } catch (e) {
      console.warn("explorer: Stockfish", e)
    }
    if (thisPosition != positionCount)          // the board has moved on
      return
    engineThinking.value = false
    // a move already listed (the repertoire's own) gets the score there
    for (const l of lines) {
      const listed = moves.value.find((m) => m.uci == l.move)
      if (listed)
        listed.engineScore = engineScoreText(l.score, whiteToMove)
    }
    const engineMoves = lines.filter((l) => !moves.value.some((m) => m.uci == l.move))
      .map((l, i) => ({ uci : l.move, san : sanOf(l.move), games : 0, percent : 0, score : null, binTotal : 0,
                        noGames : true, engine : true, firstEngine : i == 0, engineScore : engineScoreText(l.score, whiteToMove),
                        selected : false, ...coverage({ uci : l.move, percent : 0 }) }))
    moves.value = moves.value.concat(engineMoves)
  }

  function engineScoreText(score, whiteToMove) {
    if (!score)
      return ""
    const value = whiteToMove ? score.value : -score.value
    return score.type == "mate" ? "#" + value : signed(value / 100)
  }

  function sanOf(uci) {
    try {
      return new Chess(chess.fen()).move({ from : uci.slice(0, 2), to : uci.slice(2, 4), promotion : uci[4] }).san
    } catch (e) {
      return uci
    }
  }

  // My Games: the player's games from here, as the board's side
  function showMyGames(keepPicked) {
    const color = orientation.value == "white" ? "w" : "b"
    opponentsTurn.value = chess.turn() != color
    const { moves : found, total, unscored } = myGamesMoves(myGamesList, chess.history(), color)
    const picked = keepPicked || []
    moves.value = found.slice(0, 30).map((m, i) => ({ ...m, selected : picked.length ? picked.includes(m.uci) : i < 2 }))
    const side = translateEnglishWords(color == "w" ? "White" : "Black")
    status.value = total == 0
      ? (myGamesList.length ? translatePhrase("None of your games reached this position as") + " " + side + "."
                            : translatePhrase("No games yet: pull them in My Games."))
      : (chess.history().length == 0 ? total + " " + translatePhrase("of your games as") + " " + side : "") +
        (unscored ? (chess.history().length == 0 ? ". " : "") + unscored + " " + translatePhrase("not scored by Stockfish yet.") : "")
    buildChart()
  }

  // The builder's marks for a listed move: the repertoire's move on its turn
  // (mine); on the opponent's, answered by the repertoire (answered), or not
  // yet and played in at least the Percent Target of the player's games (needed).
  function coverage(m) {
    if (!building)
      return {}
    const fen = chess.fen()
    if (!opponentsTurn.value)
      return { mine : movesAt(repertoire.id, fen).some((r) => r.uci == m.uci) }
    let answered = false
    try { answered = movesAt(repertoire.id, nextFen(fen, m.uci)).length > 0 } catch (e) {}
    const share = reachPercent.value * m.percent / 100
    return { answered, needed : !answered && share >= repertoire.percent }
  }

  function nextFen(fen, uci) {
    const test = new Chess(fen)
    test.move({ from : uci.slice(0, 2), to : uci.slice(2, 4), promotion : uci[4] })
    return test.fen()
  }

  // a move's share of a position's games, at the levels shown
  async function shareAt(fen, uci) {
    const { moves : found } = summarizeMoves(await positionRows(fen), bands().band, bands().bandTo)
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
    if (barsMode.value) {
      chartOptions.value = null
      return
    }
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
    if (building)
      return buildMove(move)
    return playOnBoard(move)
  }

  function playOnBoard(move) {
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

  // ---- the builder: a move played goes into the repertoire

  var pendingMove = null           // a change of the repertoire's move, waiting for Yes / No

  function buildMove(move) {
    const test = new Chess(chess.fen())
    let played
    try { played = test.move(move) } catch (e) { return false }
    const uci = played.from + played.to + (played.promotion || "")
    const playersTurn = chess.turn() == repertoire.color
    if (!repertoire.locked)
      addLineSoFar()
    const here = movesAt(repertoire.id, chess.fen())
    if (repertoire.locked || here.some((m) => m.uci == uci)) {
      if (repertoire.locked && !here.some((m) => m.uci == uci))
        status.value = translatePhrase("Locked: untick Lock to change it.")
      return playOnBoard(move)              // looking around: nothing changes
    }
    if (playersTurn && here.length) {
      // changing the repertoire's move: asked first, in a list that can be spoken
      const old = here[0]
      const dropped = movesDropped(repertoire.id, chess.fen(), old.uci) - 1
      pendingMove = { move, uci, san : played.san }
      askYesNo(translatePhrase("Change your move from") + " " + old.san + " " + translateEnglishWords("to") + " " + played.san + "?" +
               (dropped > 0 ? " " + dropped + " " + translatePhrase("moves after it will be dropped. This can't be undone.") : ""),
               "change")
      return true
    }
    addMove(repertoire.id, chess.fen(), { uci, san : played.san }, playersTurn)
    repertoireChanged()
    return playOnBoard(move)
  }

  // The moves on the board so far that aren't in the repertoire yet go in
  // first: the board can be somewhere the repertoire hasn't been (a gap
  // tapped in the tree), and a move added there would otherwise be dropped,
  // as the start doesn't reach it. A different move of the repertoire's own
  // on the way is left as it is.
  function addLineSoFar() {
    for (const m of chess.history({ verbose : true })) {
      const uci = m.from + m.to + (m.promotion || "")
      const here = movesAt(repertoire.id, m.before)
      if (here.some((r) => r.uci == uci))
        continue
      const playersMove = m.color == repertoire.color
      if (playersMove && here.length)
        return
      addMove(repertoire.id, m.before, { uci, san : m.san }, playersMove)
    }
  }

  function repertoireChanged() {
    repertoire = loadRepertoires().find((r) => r.id == repertoire.id) || repertoire
    treeVersion.value++
  }

  // the repertoire's move that led here, if the last move played is one
  function lastRepertoireMove() {
    const sans = chess.history({ verbose : true })
    if (!sans.length)
      return null
    const last = sans[sans.length - 1]
    const uci = last.from + last.to + (last.promotion || "")
    return movesAt(repertoire.id, last.before).find((m) => m.uci == uci) || null
  }

  // ---- Yes / No, for changing or removing a move (a pop-up can't be spoken)
  var asking = null                // "change" or "remove"

  function askYesNo(question, what) {
    asking = what
    singleOptionHeading.value = question
    singleOptionArray.value = [{ index : 0, name : translateEnglishWords("Yes"), id : "yes", words : "yes", radio : "yes" },
                               { index : 1, name : translateEnglishWords("No"), id : "no", words : "no", radio : "no" }]
    singleOptionSelected.value = ""
    showState.value = SHOW_SINGLE_OPTION
    emit("word-list", buildWordListFromChoiceList(["yes", "no"]))
    emit("string-to-speak", true, question)
  }

  function answered(yes) {
    const what = asking
    asking = null
    showState.value = SHOW_EXPLORER
    emit("word-list", WORDS)
    if (what == "change" && pendingMove) {
      const p = pendingMove
      pendingMove = null
      if (yes) {
        addMove(repertoire.id, chess.fen(), { uci : p.uci, san : p.san }, true)
        repertoireChanged()
        playOnBoard(p.move)
        return
      }
    }
    if (what == "remove" && yes) {
      const sans = chess.history({ verbose : true })
      const last = sans[sans.length - 1]
      removeMove(repertoire.id, last.before, last.from + last.to + (last.promotion || ""))
      repertoireChanged()
      back()
      return
    }
    showPosition(moves.value.filter((m) => m.selected).map((m) => m.uci))
  }

  function askRemove() {
    const last = lastRepertoireMove()
    if (!last || repertoire.locked) {
      status.value = repertoire.locked ? translatePhrase("Locked: untick Lock to change it.")
                                       : translatePhrase("The last move isn't in the repertoire.")
      backToExplorer()
      return
    }
    const sans = chess.history({ verbose : true })
    const dropped = movesDropped(repertoire.id, sans[sans.length - 1].before, last.uci) - 1
    askYesNo(translatePhrase("Remove") + " " + last.san + "?" +
             (dropped > 0 ? " " + dropped + " " + translatePhrase("moves after it will be dropped. This can't be undone.") : ""),
             "remove")
  }

  // ---- the builder's tree, in the chart's place (RepertoireTree.vue)
  const showTree = ref(false)
  const treeVersion = ref(0)

  function toggleTree() {
    showTree.value = !showTree.value
    treeOpen = showTree.value
    setTreeLabel()
    updateWidthHeights()             // with the bars, the list makes room for the tree
  }
  // Tree, or (the tree shown) what comes back: the chart, or the bars
  function setTreeLabel() {
    toolbarAt(TOOLBAR_TREE).label = translateEnglishWords(!showTree.value ? "Tree" : barsMode.value ? "Bars" : "Graph")
    toolbarTrigger.value++
  }

  // a move tapped in the tree: the line to it
  function goToLine(sans) {
    chess = new Chess()
    for (const san of sans)
      chess.move(san)
    history = sans.map(() => [])
    recomputeOpening()
    showPosition()
  }

  // ---- the builder: a comment on the move just played
  const comment = ref("")
  const commentText = ref("")
  const commentInput = ref(null)
  const commentTitle = translateEnglishWords("Comment")
  const commentNote = translatePhrase("A note on this move, then Done.")
  const commentToolbar = [{ index : 0, label : translateEnglishWords("Done"), disabled : false }]

  function openComment() {
    const last = lastRepertoireMove()
    if (!last || repertoire.locked)
      return
    commentText.value = last.comment || ""
    showState.value = SHOW_COMMENT
    emit("word-list", "command done")
    nextTick(() => commentInput.value && commentInput.value.focus())
  }

  function commentDone() {
    const last = lastRepertoireMove()
    const sans = chess.history({ verbose : true })
    if (last && sans.length)
      setComment(repertoire.id, sans[sans.length - 1].before, last.uci, commentText.value.trim())
    repertoireChanged()
    backToExplorer()
  }

  function commentTopline(what) {
    if (what == "done") commentDone()
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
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

  // "play knight f three": any legal move; "compare knight f three": a move in the list.
  // Something heard that isn't possible is said (this screen is otherwise quiet).
  function moveSaid(verb, words, from) {
    const result = parsePlay(words, from, availableMoves, false)
    const sayAsked = (text) => emit("string-to-speak", true, text, true)
    if (result[0] == "ambiguous") {
      // what was heard, as heard ("g one f three"), then not possible
      sayAsked(words.slice(from).join(" ") + ". " + translatePhrase("Not possible."))
      return
    }
    if (result[0] != "play")
      return
    const chosen = availableMoves.value[result[1]].chessJS
    if (verb == "play") {
      boardMove(result[1])
      return
    }
    const i = moves.value.findIndex((m) => m.uci.slice(0, 4) == chosen.from + chosen.to)
    if (i >= 0) toggleCompare(i)
    else sayAsked(chosen.san + ": " + translatePhrase("not in the list."))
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

  // My Games: back to the starting position
  function rewind() {
    if (!history.length)
      return
    const picked = history[0]
    chess = new Chess()
    history = []
    openingName = ""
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
    const { band, bandTo } = bands()
    const names = []
    for (let i = band; i <= bandTo; i++)
      names.push(translatePhrase(BANDS[i].name))
    // two: "Beginner+ and Intermediate"; more: "Beginner - Advanced"
    const joined = names.length > 2 ? names[0] + " - " + names[names.length - 1]
                 : names.length == 2 ? names[0] + " " + translateEnglishWords("and") + " " + names[1] : names[0]
    return joined + " (" + bandText(band, bandTo) + ")"
  }

  function saveSettings(changes) {
    settings.value = { ...settings.value, ...changes }
    saveExplorerSettings(settings.value)
  }

  const personaOf = (value) => PERSONAS.find((p) => p.value == value) || PERSONAS[0]

  // ---- Options: Rating Band is checkboxes (RatingBandPicker.vue), Persona a
  // list to choose from; Board Position (FEN) and Game (PGN) to Clipboard copy at once and stay on the list

  // the builder: the rating bands are the repertoire's, and the persona is
  // the explorer's (its AI); it removes a move instead
  const OPTION_BAND = 0, OPTION_PERSONA = 1, OPTION_FEN = 2, OPTION_PGN = 3, OPTION_REMOVE = 4, OPTION_COVERAGE = 5,
        OPTION_OUTCOMES = 6
  const OPTIONS = building ? [
    { key : OPTION_OUTCOMES, heading : "Show Outcomes As", words : "outcomes" },
    { key : OPTION_COVERAGE, heading : "Coverage in Tree", words : "coverage" },
    { key : OPTION_FEN, heading : "Board Position to Clipboard", words : "board" },
    { key : OPTION_PGN, heading : "Game to Clipboard", words : "game" },
    { key : OPTION_REMOVE, heading : "Remove Move", words : "remove" },
  ] : [
    { key : OPTION_BAND, heading : "Rating Band", words : "rating band" },
    { key : OPTION_OUTCOMES, heading : "Show Outcomes As", words : "outcomes" },
    { key : OPTION_PERSONA, heading : "AI Persona", words : "persona" },
    { key : OPTION_FEN, heading : "Board Position to Clipboard", words : "board" },
    { key : OPTION_PGN, heading : "Game to Clipboard", words : "game" },
  ]

  const multipleOptionsArray = ref([])
  const multiOptionsWordsSpoken = ref("")
  const multiOptionsWordsSpokenTrigger = ref(0)
  const singleOptionArray = ref([])
  const singleOptionHeading = ref("")
  const singleOptionSelected = ref("")
  const singleOptionWordsSpoken = ref("")
  const singleOptionWordsSpokenTrigger = ref(0)
  var singleOptionWhich = OPTION_PERSONA
  var copiedNote = ["", "", "", "", "", "", ""]   // "Copied" under FEN / PGN once done

  // Show Outcomes As: the two ways, and the one chosen (explorer settings, so it follows the user)
  const ALL_OUTCOME_CHOICES = [
    { value : "standing", label : "Standing at Move 15", words : "standing" },
    { value : "bars", label : "Win / Loss Bars", words : "win" },
    // (Henry's name for it, Jan 1. Offered when the explorer's files have the groups.)
    { value : "combined", label : "Combined: Middle Game & Final Result", words : "combined" },
  ]
  const outcomeChoices = () => ALL_OUTCOME_CHOICES.filter((c) => c.value != "combined" || groupsInFiles.value)
  const outcomesValue = () => settings.value.outcomes == "combined" && groupsInFiles.value ? "combined"
                            : settings.value.outcomes == "bars" ? "bars" : "standing"

  // the builder's tree shows the % of games and the gaps (explorer settings, so it follows the user)
  const treeCoverage = () => settings.value.treeCoverage !== false

  function optionChoices(which) {
    return PERSONAS.map((p) => ({ name : translatePhrase(p.label), words : p.words, value : p.value }))
  }

  function openOptions() {
    const last = building ? lastRepertoireMove() : null
    const current = [levelName(), translatePhrase(personaOf(settings.value.persona).label), copiedNote[OPTION_FEN], copiedNote[OPTION_PGN],
                     last ? last.san : translatePhrase("The last move isn't in the repertoire."),
                     translateEnglishWords(treeCoverage() ? "Yes" : "No"),
                     translatePhrase(ALL_OUTCOME_CHOICES.find((c) => c.value == outcomesValue()).label)]
    multipleOptionsArray.value = OPTIONS.map((o, i) => ({
      index : i, heading : translatePhrase(o.heading), headingWords : o.words, varname : "" + o.key,
      display : [], displayWords : [], values : [], current : "", currentString : current[o.key]
    }))
    showState.value = SHOW_MULTIPLE_OPTIONS
    emit("word-list", buildWordListFromChoiceList(OPTIONS.map((o) => o.words)))
  }

  async function multipleOptionSelected(shown) {
    const i = OPTIONS[shown].key
    if (i == OPTION_REMOVE) {
      askRemove()
      return
    }
    if (i == OPTION_COVERAGE) {          // Yes / No, as the other single-choice lists
      singleOptionWhich = shown
      singleOptionHeading.value = translatePhrase(OPTIONS[shown].heading)
      singleOptionArray.value = [
        { index : 0, name : translatePhrase("Yes - show all moves above the cutoff percentage"), id : "yes", words : "yes", radio : "yes" },
        { index : 1, name : translatePhrase("No - show only the moves in the tree"), id : "no", words : "no", radio : "no" }]
      singleOptionSelected.value = treeCoverage() ? "yes" : "no"
      showState.value = SHOW_SINGLE_OPTION
      emit("word-list", buildWordListFromChoiceList(["yes", "no"]))
      return
    }
    if (i == OPTION_OUTCOMES) {
      singleOptionWhich = shown
      singleOptionHeading.value = translatePhrase(OPTIONS[shown].heading)
      singleOptionArray.value = outcomeChoices().map((c, j) => ({ index : j, name : translatePhrase(c.label), id : c.value,
                                                                 words : c.words, radio : c.value }))
      singleOptionSelected.value = outcomesValue()
      showState.value = SHOW_SINGLE_OPTION
      emit("word-list", buildWordListFromChoiceList(outcomeChoices().map((c) => c.words)))
      return
    }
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
    singleOptionWhich = shown
    const choices = optionChoices(i)
    singleOptionHeading.value = translatePhrase(OPTIONS[shown].heading)
    singleOptionArray.value = choices.map((c, j) => ({ index : j, name : c.name, id : c.value, words : c.words, radio : c.value }))
    singleOptionSelected.value = personaOf(settings.value.persona).value
    showState.value = SHOW_SINGLE_OPTION
    emit("word-list", buildWordListFromChoiceList(choices.map((c) => c.words)))
  }

  function singleOptionClick(j) {
    const value = singleOptionArray.value[j].radio
    singleOptionSelected.value = value
    if (asking) {
      answered(value == "yes")
      return
    }
    if (OPTIONS[singleOptionWhich].key == OPTION_COVERAGE) {
      saveSettings({ treeCoverage : value == "yes" })
      return
    }
    if (OPTIONS[singleOptionWhich].key == OPTION_OUTCOMES) {
      saveSettings({ outcomes : value })
      updateWidthHeights()
      buildChart()                   // back to the chart: drawn again (with the bars: none)
      if (building)
        setTreeLabel()
      return
    }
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
    if (!optionsToolbar(what))
      return
    if (asking) answered(false)       // Done: the same as No
    else openOptions()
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
    copiedNote = ["", "", "", "", "", ""]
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
      aiNote.value = translatePhrase("Tick a move on the list to ask the AI about it.")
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
    aiNote.value = (await copyText(prompt))
      ? translatePhrase("AI prompt copied. Paste it into ChatGPT, Claude or another AI.")
      : translatePhrase("Couldn't copy the AI prompt.")
  }

  // ---- toolbar, top line, explain, voice

  function toolbarClick(index) {
    if (index == TOOLBAR_BACK) back()
    else if (index == TOOLBAR_REWIND) rewind()
    else if (index == TOOLBAR_FLIP) {
      orientation.value = orientation.value == "white" ? "black" : "white"
      showPosition(moves.value.filter((m) => m.selected).map((m) => m.uci))
    }
    else if (index == TOOLBAR_AI) askAI()
    else if (index == TOOLBAR_TREE) toggleTree()
    else if (index == TOOLBAR_COMMENT) openComment()
    else if (index == TOOLBAR_OPTIONS) openOptions()
    else if (index == TOOLBAR_EXPLAIN) explainTourInitialize()
  }

  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  function toplineClick(what) {
    if (what == "done") emit("where-next", exitTo)
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }

  const explainTourWordsSpoken = ref("")
  const explainTourScreen = ref("")
  const explainTourWordsSpokenTrigger = ref(0)

  // the explorer's page, or the options' pages; Done goes back to where it was asked
  var explainFrom = SHOW_EXPLORER

  function explainTourInitialize(screen = building ? "repertoire_builder" : myGames ? "my_games_analysis" : "opening_explorer") {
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
      else if (explainFrom == SHOW_SINGLE_OPTION && asking) showState.value = SHOW_SINGLE_OPTION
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
    if (showState.value == SHOW_COMMENT) {
      if (text.toLowerCase().split(" ").includes("done")) commentDone()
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
    const words = text.toLowerCase().split(" ").filter((w) => w != "")
    // "play" or "compare", then a move
    const moveAt = words.findIndex((w) => w == "play" || w == "compare")
    if (moveAt >= 0) {
      moveSaid(words[moveAt], words, moveAt + 1)
      return
    }
    const at = words.indexOf("command")
    if (at < 0)
      return
    const said = words.slice(at + 1)
    const has = (word) => said.includes(word)
    if (has("back")) back()
    else if (myGames && (has("rewind") || has("start"))) rewind()
    else if (!building && (has("flip") || has("turn"))) toolbarClick(TOOLBAR_FLIP)
    else if (!building && !myGames && has("ask")) askAI()
    else if (building && (has("tree") || has("graph") || has("bars"))) toggleTree()
    else if (building && has("comment")) openComment()
    else if (building && has("remove")) askRemove()
    else if (!myGames && (has("options") || has("option"))) openOptions()
    else if (has("explain")) explainTourInitialize()
    else if (has("done")) emit("where-next", exitTo)
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
    else if (has("scroll")) {
      // the list scrolls (beside or over the chart); else the whole area under the board
      const list = document.getElementById("explorer-list")
      scrollElement(list && list.scrollHeight > list.clientHeight ? "explorer-list" : "explorer-text", has("up") ? "up" : "down")
    }
  }
</script>

<style scoped>
.ex-line { font-size: 0.85em; opacity: 0.8; margin-bottom: 2px; }
.ex-status { font-size: 0.9em; margin-bottom: 4px; }
.ex-voice-hint { font-size: 0.9em; font-style: italic; opacity: 0.85; margin-bottom: 4px; }
.ex-ai-note { font-size: 1.05em; font-weight: 700; margin: 4px 0 8px; padding: 8px 10px; border-radius: 6px;
              border-left: 5px solid var(--ion-color-primary); background: rgba(var(--ion-color-primary-rgb), 0.15); }
.ex-moves { width: 100%; border-collapse: collapse; font-size: 0.95em; }
.ex-moves th { font-weight: normal; font-size: 0.8em; opacity: 0.7; text-align: left; }
.ex-moves td { padding: 3px 4px; cursor: pointer; }
.ex-other-head td { font-size: 0.8em; opacity: 0.7; padding-top: 8px; cursor: default; }
.ex-bar-cell { width: 55%; min-width: 120px; }
.ex-bar { display: flex; height: 1.35em; border-radius: 0.7em; overflow: hidden; border: 1px solid #777;
          font-size: 0.85em; line-height: 1.35em; }
.ex-bar-white { background: #e8e8e8; color: #222; text-align: center; white-space: nowrap; overflow: hidden; }
/* Combined: behind (orange), level (grey), ahead (blue): apart for eyes that mix red and green, on a light or a dark page */
.ex-two > div { text-align: center; white-space: nowrap; overflow: hidden; color: #ffffff; font-weight: 600; }
.ex-two > div + div { border-left: 1px solid #ffffff; }
.ex-two-behind { background: #b9611f; }
.ex-two-level { background: #7d7d7d; }
.ex-two-ahead { background: #2a6fa8; }
.ex-two-legend { display: flex; flex-wrap: wrap; gap: 2px 12px; font-size: 0.8em; padding: 2px 4px 4px; }
.ex-two-legend i { display: inline-block; width: 0.8em; height: 0.8em; border-radius: 2px; margin-right: 4px; vertical-align: -1px; }
.ex-bar-black { background: #3a3a3a; color: #f2f2f2; text-align: center; white-space: nowrap; overflow: hidden; }
.ex-move { font-weight: bold; }
.ex-num { text-align: right; }
.ex-sym { text-align: center; font-weight: bold; }
.ex-whose { background: #3b3486; color: #ffffff; text-align: center; font-size: 1.05em; padding: 6px 4px; margin: 2px 0 4px; }
.ex-picked { background: rgba(120, 160, 255, 0.15); }
.ex-chart { margin-top: 6px; }
/* the builder's marks: needs an answer (bold), answered (italic), the repertoire's move (boxed) */
.ex-plain .ex-move, .ex-answered .ex-move { font-weight: normal; }
.ex-needed td { font-weight: bold; }
.ex-answered td { font-style: italic; }
.ex-mine td { border-top: 2px solid #9aa0a6; border-bottom: 2px solid #9aa0a6; background: rgba(160, 160, 160, 0.25); }
.ex-mine td:first-child { border-left: 2px solid #9aa0a6; }
.ex-mine td:last-child { border-right: 2px solid #9aa0a6; }
.ex-comment { font-size: 0.85em; font-style: italic; margin-bottom: 2px; }
.ex-tree { overflow-y: auto; }
.ex-comment-edit { padding: 16px; }
.ex-comment-input { width: 100%; max-width: 600px; min-height: 120px; font-size: 1.1em; padding: 8px; }
.ex-comment-note { opacity: 0.75; margin-top: 8px; }
</style>
