<template>
  <ion-page id="whoguardswhom-page">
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

            <!-- ChessVis's grid: one column per piece, a toggle for each other piece -->
            <div class="wgw-grid" role="group" :aria-label="heading">
              <div v-for="piece in PIECES" :key="piece" class="wgw-column">
                <div class="wgw-column-title">{{ guardsTitle(piece) }}</div>
                <template v-for="other in PIECES" :key="other">
                  <div v-if="other == piece" class="wgw-self" aria-hidden="true">{{ pieceName(other) }}</div>
                  <button v-else type="button"
                          :class="['wgw-toggle', { 'wgw-on' : marked.has(piece + other),
                                   'wgw-missed' : result && result.missed.includes(piece + other),
                                   'wgw-wrong' : result && result.wrong.includes(piece + other) }]"
                          :aria-pressed="marked.has(piece + other) ? 'true' : 'false'"
                          :aria-label="pairLabel(piece + other)"
                          :disabled="result != null"
                          @click="togglePair(piece + other, false)">
                    {{ pieceName(other) }}
                  </button>
                </template>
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
  // Who's Guarding Whom, from ChessVis: four white pieces start on the board;
  // the player marks every "X guards Y" pair, then Check. After each check one
  // piece moves; the move is announced but the board keeps showing the start,
  // so the player follows the position in their head. List gives the moves so
  // far, Reveal the current position. Tapping and voice change the same
  // toggles: "rook guards bishop queen" toggles both.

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
  import { PIECES, PIECE_NAMES, startingPosition, nextMove, applyMove, positionFen,
           checkAnswer } from '@/composables/whoGuardsWhom.js'
  import { saveGuardingSession } from '@/composables/visualizationProgress.js'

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

  const topLineTitle = ref(translatePhrase("Who's Guarding Whom"))

  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted", microphoneIsMuted.value)

  // ---- voice
  const wordlistExercise = "command check next move list reveal hide restart starting start position " +
        "repeat explain done mute listen ignore rook knight bishop queen guards guard nothing none"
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
  const marked = ref(new Set()) // the pairs the player marked, "RQ" = the rook guards the queen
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

  const pieceName = (piece) => translateEnglishWords(PIECE_NAMES[piece])
  const guardsTitle = (piece) => pieceName(piece) + " " + translateEnglishWords("Guards")
  const pairWords = (pair) => pieceName(pair[0]) + " " + translateEnglishWords("guards") + " " + pieceName(pair[1]).toLowerCase()
  const pairLabel = (pair) => pairWords(pair) + ", " + translateEnglishWords(marked.value.has(pair) ? "on" : "off")

  // a square as the player hears moves: "b four", "bravo four", "bella four"
  function squareWords(sq) {
    return translateEnglishWords(wordToSayForColumn(columnToNumber(sq[0]), fileWords)) + " " +
           translateEnglishWords(toRankWord(sq[1]))
  }
  const squareText = (sq) => sq
  function positionWords(pos) {
    return PIECES.map((piece) => pieceName(piece) + " " + squareWords(pos[piece])).join(", ")
  }
  function positionText(pos) {
    return PIECES.map((piece) => pieceName(piece) + " " + squareText(pos[piece])).join(", ")
  }
  const moveWords = (move) => pieceName(move[0]) + " " + translateEnglishWords("to") + " " + squareWords(move.slice(1))
  const moveText = (move) => pieceName(move[0]) + " " + translateEnglishWords("to") + " " + move.slice(1)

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
    heading.value = (moves.length == 0) ? translatePhrase("Find Initial Guardings")
        : translateEnglishWords("Move") + " " + moves.length + ": " + moves.at(-1) + " (" + moveText(moves.at(-1)) + ")"
  }

  function buildList() {
    const lines = [translatePhrase("Starting position") + ": " + positionText(startPosition)]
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
          translatePhrase("Which pieces guard which?"))
  }

  // the summary of a finished run, kept on the device
  function finishSession() {
    if (positionsChecked == 0)
      return ""
    saveGuardingSession({ started : sessionStarted, ended : Date.now(), positions : positionsChecked,
                          errors : errorCount, moves : moves.length })
    const summary = translatePhrase("Positions checked") + ": " + positionsChecked + ". " +
                    translatePhrase("Errors") + ": " + errorCount + "."
    positionsChecked = 0
    return summary
  }

  // one pair on or off; by voice, the piece's whole row is said back
  function togglePair(pair, fromVoice) {
    if (result.value != null || pair[0] == pair[1])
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

  function rowWords(piece) {
    const guarded = PIECES.filter((other) => marked.value.has(piece + other))
    return pieceName(piece) + " " + translateEnglishWords("guards") + " " +
      (guarded.length ? guarded.map((other) => pieceName(other).toLowerCase()).join(", ")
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
        parts.push(translatePhrase("Not a guard") + ": " + list + ".")
        partsShown.push("<span class='wgw-wrong-text'>" + translatePhrase("Not a guard") + ": " + list + "</span>")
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
    const move = nextMove(position)
    position = applyMove(position, move)
    moves.push(move)
    marked.value = new Set()
    result.value = null
    feedbackHtml.value = ""
    showBoard()
    setHeading()
    buildList()
    setToolbar()
    // spoken on this quiet screen: "Move 3: knight to e four"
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
        translatePhrase("Which pieces guard which?"), asked)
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
      case TOOLBAR_EXPLAIN : explainTourInitialize("who_guards_whom"); break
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
  const PIECE_WORDS = { rook : "R", knight : "N", bishop : "B", queen : "Q" }

  // "rook guards bishop queen", "knight guards nothing", several at once:
  // "rook guards queen knight guards bishop". Returns true if any was found.
  function processGuardWords(words) {
    var subject = null, found = false
    for (var i = 0; i < words.length; i++) {
      const piece = PIECE_WORDS[words[i]]
      const next = words[i + 1]
      if (piece && (next == "guards" || next == "guard")) {
        subject = piece
        i++
        continue
      }
      if (subject && (words[i] == "nothing" || words[i] == "none")) {
        const cleared = new Set([...marked.value].filter((pair) => pair[0] != subject))
        marked.value = cleared
        found = true
        continue
      }
      if (subject && piece && piece != subject) {
        togglePair(subject + piece, true)
        found = true
      }
    }
    if (found && result.value == null) {
      const subjects = [...new Set(words.map((w, i) => (PIECE_WORDS[w] && (words[i + 1] == "guards" || words[i + 1] == "guard")) ? PIECE_WORDS[w] : null).filter(Boolean))]
      sayAsked(subjects.map(rowWords).join(". ") + ".")          // said by voice: read back
    }
    return found
  }

  function processCommand(words) {
    const has = (word) => words.includes(word)
    if (has("explain")) explainTourInitialize("who_guards_whom")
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
    processGuardWords(words)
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
  const GRID_HEIGHT = 250     // heading, four columns of toggles, feedback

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
    sayAsked(translatePhrase("Who's Guarding Whom") + ". " + translatePhrase("Say piece guards pieces."))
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
.wgw-column-title {
  background: #5470a8;
  color: #ffffff;
  padding: 4px;
  line-height: 1.2;
}
.wgw-self {
  font-style: italic;
  opacity: 0.6;
  padding: 6px 0;
}
.wgw-toggle {
  padding: 8px 4px;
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
