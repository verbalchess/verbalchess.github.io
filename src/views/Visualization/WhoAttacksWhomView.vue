<template>
  <ion-page id="whoattackswhom-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <div v-show="showState == SHOW_EXERCISE">
        <TopLine :style="styleTopline" :title="topLineTitle" :microphoneIsMuted="microphoneIsMuted"
                      @topline-click="toplineClick"/>
        <div :style="styleMiddle">
          <!-- the starting position stays on the board; Reveal shows the current one -->
          <div :style="styleBoard" aria-hidden="true">
            <CMChessboard :fen="boardFen" :validMoves="[]" orientation="white"
                          :boardSize="boardSize" pieceSet="regular" />
          </div>

          <div :style="styleTextArea" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
            <div class="wgw-heading" aria-live="polite">{{ heading }}</div>

            <!-- a block for each side: one column per piece, a toggle for each enemy piece -->
            <div v-for="color in COLORS" :key="color" class="wgw-side" role="group" :aria-label="sideTitle(color)">
              <div class="wgw-side-title">{{ sideTitle(color) }}</div>
              <div class="wgw-grid">
                <div v-for="kind in KINDS" :key="kind" class="wgw-column">
                  <div class="wgw-column-title" :class="'wgw-' + color">{{ kindName(kind) }}</div>
                  <button v-for="target in KINDS" :key="target" type="button"
                          :class="['wgw-toggle', { 'wgw-on' : marked.has(pairOf(color, kind, target)),
                                   'wgw-missed' : result && result.missed.includes(pairOf(color, kind, target)),
                                   'wgw-wrong' : result && result.wrong.includes(pairOf(color, kind, target)) }]"
                          :aria-pressed="marked.has(pairOf(color, kind, target)) ? 'true' : 'false'"
                          :aria-label="pairLabel(pairOf(color, kind, target))"
                          :disabled="result != null"
                          @click="togglePair(pairOf(color, kind, target), false)">
                    {{ kindName(target) }}
                  </button>
                </div>
              </div>
            </div>

            <div class="wgw-feedback" aria-live="polite" v-html="feedbackHtml"></div>
            <div v-if="showList" class="wgw-list" v-html="listHtml"></div>
          </div>
        </div>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  // Who's Attacking Whom: the next step after Who's Guarding Whom, with an
  // opponent. Three white pieces and three black ones start on the board; the
  // player marks every "X attacks Y" pair, then Check. After each check one
  // piece moves, White and Black in turn; the move is announced but the board
  // keeps showing the start, so the player follows the position in their head.
  // List gives the moves so far, Reveal the current position. Tapping and voice
  // change the same toggles: "white rook attacks bishop knight" toggles both.

  import { IonPage, IonContent } from '@ionic/vue'
  import { computed } from "@vue/reactivity"
  import { ref, watch, onMounted, nextTick } from 'vue'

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
  import { wordToSayForColumn } from '@/composables/parsePlay.js'
  import { toRankWord, columnToNumber } from '@/composables/blindfoldSupport.js'
  import { KINDS, KIND_NAMES, COLORS, COLOR_NAMES, other, startingPosition, nextMove, applyMove,
           movedPiece, movedTo, positionFen, checkAnswer } from '@/composables/whoAttacksWhom.js'
  import { saveRun } from '@/composables/visualizationProgress.js'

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

  const SHOW_EXERCISE = 0
  const SHOW_EXPLAINTOUR = 1
  const showState = ref(SHOW_EXERCISE)

  const topLineTitle = ref(translatePhrase("Who's Attacking Whom"))

  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted", microphoneIsMuted.value)

  // ---- voice
  const wordlistExercise = "command check next move list reveal hide restart starting start position " +
        "repeat explain done mute listen ignore white black rook knight bishop attacks attack nothing none"
  const wordlist = ref(wordlistExercise)
  emit("word-list", wordlist.value)

  // ---- toolbar (ChessVis's buttons, plus Explain)
  // five buttons: List, Reveal and Hide are one button that goes round them
  const TOOLBAR_RESTART = 0, TOOLBAR_CHECK = 1, TOOLBAR_NEXT = 2, TOOLBAR_VIEW = 3, TOOLBAR_EXPLAIN = 4
  const toolbarElements = ref([
    { index : TOOLBAR_RESTART, label : translateEnglishWords("Restart"), disabled : false },
    { index : TOOLBAR_CHECK, label : translateEnglishWords("Check"), disabled : false },
    { index : TOOLBAR_NEXT, label : translateEnglishWords("Next Move"), disabled : true },
    { index : TOOLBAR_VIEW, label : translateEnglishWords("List"), disabled : false },
    { index : TOOLBAR_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false },
  ])
  const toolbarTrigger = ref(0)

  // ---- the exercise
  var startPosition = {}
  var position = {}             // the current position, after the moves
  var moves = []                // "Ne4", ...
  const marked = ref(new Set()) // the pairs the player marked, "wRbB" = the white rook attacks the black bishop
  const result = ref(null)      // after Check: { missed, wrong }
  const revealed = ref(false)
  const showList = ref(false)
  const boardFen = ref("8/8/8/8/8/8/8/8 w - - 0 1")
  const heading = ref("")
  const feedbackHtml = ref("")
  const listHtml = ref("")
  var positionsChecked = 0
  var errorCount = 0
  var sessionStarted = 0
  var lastSpoken = ""

  const kindName = (kind) => translateEnglishWords(KIND_NAMES[kind])
  const colorName = (color) => translateEnglishWords(COLOR_NAMES[color])
  // "White rook"
  const pieceName = (piece) => colorName(piece[0]) + " " + kindName(piece[1]).toLowerCase()
  const sideTitle = (color) => colorName(color) + " " + translateEnglishWords("attacks")
  const pairOf = (color, kind, target) => color + kind + other(color) + target
  const attacker = (pair) => pair.slice(0, 2)
  const attacked = (pair) => pair.slice(2)
  // "White rook attacks bishop": the bishop can only be the other side's
  const pairWords = (pair) => pieceName(attacker(pair)) + " " + translateEnglishWords("attacks") + " " + kindName(attacked(pair)[1]).toLowerCase()
  const pairLabel = (pair) => pairWords(pair) + ", " + translateEnglishWords(marked.value.has(pair) ? "on" : "off")

  // a square as the player hears moves: "b four", "bravo four", "bella four"
  function squareWords(sq) {
    return translateEnglishWords(wordToSayForColumn(columnToNumber(sq[0]), fileWords)) + " " +
           translateEnglishWords(toRankWord(sq[1]))
  }
  // "White: rook b four, knight f six, bishop c three. Black: ..."
  function positionLines(pos, squareOf) {
    return COLORS.map((color) => colorName(color) + ": " +
      KINDS.map((kind) => kindName(kind).toLowerCase() + " " + squareOf(pos[color + kind])).join(", "))
  }
  const positionWords = (pos) => positionLines(pos, squareWords).join(". ")
  const positionText = (pos) => positionLines(pos, (sq) => sq).join("<br>")
  const moveWords = (move) => pieceName(movedPiece(move)) + " " + translateEnglishWords("to") + " " + squareWords(movedTo(move))
  const moveText = (move) => pieceName(movedPiece(move)) + " " + translateEnglishWords("to") + " " + movedTo(move)
  // whose move comes next: White first, then in turn
  const sideToMove = () => (moves.length % 2 == 0) ? "w" : "b"

  // asked: an answer to Repeat, spoken even while this screen is quiet (App.vue QUIET_SCREENS)
  // a line the player asked for (Read, List, Time...): spoken even while this screen is quiet
  const sayAsked = (text) => say(text, true)
  function say(text, asked = false) {
    lastSpoken = text
    emit('string-to-speak', true, text, asked)
  }

  function setToolbar() {
    toolbarElements.value[TOOLBAR_CHECK].disabled = result.value != null
    toolbarElements.value[TOOLBAR_NEXT].disabled = result.value == null
    // a phone held upright: "Next", so it doesn't wrap ("command next move" still works)
    toolbarElements.value[TOOLBAR_NEXT].label = translateEnglishWords(windowSizeStore.getWindowSize.width < 500 ? "Next" : "Next Move")
    // what the button does next: List, then Reveal, then Hide (back to the start)
    toolbarElements.value[TOOLBAR_VIEW].label = translateEnglishWords(revealed.value ? "Hide" : showList.value ? "Reveal" : "List")
    toolbarTrigger.value++
  }

  // The board redraws when its fen changes after it is on screen, so each
  // position carries a different number of trailing spaces (as VerbalPlayView
  // does), and the first one is set once the board is mounted.
  var redrawSpaces = ""
  function showBoard() {
    redrawSpaces = (redrawSpaces.length > 32) ? "" : redrawSpaces + " "
    boardFen.value = positionFen(revealed.value ? position : startPosition) + " w - - 0 1" + redrawSpaces
  }

  function setHeading() {
    heading.value = (moves.length == 0) ? translatePhrase("Find Initial Attacks")
        : translateEnglishWords("Move") + " " + moves.length + ": " + moveText(moves.at(-1))
  }

  function buildList() {
    const lines = [translatePhrase("Starting position") + ":<br>" + positionText(startPosition)]
    moves.forEach((move, i) => lines.push((i + 1) + ". " + moveText(move)))
    listHtml.value = lines.join("<br>")
  }

  function newExercise(speak) {
    finishSession()
    startPosition = startingPosition()
    position = { ...startPosition }
    moves = []
    marked.value = new Set()
    result.value = null
    revealed.value = false
    positionsChecked = 0
    errorCount = 0
    sessionStarted = Date.now()
    feedbackHtml.value = ""
    showBoard()
    setHeading()
    buildList()
    setToolbar()
    if (speak)
      say(translatePhrase("Starting position") + ": " + positionWords(startPosition) + ". " +
          translatePhrase("Which pieces attack which?"))
  }

  // the summary of a finished run, kept on the device
  function finishSession() {
    if (positionsChecked == 0)
      return ""
    saveRun("attacking", { started : sessionStarted, ended : Date.now(), positions : positionsChecked,
                           errors : errorCount, moves : moves.length })
    const summary = translatePhrase("Positions checked") + ": " + positionsChecked + ". " +
                    translatePhrase("Errors") + ": " + errorCount + "."
    positionsChecked = 0
    return summary
  }

  // one pair on or off; by voice, the piece's whole row is said back
  function togglePair(pair, fromVoice) {
    if (result.value != null)
      return
    const next = new Set(marked.value)
    if (next.has(pair))
      next.delete(pair)
    else
      next.add(pair)
    marked.value = next
    if (!fromVoice)
      say(pairWords(pair) + ", " + translateEnglishWords(next.has(pair) ? "on" : "off"))
  }

  // "White rook attacks bishop, knight" / "Black knight attacks nothing"
  function rowWords(piece) {
    const hit = KINDS.filter((kind) => marked.value.has(piece + other(piece[0]) + kind))
    return pieceName(piece) + " " + translateEnglishWords("attacks") + " " +
      (hit.length ? hit.map((kind) => kindName(kind).toLowerCase()).join(", ")
                  : translateEnglishWords("nothing"))
  }

  function check() {
    if (result.value != null)
      return
    result.value = checkAnswer(position, [...marked.value])
    positionsChecked++
    const errors = result.value.missed.length + result.value.wrong.length
    errorCount += errors
    var spoken, shown
    if (errors == 0) {
      spoken = shown = translatePhrase("Correct!")
    }
    else {
      const parts = [], partsShown = []
      if (result.value.missed.length) {
        const list = result.value.missed.map(pairWords).join(", ")
        parts.push(translatePhrase("Missed") + ": " + list + ".")
        partsShown.push("<span class='wgw-missed-text'>" + translatePhrase("Missed") + ": " + list + "</span>")
      }
      if (result.value.wrong.length) {
        const list = result.value.wrong.map(pairWords).join(", ")
        parts.push(translatePhrase("Not an attack") + ": " + list + ".")
        partsShown.push("<span class='wgw-wrong-text'>" + translatePhrase("Not an attack") + ": " + list + "</span>")
      }
      spoken = parts.join(" ")
      shown = partsShown.join("<br>")
    }
    feedbackHtml.value = shown
    setToolbar()
    // spoken on this quiet screen: "Correct!" or "2 wrong" (the details are shown, and Repeat says them)
    sayAsked(errors == 0 ? translatePhrase("Correct!") : errors + " " + translatePhrase("wrong"))
    lastSpoken = spoken
  }

  function doNextMove() {
    if (result.value == null)
      return
    const move = nextMove(position, sideToMove())
    position = applyMove(position, move)
    moves.push(move)
    marked.value = new Set()
    result.value = null
    feedbackHtml.value = ""
    showBoard()
    setHeading()
    buildList()
    setToolbar()
    // spoken on this quiet screen: "Move 3: black knight to e four"
    sayAsked(translateEnglishWords("Move") + " " + moves.length + ": " + moveWords(move) + ".")
  }

  function sayList() {
    const words = [translatePhrase("Starting position") + ": " + positionWords(startPosition) + "."]
    if (moves.length == 0)
      words.push(translatePhrase("No moves yet."))
    moves.forEach((move, i) => words.push((i + 1) + ". " + moveWords(move) + "."))
    sayAsked(words.join(" "))
  }

  function toggleList() {
    showList.value = !showList.value
    setToolbar()
    if (showList.value)
      sayList()
  }

  // asked: by voice, so it's spoken on this quiet screen (a tap shows it, quietly)
  function toggleReveal(asked = false) {
    revealed.value = !revealed.value
    showBoard()
    setToolbar()
    if (revealed.value)
      say(translatePhrase("Current position") + ": " + positionWords(position) + ".", asked)
    else
      say(translatePhrase("Starting position") + ": " + positionWords(startPosition) + ".", asked)
  }

  function restart(asked = false) {
    const summary = finishSession()
    newExercise(false)
    say((summary ? summary + " " : "") + translatePhrase("New position") + ". " +
        translatePhrase("Starting position") + ": " + positionWords(startPosition) + ". " +
        translatePhrase("Which pieces attack which?"), asked)
  }

  function done() {
    const summary = finishSession()
    if (summary)
      say(summary)
    emit("where-next", "/visualizationmenu")
  }

  // the List / Reveal / Hide button: the list, then the current position, then neither
  function nextView() {
    if (revealed.value) {
      if (showList.value) showList.value = false
      toggleReveal()                     // hides: back to the starting position
    }
    else if (showList.value) {
      showList.value = false
      toggleReveal()
    }
    else
      toggleList()
  }

  function toolbarClick(index) {
    switch (index) {
      case TOOLBAR_RESTART : restart(); break
      case TOOLBAR_CHECK : check(); break
      case TOOLBAR_NEXT : doNextMove(); break
      case TOOLBAR_VIEW : nextView(); break
      case TOOLBAR_EXPLAIN : explainTourInitialize("who_attacks_whom"); break
    }
  }

  function toplineClick(whatClicked) {
    switch (whatClicked) {
      case "done" :
        done()
        break
      case "microphone" :
        setMuted(!microphoneIsMuted.value)
        break
    }
  }

  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  // ---- what was said
  const KIND_WORDS = { rook : "R", knight : "N", bishop : "B" }
  const COLOR_WORDS = { white : "w", black : "b" }
  const isAttacks = (word) => word == "attacks" || word == "attack"

  // "white rook attacks bishop knight", "black knight attacks nothing", several at
  // once: "white rook attacks bishop black bishop attacks rook". A color said stays
  // until the other is said, so "white rook attacks knight bishop attacks rook" is
  // two white pieces. Returns true if any was found.
  var colorSaid = "w"
  function processAttackWords(words) {
    var subject = null, found = false
    const subjects = []
    for (var i = 0; i < words.length; i++) {
      if (COLOR_WORDS[words[i]]) {
        colorSaid = COLOR_WORDS[words[i]]
        subject = null
        continue
      }
      const kind = KIND_WORDS[words[i]]
      if (kind && isAttacks(words[i + 1])) {
        subject = colorSaid + kind
        if (!subjects.includes(subject))
          subjects.push(subject)
        i++
        continue
      }
      if (subject && (words[i] == "nothing" || words[i] == "none")) {
        marked.value = new Set([...marked.value].filter((pair) => attacker(pair) != subject))
        found = true
        continue
      }
      if (subject && kind) {
        togglePair(subject + other(subject[0]) + kind, true)
        found = true
      }
    }
    if (found && result.value == null)
      sayAsked(subjects.map(rowWords).join(". ") + ".")          // said by voice: read back
    return found
  }

  function processCommand(words) {
    const has = (word) => words.includes(word)
    if (has("explain")) explainTourInitialize("who_attacks_whom")
    else if (has("done")) done()
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
    else if (has("next")) doNextMove()
    else if (has("check")) check()
    // by voice, so what they say is spoken (they were silent on this quiet screen)
    else if (has("restart")) restart(true)
    else if (has("list")) { if (!showList.value) toggleList(); else sayList() }
    else if (has("reveal")) { if (!revealed.value) toggleReveal(true); else sayAsked(translatePhrase("Current position") + ": " + positionWords(position) + ".") }
    else if (has("hide")) { if (revealed.value) toggleReveal(true); else if (showList.value) toggleList() }
    else if (has("starting") || (has("start") && has("position")))
      sayAsked(translatePhrase("Starting position") + ": " + positionWords(startPosition) + ".")
    else if (has("repeat") && lastSpoken) say(lastSpoken, true)
  }

  function processWords(text) {
    if (showState.value == SHOW_EXPLAINTOUR) {
      explainTourWordsSpoken.value = text
      explainTourWordsSpokenTrigger.value++
      return
    }
    const words = text.toLowerCase().split(" ").filter((w) => w != "")
    const commandAt = words.indexOf("command")
    if (commandAt >= 0) {
      processCommand(words.slice(commandAt + 1))
      return
    }
    processAttackWords(words)
  }

  watch(wordsSaidTrigger, () => processWords(props.wordsSaid))

  // ---- explanation pages
  const explainTourWordsSpoken = ref("")
  const explainTourWordsSpokenTrigger = ref(0)
  const explainTourScreen = ref("")

  function explainTourInitialize(screenPage) {
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = screenPage
    wordlist.value = connectionStore.getExplainTourWords
    emit("word-list", wordlist.value)
  }

  function explainTourToolbarClick(whatClicked) {
    switch (whatClicked) {
      case "mute" : setMuted(true); break
      case "listen" : setMuted(false); break
      case "done" :
        showState.value = SHOW_EXERCISE
        wordlist.value = wordlistExercise
        emit("word-list", wordlist.value)
        updateWidthHeights()
        break
    }
  }

  // ---- layout: the board, and beside or under it the grid
  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))
  const styleBoard = ref({ position : "absolute", top : "0px", left : "0px", width : "0px", height : "0px" })
  const styleTextArea = ref({ position : "absolute", "overflow-y" : "auto", top : "0px", left : "0px",
                              width : "0px", height : "0px", "font-size" : "16px", "text-align" : "center" })
  const boardSize = ref(100)
  const GRID_HEIGHT = 430     // heading, two blocks of three columns of toggles, feedback

  function updateWidthHeights() {
    const space = availableWidthHeight()
    styleToolbar.value = buildStyleToolbar(space)
    styleTopline.value = buildStyleTopline(space)
    styleMiddle.value = buildStyleMiddle(space)
    const portrait = isScreenPortraitOrientation(space)
    const boardSpace = portrait
      ? { width : space.width, height : space.height - space.topIndent - 56 - GRID_HEIGHT, isPortrait : true }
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

  watch(() => windowSizeStore.getWindowSize, () => { updateWidthHeights(); setToolbar() })

  newExercise(false)
  onMounted(() => nextTick(showBoard))
  doStartupCheck(false, () => {
    updateWidthHeights()
    // spoken on this quiet screen
    sayAsked(translatePhrase("Who's Attacking Whom") + ". " + translatePhrase("Say color, piece, attacks, pieces."))
  })
</script>

<style scoped>
.wgw-heading {
  font-weight: 600;
  margin: 4px 0 8px;
}
.wgw-grid {
  display: flex;
  justify-content: space-around;
  gap: 6px;
}
.wgw-column {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 6px;
  min-width: 0;
  flex: 1;
}
.wgw-side {
  margin-bottom: 8px;
}
.wgw-side-title {
  font-weight: 600;
  margin-bottom: 4px;
}
.wgw-column-title {
  padding: 4px;
  line-height: 1.2;
  border: 1px solid #5470a8;
}
/* the side's own color, so the two blocks can't be mixed up */
.wgw-column-title.wgw-w {
  background: #f4f4f4;
  color: #1a1a1a;
}
.wgw-column-title.wgw-b {
  background: #2b2b2b;
  color: #ffffff;
}
.wgw-toggle {
  padding: 6px 4px;
  border: 1px dotted currentColor;
  border-radius: 4px;
  background: transparent;
  color: inherit;
  font-size: 15px;
  cursor: pointer;
}
.wgw-toggle.wgw-on {
  background: #8a8a8a;
  color: #ffffff;
  border-style: solid;
}
.wgw-toggle.wgw-missed {
  outline: 3px solid #e0a800;
  outline-offset: -3px;
}
.wgw-toggle.wgw-wrong {
  outline: 3px solid #d64545;
  outline-offset: -3px;
}
.wgw-toggle:disabled {
  cursor: default;
}
.wgw-feedback {
  margin-top: 10px;
  line-height: 1.35;
}
.wgw-feedback :deep(.wgw-missed-text) {
  color: #b07d00;
}
.wgw-feedback :deep(.wgw-wrong-text) {
  color: #d64545;
}
.wgw-list {
  margin-top: 10px;
  line-height: 1.35;
}
</style>
