<template>
  <ion-page id="firststeps-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="what == 'values' ? 'piece_values' : 'first_steps_board'" :wordsSpoken="explainTourWordsSpoken" :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                     @toolbar-click="explainTourToolbarClick" />
      </div>

      <div v-show="showState == SHOW_BOARD">
        <!-- (squeezed, on a phone: "1 / 9" is up here, not on a line of its own) -->
        <TopLine :style="styleTopline" :title="squeezed && progress ? title + '  ' + progress : title" :microphoneIsMuted="microphoneIsMuted" @topline-click="topline"/>
        <div :style="styleMiddle">
          <div id="firststeps-board" :style="styleBoard" aria-hidden="true">
            <CMChessboard :fen="boardFen" :validMoves="validMoves" orientation="white" :boardSize="boardSize" :flagBadMove="validMoves.length > 0"
                          :sideCarPiece="moving ? '' : 'markup'" :setSquareColor="squareMarks" :arrows="arrows" @move-made="tapped" @board-move="dragged" />
            <div v-if="starStyle" class="fs-star" :style="starStyle">★</div>
          </div>
          <div id="firststeps-text" :style="styleTextArea" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
            <ReadAloudButton :text="[told, ask, feedback.replace(/^[✓✗] /, '')].filter(Boolean).join(' ')" />
            <div class="fs-progress">{{ progress }}</div>
            <div v-if="told" class="fs-told" :class="{ 'fs-page' : reading }">{{ told }}</div>
            <div v-if="ask" class="fs-ask" aria-live="polite">{{ ask }}</div>
            <div v-if="choices.length" class="fs-choices eg-big">
              <ion-button v-for="c in choices" :key="c.value" size="large" @click="answer(c.value)">{{ c.label }}</ion-button>
            </div>
            <div v-if="feedback" class="fs-feedback" :class="feedbackClass" aria-live="polite">{{ feedback }}</div>
          </div>
        </div>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  import { squeezed, roomUnderBoard } from '@/composables/phoneSqueeze.js'
  // First Steps (Learn), for someone who has never played (Henry, Dec 24: "it starts off too
  // advanced"). No kings, no opponent, and nothing to lose:
  //   squares       Find the Square: a file, a rank, a square, then the name of a lit one
  //   rook, bishop, queen, king, knight, pawn   the piece alone: tap where it can go (rook, bishop,
  //                 queen: only the farthest square each way); bring it to the star; take the pawns.
  //                 The king also meets a piece that attacks: squares he can't go to, then check
  //   values        what they're worth: which of two is worth more, is it a good trade, and a
  //                 knight and a bishop on a crowded board and an open one
  //   setup         Set Up the Board: where the pieces stand at the start
  //   notation      Move Notation: how moves are written (algebraic notation), a few pages; then make
  //                 the move that is written, and say how a move is written
  //   ends          How Games End: won, drawn, or not over
  // A round follows the last by itself. The positions are made up in firstSteps.js.
  // Everything can be tapped or said ("e four"). The words are plain, for a grown-up who has never
  // played: not childish (Henry, Dec 24).

  import { IonPage, IonContent, IonButton } from '@ionic/vue'
  import { ref, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
  import { Chess } from 'chess.js'
  import CMChessboard from '@/components/CMChessboard.vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import ReadAloudButton from '@/kids/ReadAloudButton.vue'
  import { guideReturn, whatsNext, openNext } from '@/composables/beginnersGuide.js'
  import { speechBusy } from '@/composables/speechState.js'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { doStartupCheck } from '@/composables/startupCheck.js'
  import { translatePhrase } from '@/composables/translation'
  import { buildStyleToolbar, buildStyleTopline, availableWidthHeight, buildStyleMiddle,
           calculateChessBoardRect, isScreenPortraitOrientation } from '@/composables/screenSize'
  import { SQUARE_WORD_LIST, fileFromWord, rankFromWord } from '@/composables/parsePlay.js'
  import { bookIsIn } from '@/lessons/translate.js'
  import { buildVerbalSan } from '@/composables/blindfoldSupport.js'
  import { positionToFen, fenToPosition, positionWords, sentenceWords, pieceWords } from '@/composables/boardRebuild.js'
  import { SQUARES, reach, kingReach, linesOf, wayTo, wayToTakeAll, reachPosition, starPosition, takePosition,
           kingPosition, PLACES, VALUES, worth, pairToCompare, tradeToJudge,
           SETUP, WHITE_PAWNS, FULL_BOARD, WRITTEN, TO_NAME, ENDS, PIECES, addressOf, markStep, stepAfter, praise, placeIn, keepPlace } from '@/composables/firstSteps.js'

  const emit = defineEmits(['where-next', 'word-list', 'mic-is-muted', 'string-to-speak'])
  const props = defineProps({
    wordsSaid : { type : String, default : "" },
    wordsSaidTrigger : { type : Number, default : 0 },
    what : { type : String, default : "squares" }       // squares, rook, bishop, queen, king, knight, pawn, values, setup, notation, ends
  })
  const connectionStore = useConnectionStore()
  const windowSizeStore = useWindowSizeStore()
  const isDark = ref(connectionStore.getDarkmode != "light")
  const fileWords = connectionStore.getFileWords
  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted", microphoneIsMuted.value)

  const wordlistBoard = "command done explain mute listen hint next back again say repeat rook bishop knight queen king pawn yes no same even white black draw over castle short long takes to on file check mate promotes " + SQUARE_WORD_LIST
  emit("word-list", wordlistBoard)
  const phrase = (text, parts = {}) => translatePhrase(text).replace(/\b[XY]\b/g, (x) => parts[x] ?? x)
  const yes = () => translatePhrase(praise())      // "Yes!", "Correct!", "Well done!", ...: not the same every time
  const tell = (text) => { if (text) emit('string-to-speak', true, sentenceWords(text, fileWords), true) }

  // ---- the texts
  const letter = { knight : "n", bishop : "b", queen : "q", king : "k", pawn : "p" }[props.what] || "r"
  const LONG = "rbq".includes(letter)             // it moves along lines
  const T = {
    squares : { title : translatePhrase("Find the Square"), done : translatePhrase("Done. You can now find any square by its name.") },
    values : { title : translatePhrase("Piece Values"), done : translatePhrase("Done. The numbers are a guide, not a rule: a piece that does a lot is worth more.") },
    setup : { title : translatePhrase("Set Up the Board"), done : translatePhrase("That's the starting position. White always moves first."),
      steps : [translatePhrase("Turn the board so that each player has a light square in the corner on the right."), "", "", "",
               translatePhrase("The queen starts on her own color: the white queen on a light square."),
               translatePhrase("One square is left in this row."),
               translatePhrase("The pawns fill the next row. Black's pieces stand straight across from yours, so queen faces queen."), ""],
      asks : [translatePhrase("You are White, at the bottom. Tap the light corner square on your right."), translatePhrase("The rooks stand in the corners. Tap both squares."),
              translatePhrase("The knights stand next to the rooks. Tap both squares."), translatePhrase("The bishops stand next to the knights. Tap both squares."),
              translatePhrase("Tap the square where the white queen starts."), translatePhrase("Tap the square where the white king starts."),
              translatePhrase("Tap the square where the black queen starts."), translatePhrase("Tap the square where the black king starts.")] },
    notation : { title : translatePhrase("Move Notation"), done : translatePhrase("Done. You can now read chess moves in books, lessons and apps."),
      steps : ["", "", "", "",
               translatePhrase("Castling is written with the letter O: two for the short side, three for the long side. Move the king two squares."),
               translatePhrase("Two knights can go to d2. Look at the letter after N."),
               translatePhrase("A plus sign means check, and # means checkmate."), translatePhrase("=Q means that the pawn becomes a queen.")] },
    ends : { title : translatePhrase("How Games End"), done : translatePhrase("Done. When you're behind, remember the draws: they can save half a point.") },
    queen : { title : translatePhrase("The Queen"),
      how : translatePhrase("The queen moves like a rook and a bishop together: in a straight line or diagonally, any distance."),
      reach : translatePhrase("Tap the farthest square the queen can go to, in each direction."),
      blocked : translatePhrase("Your own pawn blocks the queen. But she can take the black pawn."),
      star : translatePhrase("Bring the queen to the star."),
      take : translatePhrase("Take all the black pawns with your queen. They don't move."),
      done : translatePhrase("Done. That's how the queen moves and takes.") },
    king : { title : translatePhrase("The King"),
      how : translatePhrase("The king moves one square in any direction."),
      reach : translatePhrase("Tap every square the king can go to."),
      attacked : translatePhrase("The king can't go to a square that a black piece attacks."),
      star : translatePhrase("Bring the king to the star."),
      check : translatePhrase("Your king is in check. Move him to a safe square."),
      done : translatePhrase("Done. That's how the king moves, and how he gets out of check.") },
    pawn : { title : translatePhrase("The Pawn"),
      reach : translatePhrase("Tap every square the pawn can go to."),
      steps : [translatePhrase("A pawn moves one square forward. It never moves back."),
               translatePhrase("From the square where it starts, a pawn may also move two squares."),
               translatePhrase("A pawn takes diagonally, one square forward."),
               translatePhrase("A pawn can't take what is straight in front of it. That pawn blocks it.")],
      star : translatePhrase("Bring the pawn to the star."),
      far : translatePhrase("A pawn that reaches the far side becomes another piece, nearly always a queen."),
      take : translatePhrase("Take all the black pawns with your pawn. They don't move."),
      done : translatePhrase("Done. That's how the pawn moves and takes, and becomes a queen.") },
    rook : { title : translatePhrase("The Rook"),
      how : translatePhrase("A rook moves in a straight line: up, down, left or right, any distance."),
      reach : translatePhrase("Tap the farthest square the rook can go to, in each direction."),
      blocked : translatePhrase("Your own pawn blocks the rook. But it can take the black pawn."),
      star : translatePhrase("Bring the rook to the star."),
      take : translatePhrase("Take all the black pawns with your rook. They don't move."),
      done : translatePhrase("Done. That's how the rook moves and takes.") },
    bishop : { title : translatePhrase("The Bishop"),
      how : translatePhrase("A bishop moves diagonally, any distance. It always stays on squares of the same color."),
      reach : translatePhrase("Tap the farthest square the bishop can go to, in each direction."),
      blocked : translatePhrase("Your own pawn blocks the bishop. But it can take the black pawn."),
      star : translatePhrase("Bring the bishop to the star."),
      take : translatePhrase("Take all the black pawns with your bishop. They don't move."),
      done : translatePhrase("Done. That's how the bishop moves and takes.") },
    knight : { title : translatePhrase("The Knight"),
      how : translatePhrase("A knight moves two squares in a straight line, then one to the side."),
      reach : translatePhrase("Tap every square the knight can go to."),
      blocked : translatePhrase("The knight is the only piece that can jump over others. These pawns don't stop it."),
      star : translatePhrase("Bring the knight to the star."),
      take : translatePhrase("Take all the black pawns with your knight. They don't move."),
      done : translatePhrase("Done. That's how the knight moves and takes.") }
  }[props.what]
  const title = T.title

  // ---- the parts, each with its rounds, one after the other
  const PARTS = Object.entries({
    squares : { file : 3, rank : 3, square : 5, name : 5 },
    values : { read : 3, more : 5, trade : 5, place : 2 },
    setup : { set : SETUP.length },
    notation : { read : 6, play : WRITTEN.length, which : TO_NAME.length },
    ends : { read : 2, end : ENDS.length },
    king : { reach : 4, star : 2, check : 3 },
    pawn : { reach : 4, take : 2, star : 3 }
  }[props.what] || { reach : 3, star : 3, take : 3 }).map(([kind, rounds]) => ({ kind, rounds }))
  const total = PARTS.reduce((sum, p) => sum + p.rounds, 0)
  let part = 0, round = 0, over = false
  let wrong = 0, firstTries = 0, asked = 0       // (for the squares)
  let target = ""                                // what's to be found: "e", "4" or "e4"
  let last = ""
  let piece = null, found = [], moves = 0        // { at, own, theirs, foes, star, fewest }
  let begun = null                               // the piece's position when the round began (the pawn can't go back)
  let shown = {}                                 // Piece Values: the pieces on the board
  let written = null                             // Move Notation: the game the move is made in
  let busy = false, run = 0
  const progress = ref(""), told = ref(""), ask = ref(""), feedback = ref(""), feedbackClass = ref("")
  const choices = ref([]), reading = ref(false)
  const kind = () => PARTS[part].kind

  async function pause(ms) {
    const mine = run
    await new Promise((resolve) => setTimeout(resolve, ms))
    return mine == run
  }
  function show(good, text) {
    feedback.value = (good ? "✓ " : good === false ? "✗ " : "") + text
    feedbackClass.value = good ? "fs-good" : good === false ? "fs-bad" : ""
    nextTick(() => { const e = document.getElementById("firststeps-text"); if (e) e.scrollTop = e.scrollHeight })      // (a small phone)
  }

  // ---- the board
  const boardFen = ref("8/8/8/8/8/8/8/8 w - - 0 1")
  const validMoves = ref([]), moving = ref(false), squareMarks = ref([]), arrows = ref([])
  let marks = {}                                 // square : color
  let spaces = ""
  function setMarks(now) {
    marks = now
    squareMarks.value = []
    nextTick(() => { if (marks == now) squareMarks.value = Object.entries(now).map(([square, color]) => ({ square, color })) })
  }
  const number = (square) => (8 - square[1]) * 8 + "abcdefgh".indexOf(square[0])
  function showPiece() {
    const position = { ...shown }
    if (piece) {
      Object.entries(piece.foes || {}).forEach(([s, p]) => position[s] = "b" + p)
      piece.own.forEach((s) => position[s] = "wp")
      piece.theirs.forEach((s) => position[s] = "bp")
      position[piece.at] = "w" + (piece.became || letter)
    }
    spaces = spaces.length > 32 ? "" : spaces + " "
    boardFen.value = positionToFen(position) + " w - - 0 1" + spaces
    validMoves.value = written ? written.moves({ verbose : true }).filter((m) => !m.promotion || m.promotion == "q")
                                                .map((m) => ({ from : number(m.from), to : number(m.to), square : m.san, move : m })) :
                       piece && moving.value ? canReach().map((to) => ({ from : number(piece.at), to : number(to), square : to })) : []
    placeStar()
  }
  // the star lies over the board, where its square is
  const starStyle = ref(null)
  function placeStar() {
    starStyle.value = null
    if (!piece?.star) return
    nextTick(() => {
      const board = document.getElementById("firststeps-board"), square = piece?.star && board?.querySelector(`[data-square="${piece.star}"]`)
      if (!square) return
      const b = board.getBoundingClientRect(), s = square.getBoundingClientRect()
      starStyle.value = { left : s.left - b.left + "px", top : s.top - b.top + "px", width : s.width + "px", height : s.height + "px",
                          "line-height" : s.height + "px", "font-size" : s.height * 0.8 + "px" }
    })
  }

  // ---- a round
  const any = (list) => list[Math.floor(Math.random() * list.length)]
  function another(list) {                       // (not the same twice in a row)
    do { target = any(list) } while (target == last)
    last = target
  }
  function startRound(speak = true) {
    run++
    busy = over = false
    wrong = moves = 0
    found = []
    arrows.value = []
    feedback.value = ""
    choices.value = []
    reading.value = kind() == "read"
    const before = PARTS.slice(0, part).reduce((sum, p) => sum + p.rounds, 0)
    progress.value = before + round + 1 + " / " + total
    const k = kind()
    moving.value = k == "star" || k == "take" || k == "check" || k == "play"
    written = null
    told.value = ""
    if (k == "file") {
      if (round == 0) told.value = translatePhrase("Why learn the names of the squares? It's how everyone describes moves.") + " " +      // (Henry, Dec 30: say why)
                                   translatePhrase("Files go up and down the board. Each one has a letter, from a to h.")
      another([..."abcdefgh"])
      ask.value = phrase("Tap any square on the X file.", { X : target })
    }
    else if (k == "rank") {
      if (round == 0) told.value = translatePhrase("Ranks go across the board. Each one has a number, from 1 to 8.")
      another([..."12345678"])
      ask.value = phrase("Tap any square on rank X.", { X : target })
    }
    else if (k == "square") {
      if (round == 0) told.value = translatePhrase("Every square has a name. Say the letter first, then the number.")
      another(SQUARES)
      ask.value = phrase("Tap X.", { X : target })
    }
    else if (k == "name") {
      if (round == 0) told.value = translatePhrase("Now the other way around.")
      another(SQUARES)
      ask.value = translatePhrase("What is the name of the blue square?")
      choices.value = fourNames(target).map((s) => ({ label : s, value : s }))
    }
    else if (k == "read") readPage()
    else if (k == "set") {
      shown = {}
      SETUP.slice(1, round).forEach((x) => x.find.forEach((s) => shown[s] = x.piece))
      if (round > 5) Object.assign(shown, WHITE_PAWNS)
      told.value = T.steps[round]
      ask.value = T.asks[round]
    }
    else if (k == "play") {
      written = new Chess(WRITTEN[round].fen)
      shown = fenToPosition(WRITTEN[round].fen)
      target = WRITTEN[round].move
      told.value = T.steps[round]
      ask.value = phrase("Make this move: X", { X : target })
      if (voiceOn) told.value = (told.value + " " + phrase("You can say it: “X”.", { X : buildVerbalSan(moveOf(written, target), fileWords) })).trim()
    }
    else if (k == "which") {
      const x = TO_NAME[round], m = moveOf(new Chess(x.fen), x.move)
      shown = fenToPosition(x.fen)
      target = x.move
      arrows.value = [m.from + "-" + m.to + "-yellow"]
      if (round == 0) told.value = translatePhrase("Now the other way around.")
      ask.value = translatePhrase("How is this move written?")
      choices.value = [x.move, ...x.others].sort().map((s, i) => ({ label : (voiceOn ? i + 1 + ": " : "") + s, value : s }))
    }
    else if (k == "end") {
      const x = ENDS[round]
      shown = fenToPosition(x.fen)
      target = x.is
      told.value = x.fen.split(" ")[1] == "w" ? translatePhrase("It's White's turn.") : translatePhrase("It's Black's turn.")
      ask.value = translatePhrase("How does this game end?")
      choices.value = ENDINGS.map(([value, label]) => ({ label, value }))
    }
    else if (k == "more" || k == "trade" || k == "place") valueRound(k)
    else {
      piece = k == "reach" ? reachPosition(letter, round) : k == "star" ? starPosition(letter, round) :
              k == "check" ? kingPosition(round, true) : takePosition(letter, round)
      begun = { ...piece }
      if (k == "reach") told.value = T.steps ? T.steps[round] : letter == "k" && round > 1 ? T.attacked : round == 2 ? T.blocked : T.how
      else if (k == "star" && round == 0 && T.far) told.value = T.far
      else if (k == "check" && round == 0) told.value = translatePhrase("When a piece attacks the king, that's check. He has to get out of it at once.")
      ask.value = T[k]
    }
    setMarks(k == "name" ? { [target] : "blue" } : {})
    showPiece()
    setToolbar()
    keepPlace(props.what, part || round ? { part, round } : null)
    // spoken a moment later, and only if he is still on it: stepping through with Next or Back
    // doesn't leave every round passed waiting to be read out (Henry, Dec 30)
    if (speak) { const mine = run; setTimeout(() => { if (mine == run) say() }, SAY_AFTER_MS) }
  }
  const SAY_AFTER_MS = 600
  // Piece Values: the pieces stand on the board, yours below and Black's above
  const nameOf = (p) => pieceWords("w" + p, false)
  const upper = (text) => text.charAt(0).toUpperCase() + text.slice(1)
  const NUMBERS = () => [..."pnbrq"].map((p) => upper(nameOf(p)) + " " + VALUES[p]).join(", ") + "."
  // first a few pages to read, with nothing to answer (Henry, Dec 24): each waits for Next
  const PAGES = {
    notation : [         // (Henry, Dec 24: say how it is built, piece by piece)
      [translatePhrase("Why learn notation? It's how everyone describes moves.") + " " + translatePhrase("Books and apps write down every move. The system is called algebraic notation. Each piece has a letter: K king, Q queen, R rook, B bishop, N knight. The knight is N because the king already has the K."), FULL_BOARD],
      [translatePhrase("When a piece moves, you write its letter and then the square it goes to: first the file, then the rank. Bc4 means: the bishop moves to c4."),
       fenToPosition("rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2"), "f1-c4-yellow"],
      [translatePhrase("When it takes something, an x goes between the piece and the square. Bxc4 means: the bishop takes the piece on c4."),
       fenToPosition("rnbqkbnr/ppp1pppp/8/8/2pP4/4P3/PP3PPP/RNBQKBNR w KQkq - 0 4"), "f1-c4-yellow"],
      [translatePhrase("A pawn has no letter. You write only the square. e4 means: the pawn moves to e4."), FULL_BOARD, "e2-e4-yellow"],
      [translatePhrase("When a pawn takes, you write the file it comes from, then x and the square. exd5 means: the pawn on the e file takes the piece on d5."),
       fenToPosition("rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2"), "e4-d5-yellow"],
      [translatePhrase("Here both knights can go to d2, so Nd2 isn't clear. Add the file the knight comes from: Nbd2 or Nfd2. If both are on the same file, add the rank instead, as in N1d2 or N3d2."),
       fenToPosition("rnbqkb1r/ppp1pppp/5n2/3p4/3P4/5N2/PPP1PPPP/RNBQKB1R w KQkq - 2 3"), "b1-d2-yellow", "f3-d2-blue"]],
    ends : [[translatePhrase("You win by checkmate. You also win when the other player gives up, or when he runs out of time."), fenToPosition(ENDS[0].fen)],
            [translatePhrase("A game can also be a draw: nobody wins. That happens by stalemate, when neither side has enough pieces left for a checkmate, when the same position comes up three times, after 50 moves each without a capture or a pawn move, or when both players agree."), fenToPosition(ENDS[2].fen)]]
  }
  const ENDINGS = [["white", translatePhrase("White wins")], ["black", translatePhrase("Black wins")], ["draw", translatePhrase("Draw")], ["on", translatePhrase("Not over")]]
  const voiceOn = connectionStore.getUseVoice != "no"
  const moveOf = (game, san) => game.moves({ verbose : true }).find((m) => m.san == san)
  function readPage() {
    if (PAGES[props.what]) {
      const [text, position, ...marked] = PAGES[props.what][round]
      told.value = text
      shown = position
      arrows.value = marked
      ask.value = ""
      choices.value = [{ label : translatePhrase("Next"), value : "next" }]
      return
    }
    told.value = round == 0 ? NUMBERS() + " " + translatePhrase("The numbers count in pawns: a rook is worth about five pawns. They help you decide whether a trade is good.")
      : round == 1 ? translatePhrase("A bishop and a knight are 3 + 3 = 6. A rook and a pawn are 5 + 1 = 6. So this is an even trade: on paper, neither side wins anything. But equal numbers don't mean that the pieces do the same job.")
      : translatePhrase("Early in a game, the bishop and the knight are often better: two pieces can attack the same thing together, and the rook has no open lines yet. Later, when many pieces are gone, the rook gets stronger. So use the numbers first, and then look at the board.")
    shown = round == 0 ? { b4 : "wp", c4 : "wn", d4 : "wb", e4 : "wr", f4 : "wq" } : { d3 : "wb", e3 : "wn", d6 : "br", e6 : "bp" }
    ask.value = ""
    choices.value = [{ label : translatePhrase("Next"), value : "next" }]
  }
  let trade = null                               // [what you give, what you get], or the two to compare
  function valueRound(k) {
    const row = (pieces, rank, colour) => Object.fromEntries([...pieces].map((p, i) => ["cdef"[i + (pieces.length < 3 ? 1 : 0)] + rank, colour + p]))
    if (k == "place") {
      const p = PLACES[round]
      shown = { ...Object.fromEntries([...p.own.map((s) => [s, "wp"]), ...p.theirs.map((s) => [s, "bp"])]), [p.n] : "wn", [p.b] : "wb" }
      target = p.best
      ask.value = translatePhrase("Both are worth 3. But which one is stronger on this board?")
      choices.value = ["n", "b"].map((x) => ({ label : upper(nameOf(x)), value : x }))
      return
    }
    if (k == "more") {
      trade = pairToCompare(round)
      shown = { d4 : "w" + trade[0], e4 : "w" + trade[1] }
      const [a, b] = trade.map((p) => VALUES[p])
      target = a == b ? "same" : a > b ? trade[0] : trade[1]
      if (round == 0) told.value = NUMBERS()
      if (round == 2) told.value = translatePhrase("The king has no number, because he can never be traded.")
      ask.value = translatePhrase("Which piece is worth more?")
      choices.value = [...trade.map((p) => ({ label : upper(nameOf(p)), value : p })), { label : translatePhrase("The same"), value : "same" }]
    }
    else {
      trade = tradeToJudge(round)
      if (round == 0) told.value = translatePhrase("To judge a trade, add up the numbers on each side.")
      shown = { ...row(trade[0], 3, "w"), ...row(trade[1], 6, "b") }
      const [give, get] = trade.map(worth)
      target = give == get ? "same" : get > give ? "yes" : "no"
      const list = (pieces) => [...pieces].map((p) => connectionStore.getLanguageInUse == "de" ? upper(nameOf(p)) : nameOf(p)).join(", ")
      ask.value = phrase("You give: X. You get: Y. Is it a good trade?", { X : list(trade[0]), Y : list(trade[1]) })
      choices.value = [{ label : translatePhrase("Yes"), value : "yes" }, { label : translatePhrase("No"), value : "no" }, { label : translatePhrase("Even"), value : "same" }]
    }
  }
  // where the knight and the bishop can go
  function showPlace() {
    const p = PLACES[round]
    arrows.value = [...reach("n", p.n, [...p.own, p.b], p.theirs).map((s) => p.n + "-" + s + "-yellow"),
                    ...linesOf("b", p.b, [...p.own, p.n], p.theirs).map((l) => p.b + "-" + l[l.length - 1] + "-blue")]
  }
  // "3 + 3 = 6"
  const sum = (pieces) => pieces.length > 1 ? [...pieces].map((p) => VALUES[p]).join(" + ") + " = " + worth(pieces) : worth(pieces)
  function valueAnswer(k, value) {
    if (value != target) {
      wrong++
      show(false, translatePhrase("Not quite. Try again."))
      if (k == "place") showPlace()
      else told.value = NUMBERS()
      tell(feedback.value.slice(2))
      return
    }
    asked++
    if (!wrong) firstTries++
    choices.value = []
    if (k == "place") {
      showPlace()
      const why = target == "n" ? translatePhrase("The board is crowded. The pawns block the bishop, but the knight jumps over them.")
                                : translatePhrase("The board is open. The bishop can go all the way across it, and the knight only a short way.")
      show(true, why)
      tell(why)
      nextRound(Math.max(5000, why.length * 75))
      return
    }
    show(true, k == "more" ? trade.map((p) => upper(nameOf(p)) + " " + VALUES[p]).join(", ") + "."
                           : phrase("You give X and get Y.", { X : sum(trade[0]), Y : sum(trade[1]) }))
    tell(feedback.value.slice(2))
    nextRound(k == "trade" ? 3200 : 2200)
  }
  // the right name, the two halves the wrong way (d5 for e4), and others near it
  function fourNames(square) {
    const files = "abcdefgh", f = files.indexOf(square[0]), r = Number(square[1]) - 1
    const list = [square]
    const add = (x, y) => { const s = files[x] && y >= 0 && y < 8 ? files[x] + (y + 1) : null; if (s && !list.includes(s) && list.length < 4) list.push(s) }
    add(r, f)
    for (const [x, y] of [[1, 0], [0, 1], [-1, 0], [0, -1]].sort(() => Math.random() - 0.5)) add(f + x, r + y)
    return list.sort()
  }

  // After a right answer: a pause, and then for as long as the praise is still being said
  // (Henry, Dec 30: the screen went on while the voice was still talking). Not for ever:
  // a voice that never reports its end doesn't hold the step up.
  const PRAISE_WAIT_MS = 6000, LOOK_EVERY_MS = 150
  async function nextRound(wait = 1500) {
    busy = true
    if (!await pause(wait)) return
    for (let waited = 0; waited < PRAISE_WAIT_MS && speechBusy(); waited += LOOK_EVERY_MS)
      if (!await pause(LOOK_EVERY_MS)) return
    advance()
  }
  // Back: the round before this one (Henry, Dec 30)
  const atStart = () => part == 0 && round == 0
  function goBack() {
    if (over) { over = false; round = PARTS[part].rounds - 1; startRound(); return }
    if (atStart()) return
    round--
    if (round < 0) { part--; round = PARTS[part].rounds - 1 }
    startRound()
  }
  function advance() {
    round++
    if (round >= PARTS[part].rounds) { part++; round = 0 }
    if (part >= PARTS.length) finish()
    else startRound()
  }
  function finish() {
    run++
    over = true
    busy = false
    part = PARTS.length - 1
    piece = written = null
    shown = props.what == "setup" ? FULL_BOARD : {}
    markStep(props.what)
    keepPlace(props.what, null)
    arrows.value = []
    moving.value = false
    choices.value = []
    setMarks({})
    showPiece()
    progress.value = ""
    told.value = asked ? phrase("You got X of Y right the first time.", { X : firstTries, Y : asked }) : ""
    ask.value = T.done
    feedback.value = nextLine()
    feedbackClass.value = ""
    setToolbar()
    tell([ask.value, feedback.value].filter(Boolean).join(" "))
  }
  function again() {
    part = round = firstTries = asked = 0
    startRound()
  }

  // ---- an answer: a square, tapped or said
  function answer(square) {
    if (busy || over || !square) return
    const k = kind()
    if (k == "read") { if (square == "next") advance() }
    else if (k == "set") setAnswer(square)
    else if (k == "play") playAnswer(square)
    else if (k == "which" || k == "end") { if (choices.value.some((c) => c.value == square)) chooseAnswer(k, square) }
    else if (k == "more" || k == "trade" || k == "place") { if (choices.value.some((c) => c.value == square)) valueAnswer(k, square) }
    else if (k == "file" || k == "rank" || k == "square" || k == "name") findAnswer(k, square)
    else if (k == "reach") reachAnswer(square)
    else moveTo(square)
  }
  function findAnswer(k, square) {
    const right = k == "file" ? square[0] == target : k == "rank" ? square[1] == target : square == target
    if (right) {
      asked++
      if (!wrong) firstTries++
      choices.value = []
      setMarks({ [square] : "green" })
      show(true, k == "file" || k == "rank" ? yes() + " " + phrase("That's X.", { X : square }) : yes())
      tell(feedback.value.slice(2))
      nextRound()
      return
    }
    wrong++
    if (k == "name") show(false, phrase("No, it isn't X. Try again.", { X : square }))
    else {
      setMarks({ [square] : "red" })
      show(false, phrase("That's X. Try again.", { X : square }))
      if (wrong > 1) hint()
    }
    tell(feedback.value.slice(2))
  }
  // Set Up the Board: the pieces go where they belong
  function setAnswer(square) {
    const x = SETUP[round]
    if (found.includes(square)) return
    if (!x.find.includes(square)) {
      if (!wrong) { wrong++; asked++ }
      setMarks({ [square] : "red" })
      show(false, phrase("That's X. Try again.", { X : square }))
      tell(feedback.value.slice(2))
      return
    }
    found.push(square)
    if (x.piece) shown = { ...shown, [square] : x.piece }
    setMarks(x.piece ? {} : { [square] : "green" })
    showPiece()
    if (found.length < x.find.length) { feedback.value = ""; return }
    if (!wrong) { asked++; firstTries++ }
    show(true, yes())
    tell(feedback.value.slice(2))
    nextRound()
  }
  // Move Notation: the move made on the board (or said)
  function playAnswer(san) {
    if (san != target) {
      if (!wrong) { wrong++; asked++ }
      const legal = moveOf(written, san)
      show(false, legal ? phrase("That move is written X. Try again.", { X : san }) : translatePhrase("Not quite. Try again."))
      pause(250).then((same) => { if (same) showPiece() })        // (the board first finishes his move)
      tell(translatePhrase("Not quite. Try again."))
      return
    }
    if (!wrong) { asked++; firstTries++ }
    const m = written.move(san)
    shown = fenToPosition(written.fen())
    written = null
    setMarks({ [m.to] : "green" })
    showPiece()
    show(true, san)
    tell(yes())
    nextRound()
  }
  function chooseAnswer(k, value) {
    if (value != target) {
      if (!wrong) { wrong++; asked++ }
      show(false, translatePhrase("Not quite. Try again."))
      tell(feedback.value.slice(2))
      return
    }
    if (!wrong) { asked++; firstTries++ }
    choices.value = []
    const why = k == "which" ? target : ENDS[round].why == "stalemate" ? translatePhrase("Black is not in check, but he has no move. That's stalemate, a draw.")
              : ENDS[round].why == "few" ? translatePhrase("A king and a bishop can never give checkmate alone. It's a draw.")
              : target == "on" ? translatePhrase("It's only check. The king can go to h7.") : translatePhrase("It's checkmate: he's in check, and there is no way out.")
    show(true, why)
    tell(k == "which" ? yes() : why)
    nextRound(k == "which" ? 1500 : 3500)
  }
  function canReach() { return letter == "k" ? kingReach(piece.at, piece.foes) : reach(letter, piece.at, piece.own, piece.theirs) }
  // why not: for the king it may be that the square is attacked
  const cantGo = (square) => letter == "k" && reach("k", piece.at).includes(square) ? phrase("X is attacked. The king can't go there.", { X : square })
                                                                                   : phrase("It can't go to X.", { X : square })
  function reachAnswer(square) {
    if (square == piece.at || found.includes(square)) return
    const all = canReach()
    if (!all.includes(square)) {
      setMarks({ [square] : "red" })
      show(false, cantGo(square))
      tell(feedback.value.slice(2))
      return
    }
    // along a line only the farthest counts. What's found gets a yellow arrow (Henry, Dec 24:
    // clearer than lighting up the squares)
    const lines = LONG ? linesOf(letter, piece.at, piece.own, piece.theirs) : all.map((s) => [s])
    const line = lines.find((l) => l.includes(square))
    if (line[line.length - 1] != square) {
      setMarks({ [square] : "blue_frame" })
      show(null, translatePhrase("It can go farther that way."))
      tell(feedback.value)
      return
    }
    found.push(...line)
    setMarks({})
    arrows.value = [...arrows.value, piece.at + "-" + square + "-yellow"]
    const done = lines.filter((l) => found.includes(l[0])).length
    if (done < lines.length) { show(null, phrase("X of Y found", { X : done, Y : lines.length })); return }
    show(true, translatePhrase("That's all of them."))
    tell(feedback.value.slice(2))
    nextRound()
  }
  function moveTo(square) {
    if (!canReach().includes(square)) {
      if (square == piece.at) return
      show(false, cantGo(square))
      tell(feedback.value.slice(2))
      return
    }
    moves++
    if (kind() == "check") {
      piece.at = square
      moving.value = false
      setMarks({ [square] : "green" })
      showPiece()
      show(true, translatePhrase("Yes, he's safe there."))
      tell(feedback.value.slice(2))
      nextRound()
      return
    }
    piece.at = square
    piece.theirs = piece.theirs.filter((s) => s != square)
    const there = kind() == "star" ? square == piece.star : !piece.theirs.length
    feedback.value = ""
    if (there) {
      piece.star = null
      moving.value = false
      if (letter == "p" && square[1] == "8") piece.became = "q"
    }
    setMarks(there ? { [square] : "green" } : {})
    showPiece()
    if (!there) { if (letter == "p") stuck(); return }
    show(true, moves <= piece.fewest ? phrase("Moves: X. That's the fewest possible.", { X : moves })
                                     : phrase("Moves: X. It can be done in Y.", { X : moves, Y : piece.fewest }))
    tell(feedback.value.slice(2))
    nextRound()
  }
  // the pawn went past something it can't go back to: the round starts over
  async function stuck() {
    if (kind() == "star" ? wayTo("p", piece.at, piece.star, piece.own, piece.theirs) : wayToTakeAll("p", piece.at, piece.theirs)) return
    busy = true
    show(false, translatePhrase("A pawn can't go back, so now it can't be done. Try again."))
    tell(feedback.value.slice(2))
    if (!await pause(2200)) return
    piece = { ...begun }
    moves = 0
    busy = false
    showPiece()
  }
  // from the board: a square tapped, or the piece put down somewhere
  function tapped(what, square) { if (what == "markup") answer(square) }
  function dragged(i, from, to) {
    if (i >= 0) answer(validMoves.value[i]?.square)
    else if (i == -2 && from != to) { if (kind() == "play") playAnswer(""); else answer(to) }
  }

  // Hint: the square; a square not found yet; the next move
  function hint() {
    if (busy || over) return
    const k = kind()
    if (k == "read" || k == "end" || k == "which") return
    if (k == "set") { setMarks({ [SETUP[round].find.find((s) => !found.includes(s))] : "blue" }); return }
    if (k == "play") { const m = moveOf(written, target); arrows.value = [m.from + "-" + m.to + "-blue"]; return }
    if (k == "name") {
      wrong++
      show(null, phrase("Its file is X.", { X : target[0] }))
    }
    else if (k == "file" || k == "rank") {
      wrong++
      setMarks(Object.fromEntries(SQUARES.filter((s) => s.includes(target)).map((s) => [s, "blue"])))
    }
    else if (k == "place") { wrong++; showPlace() }
    else if (k == "more" || k == "trade") { wrong++; told.value = NUMBERS() }
    else if (k == "check") setMarks({ [canReach()[0]] : "blue" })
    else if (k == "square") { wrong++; setMarks({ ...marks, [target] : "blue" }) }
    else if (k == "reach") setMarks({ [canReach().find((s) => !found.includes(s) && (!LONG || linesOf(letter, piece.at, piece.own, piece.theirs).some((l) => l[l.length - 1] == s)))] : "blue" })
    else {
      const way = k == "star" ? wayTo(letter, piece.at, piece.star, piece.own, piece.theirs) : wayToTakeAll(letter, piece.at, piece.theirs)
      if (way?.length) setMarks({ [way[0]] : "blue" })
    }
  }

  // ---- toolbar
  const T_HINT = 0, T_NEXT = 1, T_EXPLAIN = 2, T_AGAIN = 3, T_GO_ON = 4, T_BACK = 5
  // what comes after this in First Steps
  const after = stepAfter(props.what, bookIsIn("first_steps", connectionStore.getLanguageInUse))
  // opened from the Beginner's Guide (GuideView.vue): Done and Go On go back to its page
  const guidePage = guideReturn()
  const toolbarElements = ref([]), toolbarTrigger = ref(0)
  function setToolbar() {
    const buttons = over ? [[T_AGAIN, "Again"], [T_EXPLAIN, "Explain"], ...(after || guidePage ? [[T_GO_ON, "Go On"]] : [])] : [[T_BACK, "Back"], [T_HINT, "Hint"], [T_NEXT, "Next"], [T_EXPLAIN, "Explain"]]
    toolbarElements.value = buttons.map(([index, label]) => ({ index, label : translatePhrase(label),
                                          disabled : index == T_BACK ? atStart() : index == T_HINT && ["read", "which", "end"].includes(kind()) }))
    toolbarTrigger.value++
  }
  // in the Guide, Go On is the next part, like turning the page (Henry, Dec 30); after the
  // last part, the contents
  const goOn = () => { if (guidePage) emit("where-next", openNext() || guidePage); else if (after) emit("where-next", addressOf(after)) }
  // "Next: The Bishop", or with its chapter when a new one begins
  function nextLine() {
    const next = guidePage && whatsNext()
    if (!next) return ""
    const name = next.isStep ? translatePhrase(next.name) : next.name
    return next.newChapter ? phrase("Next chapter: X. It begins with: Y", { X : translatePhrase(next.newChapter), Y : name }) : phrase("Next: X", { X : name })
  }
  function toolbarClick(i) {
    if (i == T_HINT) hint()
    else if (i == T_NEXT && !over) advance()
    else if (i == T_BACK) goBack()
    else if (i == T_AGAIN) again()
    else if (i == T_GO_ON) goOn()
    else if (i == T_EXPLAIN) explainTourInitialize()
  }
  // the question out loud (this is a quiet screen, but here the voice is half the exercise)
  // and where the pieces are, for someone who listens instead of looking
  const say = () => tell([told.value, piece && positionWords(fenToPosition(boardFen.value), fileWords),
                          piece?.star && phrase("The star is on X.", { X : piece.star }), ask.value].filter(Boolean).join(" "))

  // ---- what was said
  function heard(words) {
    const c = words.indexOf("command")
    if (c >= 0) {
      const has = (w) => words.slice(c + 1).includes(w)
      if (has("explain")) explainTourInitialize()
      else if (has("done")) topline("done")
      else if (has("mute")) setMuted(true)
      else if (has("listen")) setMuted(false)
      else if (has("hint")) hint()
      else if (has("next")) { if (!over) advance(); else goOn() }
      else if (has("back")) goBack()
      else if (has("again")) again()
      else if (has("say") || has("repeat")) say()
      return
    }
    if (kind() == "more" || kind() == "trade" || kind() == "place") {
      const said = words.map((w) => ({ rook : "r", bishop : "b", knight : "n", queen : "q", pawn : "p", yes : "yes", no : "no", same : "same", even : "same" }[w])).filter(Boolean)
      if (said.length) answer(said[0])
      return
    }
    if (kind() == "end") {
      const said = words.map((w) => ({ white : "white", black : "black", draw : "draw", over : "on" }[w])).filter(Boolean)
      if (said.length) answer(said[0])
      return
    }
    if (kind() == "which") { const n = words.map(rankFromWord).find(Boolean); if (n && choices.value[n - 1]) answer(choices.value[n - 1].value); return }
    if (kind() == "play") { playSaid(words); return }
    // the squares in it, one after the other: "e four", "rook e four", "e four e five"
    for (let i = 0; i + 1 < words.length; i++) {
      const file = fileFromWord(words[i]), rank = rankFromWord(words[i + 1])
      if (file && rank) { answer(file + rank); i++; if (!over && kind() != "reach") return }
    }
  }
  watch(() => props.wordsSaidTrigger, () => {
    if (showState.value == SHOW_EXPLAINTOUR) {
      explainTourWordsSpoken.value = props.wordsSaid
      explainTourWordsSpokenTrigger.value++
      return
    }
    heard(props.wordsSaid.toLowerCase().split(" ").filter((w) => w != ""))
  })

  // a move said: the piece (a pawn when none is named) and the last square, or castling
  function playSaid(words) {
    if (busy || !written) return
    const moves = written.moves({ verbose : true }).filter((m) => !m.promotion || m.promotion == "q")
    if (words.includes("castle")) { const m = moves.find((x) => x.san.startsWith(words.includes("long") ? "O-O-O" : "O-O")); if (m) playAnswer(m.san); return }
    let to = null, before = []                   // ("e eight queen": the queen it becomes comes after the square)
    for (let i = 0; i + 1 < words.length; i++) { const f = fileFromWord(words[i]), r = rankFromWord(words[i + 1]); if (f && r) { to = f + r; before = words.slice(0, i) } }
    if (!to) return
    const type = { rook : "r", bishop : "b", knight : "n", queen : "q", king : "k", pawn : "p" }[before.find((w) => ["rook", "bishop", "knight", "queen", "king", "pawn"].includes(w))]
    let here = moves.filter((m) => m.to == to)
    // two of them can go there: "knight b d two"
    const from = before.map(fileFromWord).filter(Boolean).pop(), same = here.filter((x) => x.piece == type)
    if (same.length > 1) {
      if (!from) { show(null, translatePhrase("Two of them can go there. Say the file too.")); tell(feedback.value); return }
      here = same.filter((x) => x.from[0] == from)
    }
    const m = here.find((x) => x.piece == (type || "p")) || (!type && here.length == 1 ? here[0] : null)
    playAnswer(m ? m.san : "")
  }
  function topline(what) {
    if (what == "microphone") setMuted(!microphoneIsMuted.value)
    else if (what == "done") emit("where-next", guidePage || (PIECES.includes(props.what) ? "/piecesmenu" : "/firststepsmenu"))
  }
  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  // ---- explanation page
  const SHOW_BOARD = 0, SHOW_EXPLAINTOUR = 1
  const showState = ref(SHOW_BOARD)
  const explainTourWordsSpoken = ref("")
  const explainTourWordsSpokenTrigger = ref(0)
  function explainTourInitialize() {
    showState.value = SHOW_EXPLAINTOUR
    emit("word-list", connectionStore.getExplainTourWords)
  }
  function explainTourToolbarClick(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "done") {
      showState.value = SHOW_BOARD
      emit("word-list", wordlistBoard)
      nextTick(updateWidthHeights)
    }
  }

  // ---- layout, as the lessons: the board, and the text beside it (landscape) or below it (portrait)
  const boardSize = ref(100)
  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))
  const styleBoard = ref({ position : "absolute", top : "0px", left : "0px", width : "0px", height : "0px" })
  const styleTextArea = ref({ position : "absolute", "overflow-y" : "auto", top : "0px", left : "0px", width : "0px", height : "0px" })
  const BELOW_BOARD = 246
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
    styleBoard.value = { ...styleBoard.value, top : rect.y + "px", left : left + "px", width : rect.width + "px", height : rect.height + "px" }
    styleTextArea.value = portrait
      ? { ...styleTextArea.value, top : (rect.y + rect.height + 4) + "px", left : space.leftRightIndent + "px",
          width : (space.width - space.leftRightIndent * 2) + "px", height : (space.height - rect.y - rect.height - 4 - 56) + "px" }
      : { ...styleTextArea.value, top : "0px", left : (left + rect.width + space.leftRightIndent) + "px",
          width : (space.width - left - rect.width - space.leftRightIndent * 2) + "px", height : (space.height - 56) + "px" }
    setTimeout(placeStar, 150)                   // (when the board has its new size)
  }
  watch(() => windowSizeStore.getWindowSize, () => updateWidthHeights())
  onBeforeUnmount(() => run++)
  // (the board only takes a position once it's mounted)
  // coming back to a step left unfinished begins where it was left (Henry, Dec 30)
  const leftAt = placeIn(props.what)
  if (leftAt && PARTS[leftAt.part] && leftAt.round >= 0 && leftAt.round < PARTS[leftAt.part].rounds) { part = leftAt.part; round = leftAt.round }
  onMounted(() => nextTick(() => startRound()))
  doStartupCheck(false, () => updateWidthHeights())
</script>

<style scoped>
.fs-told, .fs-ask, .fs-feedback { display: flow-root; }      /* (beside the speaker of Fun Text, not under it) */
.fs-star { position: absolute; z-index: 2; pointer-events: none; text-align: center; color: #f5b800; -webkit-text-stroke: 1px #6b4e00; }
/* yellow (Henry, Dec 24), with a dark edge so that it shows on light squares too */
#firststeps-board :deep(.arrow-yellow .arrow-line) { stroke: #ffe100 !important; opacity: 1 !important; }
#firststeps-board :deep(.arrow-yellow .arrow-head) { fill: #ffe100 !important; opacity: 1 !important; }
#firststeps-board :deep(.arrow-yellow), #firststeps-board :deep(.arrow-blue) { filter: drop-shadow(0 0 1px #000) drop-shadow(0 0 1px #000); }
.fs-progress { text-align: center; font-size: 15px; opacity: 0.8; margin-top: 4px; min-height: 20px; }
.fs-told, .fs-ask, .fs-feedback { margin: 7px 6px; padding: 9px 14px; border-radius: 10px; border-left: 4px solid transparent; line-height: 1.4; }
.fs-told { font-size: 18px; background: rgba(128, 128, 128, 0.14); border-left-color: rgba(128, 128, 128, 0.5); }
@media (max-height: 750px) and (max-width: 600px) { .fs-told.fs-page { font-size: 15px; line-height: 1.3; margin: 2px 6px; padding: 6px 12px; } }
.fs-ask { font-size: 20px; font-weight: 600; background: rgba(var(--ion-color-primary-rgb), 0.16); border-left-color: var(--ion-color-primary); }
.fs-feedback { font-size: 18px; font-weight: 600; background: rgba(128, 128, 128, 0.14); }
.fs-choices { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; margin: 4px; }
.fs-choices ion-button { text-transform: none; font-size: 16px; letter-spacing: 0; min-height: 44px; margin: 2px; --padding-start: 14px; --padding-end: 14px; }
.fs-good { color: #1f7d38; background: rgba(47, 177, 79, 0.14); border-left-color: #2fb14f; }
.fs-bad { color: #b93232; background: rgba(224, 82, 82, 0.14); border-left-color: #e05252; }
.text-dark .fs-told, .text-dark .fs-feedback { background: #34373d; border-left-color: #9aa0aa; }
.text-dark .fs-ask { background: #1d3f7d; border-left-color: #6ea0ff; }
.text-dark .fs-feedback.fs-good { color: #a5f0b6; background: #17502a; border-left-color: #3fcf66; }
.text-dark .fs-feedback.fs-bad { color: #ffc4c4; background: #6a2020; border-left-color: #ff6b6b; }
</style>
