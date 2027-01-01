<template>
  <ion-page id="pawngame-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="full ? 'first_game' : 'pawn_game'" :wordsSpoken="explainTourWordsSpoken" :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                     @toolbar-click="explainTourToolbarClick" />
      </div>

      <div v-show="showState == SHOW_BOARD">
        <TopLine :style="styleTopline" :title="title" :microphoneIsMuted="microphoneIsMuted" @topline-click="topline"/>
        <div :style="styleMiddle">
          <div id="pawngame-board" :style="styleBoard" aria-hidden="true">
            <CMChessboard :fen="boardFen" :validMoves="availableMoves" orientation="white" :boardSize="boardSize" :flagBadMove="availableMoves.length > 0"
                          :animateOnePly="animateFen" :arrows="arrows" @board-move="dragged" />
          </div>
          <div id="pawngame-text" :style="styleTextArea" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
            <ReadAloudButton :text="[told, news, ask].filter(Boolean).join(' ')" />
            <div v-if="told" class="pg-told">{{ told }}</div>
            <div v-if="phase == CHOOSE" class="pg-ask">{{ ask }}</div>
            <div v-if="phase == CHOOSE" class="pg-choices eg-big">
              <ion-button size="large" @click="start('easy')">{{ translatePhrase("Easy") }}</ion-button>
              <ion-button size="large" @click="start('medium')">{{ translatePhrase("Medium") }}</ion-button>
              <ion-button size="large" @click="start('hard')">{{ translatePhrase("Hard") }}</ion-button>
            </div>
            <div v-if="news" class="pg-news" :class="newsClass" aria-live="polite">{{ news }}</div>
            <div v-if="ask && phase != CHOOSE" class="pg-ask" aria-live="polite">{{ ask }}</div>
          </div>
        </div>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  import { roomUnderBoard } from '@/composables/phoneSqueeze.js'
  // Two games in First Steps (Learn), the player with White:
  //   Pawn Wars        kings and pawns only, and the first pawn across wins (pawnGame.js)
  //   Your First Game  all the pieces, by the usual rules (full; firstGame.js)
  // Each file has its own opponent, made for people who have just learned the moves.
  // They point out loose pieces, his and yours: a beginner wins and loses by what is left without
  // a guard, and seeing that is the best use of the study time (Henry, Dec 24).

  import { IonPage, IonContent, IonButton } from '@ionic/vue'
  import { ref, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
  import { Chess } from 'chess.js'
  import CMChessboard from '@/components/CMChessboard.vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import ReadAloudButton from '@/kids/ReadAloudButton.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { doStartupCheck } from '@/composables/startupCheck.js'
  import { translatePhrase } from '@/composables/translation'
  import { buildStyleToolbar, buildStyleTopline, availableWidthHeight, buildStyleMiddle,
           calculateChessBoardRect, isScreenPortraitOrientation } from '@/composables/screenSize'
  import { buildWordList, parseGameWordsSaid } from '@/composables/parsePlay.js'
  import { buildAvailableMoves, buildVerbalSan } from '@/composables/blindfoldSupport.js'
  import { fenToPosition, positionWords, sentenceWords } from '@/composables/boardRebuild.js'
  import * as pawnGame from '@/composables/pawnGame.js'
  import * as firstGame from '@/composables/firstGame.js'
  import { addressOf, markStep, stepAfter } from '@/composables/firstSteps.js'
  import { guideReturn, openNext } from '@/composables/beginnersGuide.js'
  import { bookIsIn } from '@/lessons/translate.js'

  const emit = defineEmits(['where-next', 'word-list', 'mic-is-muted', 'string-to-speak'])
  const props = defineProps({
    wordsSaid : { type : String, default : "" },
    wordsSaidTrigger : { type : Number, default : 0 },
    full : { type : Boolean, default : false }          // all the pieces
  })
  const { START, outcome, isLoose, pickMove, best } = props.full ? firstGame : pawnGame
  const connectionStore = useConnectionStore()
  const windowSizeStore = useWindowSizeStore()
  const isDark = ref(connectionStore.getDarkmode != "light")
  const fileWords = connectionStore.getFileWords
  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted", microphoneIsMuted.value)
  const GAME_WORDS = buildWordList("computer", connectionStore.getLanguageInUse) +
                     " command done explain mute listen hint again next say read back take easy medium hard"
  emit("word-list", GAME_WORDS)
  const phrase = (text, parts = {}) => translatePhrase(text).replace(/\b[XY]\b/g, (x) => parts[x] ?? x)
  const tell = (text) => { if (text) emit('string-to-speak', true, sentenceWords(text, fileWords), true) }

  const title = props.full ? translatePhrase("Your First Game") : translatePhrase("Pawn Wars")
  const CHOOSE = 0, YOURS = 1, HIS = 2, OVER = 3
  const phase = ref(CHOOSE)
  const told = ref(""), ask = ref(""), news = ref(""), newsClass = ref("")
  const boardFen = ref(START), animateFen = ref(null), arrows = ref([]), availableMoves = ref([])
  let chess = new Chess(START), level = "easy", run = 0, spaces = ""

  function show() {
    spaces = spaces.length > 32 ? "" : spaces + " "
    boardFen.value = chess.fen() + spaces
  }
  function animate(before) {
    animateFen.value = [before, chess.fen()]
    const mine = run
    setTimeout(() => { if (mine == run) show() }, 300)
  }
  async function pause(ms) {
    const mine = run
    await new Promise((resolve) => setTimeout(resolve, ms))
    return mine == run
  }
  function tellNews(text, kind = "") {
    news.value = text
    newsClass.value = kind ? "pg-" + kind : ""
    nextTick(() => { const e = document.getElementById("pawngame-text"); if (e) e.scrollTop = e.scrollHeight })
  }

  // ---- the game
  function choose() {
    run++
    phase.value = CHOOSE
    chess = new Chess(START)
    availableMoves.value = []
    arrows.value = []
    tellNews("")
    told.value = props.full ? translatePhrase("A whole game, with all the pieces. You are White, and checkmate wins. You can take moves back.")
                            : translatePhrase("Only kings and pawns. The first player to get a pawn to the other side wins. You are White.")
    ask.value = translatePhrase("How strong should he be?")
    show()
    setToolbar()
    tell(told.value + " " + ask.value)
  }
  function start(how) {
    run++
    level = how
    chess = new Chess(START)
    told.value = props.full ? translatePhrase("Before every move, ask: what does he attack, and what is loose? A piece is loose when nothing guards it.")
                            : translatePhrase("Before every move, look for loose pawns: his and yours. A pawn is loose when nothing guards it.")
    tellNews("")
    arrows.value = []
    show()
    yourTurn()
    tell(told.value + " " + ask.value)
  }
  function yourTurn() {
    phase.value = YOURS
    ask.value = chess.inCheck() ? translatePhrase("Your king is in check. You have to get out of it.") : translatePhrase("Your move: White")
    availableMoves.value = buildAvailableMoves(chess.moves({ verbose : true }), false)
    setToolbar()
  }
  // the player's move: a loose pawn taken is worth a word
  async function yourMove(m, said) {
    if (phase.value != YOURS || !m) return
    const before = chess.fen(), theirs = m.captured && takenOn(m), loose = theirs && isLoose(chess, theirs, "b")
    availableMoves.value = []
    arrows.value = []
    chess.move({ from : m.from, to : m.to, promotion : m.promotion })
    if (said) animate(before)
    else show()
    tellNews(!loose ? "" : props.full ? phrase("The piece on X was loose, and you saw it.", { X : theirs }) : phrase("The pawn on X was loose, and you saw it.", { X : theirs }), "good")
    tell(buildVerbalSan(m, fileWords) + ".")
    if (over(m)) return
    phase.value = HIS
    ask.value = translatePhrase("Black is thinking") + "..."
    setToolbar()
    if (!await pause(700)) return
    const his = pickMove(chess, level), was = chess.fen()
    const mine = his.captured && takenOn(his), left = mine && isLoose(chess, mine, "w")
    chess.move({ from : his.from, to : his.to, promotion : his.promotion })
    animate(was)
    arrows.value = [his.from + "-" + his.to + "-yellow"]
    emit('string-to-speak', false, buildVerbalSan(his, fileWords) + ".", true)
    if (left) {
      tellNews(props.full ? phrase("He took on X. Your piece there was loose: nothing guarded it.", { X : mine })
                          : phrase("He took your pawn on X. It was loose: nothing guarded it.", { X : mine }), "bad")
      tell(news.value)
    }
    if (over(his)) return
    yourTurn()
    if (chess.inCheck()) tell(ask.value)
  }
  // where the taken pawn stood (en passant: beside the square moved to)
  const takenOn = (m) => m.flags.includes("e") ? m.to[0] + m.from[1] : m.to
  function over(last) {
    const end = outcome(chess, last)
    if (!end) return false
    phase.value = OVER
    availableMoves.value = []
    ask.value = end.how == "draw" ? drawText()
              : end.how == "mate" ? (end.winner == "w" ? translatePhrase("Checkmate. You win!") : translatePhrase("Checkmate. Black wins this one."))
              : end.winner == "w" ? translatePhrase("Your pawn got across. You win!") : translatePhrase("His pawn got across. Black wins this one.")
    told.value = end.winner == "w" ? (level == "easy" ? translatePhrase("Next time, try Medium.") : level == "medium" ? translatePhrase("Next time, try Hard.")
                                         : translatePhrase("That was the hardest level. You're ready for real games.")) :
                 props.full ? translatePhrase("Look back: was there a loose piece that you missed, or one of yours that he took?")
                            : translatePhrase("Look back: was there a loose pawn that you missed, or one of yours that he took?")
    if (end.winner == "w") markStep(props.full ? "firstgame" : "game")
    setToolbar()
    setTimeout(() => tell(ask.value), 900)
    return true
  }
  const drawText = () => chess.isStalemate() ? (chess.turn() == "b" ? translatePhrase("Stalemate: he has no move, but he isn't in check. It's a draw.")
                                                                    : translatePhrase("Stalemate: you have no move, but you aren't in check. It's a draw."))
                       : chess.isInsufficientMaterial() ? translatePhrase("It's a draw. Nobody can win any more.")
                       : chess.isThreefoldRepetition() ? translatePhrase("The same position came up three times. It's a draw.")
                       : translatePhrase("Fifty moves each without a capture or a pawn move. It's a draw.")
  function takeBack() {
    if (phase.value == HIS || phase.value == CHOOSE || !chess.history().length) return
    run++
    // to the player's own last move: his and the answer to it
    chess.undo()
    if (chess.turn() == "b") chess.undo()
    arrows.value = []
    tellNews("")
    show()
    yourTurn()
  }
  function hint() {
    if (phase.value != YOURS) return
    const m = best(chess, 500)
    arrows.value = [m.from + "-" + m.to + "-blue"]
    tell(buildVerbalSan(m, fileWords) + ".")
  }
  function dragged(i, from, to) {
    if (i >= 0) yourMove(availableMoves.value[i]?.chessJS, false)
    else if (i == -2 && from != to) {
      tellNews(chess.inCheck() ? translatePhrase("Your king is in check. You have to get out of it.") : phrase("It can't go to X.", { X : to }), "bad")
    }
  }

  // ---- toolbar
  const T_HINT = 0, T_BACK = 1, T_EXPLAIN = 2, T_AGAIN = 3, T_GO_ON = 4
  const after = stepAfter(props.full ? "firstgame" : "game", bookIsIn("first_steps", connectionStore.getLanguageInUse))
  // (after Your First Game, First Steps is over: on to Free Pieces, among the Exercises)
  // opened from the Beginner's Guide (GuideView.vue): Done and Go On go back to its page
  const guidePage = guideReturn()
  const next = guidePage || (after ? addressOf(after) : "/freepieces")
  const goOn = () => emit("where-next", (guidePage && openNext()) || next)      // (the Guide: its next part)
  const toolbarElements = ref([]), toolbarTrigger = ref(0)
  function setToolbar() {
    const list = phase.value == CHOOSE ? [[T_EXPLAIN, "Explain"]] : phase.value == OVER ? [[T_AGAIN, "Again"], [T_BACK, "Take Back"], [T_EXPLAIN, "Explain"], [T_GO_ON, "Go On"]]
               : [[T_HINT, "Hint"], [T_BACK, "Take Back"], [T_EXPLAIN, "Explain"]]
    toolbarElements.value = list.map(([index, label]) => ({ index, label : translatePhrase(label),
      disabled : (index == T_HINT && phase.value != YOURS) || (index == T_BACK && (phase.value == HIS || !chess.history().length)) }))
    toolbarTrigger.value++
  }
  function toolbarClick(i) {
    if (i == T_HINT) hint()
    else if (i == T_BACK) takeBack()
    else if (i == T_AGAIN) choose()
    else if (i == T_GO_ON) goOn()
    else if (i == T_EXPLAIN) explainTourInitialize()
  }

  // ---- what was said
  function heard(words) {
    const c = words.indexOf("command")
    if (c >= 0 || phase.value == CHOOSE) {
      const has = (w) => words.slice(c + 1).includes(w)
      if (has("easy")) { if (phase.value == CHOOSE) start("easy"); return }
      if (has("medium")) { if (phase.value == CHOOSE) start("medium"); return }
      if (has("hard")) { if (phase.value == CHOOSE) start("hard"); return }
      if (has("explain")) explainTourInitialize()
      else if (has("done")) topline("done")
      else if (has("mute")) setMuted(true)
      else if (has("listen")) setMuted(false)
      else if (has("hint")) hint()
      else if (has("back")) takeBack()
      else if (has("again")) { if (phase.value == OVER) choose() }
      else if (has("next")) { if (phase.value == OVER) goOn() }
      else if (has("read")) tell(positionWords(fenToPosition(chess.fen()), fileWords))
      else if (has("say")) tell([told.value, news.value, ask.value].filter(Boolean).join(" "))
      return
    }
    if (!availableMoves.value.length) return
    const result = parseGameWordsSaid(words.join(" "), true, false, availableMoves, "no")
    if (result[0] == "play") yourMove(availableMoves.value[result[1]]?.chessJS, true)
    else if (result[0] == "ambiguous") tellNews(result[1])
  }
  watch(() => props.wordsSaidTrigger, () => {
    if (showState.value == SHOW_EXPLAINTOUR) {
      explainTourWordsSpoken.value = props.wordsSaid
      explainTourWordsSpokenTrigger.value++
      return
    }
    heard(props.wordsSaid.toLowerCase().split(" ").filter((w) => w != ""))
  })
  function topline(what) {
    if (what == "microphone") setMuted(!microphoneIsMuted.value)
    else if (what == "done") emit("where-next", guidePage || "/firststepsmenu")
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
      emit("word-list", GAME_WORDS)
      nextTick(updateWidthHeights)
    }
  }

  // ---- layout, as First Steps' other screens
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
  }
  watch(() => windowSizeStore.getWindowSize, () => updateWidthHeights())
  onBeforeUnmount(() => run++)
  onMounted(() => nextTick(choose))
  doStartupCheck(false, () => updateWidthHeights())
</script>

<style scoped>
.pg-told, .pg-ask, .pg-news { display: flow-root; }      /* (beside the speaker of Fun Text, not under it) */
#pawngame-board :deep(.arrow-yellow .arrow-line) { stroke: #ffe100 !important; opacity: 1 !important; }
#pawngame-board :deep(.arrow-yellow .arrow-head) { fill: #ffe100 !important; opacity: 1 !important; }
#pawngame-board :deep(.arrow-yellow), #pawngame-board :deep(.arrow-blue) { filter: drop-shadow(0 0 1px #000) drop-shadow(0 0 1px #000); }
.pg-told, .pg-ask, .pg-news { margin: 7px 6px; padding: 9px 14px; border-radius: 10px; border-left: 4px solid transparent; line-height: 1.4; }
.pg-told { font-size: 17px; background: rgba(128, 128, 128, 0.14); border-left-color: rgba(128, 128, 128, 0.5); }
.pg-ask { font-size: 19px; font-weight: 600; background: rgba(var(--ion-color-primary-rgb), 0.16); border-left-color: var(--ion-color-primary); }
.pg-news { font-size: 17px; font-weight: 600; background: rgba(128, 128, 128, 0.14); }
.pg-choices { display: flex; justify-content: center; gap: 8px; margin: 6px; }
.pg-choices ion-button { text-transform: none; font-size: 17px; letter-spacing: 0; }
.pg-good { color: #1f7d38; background: rgba(47, 177, 79, 0.14); border-left-color: #2fb14f; }
.pg-bad { color: #b93232; background: rgba(224, 82, 82, 0.14); border-left-color: #e05252; }
.text-dark .pg-told, .text-dark .pg-news { background: #34373d; border-left-color: #9aa0aa; }
.text-dark .pg-ask { background: #1d3f7d; border-left-color: #6ea0ff; }
.text-dark .pg-news.pg-good { color: #a5f0b6; background: #17502a; border-left-color: #3fcf66; }
.text-dark .pg-news.pg-bad { color: #ffc4c4; background: #6a2020; border-left-color: #ff6b6b; }
</style>
