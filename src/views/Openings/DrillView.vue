<template>
  <ion-page id="drill-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <div v-show="showState == SHOW_DRILL">
        <TopLine :style="styleTopline" :title="title" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
        <div :style="styleMiddle">
          <div :style="styleBoard" aria-hidden="true">
            <CMChessboard :fen="boardFen" :validMoves="availableMoves" :orientation="orientation" :boardSize="boardSize"
                          :animateOnePly="animateFen" :hint="hintFens" :arrows="arrows" :setSquareColor="squareMarks"
                          :flagBadMove="false" :canPromoteToAnyPiece="false" :pieceSet="pieceSet" @board-move="boardMove" />
          </div>
          <div :style="styleInfo" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
            <!-- as ChessVis: the repertoire, then how many paths and the first move to play -->
            <div class="dr-heading" v-if="heading">{{ heading }}</div>
            <!-- as ChessVis: thumbs up when a repertoire is done, two stars each side when the day's done -->
            <div class="dr-paths" v-if="pathsText">
              <span v-if="showThumb == 'done'"><ion-icon aria-hidden="true" :icon="thumbsUp" />&nbsp;</span>
              <span v-if="showThumb == 'alldone'"><ion-icon aria-hidden="true" :icon="star" />&nbsp;<ion-icon aria-hidden="true" :icon="star" />&nbsp;</span>
              {{ pathsText }}
              <span v-if="showThumb == 'done'">&nbsp;<ion-icon aria-hidden="true" :icon="thumbsUp" /></span>
              <span v-if="showThumb == 'alldone'">&nbsp;<ion-icon aria-hidden="true" :icon="star" />&nbsp;<ion-icon aria-hidden="true" :icon="star" /></span>
            </div>
            <div class="dr-line" v-if="lineText">{{ lineText }}</div>
            <div class="dr-moves" v-if="movesText">{{ movesText }}</div>
            <!-- blindfold: the level, and the pieces' squares (the player's first), as Blindfold Puzzles -->
            <div class="dr-pieces" v-if="blindLevel != 'regular'">
              <div class="dr-blind-level">{{ blindLevelText }}</div>
              <div v-for="(text, i) in pieceLines" :key="i">{{ text }}</div>
            </div>
            <div class="dr-comment" v-if="comment">{{ comment }}</div>
            <div class="dr-feedback" :class="feedbackClass" aria-live="polite">{{ feedback }}</div>
          </div>
        </div>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  // The daily drill, as ChessVis's: every line due today from the repertoires
  // ticked Drill, White ones first then Black, the repertoires and their lines
  // in a random order (drillData.js). The app plays the opponent's moves; the
  // player plays the repertoire's. A line's first move is shown (the piece
  // goes out and back, with a blue arrow), since the repertoires change from
  // line to line. A legal move that isn't the repertoire's goes back, with the
  // wrong piece's square red (or, the right piece, the wrong square), and the
  // line counts as wrong; an illegal move doesn't count. Hint shows the move
  // (and counts as wrong). A finished line's last square shows green for a
  // second; a finished repertoire waits for Next-Rep; the end of the day's
  // lines says so, with kings and queens sparkling (as ChessVis).
  //
  // Voice: moves as in a game ("e4", "knight f3"), "command hint",
  // "command next", "command explain", "command done".

  import { menuToReturnTo } from '@/composables/menuReturn.js'      // (First Openings opens it too)
  import { IonPage, IonContent, IonIcon } from '@ionic/vue'
  import { thumbsUp, star } from 'ionicons/icons'
  import { ref, watch, nextTick } from 'vue'
  import { Chess } from 'chess.js'
  import CMChessboard from '@/components/CMChessboard.vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { buildStyleToolbar, buildStyleTopline, buildStyleMiddle, availableWidthHeight,
           isScreenPortraitOrientation } from '@/composables/screenSize'
  import { buildAvailableMoves, buildVerbalSan, buildPieceLocationStrings } from '@/composables/blindfoldSupport.js'
  import { buildWordList, parseGameWordsSaid, processDescribe } from '@/composables/parsePlay.js'
  import { bandRange } from '@/composables/explorerData.js'
  import { todaysDrill, recordLine } from '@/composables/drillData.js'
  import { markUsed } from '@/composables/repertoireData.js'
  import { recordDrillAttempt } from '@/composables/attemptsData.js'
  import { showConfetti } from '@/composables/celebrate.js'
import { storage } from '@/composables/profileStorage.js'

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

  const SHOW_DRILL = 0, SHOW_EXPLAINTOUR = 1
  const showState = ref(SHOW_DRILL)
  const title = translatePhrase("Daily Drill")

  // ---- the board
  const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
  const boardFen = ref(START)
  const orientation = ref("white")
  const availableMoves = ref([])
  const animateFen = ref(null)
  const hintFens = ref(null)
  const arrows = ref([])
  const squareMarks = ref([])

  // ---- blindfold, as Play Blindfold and Blindfold Puzzles: the pieces shown as one colour,
  // discs, or not at all, with their squares listed under the board. Blindfold goes round
  // the levels (kept on this device); Reveal shows the real pieces until Revert.
  const BLIND_LEVELS = ["regular", "one_color", "two_disks", "one_disk", "invisible"]
  const BLIND_NAMES = { regular : "Regular Pieces", one_color : "One Color Pieces", two_disks : "Two Color Discs",
                        one_disk : "One Color Disc", invisible : "Empty Board" }
  const BLIND_KEY = "drillBlindfold"
  const blindLevel = ref((() => { try { return BLIND_LEVELS.includes(storage.getItem(BLIND_KEY)) ? storage.getItem(BLIND_KEY) : "regular" } catch (e) { return "regular" } })())
  const revealed = ref(false)
  const pieceSet = ref("regular")
  const pieceLines = ref([])
  const blindLevelText = ref("")
  function applyBlind() {
    pieceSet.value = revealed.value ? "regular" : blindLevel.value
    blindLevelText.value = translatePhrase("Blindfold Level") + ": " + translatePhrase(BLIND_NAMES[blindLevel.value])
  }
  function listPieces(fen) {
    if (blindLevel.value == "regular")
      return
    const lists = buildPieceLocationStrings(new Chess(fen).board(), orientation.value == "white")
    const name = (text) => text.replace(/^White : /, translateEnglishWords("White") + ": ").replace(/^Black : /, translateEnglishWords("Black") + ": ")
    pieceLines.value = [name(lists.your), name(lists.opponent)]
  }
  function nextBlindLevel() {
    blindLevel.value = BLIND_LEVELS[(BLIND_LEVELS.indexOf(blindLevel.value) + 1) % BLIND_LEVELS.length]
    try { storage.setItem(BLIND_KEY, blindLevel.value) } catch (e) {}
    revealed.value = false
    applyBlind()
    listPieces(chess.fen())
    setToolbar()
    say(translatePhrase(BLIND_NAMES[blindLevel.value]), true)
  }
  function setRevealed(on) {
    if (blindLevel.value == "regular" || revealed.value == on)
      return
    revealed.value = on
    applyBlind()
    setToolbar()
  }
  applyBlind()

  var redrawSpaces = ""
  function showFen(fen) {
    redrawSpaces = (redrawSpaces.length > 32) ? "" : redrawSpaces + " "
    boardFen.value = fen + redrawSpaces
    listPieces(fen)
  }
  function markSquare(square, color) {
    squareMarks.value = []
    if (square)
      nextTick(() => { squareMarks.value = [{ square, color }] })
  }
  const ARROW_MS = 1000                 // the first move's blue arrow
  var arrowTimer = null
  function showMove(fen, move) {
    // out and back, with a blue arrow for a moment
    const test = new Chess(fen)
    test.move({ from : move.uci.slice(0, 2), to : move.uci.slice(2, 4), promotion : move.uci[4] })
    hintFens.value = [fen, test.fen()]
    clearTimeout(arrowTimer)
    arrows.value = [move.uci.slice(0, 2) + "-" + move.uci.slice(2, 4) + "-blue"]
    arrowTimer = setTimeout(() => { arrows.value = [] }, ARROW_MS)
  }

  // ---- the text
  const heading = ref("")
  const pathsText = ref("")
  const lineText = ref("")
  const movesText = ref("")
  const comment = ref("")
  const feedback = ref("")
  const feedbackClass = ref("")

  const colourName = (c) => translateEnglishWords(c == "w" ? "White" : "Black")
  const spoken = (move) => buildVerbalSan(move, fileWords)        // tabs kept: the clips' pieces
  // "1.e4", "1...c5"
  function numbered(chess, san) {
    return chess.moveNumber() + (chess.turn() == "w" ? "." : "...") + san
  }
  // asked: an answer to Describe, spoken even while Openings is quiet (App.vue QUIET_SCREENS)
  function say(text, asked = false) {
    emit("string-to-speak", true, text, asked)
  }

  // ---- the drill
  var queue = []               // [{ repertoire, lines }]
  var repIndex = 0
  var lineIndex = 0
  var line = null
  var repertoire = null
  var chess = new Chess()
  var ply = 0
  var lineWrong = false
  var lineMistakes = 0, lineHints = 0     // kept with the attempt
  var busy = false
  var firstPlayerPly = -1
  var linesDone = 0, linesRight = 0
  var finished = false

  function start() {
    queue = todaysDrill()
    repIndex = 0
    if (queue.length == 0) {
      finished = true
      heading.value = translatePhrase("Nothing to drill today.")
      feedback.value = translatePhrase("Tick Drill on a repertoire with moves, in Repertoires. New lines are due at once; the rest come back when they're due.")
      say(heading.value)
      setToolbar()
      return
    }
    startRepertoire()
  }

  function startRepertoire() {
    repertoire = queue[repIndex].repertoire
    markUsed(repertoire.id)
    lineIndex = 0
    orientation.value = repertoire.color == "w" ? "white" : "black"
    heading.value = repertoire.name + ", " + translateEnglishWords("Rating") + ": " + bandRange(repertoire.band, repertoire.bandTo) +
                    " " + translatePhrase("with") + " " + repertoire.percent + "% " + translateEnglishWords("Filter")
    // spoken on this quiet screen: the repertoire and how many lines it has today
    const count = queue[repIndex].lines.length
    say(repertoire.name + ". " + count + " " + translateEnglishWords(count == 1 ? "line" : "lines") + ".", true)
    startLine()
  }

  function startLine() {
    const lines = queue[repIndex].lines
    line = lines[lineIndex]
    chess = new Chess()
    ply = 0
    lineWrong = false
    lineMistakes = 0
    lineHints = 0
    busy = false
    movesText.value = ""
    comment.value = ""
    feedback.value = ""
    feedbackClass.value = ""
    markSquare("", "")
    showFen(chess.fen())
    firstPlayerPly = line.moves.findIndex((m) => m.color == repertoire.color)
    const first = line.moves[firstPlayerPly]
    const at = new Chess(first.before)
    // as ChessVis: the paths still to do, and the last one cheered on
    const left = lines.length - lineIndex
    pathsText.value = (left == 1 ? translatePhrase("Just one more path!!")
                                 : left + " " + translatePhrase("paths to learn")) +
                      " -- " + translateEnglishWords("play") + ": " + numbered(at, first.san)
    lineText.value = translateEnglishWords("Line") + " " + (lineIndex + 1) + " " + translateEnglishWords("of") + " " + lines.length
    setToolbar()
    say(translatePhrase("Start line") + " " + (lineIndex + 1) + ".", true)
    advance()
  }

  // the opponent's moves are played; on the player's move, wait
  function advance() {
    if (ply >= line.moves.length) {
      lineDone()
      return
    }
    const m = line.moves[ply]
    if (m.color != repertoire.color) {
      busy = true
      availableMoves.value = []
      setTimeout(() => {
        if (line?.moves[ply] != m)               // (Done, meanwhile)
          return
        const before = chess.fen()
        const move = chess.move({ from : m.uci.slice(0, 2), to : m.uci.slice(2, 4), promotion : m.uci[4] })
        animateFen.value = [before, chess.fen()]
        addMoveText(before, move)
        comment.value = m.comment
        ply++
        busy = false
        say(colourName(move.color) + ": " + spoken(move) + ".", true)
        advance()
      }, 700)
      return
    }
    availableMoves.value = buildAvailableMoves(chess.moves({ verbose : true }), false)
    setToolbar()
    if (ply == firstPlayerPly)
      setTimeout(() => { if (line.moves[ply] == m) showMove(chess.fen(), m) }, 400)
  }

  // "1.e4 c5 2.Nf3": a Black move is numbered only when it starts the text
  function addMoveText(before, move) {
    const text = (move.color == "w" || !movesText.value) ? numbered(new Chess(before), move.san) : move.san
    movesText.value = (movesText.value ? movesText.value + " " : "") + text
  }

  // a move by the player, from the board or by voice (an index into availableMoves)
  function boardMove(i) {
    if (busy || finished || !line || i == null || i < 0 || i >= availableMoves.value.length)
      return
    const m = line.moves[ply]
    if (!m || m.color != repertoire.color)
      return
    const chosen = availableMoves.value[i].chessJS
    const uci = chosen.from + chosen.to + (chosen.promotion || "")
    if (uci != m.uci) {
      wrongMove(chosen, m)
      return
    }
    const before = chess.fen()
    const move = chess.move({ from : chosen.from, to : chosen.to, promotion : chosen.promotion })
    showFen(chess.fen())
    markSquare("", "")
    addMoveText(before, move)
    comment.value = m.comment
    feedback.value = ""
    ply++
    advance()
  }

  // A legal move, not the repertoire's (as ChessVis): the piece goes back, and
  // the wrong piece's square turns red, or, the right piece to the wrong
  // square, that square. The line counts as wrong.
  const WRONG_SHOWN_MS = 1500
  function wrongMove(chosen, expected) {
    lineWrong = true
    lineMistakes++
    const wrongPiece = chosen.from != expected.uci.slice(0, 2)
    showFen(chess.fen())                       // a dragged piece goes back
    markSquare(wrongPiece ? chosen.from : chosen.to, "red")
    feedback.value = translatePhrase(wrongPiece ? "Not that piece. Try again." : "Right piece, not that square. Try again.")
    feedbackClass.value = "dr-bad"
    say(spoken(chosen) + ". " + feedback.value, true)
    const thisLine = line, thisPly = ply
    setTimeout(() => { if (line == thisLine && ply == thisPly) markSquare("", "") }, WRONG_SHOWN_MS)
  }

  function hint() {
    if (busy || finished || !line)
      return
    const m = line.moves[ply]
    if (!m || m.color != repertoire.color)
      return
    lineWrong = true
    lineHints++
    showMove(chess.fen(), m)
    const test = new Chess(chess.fen())
    const move = test.move({ from : m.uci.slice(0, 2), to : m.uci.slice(2, 4), promotion : m.uci[4] })
    feedback.value = translateEnglishWords("Hint") + ": " + move.san
    feedbackClass.value = ""
    say(translateEnglishWords("Hint") + ": " + spoken(move) + ".", true)
  }

  function lineDone() {
    busy = true
    availableMoves.value = []
    const entry = recordLine(repertoire.id, line.key, lineWrong)
    recordDrillAttempt({ repertoire : repertoire.id, name : repertoire.name, color : repertoire.color, line : line.key,
                         sans : line.moves.map((m) => m.san), wrong : lineWrong, mistakes : lineMistakes, hints : lineHints,
                         box : entry.box, due : entry.due })
    linesDone++
    if (!lineWrong)
      linesRight++
    const days = entry.box == 3 ? 7 : entry.box == 2 ? 2 : 1
    feedback.value = translatePhrase(lineWrong ? "Line done, with a mistake." : "Line done, no mistakes.") + " " +
                     translatePhrase("Again in") + " " + days + " " + translateEnglishWords(days == 1 ? "day" : "days") + "."
    feedbackClass.value = lineWrong ? "dr-bad" : "dr-good"
    say(feedback.value, true)
    // the line's last square green for a second, then the next line
    const last = line.moves[line.moves.length - 1]
    markSquare(last.uci.slice(2, 4), "green")
    const thisLine = line
    setTimeout(() => {
      if (line != thisLine)
        return
      markSquare("", "")
      lineIndex++
      if (lineIndex < queue[repIndex].lines.length)
        startLine()
      else
      if (repIndex < queue.length - 1)
        repertoireDone()
      else
        allDone()
    }, LINE_DONE_MS)
  }
  const LINE_DONE_MS = 1000

  // the repertoire's lines are all done: Next-Rep goes on to the next one
  var repDone = false
  const showThumb = ref("")          // "done", "alldone" or "" (the icons by the paths line)
  // (as ChessVis: star sparkles, and the paths line says so)
  function repertoireDone() {
    repDone = true
    busy = false
    pathsText.value = translatePhrase("All Done with Repertoire. Tap 'Next-Rep'")
    showThumb.value = "done"
    showConfetti(false)
    setToolbar()
    say(feedback.value + " " + pathsText.value)
  }

  function nextRepertoire() {
    if (!repDone)
      return
    repDone = false
    showThumb.value = ""
    repIndex++
    startRepertoire()
  }

  // everything due today is done: kings and queens (celebrate.js, as ChessVis)
  function allDone() {
    finished = true
    line = null
    busy = false
    availableMoves.value = []
    // as ChessVis: the repertoire's description stays, and the status line says it, between stars
    pathsText.value = translatePhrase("All Done for the Day!")
    showThumb.value = "alldone"
    lineText.value = ""
    movesText.value = ""
    comment.value = ""
    feedback.value = linesDone + " " + translateEnglishWords(linesDone == 1 ? "line" : "lines") + ", " +
                     linesRight + " " + translatePhrase("with no mistakes.")
    feedbackClass.value = ""
    showConfetti(true)
    setToolbar()
    say(pathsText.value + " " + feedback.value, true)
  }

  // ---- toolbar: Hint, Next-Rep, Blindfold, Reveal / Revert, Explain
  const T_HINT = 0, T_NEXT = 1, T_EXPLAIN = 2, T_BLIND = 3, T_REVEAL = 4
  const toolbarElements = ref([])
  const toolbarTrigger = ref(0)
  function setToolbar() {
    toolbarElements.value = [
      { index : T_HINT, label : translateEnglishWords("Hint"), disabled : finished || repDone },
      // only once the repertoire's lines are all done (the drill doesn't go on by itself)
      { index : T_NEXT, label : translatePhrase("Next-Rep"), disabled : !repDone },
      { index : T_BLIND, label : translateEnglishWords("Blindfold"), disabled : false },
      { index : T_REVEAL, label : translateEnglishWords(revealed.value ? "Revert" : "Reveal"), disabled : blindLevel.value == "regular" },
      { index : T_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false },
    ]
    toolbarTrigger.value++
  }

  function toolbarClick(i) {
    if (i == T_HINT) hint()
    else if (i == T_NEXT) nextRepertoire()
    else if (i == T_EXPLAIN) explainTourInitialize()
    else if (i == T_BLIND) nextBlindLevel()
    else if (i == T_REVEAL) setRevealed(!revealed.value)
  }

  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  function done() {
    line = null
    finished = true
    emit("where-next", menuToReturnTo("/repertoiredrill", "/openingsmenu"))
  }

  function toplineClick(what) {
    if (what == "done") done()
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }

  // ---- explain
  const explainTourWordsSpoken = ref("")
  const explainTourScreen = ref("")
  const explainTourWordsSpokenTrigger = ref(0)

  function explainTourInitialize() {
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = "repertoire_drill"
    emit("word-list", connectionStore.getExplainTourWords)
  }

  function explainTourToolbarClick(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "done") {
      showState.value = SHOW_DRILL
      emit("word-list", WORDS)
    }
  }

  // ---- voice: moves as in a game, and commands
  const WORDS = buildWordList("computer", connectionStore.getLanguageInUse) + " command hint next rep explain done mute listen blindfold reveal revert"
  emit("word-list", WORDS)
  watch(() => props.wordsSaidTrigger, () => processWords(props.wordsSaid))

  function processWords(text) {
    if (showState.value == SHOW_EXPLAINTOUR) {
      explainTourWordsSpoken.value = text
      explainTourWordsSpokenTrigger.value++
      return
    }
    const words = text.toLowerCase().split(" ").filter((w) => w != "")
    const at = words.indexOf("command")
    if (at >= 0) {
      const said = words.slice(at + 1)
      const has = (w) => said.includes(w)
      if (has("hint")) hint()
      else if (has("next")) nextRepertoire()
      else if (has("explain")) explainTourInitialize()
      else if (has("blindfold")) nextBlindLevel()
      else if (has("reveal")) setRevealed(true)
      else if (has("revert")) setRevealed(false)
      else if (has("done")) done()
      else if (has("mute")) setMuted(true)
      else if (has("listen")) setMuted(false)
      return
    }
    if (busy || finished)
      return
    // a move that isn't legal (or isn't heard as one) doesn't count
    const result = parseGameWordsSaid(words.join(" "), true, false, availableMoves, "no")
    switch (result[0]) {
      case "play" : boardMove(result[1]); break
      case "ambiguous" : feedback.value = result[1]; say(result[2]); break
      case "describe" :
        say(processDescribe(result[1], result[2], result[3], result[4], result[5], result[6], fileWords, chess.fen()), true)
        break
    }
  }

  // ---- layout: the board, and the text beside it (landscape) or under it (portrait)
  const styleToolbar = ref({})
  const styleTopline = ref({})
  const styleMiddle = ref({})
  const styleBoard = ref({})
  const styleInfo = ref({})
  const boardSize = ref(100)
  function layout() {
    const space = availableWidthHeight()
    styleToolbar.value = buildStyleToolbar(space)
    styleTopline.value = buildStyleTopline(space)
    styleMiddle.value = buildStyleMiddle(space)
    const middleHeight = space.height - 56
    const left = space.leftRightIndent
    if (isScreenPortraitOrientation(space)) {
      const side = Math.floor(Math.min(space.width - left * 2, middleHeight * 0.6))
      boardSize.value = side
      styleBoard.value = { position : "absolute", top : "0px", left : Math.floor((space.width - side) / 2) + "px", width : side + "px", height : side + "px" }
      styleInfo.value = { position : "absolute", top : (side + 8) + "px", left : left + "px", width : (space.width - left * 2) + "px",
                          height : (middleHeight - side - 8) + "px", "overflow-y" : "auto" }
    }
    else {
      const side = Math.floor(Math.min(space.width * 0.5, middleHeight * 0.95))
      boardSize.value = side
      styleBoard.value = { position : "absolute", top : "0px", left : left + "px", width : side + "px", height : side + "px" }
      styleInfo.value = { position : "absolute", top : "0px", left : (left + side + 16) + "px", width : (space.width - side - left * 2 - 16) + "px",
                          height : middleHeight + "px", "overflow-y" : "auto" }
    }
  }
  layout()
  watch(() => windowSizeStore.getWindowSize, layout)

  setToolbar()
  start()
</script>

<style scoped>
.dr-heading { background: #3b3486; color: #ffffff; padding: 6px 8px; font-size: 1.05em; }
.dr-paths { padding: 6px 8px 2px; font-weight: bold; }
.dr-paths ion-icon { vertical-align: -2px; color: #f5d742; }
.dr-line { padding: 2px 8px; opacity: 0.85; }
.dr-moves { padding: 6px 8px; }
.dr-pieces { padding: 6px 8px; font-size: 0.95em; }
.dr-blind-level { font-weight: bold; }
.dr-comment { padding: 2px 8px; font-style: italic; }
.dr-feedback { padding: 6px 8px; min-height: 1.5em; }
.dr-bad { color: #e57373; font-weight: bold; }
.dr-good { color: #81c784; font-weight: bold; }
</style>
