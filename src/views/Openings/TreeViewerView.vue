<template>
  <ion-page id="treeviewer-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <!-- Trim asks first, in a list that can be spoken (a pop-up can't) -->
      <div v-if="showState == SHOW_ASK">
        <SingleOption :displayArray="askArray" :descriptionHeading="askHeading" :initialSelected="''"
                      :wordsSpoken="askWordsSpoken" :wordsSpokenTrigger="askWordsSpokenTrigger"
                      @item-selected="answered" @toolbar-click="askToolbarClick" />
      </div>

      <div v-show="showState == SHOW_TREE">
        <TopLine :style="styleTopline" :title="title" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
        <div :style="styleMiddle">
          <div :style="styleBoard" aria-hidden="true">
            <CMChessboard :fen="boardFen" :validMoves="[]" :orientation="orientation" :boardSize="boardSize"
                          :arrows="arrows" :flagBadMove="false" />
          </div>
          <div :style="styleTree" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
            <div class="tv-status" aria-live="polite" v-if="status">{{ status }}</div>
            <!-- voice on, at the start: how to follow a branch -->
            <div class="tv-voice-hint" v-if="voiceOn && repertoire && line.length == 0">{{ voiceHint }}</div>
            <RepertoireTree v-if="repertoire" :repertoireId="repertoire.id" :line="line" :version="treeVersion"
                            :coverage="false" :showComments="showComments" :showInit="true" :startClosed="true"
                            @go="goTo" @branch="atBranch" />
          </div>
        </div>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  // The Tree Viewer, as ChessVis's: the current repertoire's whole tree beside
  // the board, from Init (the starting position), every branch closed to begin
  // with: one line, each move the most played reply. Each branch is indented under
  // the move it comes from, and a line too long for the width goes on further
  // in. Comments show in italics, in braces (Hide Comments / Show Comments).
  // Tapping a move shows its position; tapping (+) or (-) opens or closes the
  // branch, goes to it, and arrows on the board show its moves. < and > go one
  // move back and on (on: the most played reply). Trim takes the move on the
  // board out of the repertoire, with the moves after it (asked first).
  //
  // Voice: "play" and a move follows that branch ("play c five"); a position
  // with a choice shows arrows to the repertoire's moves, and the tree opens
  // to the position.
  // "command back", "command next", "command start", "command comments",
  // "command trim", "command explain", "command done".

  import { IonPage, IonContent } from '@ionic/vue'
  import { ref, watch, computed } from 'vue'
  import { Chess } from 'chess.js'
  import CMChessboard from '@/components/CMChessboard.vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import SingleOption from '@/components/SingleOption.vue'
  import RepertoireTree from '@/components/RepertoireTree.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { buildStyleToolbar, buildStyleTopline, buildStyleMiddle, availableWidthHeight,
           isScreenPortraitOrientation } from '@/composables/screenSize'
  import { buildVerbalSan, buildAvailableMoves } from '@/composables/blindfoldSupport.js'
  import { parsePlay, SQUARE_WORD_LIST } from '@/composables/parsePlay.js'
  import { buildWordListFromChoiceList } from '@/composables/wordlistSupport.js'
  import { positionRows, summarizeMoves } from '@/composables/explorerData.js'
  import { currentRepertoire, movesAt, removeMove, movesDropped, markUsed } from '@/composables/repertoireData.js'
  import { loadExplorerSettings, saveExplorerSettings } from '@/composables/explorerSettings.js'

  const emit = defineEmits(['where-next', 'word-list', 'mic-is-muted', 'string-to-speak'])
  const props = defineProps({
    wordsSaid : { type : String, default : "" },
    wordsSaidTrigger : { type : Number, default : 0 }
  })

  const connectionStore = useConnectionStore()
  const windowSizeStore = useWindowSizeStore()
  const isDark = ref(connectionStore.getDarkmode != "light")
  const fileWords = connectionStore.getFileWords
  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted", microphoneIsMuted.value)

  const SHOW_TREE = 0, SHOW_ASK = 1, SHOW_EXPLAINTOUR = 2
  const showState = ref(SHOW_TREE)

  // ---- the current repertoire (highlighted in Repertoires)
  var repertoire = currentRepertoire()
  if (repertoire)
    markUsed(repertoire.id)
  // a phone held upright: just the repertoire's name, so it isn't cut off
  const title = computed(() => !repertoire ? translatePhrase("Tree Viewer") :
                               windowSizeStore.getWindowSize.width < 500 ? repertoire.name : translatePhrase("Tree Viewer") + ": " + repertoire.name)
  const status = ref(repertoire ? "" : translatePhrase("Highlight a repertoire with moves in Repertoires first."))
  const orientation = ref(repertoire && repertoire.color == "b" ? "black" : "white")
  const treeVersion = ref(1)

  // comments shown or not: kept with the explorer settings, so it follows the user
  const settings = ref(loadExplorerSettings())
  const showComments = ref(settings.value.treeComments !== false)

  // ---- the position: the moves (SAN) from the start
  const line = ref([])
  const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
  const boardFen = ref(START)
  const arrows = ref([])

  function chessAt(sans) {
    const c = new Chess()
    for (const san of sans)
      c.move(san)
    return c
  }

  // blue arrows to the repertoire's moves here, when there's a choice (two or more)
  const choiceArrows = (fen) => {
    const here = repertoire ? movesAt(repertoire.id, fen) : []
    return here.length > 1 ? here.map((m) => m.uci.slice(0, 2) + "-" + m.uci.slice(2, 4) + "-blue") : []
  }

  // a move tapped in the tree
  function goTo(sans) {
    line.value = sans
    const c = chessAt(sans)
    boardFen.value = c.fen()
    arrows.value = choiceArrows(c.fen())
    status.value = ""
    setToolbar()
    const history = c.history({ verbose : true })
    if (history.length)
      say(spoken(history[history.length - 1]))
  }

  // a (+) or (-) tapped: the branch's position, with arrows to its moves (as ChessVis)
  function atBranch(sans) {
    goTo(sans)
    const fen = chessAt(sans).fen()
    arrows.value = movesAt(repertoire.id, fen).map((m) => m.uci.slice(0, 2) + "-" + m.uci.slice(2, 4) + "-blue")
  }

  const spoken = (move) => buildVerbalSan(move, fileWords)        // tabs kept: the clips' pieces
  function say(text) {
    emit("string-to-speak", true, text)
  }
  // spoken even though this screen is quiet
  const sayAsked = (text) => emit("string-to-speak", true, text, true)

  // "play c five": go to that move, if the repertoire has it here (this screen
  // only shows the repertoire, so nothing is added)
  const voiceOn = connectionStore.getUseVoice != "no"
  const voiceHint = translateEnglishWords("play") + " " + translateEnglishWords("move")
  function playSaid(words, from) {
    if (!repertoire)
      return
    const c = chessAt(line.value)
    const legal = { value : buildAvailableMoves(c.moves({ verbose : true }), false) }
    const result = parsePlay(words, from, legal, false)
    if (result[0] == "ambiguous") {
      sayAsked(words.slice(from).join(" ") + ". " + translatePhrase("Not possible."))
      return
    }
    if (result[0] != "play")
      return
    const move = legal.value[result[1]].chessJS
    if (movesAt(repertoire.id, c.fen()).some((m) => m.uci.slice(0, 4) == move.from + move.to))
      goTo([...line.value, move.san])
    else
      sayAsked(move.san + ": " + translatePhrase("not in the repertoire."))
  }

  function back() {
    if (line.value.length)
      goTo(line.value.slice(0, -1))
  }

  // on: the repertoire's move here, or the most played of the opponent's replies
  async function forward() {
    if (!repertoire)
      return
    const c = chessAt(line.value)
    const moves = movesAt(repertoire.id, c.fen())
    if (!moves.length)
      return
    let pick = moves[0]
    if (moves.length > 1) {
      try {
        const { moves : stats } = summarizeMoves(await positionRows(c.fen()), repertoire.band, repertoire.bandTo)
        const games = Object.fromEntries(stats.map((m) => [m.uci, m.games]))
        pick = moves.slice().sort((a, b) => (games[b.uci] || 0) - (games[a.uci] || 0))[0]
      } catch (e) {}
    }
    const move = c.move({ from : pick.uci.slice(0, 2), to : pick.uci.slice(2, 4), promotion : pick.uci[4] })
    goTo([...line.value, move.san])
  }

  function toggleComments() {
    showComments.value = !showComments.value
    settings.value = { ...loadExplorerSettings(), treeComments : showComments.value }
    saveExplorerSettings(settings.value)
    setToolbar()
  }

  // ---- Trim: the move on the board and the moves after it (not a locked repertoire)
  const askHeading = ref("")
  const askArray = ref([])
  const askWordsSpoken = ref("")
  const askWordsSpokenTrigger = ref(0)

  function trim() {
    if (!repertoire || !line.value.length)
      return
    if (repertoire.locked) {
      status.value = translatePhrase("Locked: untick Lock to change it.")
      return
    }
    const c = chessAt(line.value)
    const last = c.history({ verbose : true }).pop()
    const uci = last.from + last.to + (last.promotion || "")
    if (!movesAt(repertoire.id, last.before).some((m) => m.uci == uci))
      return
    const after = movesDropped(repertoire.id, last.before, uci) - 1
    askHeading.value = translatePhrase("Trim") + " " + last.san + "?" +
                       (after > 0 ? " " + after + " " + translatePhrase("moves after it will be dropped. This can't be undone.") : "")
    askArray.value = [{ index : 0, name : translateEnglishWords("Yes"), id : "yes", words : "yes", radio : "yes" },
                      { index : 1, name : translateEnglishWords("No"), id : "no", words : "no", radio : "no" }]
    showState.value = SHOW_ASK
    emit("word-list", buildWordListFromChoiceList(["yes", "no"]))
    say(askHeading.value)
  }

  function answered(i) {
    showState.value = SHOW_TREE
    emit("word-list", WORDS)
    if (askArray.value[i].radio != "yes")
      return
    const c = chessAt(line.value)
    const last = c.history({ verbose : true }).pop()
    removeMove(repertoire.id, last.before, last.from + last.to + (last.promotion || ""))
    repertoire = currentRepertoire()
    treeVersion.value++
    goTo(line.value.slice(0, -1))
  }

  function askToolbarClick(what) {
    if (what == "done") { showState.value = SHOW_TREE; emit("word-list", WORDS) }
    else if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
  }

  // ---- toolbar: Back, Next, Hide / Show Comments, Trim, Explain
  const T_BACK = 0, T_ON = 1, T_COMMENTS = 2, T_TRIM = 3, T_EXPLAIN = 4
  const toolbarElements = ref([])
  const toolbarTrigger = ref(0)
  function setToolbar() {
    const here = repertoire ? movesAt(repertoire.id, chessAt(line.value).fen()) : []
    toolbarElements.value = [
      { index : T_BACK, label : translateEnglishWords("Back"), disabled : !line.value.length },
      { index : T_ON, label : translateEnglishWords("Next"), disabled : here.length == 0 },
      // a phone held upright: "Comments", so it doesn't wrap
      { index : T_COMMENTS, label : windowSizeStore.getWindowSize.width < 500 ? translateEnglishWords("Comments") :
                                    translatePhrase(showComments.value ? "Hide Comments" : "Show Comments"), disabled : !repertoire },
      { index : T_TRIM, label : translateEnglishWords("Trim"), disabled : !repertoire || repertoire.locked || !line.value.length },
      { index : T_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false },
    ]
    toolbarTrigger.value++
  }

  function toolbarClick(i) {
    if (i == T_BACK) back()
    else if (i == T_ON) forward()
    else if (i == T_COMMENTS) toggleComments()
    else if (i == T_TRIM) trim()
    else if (i == T_EXPLAIN) explainTourInitialize()
  }

  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  function toplineClick(what) {
    if (what == "done") emit("where-next", "/openingsmenu")
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }

  // ---- explain
  const explainTourWordsSpoken = ref("")
  const explainTourScreen = ref("")
  const explainTourWordsSpokenTrigger = ref(0)

  function explainTourInitialize() {
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = "repertoire_tree"
    emit("word-list", connectionStore.getExplainTourWords)
  }

  function explainTourToolbarClick(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "done") {
      showState.value = SHOW_TREE
      emit("word-list", WORDS)
    }
  }

  // ---- voice
  const WORDS = "command back next forward start comments comment trim explain done mute listen " +
                "play rook bishop knight king queen pawn takes capture castle short long to " + SQUARE_WORD_LIST
  emit("word-list", WORDS)
  watch(() => props.wordsSaidTrigger, () => {
    const text = props.wordsSaid
    if (showState.value == SHOW_EXPLAINTOUR) {
      explainTourWordsSpoken.value = text
      explainTourWordsSpokenTrigger.value++
      return
    }
    if (showState.value == SHOW_ASK) {
      askWordsSpoken.value = text
      askWordsSpokenTrigger.value++
      return
    }
    const words = text.toLowerCase().split(" ").filter((w) => w != "")
    const playAt = words.indexOf("play")
    if (playAt >= 0) {
      playSaid(words, playAt + 1)
      return
    }
    const at = words.indexOf("command")
    if (at < 0)
      return
    const said = words.slice(at + 1)
    const has = (w) => said.includes(w)
    if (has("back")) back()
    else if (has("next") || has("forward")) forward()
    else if (has("start")) goTo([])
    else if (has("comments") || has("comment")) toggleComments()
    else if (has("trim")) trim()
    else if (has("explain")) explainTourInitialize()
    else if (has("done")) emit("where-next", "/openingsmenu")
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
  })

  // ---- layout: the board, and the tree beside it (landscape) or under it (portrait)
  const styleToolbar = ref({})
  const styleTopline = ref({})
  const styleMiddle = ref({})
  const styleBoard = ref({})
  const styleTree = ref({})
  const boardSize = ref(100)
  function layout() {
    setToolbar()
    const space = availableWidthHeight()
    styleToolbar.value = buildStyleToolbar(space)
    styleTopline.value = buildStyleTopline(space)
    styleMiddle.value = buildStyleMiddle(space)
    const middleHeight = space.height - 56
    const left = space.leftRightIndent
    if (isScreenPortraitOrientation(space)) {
      const side = Math.floor(Math.min(space.width - left * 2, middleHeight * 0.45))
      boardSize.value = side
      styleBoard.value = { position : "absolute", top : "0px", left : Math.floor((space.width - side) / 2) + "px", width : side + "px", height : side + "px" }
      styleTree.value = { position : "absolute", top : (side + 8) + "px", left : left + "px", width : (space.width - left * 2) + "px",
                          height : (middleHeight - side - 8) + "px", "overflow-y" : "auto" }
    }
    else {
      const side = Math.floor(Math.min(space.width * 0.45, middleHeight * 0.95))
      boardSize.value = side
      styleBoard.value = { position : "absolute", top : "0px", left : left + "px", width : side + "px", height : side + "px" }
      styleTree.value = { position : "absolute", top : "0px", left : (left + side + 12) + "px", width : (space.width - side - left * 2 - 12) + "px",
                          height : middleHeight + "px", "overflow-y" : "auto" }
    }
  }
  layout()
  watch(() => windowSizeStore.getWindowSize, layout)

  setToolbar()
  if (!repertoire)
    say(status.value)
</script>

<style scoped>
.tv-status { padding: 6px 8px; }
.tv-voice-hint { padding: 0 8px 4px; font-size: 0.9em; font-style: italic; opacity: 0.85; }
</style>
