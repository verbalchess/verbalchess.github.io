<template>
  <ion-page id="practice-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <div v-show="showState == SHOW_PRACTICE || showState == SHOW_BEGIN">
        <TopLine :style="styleTopline" :title="title" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
        <div :style="styleMiddle">
          <div :style="styleBoard" aria-hidden="true">
            <CMChessboard :fen="boardFen" :validMoves="availableMoves" :orientation="orientation" :boardSize="boardSize"
                          :animateOnePly="animateFen" :hint="hintFens" :arrows="arrows" :setSquareColor="squareMarks"
                          :flagBadMove="false" :canPromoteToAnyPiece="false" @board-move="boardMove" />
          </div>
          <div :style="styleInfo" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
            <div class="pr-heading" v-if="heading">{{ heading }}</div>
            <!-- Pick Begin: the repertoire's tree; a move tapped is where practice starts -->
            <div v-if="showState == SHOW_BEGIN">
              <div class="pr-stage">{{ beginNote }}</div>
              <RepertoireTree :repertoireId="repertoire ? repertoire.id : ''" :line="beginLine" :version="1"
                              :coverage="false" @go="beginAt" />
            </div>
            <div v-else>
              <div class="pr-stage" aria-live="polite">{{ stage }}</div>
              <div class="pr-moves">{{ movesText }}</div>
              <div class="pr-comment" v-if="comment">{{ comment }}</div>
              <div class="pr-feedback" :class="feedbackClass" aria-live="polite">{{ feedback }}</div>
              <div class="pr-score" v-if="scoreText">{{ scoreText }}</div>
            </div>
          </div>
        </div>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  // Practice, as ChessVis's: the current repertoire (highlighted in
  // Repertoires) played as a game to move 12.
  //   - While the repertoire has a move for the player, that's the move to
  //     play: a legal wrong move goes back with its square red (as in the
  //     drill); an illegal one doesn't count. Hint shows it.
  //   - The opponent plays the repertoire's replies, picked at random by how
  //     often players at the repertoire's ratings play them (evenly if the
  //     opening data has none of them).
  //   - Past the repertoire: the opponent plays from the opening data, at
  //     random by popularity (moves with 5 games or more, where the position
  //     has 100 or more), then Stockfish at full strength. The player plays
  //     any move.
  //   - At move 12 (or mate or a draw before it) it stops, gives Stockfish's
  //     score, and marks the player's pawns green and the opponent's red.
  // Again starts over; Pick Begin shows the repertoire's tree, to start from
  // a later move. Voice: moves as in a game; "command hint", "command again",
  // "command begin", "command explain", "command done".

  import { IonPage, IonContent } from '@ionic/vue'
  import { ref, watch, nextTick } from 'vue'
  import { Chess } from 'chess.js'
  import CMChessboard from '@/components/CMChessboard.vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import RepertoireTree from '@/components/RepertoireTree.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { buildStyleToolbar, buildStyleTopline, buildStyleMiddle, availableWidthHeight,
           isScreenPortraitOrientation } from '@/composables/screenSize'
  import { buildAvailableMoves, buildVerbalSan } from '@/composables/blindfoldSupport.js'
  import { buildWordList, parseGameWordsSaid, processDescribe } from '@/composables/parsePlay.js'
  import { positionRows, summarizeMoves } from '@/composables/explorerData.js'
  import { bandText } from '@/composables/bandText.js'
  import { currentRepertoire, loadMoves, movesAt, markUsed } from '@/composables/repertoireData.js'
  import { getStockfishMove, evaluatePosition, warmUpStockfish } from '@/composables/stockfishEngine.js'
  import { recordPracticeAttempt } from '@/composables/attemptsData.js'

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

  const SHOW_PRACTICE = 1, SHOW_BEGIN = 2, SHOW_EXPLAINTOUR = 3
  const showState = ref(SHOW_PRACTICE)
  const title = translateEnglishWords("Practice")
  const LAST_MOVE = 12                // as ChessVis: practice runs to move 12
  const STOCKFISH_SKILL = 20          // past the opening data: Stockfish at full strength

  // ---- the board
  const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
  const boardFen = ref(START)
  const orientation = ref("white")
  const availableMoves = ref([])
  const animateFen = ref(null)
  const hintFens = ref(null)
  const arrows = ref([])
  const squareMarks = ref([])

  var redrawSpaces = ""
  function showFen(fen) {
    redrawSpaces = (redrawSpaces.length > 32) ? "" : redrawSpaces + " "
    boardFen.value = fen + redrawSpaces
  }
  function markSquares(list) {
    squareMarks.value = []
    if (list.length)
      nextTick(() => { squareMarks.value = list })
  }
  var arrowTimer = null
  function showMove(fen, uci) {
    const test = new Chess(fen)
    test.move({ from : uci.slice(0, 2), to : uci.slice(2, 4), promotion : uci[4] })
    hintFens.value = [fen, test.fen()]
    clearTimeout(arrowTimer)
    arrows.value = [uci.slice(0, 2) + "-" + uci.slice(2, 4) + "-blue"]
    arrowTimer = setTimeout(() => { arrows.value = [] }, 1000)
  }

  // ---- the text
  const heading = ref("")
  const stage = ref("")
  const movesText = ref("")
  const comment = ref("")
  const feedback = ref("")
  const feedbackClass = ref("")
  const scoreText = ref("")
  const voiceOn = connectionStore.getUseVoice != "no"
  const beginNote = translatePhrase("Tap the move to start from.") +
                    (voiceOn ? " " + translatePhrase("Or say the moves, then command begin.") : "")
  // Pick Begin by voice: the moves said so far (the board and the tree follow)
  const beginLine = ref([])

  const colourName = (c) => translateEnglishWords(c == "w" ? "White" : "Black")
  const spoken = (move) => buildVerbalSan(move, fileWords)        // tabs kept: the clips' pieces
  // asked: spoken even while Openings is quiet (App.vue QUIET_SCREENS): Describe, and the
  // lines chosen for Practice (the start, the opponent's moves, a wrong move, Hint, the end)
  function say(text, asked = false) {
    emit("string-to-speak", true, text, asked)
  }

  // ---- the repertoire: the current one (highlighted in Repertoires), as ChessVis
  function startCurrent() {
    repertoire = currentRepertoire()
    if (repertoire)
      markUsed(repertoire.id)
    if (!repertoire || Object.keys(loadMoves(repertoire.id)).length == 0) {
      repertoire = null
      heading.value = translateEnglishWords("Practice")
      feedback.value = translatePhrase("Highlight a repertoire with moves in Repertoires first.")
      setToolbar()
      say(feedback.value)
      return
    }
    orientation.value = repertoire.color == "w" ? "white" : "black"
    heading.value = repertoire.name + ", " + translateEnglishWords("Rating") + ": " + bandText(repertoire.band, repertoire.bandTo)
    begin = []
    emit("word-list", WORDS)
    startPractice()
  }

  // ---- practising
  var repertoire = null
  var begin = []                       // the moves (SAN) practice starts after (Pick Begin)
  var chess = new Chess()
  var busy = false
  var finished = false
  var played = 0                       // the player's moves this time (Pick Begin only before the first)
  var moveLog = []                     // this attempt's moves, kept when it ends: { san, by, source }
  var mistakes = 0, hints = 0

  function startPractice() {
    chess = new Chess()
    for (const san of begin)
      chess.move(san)
    finished = false
    busy = false
    played = 0
    moveLog = []
    mistakes = 0
    hints = 0
    movesText.value = numberedLine(chess)
    comment.value = ""
    feedback.value = ""
    feedbackClass.value = ""
    scoreText.value = ""
    markSquares([])
    showFen(chess.fen())
    say(translateEnglishWords("Practice") + ": " + repertoire.name + ".", true)
    nextTurn()
  }

  // "1. e4 e5 2. Nf3"
  function numberedLine(c) {
    const sans = c.history()
    const parts = []
    const start = new Chess()
    for (let i = 0; i < sans.length; i++) {
      const white = start.turn() == "w"
      parts.push(white ? start.moveNumber() + ". " + sans[i] : (i == 0 ? start.moveNumber() + "... " + sans[i] : sans[i]))
      start.move(sans[i])
    }
    return parts.join(" ")
  }

  const playersTurn = () => chess.turn() == repertoire.color

  function nextTurn() {
    setToolbar()
    if (chess.isGameOver() || (chess.moveNumber() > LAST_MOVE && chess.turn() == "w")) {
      finish()
      return
    }
    if (!playersTurn()) {
      opponentMove()
      return
    }
    const mine = movesAt(repertoire.id, chess.fen())
    stage.value = mine.length ? translatePhrase("Your move, from the repertoire.")
                              : translatePhrase("Past the repertoire: your move.")
    availableMoves.value = buildAvailableMoves(chess.moves({ verbose : true }), false)
    setToolbar()
  }

  // weighted at random by games: [{ uci, games }]
  function pickWeighted(list) {
    const total = list.reduce((n, m) => n + m.games, 0)
    if (total <= 0)
      return list[Math.floor(Math.random() * list.length)]
    let r = Math.random() * total
    for (const m of list) {
      r -= m.games
      if (r < 0)
        return m
    }
    return list[list.length - 1]
  }

  async function explorerGames(fen) {
    try {
      const { moves } = summarizeMoves(await positionRows(fen), repertoire.band, repertoire.bandTo)
      return moves
    } catch (e) {
      return []
    }
  }

  // the opponent: the repertoire's replies, else the opening data, else Stockfish
  async function opponentMove() {
    busy = true
    availableMoves.value = []
    const fen = chess.fen()
    const started = Date.now()
    let uci = "", source = "", kind = ""
    const replies = movesAt(repertoire.id, fen)
    const stats = await explorerGames(fen)
    if (replies.length) {
      const games = Object.fromEntries(stats.map((m) => [m.uci, m.games]))
      uci = pickWeighted(replies.map((m) => ({ uci : m.uci, games : games[m.uci] || 0 }))).uci
      source = translatePhrase("In the repertoire.")
      kind = "repertoire"
    }
    else {
      const popular = stats.filter((m) => m.games >= 5)
      if (popular.reduce((n, m) => n + m.games, 0) >= 100) {
        uci = pickWeighted(popular).uci
        source = translatePhrase("Past the repertoire: the opponent plays what players at this rating play.")
        kind = "opening"
      }
      else {
        try { uci = (await getStockfishMove(fen, STOCKFISH_SKILL)).move } catch (e) { uci = "" }
        source = translatePhrase("Past the opening data: Stockfish plays.")
        kind = "stockfish"
      }
    }
    if (finished || chess.fen() != fen)
      return
    const wait = Math.max(0, 700 - (Date.now() - started))
    setTimeout(() => {
      if (finished || chess.fen() != fen)
        return
      let move = null
      try { move = chess.move({ from : uci.slice(0, 2), to : uci.slice(2, 4), promotion : uci[4] }) } catch (e) {}
      if (!move) {
        feedback.value = translatePhrase("The opponent has no move here.")
        busy = false
        finish()
        return
      }
      animateFen.value = [fen, chess.fen()]
      moveLog.push({ san : move.san, by : "opponent", source : kind })
      movesText.value = numberedLine(chess)
      const note = movesAt(repertoire.id, fen).find((m) => m.uci == uci)
      comment.value = note ? note.comment : ""
      stage.value = source
      busy = false
      say(colourName(move.color) + ": " + spoken(move) + ".", true)
      nextTurn()
    }, wait)
  }

  // a move by the player, from the board or by voice (an index into availableMoves)
  function boardMove(i) {
    if (busy || finished || !repertoire || i == null || i < 0 || i >= availableMoves.value.length || !playersTurn())
      return
    const chosen = availableMoves.value[i].chessJS
    const uci = chosen.from + chosen.to + (chosen.promotion || "")
    const mine = movesAt(repertoire.id, chess.fen())
    if (mine.length && !mine.some((m) => m.uci == uci)) {
      wrongMove(chosen, mine[0].uci)
      return
    }
    const move = chess.move({ from : chosen.from, to : chosen.to, promotion : chosen.promotion })
    moveLog.push({ san : move.san, by : "player", source : mine.length ? "repertoire" : "free" })
    showFen(chess.fen())
    markSquares([])
    movesText.value = numberedLine(chess)
    comment.value = mine.length ? mine[0].comment : ""
    feedback.value = ""
    played++
    if (move.san.includes("#")) {
      say(spoken(move) + ".")
    }
    nextTurn()
  }

  // as the drill: the piece goes back; the wrong piece's square red, or the right piece's wrong square
  function wrongMove(chosen, expected) {
    mistakes++
    const wrongPiece = chosen.from != expected.slice(0, 2)
    showFen(chess.fen())
    markSquares([{ square : wrongPiece ? chosen.from : chosen.to, color : "red" }])
    feedback.value = translatePhrase(wrongPiece ? "Not that piece. Try again." : "Right piece, not that square. Try again.")
    feedbackClass.value = "pr-bad"
    say(spoken(chosen) + ". " + feedback.value, true)
    const fen = chess.fen()
    setTimeout(() => { if (chess.fen() == fen) markSquares([]) }, 1500)
  }

  // Hint: only while the repertoire has the player's move
  function hint() {
    if (busy || finished || !repertoire || !playersTurn())
      return
    const mine = movesAt(repertoire.id, chess.fen())
    if (!mine.length)
      return
    hints++
    showMove(chess.fen(), mine[0].uci)
    feedback.value = translateEnglishWords("Hint") + ": " + mine[0].san
    feedbackClass.value = ""
    say(translateEnglishWords("Hint") + ": " + spoken(new Chess(chess.fen()).move(mine[0].san)) + ".", true)
  }

  // ---- the end: Stockfish's score, and the pawns marked (the player's green, the opponent's red)
  async function finish() {
    finished = true
    busy = false
    availableMoves.value = []
    setToolbar()
    const marks = []
    for (const row of chess.board())
      for (const p of row)
        if (p && p.type == "p")
          marks.push({ square : p.square, color : p.color == repertoire.color ? "green" : "red" })
    markSquares(marks)
    stage.value = ""
    let text = "", end = "move12", saved = null
    if (chess.isCheckmate())
      { text = translatePhrase("Checkmate") + ": " + colourName(chess.turn() == "w" ? "b" : "w") + " " + translatePhrase("wins") + "."; end = "mate" }
    else if (chess.isDraw() || chess.isStalemate())
      { text = translateEnglishWords("Draw") + "."; end = "draw" }
    else {
      let score = null
      try { score = await evaluatePosition(chess.fen()) } catch (e) {}
      if (score)
        saved = { type : score.type, value : chess.turn() == "w" ? score.value : -score.value }
      text = "*** " + translateEnglishWords("Move") + " : " + Math.min(chess.moveNumber() - 1, LAST_MOVE) + " " +
             translateEnglishWords("Score") + ": " + scoreWords(score)
    }
    scoreText.value = text
    // kept, as ChessVis keeps each practice
    recordPracticeAttempt({ repertoire : repertoire.id, name : repertoire.name, color : repertoire.color,
                            band : repertoire.band, bandTo : repertoire.bandTo, percent : repertoire.percent,
                            begin : begin.slice(), moves : moveLog.slice(), mistakes, hints,
                            end, score : saved, scoreText : text.replace("*** ", "") })
    say(text.replace("***", ""), true)
  }

  // the score for White ("White by 0.45", "Black by 2.61", "Even", "White mates in 3")
  function scoreWords(score) {
    if (!score)
      return "?"
    const fromWhite = chess.turn() == "w" ? score.value : -score.value
    if (score.type == "mate")
      return colourName(fromWhite > 0 ? "w" : "b") + " " + translatePhrase("mates in") + " " + Math.abs(fromWhite)
    if (Math.abs(fromWhite) < 10)
      return translateEnglishWords("Even")
    return colourName(fromWhite > 0 ? "w" : "b") + " " + translateEnglishWords("by") + " " + (Math.abs(fromWhite) / 100).toFixed(2)
  }

  // ---- Pick Begin: the repertoire's tree in the text's place
  function openBegin() {
    if (busy || !repertoire || (played > 0 && !finished))
      return
    showState.value = SHOW_BEGIN
    beginLine.value = []
    showBeginLine()
    setToolbar()
    say(beginNote)
  }

  // the position of the moves said so far, with arrows to the repertoire's moves when there's a choice
  function showBeginLine() {
    const c = new Chess()
    for (const san of beginLine.value)
      c.move(san)
    showFen(c.fen())
    const here = movesAt(repertoire.id, c.fen())
    arrows.value = here.length > 1 ? here.map((m) => m.uci.slice(0, 2) + "-" + m.uci.slice(2, 4) + "-blue") : []
    return c
  }

  // a move said while picking: the repertoire's moves only
  function beginMoveSaid(words) {
    const c = new Chess()
    for (const san of beginLine.value)
      c.move(san)
    const legal = { value : buildAvailableMoves(c.moves({ verbose : true }), false) }
    const result = parseGameWordsSaid(words.join(" "), true, false, legal, "no")
    if (result[0] == "ambiguous") {
      say(words.join(" ") + ". " + translatePhrase("Not possible."), true)
      return
    }
    if (result[0] != "play")
      return
    const move = legal.value[result[1]].chessJS
    if (!movesAt(repertoire.id, c.fen()).some((m) => m.uci.slice(0, 4) == move.from + move.to)) {
      say(move.san + ": " + translatePhrase("not in the repertoire."), true)
      return
    }
    beginLine.value = [...beginLine.value, move.san]
    showBeginLine()
  }

  function beginAt(sans) {
    begin = sans
    arrows.value = []
    showState.value = SHOW_PRACTICE
    startPractice()
  }

  // ---- toolbar: Hint, Again, Pick Begin, Explain
  const T_HINT = 0, T_AGAIN = 1, T_BEGIN = 2, T_EXPLAIN = 3
  const toolbarElements = ref([])
  const toolbarTrigger = ref(0)
  function setToolbar() {
    const inRepertoire = repertoire && !finished && playersTurn() && movesAt(repertoire.id, chess.fen()).length > 0
    toolbarElements.value = [
      { index : T_HINT, label : translateEnglishWords("Hint"), disabled : !inRepertoire || showState.value != SHOW_PRACTICE },
      { index : T_AGAIN, label : translateEnglishWords("Again"), disabled : !repertoire },
      // before the first move, or at the end
      { index : T_BEGIN, label : translatePhrase("Pick Begin"), disabled : !repertoire || (played > 0 && !finished) },
      { index : T_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false },
    ]
    toolbarTrigger.value++
  }

  function again() {
    if (!repertoire)
      return
    showState.value = SHOW_PRACTICE
    startPractice()
  }

  function toolbarClick(i) {
    if (i == T_HINT) hint()
    else if (i == T_AGAIN) again()
    else if (i == T_BEGIN) openBegin()
    else if (i == T_EXPLAIN) explainTourInitialize()
  }

  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  function done() {
    if (showState.value == SHOW_BEGIN) {
      showState.value = SHOW_PRACTICE
      arrows.value = []
      showFen(chess.fen())               // back to the practice as it was
      setToolbar()
      return
    }
    finished = true
    emit("where-next", "/openingsmenu")
  }

  function toplineClick(what) {
    if (what == "done") done()
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }

  // ---- explain
  const explainTourWordsSpoken = ref("")
  const explainTourScreen = ref("")
  const explainTourWordsSpokenTrigger = ref(0)
  var explainFrom = SHOW_PRACTICE

  function explainTourInitialize() {
    explainFrom = showState.value
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = "repertoire_practice"
    emit("word-list", connectionStore.getExplainTourWords)
  }

  function explainTourToolbarClick(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "done") {
      showState.value = explainFrom
      emit("word-list", WORDS)
    }
  }

  // ---- voice
  const WORDS = buildWordList("computer", connectionStore.getLanguageInUse) + " command hint again begin back explain done mute listen"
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
      // picking where to begin: back a move, or begin here
      if (showState.value == SHOW_BEGIN && has("back")) {
        if (beginLine.value.length) { beginLine.value = beginLine.value.slice(0, -1); showBeginLine() }
      }
      else if (showState.value == SHOW_BEGIN && has("begin")) beginAt(beginLine.value)
      else if (has("hint")) hint()
      else if (has("again")) again()
      else if (has("begin")) openBegin()
      else if (has("explain")) explainTourInitialize()
      else if (has("done")) done()
      else if (has("mute")) setMuted(true)
      else if (has("listen")) setMuted(false)
      return
    }
    if (showState.value == SHOW_BEGIN && repertoire) {
      beginMoveSaid(words)
      return
    }
    if (busy || finished || showState.value != SHOW_PRACTICE)
      return
    // an illegal move (or one not heard) doesn't count
    const result = parseGameWordsSaid(words.join(" "), true, false, availableMoves, "no")
    switch (result[0]) {
      case "play" : boardMove(result[1]); break
      case "ambiguous" : feedback.value = result[1]; say(result[2]); break
      case "describe" :
        say(processDescribe(result[1], result[2], result[3], result[4], result[5], result[6], fileWords, chess.fen()), true)
        break
    }
  }

  // ---- layout, as the drill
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

  warmUpStockfish()
  setToolbar()
  startCurrent()
</script>

<style scoped>
.pr-heading { background: #3b3486; color: #ffffff; padding: 6px 8px; font-size: 1.05em; }
.pr-stage { padding: 6px 8px 2px; opacity: 0.85; }
.pr-moves { padding: 6px 8px; }
.pr-comment { padding: 2px 8px; font-style: italic; }
.pr-feedback { padding: 6px 8px; min-height: 1.5em; }
.pr-bad { color: #e57373; font-weight: bold; }
.pr-score { padding: 6px 8px; font-weight: bold; font-size: 1.1em; }
</style>
