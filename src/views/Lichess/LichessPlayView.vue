<template>    

  <ion-page id="lichessplay-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <div v-if="showState == SHOW_SINGLE_OPTION">
            <SingleOption :displayArray="singleOptionArray"
                        :descriptionHeading="singleOptionHeading"
                        :initialSelected="singleOptionSelected"
                        :wordsSpoken="singleOptionWordsSpoken"
                        :wordsSpokenTrigger="singleOptionWordsSpokenTrigger"

                        @item-selected="singleOptionClick" 
                        @toolbar-click="singleOptionToolbarClick"/>
      </div>

      <div v-show="showState == SHOW_PLAY">
        <TopLine :style="styleTopline"  :title="playLichessTitleString"  :microphoneIsMuted="microphoneIsMuted" 
                          @topline-click="toplineClick"/>
        <div :style="styleMiddle">

          <!-- EyeGaze Chess: the board takes no clicks, so it can be stared at to think;
               the moves are the big buttons beside it (EyeGazeMoves) -->
          <div id="the-board" :style="styleBoard" :class="{ 'eg-board' : eyeGaze }">
            <CMChessboard :fen="forceFen" :validMoves="eyeGaze ? [] : availableMoves" 
                        :orientation="orientation" 
                        :boardSize="boardSize" 
                        :animateOnePly="animateFen"
                        :arrows="boardArrows"
                        @board-move="boardMove" />
          </div>
          <div  :style="styleTextArea">
            <!-- Verify Move: the move waits here for Yes or No before it goes to Lichess -->
            <!-- (EyeGaze Chess: the question, Yes and No take the place of the move buttons, below) -->
            <!-- "Resign?", "Offer Draw?" and "Accept Draw?" are asked the same way (Dec 31) -->
            <div v-if="promptUp && !eyeGaze" class="send-ask" role="group" :aria-label="promptQuestion">
              <div class="send-question" role="status" aria-live="polite">{{ promptQuestion }}</div>
              <div class="send-buttons">
                <ion-button class="send-button" color="success" data-answer="yes" @click="promptYes">{{ yesLabel }}</ion-button>
                <ion-button class="send-button" color="medium" data-answer="no" @click="promptNo">{{ noLabel }}</ion-button>
              </div>
            </div>
            <div v-else v-html="textareaMessage"></div>
            <!-- a draw offer on the table, or what became of one. Nothing here takes a press:
                 the Draw button on the toolbar opens the Yes/No list -->
            <div v-show="drawNote != ''" class="draw-note" role="status" aria-live="polite"><b>{{ drawNote }}</b></div>
            <div v-show="claimWinFailed">
              <b>Claim Win failed with error : {{ claimResponseError }}</b>
            </div>
            <div v-show="opponentIsGone">
              <b>Opponent is Gone</b>
              <div v-show="claimWinInSeconds == 0">
                <div v-show="availableMoves.length == 0">
                <b>{{ translatePhrase("You can Claim Win Now") }}</b>
                </div>
                <div v-show="availableMoves.length != 0">
                  <b>{{ translatePhrase("You can Claim Win - AFTER making move") }}</b>
                </div>
              </div>
              <div v-show="claimWinInSeconds > 0">
                <i>{{ translatePhrase("Claim Win in") }} {{ claimWinInSeconds }} {{ translateEnglishWords("seconds") }}</i>
              </div>
            </div>
          </div>
          <div v-if="eyeGaze" :style="styleMoves">
            <!-- Verify Move: "Send Nf3?" right above Yes and No, as big as the move buttons they stand in for -->
            <div v-if="promptUp" class="send-gaze" :style="{ height : gazeHeight + 'px' }" role="group" :aria-label="promptQuestion">
              <div class="send-gaze-question" role="status" aria-live="polite">{{ promptQuestion }}</div>
              <div class="send-gaze-buttons">
                <button type="button" class="send-gaze-button send-gaze-yes" data-answer="yes" @click="promptYes">{{ yesLabel }}</button>
                <button type="button" class="send-gaze-button send-gaze-no" data-answer="no" @click="promptNo">{{ noLabel }}</button>
              </div>
            </div>
            <EyeGazeMoves v-show="!promptUp" :moves="gazeMoves" :height="gazeHeight" :trigger="gazeTrigger"
                          @move="(index) => boardMove(index,0,0)" @choosing="gazeChoosing" @hover="gazeHover" />
          </div>
          <div  :style="styleOpponent">
            <div class="name-text">{{  opponentNameDisplay }}</div>
            <div class="time-text">{{ opponentTimeDisplay }}</div>      
          </div>
          <div :style="stylePlayer">
            <div class="name-text">{{ statusDisplay }}</div>
            <div class="time-text">{{ playerTimeDisplay }}</div>
          </div>
        </div>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
  
</template>

<script setup>

  import { IS_CHESSVIS } from '@/composables/appFlavour.js'
  import { IonPage, IonContent, IonButton } from '@ionic/vue';
  import { showConfetti } from '@/composables/celebrate.js'
  import { computed } from "@vue/reactivity"

  import CMChessboard from '@/components/CMChessboard.vue'

  import { ref, onMounted, onBeforeUnmount, watch, onUnmounted } from 'vue'

  import ExplainTour from '@/components/ExplainTour.vue'

  import Explain from '@/components/Explain.vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import EyeGazeMoves from '@/components/EyeGazeMoves.vue'
  import { isEyeGaze } from '@/composables/eyegaze.js'

  import { Chess } from 'chess.js'

  import SingleOption from '@/components/SingleOption.vue'

  import { useConnectionStore } from '@/stores/connectionStore';
  import { useWindowSizeStore } from '../../stores/windowSizeStore';

  import AsyncLichessStream from '@/components/AsyncLichessStream.vue'

  import { doStartupCheck } from '@/composables/startupCheck.js'

  import { buildWordList, parseLichessCommands, parseComputerCommands, parsePlay, 
                    parseGameWordsSaid , parseDescribeCommands, processDescribe, processArrowKey}
                    from '@/composables/parsePlay.js'
  import { buildWordListFromChoiceList , matchValue, parseGeneralWordsSaid } from '@/composables/wordlistSupport.js'

  import { buildStyleToolbar, buildStyleTopline, availableWidthHeight, buildStyleMiddle,
              calculateChessBoardRect, isScreenPortraitOrientation } from '@/composables/screenSize'
  import { generateErrorAlertText, getLichessData, doAxiosAbort, Utf8ArrayToStr } from '@/composables/getData.js'
  import { localLichessProcessMoves } from '@/composables/localLichess.js'
  import { translateEnglishWords , translatePhrase} from '@/composables/translation';
  import { buildPieceLocationStrings, getPieceSetName , columnToNumber, 
        buildAvailableMoves, buildVerbalSan} from '@/composables/blindfoldSupport.js'

const emit = defineEmits(['where-next','word-list','mic-is-muted','string-to-speak'])

  const props = defineProps({
      wordsSaid : {
        type : String,
        default : ""
      },
      wordsSaidTrigger : {
        type : Number,
        default : 0
      }
    })

  const wordsSaid = computed({get() {return props.wordsSaid}})
  const wordsSaidTrigger = computed({get() {return props.wordsSaidTrigger}})

  const NO_DRAW_ON_TABLE = 1
  const PLAYER_OFFERED_DRAW = 2
  const OPPONENT_OFFERED_DRAW = 3

  const NO_GAME = 0
  const IN_GAME = 1
  const GAME_ENDED = 2

  var gameState = NO_GAME

  const INITIAL_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"

  const connectionStore = useConnectionStore()
  // nobody says a move when voice is off (touch only, ChessVis, EyeGaze Chess): no Play
  // Keyword line or option, and no "Just say e4"
  const noVoiceWords = IS_CHESSVIS || connectionStore.getUseVoice == "no"

  // once we play, don't start on landing page
  connectionStore.setStartOnLandingPage("no")
  
  var playType = connectionStore.getPlayType
  const fileWords = connectionStore.getFileWords
  const languageInUse = connectionStore.getLanguageInUse

  var lichessAccessToken = connectionStore.getLichessAccessToken
  var lichessURLGameStream = ""
  const lichessUserid = connectionStore.getLichessUserid

  var isDoneWithLichessStream = false
  var hasActiveLichessStream = false

  const opponentIsGone = ref(false)
  const claimWinInSeconds = ref(20)
  const claimWinFailed = ref(false)
  const claimResponseError = ref("")

  const playLichessTitleString = ref(translateEnglishWords("Play Lichess"))

  const lichessNoTimerValue = 2147483647
  var opponentSecondsLeft = 0
  var playerSecondsLeft = 0
  var playingColorString = "?"
  var opponentUsername = ""
  var gameTimerIsCountingDown = false
  var gameTimerAgainstPlayer = false
  var timerAmount = 0
  var timerCanStop = false
  var stopWaiting = false
  var drawStatus = NO_DRAW_ON_TABLE
  var gameIsOver = 0
  var playerInCheck = 0
  var opponentMoveToRepeat = ""
  var processingGameFull = false

  var displayFen = INITIAL_FEN
  var pgnLast10 = ""
  var pgn = ""

  var opponentMoveCount = 0
  var opponentFen = INITIAL_FEN
  var opponentSan = ""
  var opponentVerbalSan = ""

  var playerMoveCount = 0

  const textareaMessage = ref("<p><b>" + translateEnglishWords("Loading Game") + "</b>")

  const gameIdWithWhoSent =  connectionStore.getLichessGameId
  const gameIdArray = gameIdWithWhoSent.split(",")
  const openGameId = gameIdArray[0]
  const whoSent = gameIdArray[1]

  //console.log("OPENGAME ID ",openGameId)
  var moveNumber = 0

  const isDark = ref(connectionStore.getDarkmode != "light")
  
  var didTakeBack = false

  const SHOW_PLAY = 0
  const SHOW_EXPLAINTOUR = 1
  const SHOW_SINGLE_OPTION = 2

  const showState = ref(SHOW_PLAY)

  const opponentNameDisplay = ref(translateEnglishWords("Opponent Name"))
  const opponentTimeDisplay = ref(translateEnglishWords("Opponent Time"))
  const playerTimeDisplay = ref(translateEnglishWords("Player Time"))
  const statusDisplay = ref("status")
  var waitingCounter = 0
  var explainForState = SHOW_PLAY

  const TOOLBAR_RESIGN = 0
  const TOOLBAR_EXPLAINTOUR = 1
  const TOOLBAR_DRAW = 2

  // Resign stays first: its label is changed by its place in this list
  var toolbarElements = ref([
    { index : TOOLBAR_RESIGN, label : translateEnglishWords("Resign") ,disabled : false},
    { index : TOOLBAR_DRAW, label : translatePhrase("Draw - Offer?") ,disabled : true},
    { index : TOOLBAR_EXPLAINTOUR, label : translateEnglishWords("Explain") ,disabled : false},
  ])

  // EyeGaze Chess (composables/eyegaze.js): the legal moves as big buttons (EyeGazeMoves),
  // as in Play Computer. Green plays its move; red opens a smaller set, and Undo on the
  // toolbar goes back to the first set. (Explain is left out by the toolbar in this mode.)
  const eyeGaze = isEyeGaze()
  const TOOLBAR_EYEGAZE_UNDO = 20
  const GAZE_FONTSIZE = 22              // the messages, names and clocks, read from further away
  const gazeMoves = computed(() => availableMoves.value.filter((move) => move.chessJS)
                                        .map((move) => ({ ...move.chessJS, arrayIndex : availableMoves.value.indexOf(move) })))
  const gazeTrigger = ref(0)
  const gazeHeight = ref(400)
  const styleMoves = ref({ position : "absolute", top : "0px", left : "0px", width : "0px", height : "0px" })
  if (eyeGaze)
    toolbarElements.value.push({ index : TOOLBAR_EYEGAZE_UNDO, label : translateEnglishWords("Undo"), disabled : true })
  // the move of the button being looked at, as an arrow on the board (EyeGazeMoves "hover").
  // Yellow, as a move waiting for Yes or No is (Verify Move), which keeps its own arrow.
  function gazeHover(move) {
    if (pendingMove.value == null)
      boardArrows.value = move ? [ move.from + "-" + move.to + "-yellow" ] : []
  }
  function gazeChoosing(open) {
    const undo = toolbarElements.value.find((element) => element.index == TOOLBAR_EYEGAZE_UNDO)
    if (undo)
      undo.disabled = !open
    toolbarTrigger.value++
  }

  const toolbarTrigger = ref(0)

  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted",microphoneIsMuted.value)

  const singleOptionWordsSpoken = ref("")
  const singleOptionWordsSpokenTrigger = ref(0)

  const explainTourWordsSpoken = ref("")
  const explainTourScreen = ref("")
  const explainTourWordsSpokenTrigger = ref(0)

  const wordlistPlay = buildWordList("lichess",languageInUse)
  const wordlistVerify = wordlistPlay + " yes no"     // while a move waits for Yes or No
  const wordlistExplain = "command done scroll up down mute listen"
  const wordlistTrigger = ref(0)
  const wordlist = ref(wordlistPlay)
  emit("word-list",wordlistPlay)


  var scrollCounter = 0
  const scrollTrigger = ref(0)
  const explainScrollTrigger = ref(0)
     
  const TEXTAREA_FONTSIZE = 16

  const windowSizeStore = useWindowSizeStore()
  const windowSizeRef = ref({ width : windowSizeStore.getWindowSize['width'],
                        height : windowSizeStore.getWindowSize['height'] })
  const boardSize = ref(100)
  var blankAppendTrigger = ""

  const initialFen = ref(INITIAL_FEN)
  const forceFen = ref(INITIAL_FEN)
  const animateFen = ref([])
  const pieceSet = ref("regular")
  var moveStackChessJS = []

  var fenAfterLastEngineMove = ""

  var playingWhite = 1
  var orientation = ref("white")

  const availableMoves = ref([])
  var playerSans = []
  
  var chess = new Chess()


  const singleOptionHeading = ref("")
  const singleOptionArray = ref([])
  var singleOptionDisplayWordsArray = []
  var useSingleOptionDisplayWords = ""
  var singleOptionServerField = ""
  const singleOptionSelected = ref("")

  var firstAmbiguous = true

  // "Play Keyword Required ?" in the challenge options. It is kept with the computer game's
  // options (one setting for both). It used to come from the server with the list of moves;
  // since the moves are worked out here it was never read, and "play" was always needed.
  var playKeyword = connectionStore.getEngineOptions.play_keyword

  // string sent to lichess to report if there is an error
  var urlSentToLichess = ""
    
  const styleBoard = ref({
    position : "absolute",
    top : "0px",
    left : "100px",
    width: "100px",
    height : "100px"
  })

  const styleTextArea = ref({
    position : "absolute",
    "overflow-y" : "scroll",
    top : "0px",
    left : "100px",
    width: "100px",
    height : "100px",
    "font-size" : (eyeGaze ? GAZE_FONTSIZE : TEXTAREA_FONTSIZE) + "px",
    "text-align" : "center",
    "line-height" : "1.2em"
  })

  const styleOpponent = ref({
    position : "absolute",
    "overflow-y" : "scroll",
    top : "0px",
    left : "100px",
    width: "100px",
    height : "100px"
  })

  const stylePlayer = ref({
    position : "absolute",
    "overflow-y" : "scroll",
    top : "0px",
    left : "100px",
    width: "100px",
    height : "100px"
  })

  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))

  var controller = null


  doStartupCheck(false,afterStartupCallbackRoutine)

  function afterStartupCallbackRoutine(stuffChanged) {
    //console.log("*********** open game id ",openGameId)

    lichessURLGameStream = "https://lichess.org/api/board/game/stream/" + openGameId
    setupFetch(lichessURLGameStream,lichessAccessToken)

    updateWidthHeights()
  }

  function updateStyleObjects(boundaries) {
    boardSize.value = boundaries['board'].height

    styleBoard.value.height = boundaries['board'].height + "px"
    styleBoard.value.width = boundaries['board'].width + "px"
    styleBoard.value.top = boundaries['board'].top + "px"
    styleBoard.value.left = boundaries['board'].left + "px"

    styleTextArea.value.height = boundaries['textArea'].height + "px"
    styleTextArea.value.width = boundaries['textArea'].width + "px"
    styleTextArea.value.top = boundaries['textArea'].top + "px"
    styleTextArea.value.left = boundaries['textArea'].left + "px"

    styleOpponent.value.height = boundaries['opponent'].height + "px"
    styleOpponent.value.width = boundaries['opponent'].width + "px"
    styleOpponent.value.top = boundaries['opponent'].top + "px"
    styleOpponent.value.left = boundaries['opponent'].left + "px"

    stylePlayer.value.height = boundaries['player'].height + "px"
    stylePlayer.value.width = boundaries['player'].width + "px"
    stylePlayer.value.top = boundaries['player'].top + "px"
    stylePlayer.value.left = boundaries['player'].left + "px"

    //console.log("**** boardsize ",boardSize.value)
  }

  function updateWidthHeights() {

    var availableSpace = availableWidthHeight()

    const isPortrait = isScreenPortraitOrientation(availableSpace)

    styleToolbar.value = buildStyleToolbar(availableWidthHeight())
    styleTopline.value = buildStyleTopline(availableWidthHeight())
    styleMiddle.value = buildStyleMiddle(availableWidthHeight())

    const boundaries = eyeGaze ? calculateEyeGazeWidthHeights(availableSpace, isPortrait) :
                (isPortrait) ? 
                calculatePortraitWidthHeights(availableSpace) :  
                calculateLandscapeWidthHeights(availableSpace)
    
    updateStyleObjects(boundaries)
    if (eyeGaze) {
      gazeHeight.value = boundaries.moves.height
      styleMoves.value = { position : "absolute", top : boundaries.moves.top + "px", left : boundaries.moves.left + "px",
                           width : boundaries.moves.width + "px", height : boundaries.moves.height + "px" }
      for (const style of [styleOpponent, stylePlayer]) {
        style.value["font-size"] = GAZE_FONTSIZE + "px"
        style.value["overflow-y"] = "hidden"
      }
    }
}

// EyeGaze Chess: on a monitor the board has the left half. On the right, from the top: the
// opponent's name and clock, the messages, the move buttons, then the player's line and
// clock. On an upright screen the board is on top, at most 45% of the height, with the
// same four under it.
function calculateEyeGazeWidthHeights(availableSpace, isPortrait) {
  const indent = availableSpace.leftRightIndent
  const middleHeight = availableSpace.height - availableSpace.topIndent - 56
  const line = Math.ceil(GAZE_FONTSIZE * 1.5)         // a name and its clock
  const lines = Math.ceil(GAZE_FONTSIZE * 1.2 * 3)    // room for three lines of messages
  const size = Math.floor((isPortrait ? Math.min(availableSpace.width, middleHeight * 0.45)
                                      : Math.min(availableSpace.width * 0.5, middleHeight)) / 8) * 8
  const left = isPortrait ? indent : indent + size + 10
  const width = isPortrait ? availableSpace.width : availableSpace.width - size - 10
  const top = isPortrait ? size + 6 : 0
  return {
    board : { width : size, height : size, left : isPortrait ? indent + (availableSpace.width - size) / 2 : indent, top : 0 },
    opponent : { width : width, height : line, left : left, top : top },
    textArea : { width : width, height : lines, left : left, top : top + line },
    moves : { width : width, height : middleHeight - top - line * 2 - lines, left : left, top : top + line + lines },
    player : { width : width, height : line, left : left, top : middleHeight - line }
  }
}

function calculatePortraitWidthHeights(availableSpace) {
  //console.log("available space ",availableSpace)

  // reserve space for the instruction lines
  const spaceForHeight = availableSpace.height - TEXTAREA_FONTSIZE * 7 * 1.2
  const availableSpaceForBoard = { width : availableSpace.width ,
              height : spaceForHeight- availableSpace.topIndent - 56,
              isPortrait : true }
  const boardDimensions = calculateChessBoardRect(availableSpaceForBoard,1.0)

  const opponentPositionTop = 0
  const opponentPositionLeft = availableSpace.leftRightIndent
  const opponentHeight = TEXTAREA_FONTSIZE + 6
  const opponentWidth = availableSpace.width - availableSpace.leftRightIndent * 2

  const boardHeight = boardDimensions.height
  const boardWidth = boardDimensions.width
  const boardPositionTop = opponentPositionTop + opponentHeight + boardDimensions.y
  const boardPositionLeft = boardDimensions.x + availableSpace.leftRightIndent

  const playerPositionTop = boardPositionTop + boardHeight
  const playerPositionLeft = availableSpace.leftRightIndent
  const playerHeight = TEXTAREA_FONTSIZE + 6
  const playerWidth = availableSpace.width - availableSpace.leftRightIndent * 2

  const textAreaPositionTop = playerPositionTop + playerHeight
  const textAreaPositionLeft = availableSpace.leftRightIndent
  const textAreaHeight = availableSpace.height - textAreaPositionTop - availableSpace.topIndent - 56
  const textAreaWidth = availableSpace.width - availableSpace.leftRightIndent * 2

  const result = { board : {
      width : boardWidth,
      height : boardHeight,
      left : boardPositionLeft ,
      top : boardPositionTop
    },
    textArea : {
      width : textAreaWidth,
      height : textAreaHeight,
      left : textAreaPositionLeft,
      top : textAreaPositionTop
    },
    opponent : {
      width : opponentWidth,
      height : opponentHeight,
      left : opponentPositionLeft,
      top : opponentPositionTop
    },
    player : {
      width : playerWidth,
      height : playerHeight,
      left : playerPositionLeft,
      top : playerPositionTop
    }
  }
  //console.log("board and movelist dimensions",result)
  return (result)
}

function calculateLandscapeWidthHeights(availableSpace) {

  const spaceForWidth = (showState.value == SHOW_PLAY) ? availableSpace.width - 150 :
                               availableSpace.width /2
  // reserve space for the instruction lines
  const availableSpaceForBoard = { width : spaceForWidth,
              height : availableSpace.height - availableSpace.topIndent - 56,
              isPortrait : false }
  const boardDimensions = calculateChessBoardRect(availableSpaceForBoard,1.0)

  const boardHeight = boardDimensions.height
  const boardWidth = boardDimensions.width
  const boardPositionTop = boardDimensions.y
  const boardPositionLeft = boardDimensions.x + availableSpace.leftRightIndent

  const opponentPositionTop = 0
  const opponentPositionLeft = boardPositionLeft + boardWidth + availableSpace.leftRightIndent
  const opponentHeight = TEXTAREA_FONTSIZE + 6
  const opponentWidth = availableSpace.width - opponentPositionLeft

  const playerHeight = opponentHeight
  const playerPositionTop = availableSpace.height - playerHeight - availableSpace.topIndent - 56
  const playerPositionLeft = opponentPositionLeft
  const playerWidth = opponentWidth

  const textAreaPositionTop = opponentPositionTop + opponentHeight
  const textAreaPositionLeft = opponentPositionLeft
  const textAreaHeight = availableSpace.height - opponentHeight - playerHeight
  const textAreaWidth = opponentWidth

  const result = { board : {
      width : boardWidth,
      height : boardHeight,
      left : boardPositionLeft ,
      top : boardPositionTop
    },
    textArea : {
      width : textAreaWidth,
      height : textAreaHeight,
      left : textAreaPositionLeft ,
      top : textAreaPositionTop
    },
    opponent : {
      width : opponentWidth,
      height : opponentHeight,
      left : opponentPositionLeft,
      top : opponentPositionTop
    },
    player : {
      width : playerWidth,
      height : playerHeight,
      left : playerPositionLeft,
      top : playerPositionTop
    }
  }
  //console.log("board and movelist dimensions",result)
  return (result)
}

 watch(wordsSaidTrigger, (newVal,oldVal) => {
     //console.log('*********** words said ',props.wordsSaid)
     processWords(props.wordsSaid)
   })

  watch(() => windowSizeStore.getWindowSize, () => {
      //console.log('*********** Explorer -- window size changes detected')
      windowSizeRef.value = { width : windowSizeStore.getWindowSize['width'],
                        height : windowSizeStore.getWindowSize['height'] }
      //console.log("*** Explorer new window size",windowSizeRef.value)
      updateWidthHeights()
    })

    const keyState = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false
  }

  const handleKeyDown = (event) => {
    if (event.key in keyState) {
      keyState[event.key] = true;
      // Optional: prevent page scrolling
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
        event.preventDefault();
      }
      console.log("keystate",keyState)
      if (keyState.ArrowLeft) {
        const describeString = processArrowKey("left",fileWords,forceFen.value)
        saySomething(true,describeString)
      }
      else
      if (keyState.ArrowRight) {
        const describeString = processArrowKey("right",fileWords,forceFen.value)
        saySomething(true,describeString)
      }
      else
      if (keyState.ArrowUp) {
        const describeString = processArrowKey("up",fileWords,forceFen.value)
        saySomething(true,describeString)
      }
      else
      if (keyState.ArrowDown) {
        const describeString = processArrowKey("down",fileWords,forceFen.value)
        saySomething(true,describeString)
      }
    }
  };

  const handleKeyUp = (event) => {
    if (event.key in keyState) {
      keyState[event.key] = false;
    }
  };

  onMounted(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
  })
  
  onUnmounted(() => {
    window.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('keyup', handleKeyUp);
  })

  // START ****************** MOVED FROM AsyncLichessStream

  function abortFunction(controller) {
    //console.log("******* IN Abort Function",controller)
    if (controller != null) {
      try {
        controller.abort()
      }
      catch (error) {
        console.log("abort error",error)
      }
    }
    controller = null
    //console.log("end abort function")
  }

  async function setupFetch (url,accessToken) {
    if (url == "" || accessToken == "")
      return

    //console.log("SETUP FETCH",url,accessToken)

    controller = new AbortController()

    var response = null
    try {
      response = await fetch(url, {
        method: 'GET',
        headers: {
          'Accept' : 'application/json',
          'Authorization' : "Bearer " + accessToken
        },
        signal : controller.signal
      })
    }
    catch(error) {
      console.error('Error:', error);
    }

    const reader = (response == null) ? null : response.body.getReader();

    // check if we're done with the stream on each loop. Calling program sets 'isDone'
    while (reader != null && controller != null && isDoneWithLichessStream == false) {
      const {value, done} = await reader.read();
      if (controller == null || done) 
        break;
      const receivedString = Utf8ArrayToStr(value)
      receivedEventString(receivedString)
      //console.log('Received', receivedString,value,isDoneWithLichessStream);
    }

    receivedEventString("ABORT")
    //console.log("before abort call")
    abortFunction(controller)
    //console.log('Response fully received');
   
  }

  // END ****************** MOVED FROM AsyncLichessStream

  function receivedEventString(string) {
    //console.log("***** GOT GAME STRING ->",string)

    // The event stream has to finish before we leave the screen
    if (string == "ABORT") {
      hasActiveLichessStream = false
      // timer will send them to calling View
      return
    }

    hasActiveLichessStream = true

    // getting all the stream traffic so we know it is alive
    if (string == "\n")
      return
    

    const entries = string.split("\n");
    //console.log("***** Game Entries",entries)
    if (entries.length == 0)
      return;
    for (var i=0; i < entries.length; i++) {
      if (entries[i].length == 0)
        continue
      const oneEntry = JSON.parse(entries[i])
      //console.log("*** entry ",i,oneEntry)
      if (oneEntry.hasOwnProperty('type')) {
        switch (oneEntry['type']) {
          case "gameFull" :
            processingGameFull = true
            parseGameFull(oneEntry)
            break
          case "gameState" :
            processingGameFull = false
            parseGameState(oneEntry)
            break
          case "chatLine" :
            break
          case "opponentGone" :
            if (oneEntry.hasOwnProperty('gone')) {
              const goneState = oneEntry['gone']
              // if gone state has changed, voice that
              if (goneState != opponentIsGone.value) {
                saySomething(true, (goneState) ? translatePhrase("Opponent Gone") :
                              translatePhrase("Opponent Returned"))
              }
              opponentIsGone.value = oneEntry['gone']
            }
            if (oneEntry.hasOwnProperty('claimWinInSeconds'))
              claimWinInSeconds.value = oneEntry["claimWinInSeconds"]

            showResignButton()
            break
        }
      }

    }
  }

  // How Lichess describes a player in gameFull: a person or bot has a name
  // (and a title such as "BOT" or "GM"); Lichess's own AI has only aiLevel;
  // an anonymous player (no account) has neither, shown as "Anonymous", as on Lichess.
  function lichessPlayerName(playerJson) {
    if (playerJson.hasOwnProperty('aiLevel'))
      return translatePhrase("Lichess AI") + " (" + translateEnglishWords("Strength") + " " + playerJson['aiLevel'] + ")"
    if (!playerJson.hasOwnProperty('name'))
      return translateEnglishWords("Anonymous")
    return (playerJson['title'] ? playerJson['title'] + " " : "") + playerJson['name']
  }

  function parseGameFull(json) {
    const whiteJson = json['white']
    const blackJson = json['black']
    const stateJson = json['state']

		const whiteId = whiteJson.hasOwnProperty('id') ? whiteJson['id'] : "ai";
		const whiteName = lichessPlayerName(whiteJson)
    const blackId = blackJson.hasOwnProperty('id') ? blackJson['id'] : "ai";
		const blackName = lichessPlayerName(blackJson)

    if (whiteId == lichessUserid) {
      playingColorString = "w"
      opponentUsername = blackName
    }
    else {
      playingColorString = "b"
      opponentUsername = whiteName
    }

    // display the opponent name
    opponentNameDisplay.value = opponentUsername
    
    // initial dispay on the board
    orientation.value = (playingColorString == "w") ? "white" : "black"

    // if from challenge verbalize game has started
    if (whoSent == "/lichesschallenge")
      saySomething(true,(playingColorString == "w") ? 
                  translatePhrase("Game Started, You Play White") :
                  translatePhrase("Game Started, You Play Black"))

    parseGameState(stateJson)
  
  }

  // a game seen in progress here that the player then wins: kings and queens (as ChessVis)
  var sawGameInProgress = false
  var celebrated = false

  function parseGameOver(status,winner) {
    availableMoves.value = []
    gameTimerIsCountingDown = false
    if (sawGameInProgress && !celebrated && winner != "" && winner.charAt(0) == playingColorString) {
      celebrated = true
      showConfetti(true)
    }

    // a draw is said, and shown in the player's language; Lichess's other words are shown as they come
    const isDraw = (status == "draw")
    saySomething(true,translateEnglishWords("Game Over") + (isDraw ? ", " + translateEnglishWords("Draw") : ""))
    const displayWinner = (winner != "") ? "  " + translateEnglishWords("Winner") + ":" + winner : ""
    statusDisplay.value = translateEnglishWords("Game Over") + ": " + (isDraw ? translateEnglishWords("Draw") : status) + displayWinner
  }

  function updateCurrentFenAfterDelay(currentFen) {

    let timerSleepAmount = 500

    function oneInterval() {
      clearInterval(id)
      forceFen.value = currentFen
  
    }
    var id = setInterval(oneInterval, timerSleepAmount)
  }

  function parseGameState(json) {

    const status = json.hasOwnProperty('status') ? json['status'] : ""
    const winner = json.hasOwnProperty('winner') ? json['winner'] : ""

    if (status == "created")
      return
  
    const moves = json['moves']
    const wtime = json['wtime']
    const btime = json['btime']

    // (the draw flags, wdraw and bdraw, are read at the end: updateDrawStatus)

    // https://github.com/lichess-org/scalachess/blob/master/src/main/scala/Status.scala

 
    const moveArray = (moves.length == 0) ? [] : moves.split(" ")
    const plyCount = moveArray.length
    const colorToMove = (plyCount % 2) ? "b" : "w"

    // build move stack since Lichess always sends us the UCI from initial fen
    // (every gameState has the whole game, so the stack starts again each time)
    chess.load(INITIAL_FEN)
    moveStackChessJS = []
    var lastMoveChessJS = null
    if (moves != "") {
      for (var i=0; i < moveArray.length; i++) {
        const moveResult = chess.move(moveArray[i])
        moveStackChessJS.push(moveResult)
        if (i == moveArray.length - 1) {
          lastMoveChessJS = moveResult
          //console.log("Last moveResult",moveResult)
        }
      }
    }

    // build display move string of last 10 moves. Always start on a white move
    var startingPly = (moveArray.length <= 21) ? 0 : moveArray.length  - 20
    if (startingPly % 2 == 1)
      startingPly--
    var pgnLast10 = ""
    moveNumber = 1
    for (var i=startingPly; i < moveArray.length; i++) {
      if (i % 2 == 0) {
        moveNumber = i / 2 + 1
        pgnLast10 += moveNumber + "." 
      }
      pgnLast10 += moveStackChessJS[i].san + " "
    }

    var firstMoveNote = ""
    if (moveNumber <= 1)
      firstMoveNote = buildfirstMoveNote()

    if (processingGameFull) {
      displayFen = (lastMoveChessJS == null) ? INITIAL_FEN : lastMoveChessJS.after
      forceFen.value = displayFen
      textareaMessage.value = pgnLast10 + "<br>" + firstMoveNote
      if (lastMoveChessJS != null) {
        const speakString = buildVerbalSan(lastMoveChessJS,fileWords)
        if (colorToMove == playingColorString)       // (the opponent's move, for "command repeat")
          opponentMoveToRepeat = speakString
        saySomething((colorToMove != playingColorString),speakString)
      }

    }
    else
      // Lichess also sends the state when a draw is offered or turned down, with the same
      // moves: the last move isn't shown and said a second time
      if (lastMoveChessJS != null && plyCount != lastPlyHeard) {
        const moveDots = (moveArray.length % 2 == 1) ? ". " : "... "
        textareaMessage.value = moveNumber + moveDots + lastMoveChessJS.san

        const speakString = buildVerbalSan(lastMoveChessJS,fileWords)
        //console.log("SPEAK STRING",speakString)
        // the player to move: the last move was the opponent's, kept for "command repeat".
        // (This test was the wrong way round: it kept the player's own move, and the
        // opponent's was never kept.)
        if (colorToMove == playingColorString)
          opponentMoveToRepeat = speakString
        saySomething((colorToMove != playingColorString),speakString)
      }

    const currentFen = (moves == "") ? INITIAL_FEN : lastMoveChessJS.after
    // the position that "Send ...?" puts the board back to. (It was kept only when the game
    // was opened, so after a few moves the board went back to that old position.)
    displayFen = currentFen
    animateFen.value = [forceFen.value , currentFen]
    updateCurrentFenAfterDelay(currentFen)
    //forceFen.value = currentFen

       // player's move, get the list of available using ChessJS
    //     if opponent's move, just wait
    
    if (colorToMove == playingColorString) {
      statusDisplay.value = translateEnglishWords("Make Move")
      const moves = chess.moves({ verbose: true })
      availableMoves.value = buildAvailableMoves(moves,false)

      //console.log("available moves",availableMoves.value)
      //getAvailableMoves(moves)
    }
    else {
      // if (processingGameFull)
      //   getAvailableMoves(moves)
      availableMoves.value = []
      statusDisplay.value = translateEnglishWords("Waiting") + "..."
    }

    // setup and update the timers

    playerSecondsLeft = (playingColorString == "w") ? wtime : btime
    opponentSecondsLeft = (playingColorString == "w") ? btime : wtime
  
    if (wtime == lichessNoTimerValue) {
      if (processingGameFull) {
        opponentTimeDisplay.value = translateEnglishWords("Not Timed")
        playerTimeDisplay.value = translateEnglishWords("Not Timed")
      }
    }
    else {
      // if from "gameFull", set timer if needed
      if (processingGameFull) {
        gameTimerIsCountingDown = false
        startTimer()
      }

      updateTimerViews()

        if (colorToMove == playingColorString) {
            gameTimerAgainstPlayer = true
            timerAmount = Math.floor(playerSecondsLeft / 1000)
        }
        else {
            gameTimerAgainstPlayer = false
            timerAmount = Math.floor(opponentSecondsLeft / 1000)
        }
        gameTimerIsCountingDown = true
    }
    if (status == "started")
      sawGameInProgress = true
    // after the move has been said: a draw offer is heard with the position known
    updateDrawStatus(json, status == "started", plyCount != lastPlyHeard, plyCount)
    showResignButton()
    lastPlyHeard = plyCount
    if (status != "started") {
      isDoneWithLichessStream = true
      parseGameOver(status,winner)
    }
  }

  // ---- Draw offers (Henry, Dec 29, 2026). One button, one word and always a Yes/No list,
  // the way Resign works:
  //
  //   on the table            the button         "command draw", or the button
  //   nothing                 Draw - Offer?      the list "Offer Draw?": Yes sends the offer
  //   the player's offer      Draw - Sent        (says that it was sent)
  //   the opponent's offer    Draw - Accept?     the list "Accept Draw?": Yes accepts, No declines
  //
  // Lichess has one call for all of it: draw/yes offers or accepts, draw/no declines. Each
  // gameState says who is offering (wdraw, bdraw: true, or left out), and the button follows
  // that. Nothing pops up when the opponent offers: it is said after their move and shown
  // under the messages, and the player opens the list. So nobody offers or accepts a draw
  // without a Yes, in Verbal Chess, by touch or in EyeGaze Chess.
  // (What is said to the player doesn't name Lichess: the voices say the name wrongly.)
  const drawNote = ref("")
  var yesNoListIsFor = ""           // what the Yes/No list is asking: "resign", "offer" or "accept"
  var gameOverAtLichess = false
  var lastPlyHeard = -1             // how many moves the last gameState had

  const drawListIsUp = () => asked.value == "offer" || asked.value == "accept"
  const drawListHeading = (isFor) => translatePhrase(isFor == "accept" ? "Accept Draw?" : "Offer Draw?")

  function showDrawButton() {
    const button = toolbarElements.value.find((element) => element.index == TOOLBAR_DRAW)
    button.label = translatePhrase(drawStatus == PLAYER_OFFERED_DRAW ? "Draw - Sent"
                                 : drawStatus == OPPONENT_OFFERED_DRAW ? "Draw - Accept?" : "Draw - Offer?")
    button.disabled = gameOverAtLichess || playingColorString == "?" || drawStatus == PLAYER_OFFERED_DRAW
    toolbarTrigger.value++
  }

  // What Lichess's server does (read in its code, lichess-org/lila, Dec 29, 2026), which the
  // flags alone don't show:
  //  - A move by the other side declines an offer. But the state sent for that very move
  //    still has the offer's flag set: Lichess sends the move first and declines after, and
  //    sends no state for a decline. The flag is gone only in the state after that.
  //    So an offer is over as soon as the other side has moved since it was first seen.
  //  - An offer that Lichess won't take is answered "ok" all the same, and nothing follows.
  //    Its rule: not within 20 moves (10 by each side) of the same player's last offer, and
  //    not before each side has moved. So "sent" is only said when the state shows the offer;
  //    if none comes, the player is told that Lichess didn't take it (sendDraw).
  var offerSeenAt = { w : -1, b : -1 }      // how many moves the game had when the offer was first seen
  var offerIsOver = { w : false, b : false }

  function offerStands(color, flag, plyCount) {
    if (!flag) {
      offerSeenAt[color] = -1
      offerIsOver[color] = false
      return false
    }
    if (offerSeenAt[color] < 0)
      offerSeenAt[color] = plyCount
    // (move number i, counted from 0, is White's when i is even)
    for (var i = offerSeenAt[color]; i < plyCount; i++)
      if (((i % 2 == 0) ? "w" : "b") != color)
        offerIsOver[color] = true
    return !offerIsOver[color]
  }

  function updateDrawStatus(json, gameIsOn, newMove, plyCount) {
    gameOverAtLichess = !gameIsOn
    const whiteOffers = offerStands("w", json['wdraw'] === true, plyCount)
    const blackOffers = offerStands("b", json['bdraw'] === true, plyCount)
    const playerOffers = (playingColorString == "w") ? whiteOffers : blackOffers
    const opponentOffers = (playingColorString == "w") ? blackOffers : whiteOffers
    const was = drawStatus
    // (both at once is a draw agreed, and Lichess ends the game)
    drawStatus = !gameIsOn ? NO_DRAW_ON_TABLE
               : opponentOffers ? OPPONENT_OFFERED_DRAW
               : playerOffers ? PLAYER_OFFERED_DRAW : NO_DRAW_ON_TABLE

    if (!gameIsOn) {
      drawNote.value = ""
      if (asked.value)                  // the question is over (Resign? too): the game has ended
        closeQuestion()
    }
    else if (drawStatus != was)
      switch (drawStatus) {
        case OPPONENT_OFFERED_DRAW :
          drawNote.value = translatePhrase("Your opponent offers a draw")
          saySomething(false, drawNote.value)
          // asked "Offer Draw?" at that very moment: Yes is the same call at Lichess, and now it accepts
          if (drawListIsUp())
            setDrawList("accept")
          break
        case PLAYER_OFFERED_DRAW :
          drawNote.value = translatePhrase("Draw offer sent")
          if (!processingGameFull)        // (an offer from before the game was opened isn't news)
            saySomething(true, drawNote.value)
          break
        case NO_DRAW_ON_TABLE :
          if (was == PLAYER_OFFERED_DRAW) {
            // turned down, or the opponent just moved, which is the same at Lichess
            drawNote.value = translatePhrase("Your draw offer was declined")
            saySomething(false, drawNote.value)
          }
          else {
            // the opponent's offer is gone (the player moved, or declined): nothing is said
            drawNote.value = ""
            if (drawListIsUp())
              setDrawList("offer")
          }
          break
      }
    else if (newMove && drawStatus == NO_DRAW_ON_TABLE)
      drawNote.value = ""                 // (an old "declined" or a refusal: the game has moved on)

    showDrawButton()
  }

  // "command draw", or the Draw button
  function drawCommand() {
    if (gameOverAtLichess || playingColorString == "?")
      return
    switch (drawStatus) {
      case PLAYER_OFFERED_DRAW :
        saySomething(true, translatePhrase("Draw offer sent"))
        break
      case OPPONENT_OFFERED_DRAW :
        askYesNo("accept")
        break
      default :
        askYesNo("offer")
        break
    }
  }

  // the list is up and what is on the table changed: the question changes with it
  function setDrawList(isFor) {
    asked.value = isFor
  }

  // Done on the "Offer Draw?" or "Accept Draw?" list
  function answerDrawList(saidYes) {
    if (gameOverAtLichess)
      return
    if (drawStatus == OPPONENT_OFFERED_DRAW)
      sendDraw(saidYes, true)             // accept, or decline
    else if (saidYes && drawStatus == NO_DRAW_ON_TABLE)
      sendDraw(true, false)               // offer
  }

  var drawTimer = null
  const DRAW_WAIT_MS = 5000

  function sendDraw(yes, answering) {
    const urlStr = "https://lichess.org/api/board/game/" + openGameId + "/draw/" + (yes ? "yes" : "no")
    getLichessData(urlStr, lichessAccessToken, {}, (json) => {
      if (json.hasOwnProperty('error')) {
        if (json['lichessConnectionEnded'] == true) {
          explainTourInitialize(null,json['error'])
          return
        }
        const reason = json['error']?.response?.data?.error
        drawNote.value = translatePhrase("The draw request was refused")
                          + ((typeof reason == "string" && reason != "") ? ": " + reason : "")
        saySomething(true, drawNote.value)
        return
      }
      if (gameOverAtLichess)
        return
      if (!yes) {
        // Lichess sends no state for a decline: the offer is over here and now
        saySomething(true, translatePhrase("Draw declined"))
        if (drawStatus == OPPONENT_OFFERED_DRAW) {
          offerIsOver[(playingColorString == "w") ? "b" : "w"] = true
          drawStatus = NO_DRAW_ON_TABLE
          drawNote.value = ""
          showDrawButton()
        }
        return
      }
      // Yes. "ok" doesn't say that Lichess took it: the state that follows does (the offer
      // shown as sent, or the game drawn). If nothing follows, say so.
      clearTimeout(drawTimer)
      drawTimer = setTimeout(() => {
        if (gameOverAtLichess || isDoneWithLichessStream || drawStatus == PLAYER_OFFERED_DRAW)
          return
        if (answering && drawStatus != OPPONENT_OFFERED_DRAW)
          return                          // (their offer went away meanwhile)
        drawNote.value = translatePhrase(answering ? "The draw request was refused"
                                                   : "The draw offer was not sent. It may be too soon: 10 moves by each side are needed between offers.")
        saySomething(true, drawNote.value)
      }, DRAW_WAIT_MS)
    })
  }

 function toplineClick(whatClicked) {
    //console.log("topline",whatClicked)
    switch (whatClicked) {
      case "done" :
        processWords("command done")
        break;
      case "microphone" :
        microphoneIsMuted.value = !microphoneIsMuted.value 
        emit("mic-is-muted",microphoneIsMuted.value)
        connectionStore.setMicrophoneIsMuted(microphoneIsMuted.value)
        break

    }
  }

  // START Explain Tour Routines

  function explainTourInitialize(pageName,errorText) {
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = (pageName != null) ? pageName : ("ERROR:" + errorText);
    wordlist.value = connectionStore.getExplainTourWords
    emit("word-list",wordlist.value)
    wordlistTrigger.value++
  }

  function explainTourToolbarClick(whatClicked) {
    switch (whatClicked) {
    case "mute" :
      microphoneIsMuted.value = true 
      emit("mic-is-muted",microphoneIsMuted.value)
      connectionStore.setMicrophoneIsMuted(true)
      break
    case "listen" :
      microphoneIsMuted.value = false 
      emit("mic-is-muted",microphoneIsMuted.value)
      connectionStore.setMicrophoneIsMuted(false)
      break
    case "done" :
      showState.value = SHOW_PLAY
      wordlist.value = wordlistPlay
      emit("word-list",wordlist.value)
      wordlistTrigger.value++
      break
    }
  }

  // END Explain Tour Routines

  function toolbarClick(arrayIndex) {
    //console.log("toolbar click and show state ",arrayIndex,showState.value)
    switch (showState.value) {
      case SHOW_EXPLAINTOUR :
        processWords("command done")
        break
      case SHOW_SINGLE_OPTION :
        if (arrayIndex == TOOLBAR_OPTION_DONE)
          processWords("command done")
        else
          processWords("command explain")
        break
        break
      case SHOW_PLAY :
        //console.log("show play index ",arrayIndex)
        switch (arrayIndex) {
          case TOOLBAR_RESIGN :
            if (opponentIsGone.value && claimWinInSeconds.value == 0)
              processWords("command claim")
            else
              processWords("command resign")
            break
          case TOOLBAR_EXPLAINTOUR :
            processWords("command explain")
            break;
          case TOOLBAR_DRAW :
            processWords("command draw")
            break
          case TOOLBAR_EYEGAZE_UNDO :
            gazeTrigger.value++           // (the first set of buttons again)
            break
        }
        break
    }
  }

  function singleOptionClick(index) {
    singleOptionSelected.value = singleOptionArray.value[index].radio
  }

  function singleOptionToolbarClick(selected) {
    //console.log("single option toolbar click",selected)
    toolbarTrigger.value++
    switch (selected) {
      case "mute" :
        microphoneIsMuted.value = true 
        emit("mic-is-muted",microphoneIsMuted.value)
        connectionStore.setMicrophoneIsMuted(true)
        break
      case "listen" :
        microphoneIsMuted.value = false 
        emit("mic-is-muted",microphoneIsMuted.value)
        connectionStore.setMicrophoneIsMuted(false)
        break
      case "explain" :
        explainTourInitialize("options_single",null)
        break
      case "done" :
        //console.log("in done for single" ,singleOptionSelected.value)
        switchToPlay()                     // (no question uses this list any more: askYesNo)
        break
    }
  }

  function processLichessPlayerResignJson(json) {
    //console.log("**** RESPONSE BACK FROM LICHESS AFTER RESIGN",json)
    // refused (an error comes back): the game is still on, and the player is told
    if (json && Object.prototype.hasOwnProperty.call(json, 'error')) {
      const refused = translatePhrase("That was not accepted. The game goes on.")
      textareaMessage.value = refused + " (" + json['error'] + ")"
      drawNote.value = refused
      saySomething(true, refused)
      return
    }
    gameState = GAME_ENDED
  }

  function setResign() {
    // player is resigning or aborting game, send that to Lichess.org
    const formData = {
    }
    const action = canAbortGame() ? "abort" : "resign"
    const urlStr = "https://lichess.org/api/board/game/" + openGameId + "/" + action
    getLichessData(urlStr, lichessAccessToken,formData, processLichessPlayerResignJson) 
  }

  function processLichessClaimWinJson(json) {
    console.log("**** RESPONSE BACK FROM LICHESS AFTER CLAIM WIN",json)

    if (json.hasOwnProperty('error')) {
      claimResponseError.value = json['error']
      claimWinFailed.value = true
    }
    else {
      claimWinFailed.value = false
      claimResponseError.value = ""
    }
  }

  function claimWin() {
    // player is resigning or aborting game, send that to Lichess.org
    const formData = {
      blah : "blah"
    }
    const action = "claim-victory"
    const urlStr = "https://lichess.org/api/board/game/" + openGameId + "/" + action
    console.log("url for claim",urlStr)
    getLichessData(urlStr, lichessAccessToken,formData, processLichessClaimWinJson) 
  }
  function repeatOpponentMove() {
    //console.log("move to repeat",opponentMoveToRepeat)
    // (an offer on the table is said again too, after the move)
    const offer = (drawStatus == OPPONENT_OFFERED_DRAW) ? translatePhrase("Your opponent offers a draw") : ""
    if (opponentMoveToRepeat == "") {
      if (offer == "")
        saySomething(false,translatePhrase("no opponent move to repeat"))
    }
    else
      saySomething(false,opponentMoveToRepeat)
    if (offer != "")
      saySomething(false,offer)
  }
  
  function verifyResign() {
    askYesNo("resign")
  }

  // "Resign?", "Offer Draw?" or "Accept Draw?": asked on the play screen with a big Yes and a
  // big No, as Verify Move asks "Send Nf3?", and said aloud. Yes or No acts at once:
  // "command yes", "command no", or a press. (Until Dec 31 it was a list with No chosen and a
  // Done to press. Done with No still chosen did nothing and said nothing, and a player who
  // couldn't see the screen took the game for resigned.)
  const asked = ref("")                    // "resign", "offer", "accept", or "" (nothing asked)
  const askedQuestion = computed(() => asked.value == "resign" ? translateEnglishWords(canAbortGame() ? "Abort" : "Resign") + "?"
                                     : asked.value ? drawListHeading(asked.value) : "")
  const promptUp = computed(() => pendingMove.value != null || asked.value != "")
  const promptQuestion = computed(() => asked.value ? askedQuestion.value : pendingQuestion.value)
  const promptYes = () => asked.value ? answerQuestion(true) : sendPendingMove()
  const promptNo = () => asked.value ? answerQuestion(false) : dropPendingMove(true)
  function askYesNo(isFor) {
    dropPendingMove(false)                 // (a move waiting for Yes or No gives way to the question)
    asked.value = isFor
    saySomething(true, askedQuestion.value + (noVoiceWords ? "" : " " + translateEnglishWords("command yes") + ", " + translateEnglishWords("command no")))
    wordlist.value = wordlistVerify
    emit("word-list",wordlist.value)
    wordlistTrigger.value++
  }
  function closeQuestion() {
    asked.value = ""
    if (showState.value == SHOW_PLAY) {
      wordlist.value = wordlistPlay
      emit("word-list",wordlist.value)
      wordlistTrigger.value++
    }
  }
  function answerQuestion(saidYes) {
    const isFor = asked.value
    closeQuestion()
    if (isFor == "resign") {
      // said either way: nobody is left wondering whether the game is over
      const aborting = canAbortGame()
      if (saidYes) {
        saySomething(true, translatePhrase(aborting ? "Aborting the game" : "Resigning"))
        setResign()
      }
      else {
        // (also on the screen, in the line a screen reader reads out by itself)
        drawNote.value = translatePhrase(aborting ? "Not aborted. The game goes on." : "Not resigned. The game goes on.")
        saySomething(true, drawNote.value)
      }
    }
    else
      answerDrawList(saidYes)
  }

  function processWordsForPlay(text) {
    // a move is waiting for Yes or No: "command yes", "command no". Anything else is
    // taken as usual, so another move can be said instead.
    if (promptUp.value) {
      const words = text.split(" ")
      const command = words.indexOf("command")
      if (command >= 0 && words.includes("yes", command + 1)) {
        promptYes()
        return
      }
      if (command >= 0 && words.includes("no", command + 1)) {
        promptNo()
        return
      }
    }
    const returnArray = parseGameWordsSaid(text,gameState != GAME_ENDED,true,availableMoves,playKeyword)
    console.log("command found",returnArray)

    switch (returnArray[0]) {
      case "ambiguous" :
        textareaMessage.value = returnArray[1]
        if (firstAmbiguous) {
          saySomething(true,returnArray[2])
          firstAmbiguous = false
        }
        else
          saySomething(true,returnArray[2])
        break;
      case "play" :
        if (showState.value == SHOW_PLAY)
          boardMove(returnArray[1],0,0)
        break
      case "describe" :
        const describeString = processDescribe(returnArray[1],returnArray[2],returnArray[3],returnArray[4], 
                returnArray[5],returnArray[6],fileWords,forceFen.value)
        saySomething(true,describeString)
        break
      case "command" :
        switch (returnArray[1]) {
          case "claim" :
            // can claim the win if the opponent is gone and there are zero seconds of waiting time
            // AND on the opponent's move
            if (availableMoves.value.length == 0 && gameState != GAME_ENDED && opponentIsGone.value && claimWinInSeconds.value == 0)
              claimWin()
            break
          case "resign" :
          case "abort" :
            if (gameState != GAME_ENDED)
              verifyResign()
            break
          case "repeat" :
            repeatOpponentMove()
            break
          case "draw" :
            drawCommand()
            break
          case "clock" :
            sayClocks()
            break
          case "explain" :
            explainTourInitialize("verbalplay",null)
            break;
          case "mute" :
            microphoneIsMuted.value = true 
            emit("mic-is-muted",microphoneIsMuted.value)
            connectionStore.setMicrophoneIsMuted(true)
            break
          case "listen" :
            microphoneIsMuted.value = false 
            emit("mic-is-muted",microphoneIsMuted.value)
            connectionStore.setMicrophoneIsMuted(false)
            break
          case "done" :
            isDoneWithLichessStream = true
            emit("where-next",whoSent)
            break;
        }
        break
    }
  }

  function switchToPlay() {
    showState.value = SHOW_PLAY
    wordlist.value = wordlistPlay
    emit("word-list",wordlist.value)
    wordlistTrigger.value++
    toolbarTrigger.value++
  }

  function processWordsForExplain(text) {
    const command = parseGeneralWordsSaid(text,[])
    //console.log("****** command for explain",text,command)
    switch (command[0]) {
      case "done" :
        //console.log("***** DONE WITH EXPLAIN")
        switch (explainForState) {
          case SHOW_PLAY :
            switchToPlay()
            break
          case SHOW_SINGLE_OPTION :
            showState.value = SHOW_SINGLE_OPTION
            break
        }
        break
      case "scroll" :
        scrollCounter++
        explainScrollTrigger.value = (command[1] == "down") ? scrollCounter : -scrollCounter
        break
    }
  }

  function processWords(text) {
    switch (showState.value) {
      case SHOW_EXPLAINTOUR :
        //console.log("*** words for explain tour",text)
        explainTourWordsSpoken.value = text
        explainTourWordsSpokenTrigger.value++
        break
      case SHOW_SINGLE_OPTION :
        singleOptionWordsSpoken.value = text
        singleOptionWordsSpokenTrigger.value++
        break
      case SHOW_PLAY :
        processWordsForPlay(text)
        break
    }
  }


  // A move chosen on the board, by voice or with an EyeGaze button.
  function boardMove(arrayIndex,from,to) {
    //console.log("board move ",arguments)
    const oneMove = availableMoves.value[arrayIndex]
    //console.log("**** onemove in board move",arrayIndex,oneMove)
    if (oneMove == null)
      return

    if (verifyMoves) {
      askBeforeSending(oneMove)
      return
    }

    //saySomething(true,oneMove.verbalSan)

    forceFen.value = oneMove.fen
    processValidMove(arrayIndex)
  }

  // ---- Verify Move (the Lichess options; Henry, Dec 27). A slip of the finger, a misheard
  // move or a wrong dwell would otherwise go straight to Lichess, where it can't be taken back.
  // The chosen move waits: the board stays as it was with a yellow arrow for the move (yellow
  // is "the move you chose" elsewhere too: Game Review, the Endgame Trainer), the
  // text area asks "Send Nf3?" with Yes and No, and with voice the move is said back after
  // "Send" and "command yes" or "command no" answers. Choosing another move asks about that
  // one instead. The clock keeps running while it waits.
  const verifyMoves = connectionStore.getLichessOptions.verify_move == 1
  const pendingMove = ref(null)          // the move waiting (one of availableMoves), or null
  const boardArrows = ref([])
  const yesLabel = translateEnglishWords("Yes")
  const noLabel = translateEnglishWords("No")
  const pendingQuestion = computed(() => pendingMove.value ? translateEnglishWords("Send") + " " + pendingMove.value.san + "?" : "")
  const squareName = (square) => "abcdefgh"[square % 8] + (8 - Math.floor(square / 8))

  // The board takes a position only when its text changes, so a blank on the end makes the
  // same position new. (It used to add the blank every other time, whatever the board had:
  // on the times in between, a piece moved by hand stayed where it was dropped.)
  function putBoardBack() {
    forceFen.value = (forceFen.value == displayFen) ? displayFen + " " : displayFen
  }

  function askBeforeSending(oneMove) {
    pendingMove.value = oneMove
    // the board as it was (a piece moved by hand goes back), with the move as an arrow
    putBoardBack()
    boardArrows.value = [ squareName(oneMove.from) + "-" + squareName(oneMove.to) + "-yellow" ]
    // (the moves in the list have no spoken form of their own: it is made here, as for a
    // move that has been played. It used to say "send undefined".)
    saySomething(true, translateEnglishWords("send") + " " + buildVerbalSan(oneMove.chessJS,fileWords))
    wordlist.value = wordlistVerify
    emit("word-list",wordlist.value)
    wordlistTrigger.value++
  }

  // no longer waiting: sent, turned down, or the position changed under it
  function dropPendingMove(saidNo) {
    if (pendingMove.value == null)
      return
    pendingMove.value = null
    boardArrows.value = []
    if (showState.value == SHOW_PLAY) {
      wordlist.value = wordlistPlay
      emit("word-list",wordlist.value)
      wordlistTrigger.value++
    }
    if (saidNo) {
      putBoardBack()                  // (the piece is back already; this makes sure of it)
      gazeTrigger.value++             // (EyeGaze Chess: the first set of move buttons again)
      saySomething(true, translatePhrase("Not sent"))
    }
  }

  function sendPendingMove() {
    const oneMove = pendingMove.value
    const arrayIndex = availableMoves.value.indexOf(oneMove)
    dropPendingMove(false)
    if (arrayIndex < 0)
      return
    forceFen.value = oneMove.fen
    processValidMove(arrayIndex)
  }

  // The list of moves is made again whenever Lichess sends the game's state (a draw offer
  // does that too). The same move in the new list goes on waiting; otherwise it's dropped.
  watch(availableMoves, (moves) => {
    const waiting = pendingMove.value
    if (waiting == null)
      return
    const same = moves.find((move) => move.from == waiting.from && move.to == waiting.to && move.promotion == waiting.promotion)
    if (same)
      pendingMove.value = same
    else
      dropPendingMove(false)
  })

  function incrementAppendTrigger() {
    if (blankAppendTrigger.length > 64)
      blankAppendTrigger = ""
    blankAppendTrigger += " "
  }

  function saySomething(sayAsPlayer,moveString) {
    emit('string-to-speak',sayAsPlayer,moveString)
  }

  function formatTime(timeInSeconds) {
    var hoursString = ""
    var minutesString = ""
    var secondsString = ""

    const hours = Math.floor(timeInSeconds / 3600)
    const minutesSeconds = Math.floor(timeInSeconds % 3600)
    const minutes = Math.floor(minutesSeconds / 60)
    const seconds = Math.floor(minutesSeconds % 60)

    if (seconds >= 10)
        secondsString = ":" + seconds
    else
        secondsString = ":0" + seconds
    if (hours > 0) {
      hoursString = hours + ":"
      if (minutes >= 10)
        minutesString = minutes
      else
        minutesString = "0" + minutes
    }
    else {
      hoursString = "";
      if (minutes > 0)
        minutesString = minutes
      else
        minutesString = "";
    }
    return hoursString + minutesString + secondsString
  }

  // "command clock" (Henry, Dec 30, 2026; Lichess's own blind mode has the same): both
  // clocks, the player's first. A player by voice had no way to hear the time left.
  // Whole numbers, in the words a person would use: days and hours in a correspondence
  // game, minutes (with seconds under ten minutes), then seconds alone.
  function timeInWords(totalSeconds) {
    const seconds = Math.max(0, Math.floor(totalSeconds))
    const some = (n, one, many) => n + " " + translateEnglishWords(n == 1 ? one : many).toLowerCase()
    const days = Math.floor(seconds / 86400)
    const hours = Math.floor((seconds % 86400) / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const left = seconds % 60
    if (days > 0)
      return some(days, "day", "days") + (hours > 0 ? " " + some(hours, "hour", "hours") : "")
    if (hours > 0)
      return some(hours, "hour", "hours") + (minutes > 0 ? " " + some(minutes, "minute", "minutes") : "")
    if (minutes >= 10)
      return some(minutes, "minute", "minutes")
    if (minutes > 0)
      return some(minutes, "minute", "minutes") + (left > 0 ? " " + some(left, "second", "seconds") : "")
    return some(left, "second", "seconds")
  }

  function sayClocks() {
    if (playingColorString == "?")
      return                                    // (the game hasn't arrived yet)
    if (playerSecondsLeft == lichessNoTimerValue || opponentSecondsLeft == lichessNoTimerValue) {
      saySomething(true, translateEnglishWords("Not Timed"))
      return
    }
    // the side to move is counting down, a second at a time (timerAmount); the other
    // side's clock stands where Lichess last put it
    const running = gameTimerIsCountingDown && !timerCanStop
    const player = (running && gameTimerAgainstPlayer) ? timerAmount : playerSecondsLeft / 1000
    const opponent = (running && !gameTimerAgainstPlayer) ? timerAmount : opponentSecondsLeft / 1000
    saySomething(true, translateEnglishWords("You") + ": " + timeInWords(player) + ". "
                       + translateEnglishWords("Opponent") + ": " + timeInWords(opponent))
  }

  function updateTimerViews() {
    const playerTimeString = formatTime(Math.floor(playerSecondsLeft / 1000))
    let opponentTimeString = formatTime(Math.floor(opponentSecondsLeft / 1000))
    opponentTimeDisplay.value = opponentTimeString
    playerTimeDisplay.value = playerTimeString
  }

  function startTimer() {
    
    function oneSecondInterval() {
      if (timerCanStop || timerAmount < 0) {
        clearInterval(id)
        return
      }

      if (gameTimerIsCountingDown) {
        timerAmount--
        const timeString = formatTime(timerAmount)
        if (gameTimerAgainstPlayer)
          playerTimeDisplay.value = timeString
        else
          opponentTimeDisplay.value = timeString
      }
    }
    var id = setInterval(oneSecondInterval, 1000)
  }

  function processAvailableMovesResponse(json) {
    
    //console.log("**** available move json",json)
    if (json.hasOwnProperty('error')) {
      explainTourInitialize(null,generateErrorAlertText(json))
      return;
    }

    playKeyword = json["play_keyword"]
    moveNumber = Math.floor(json["move_number"])

    displayFen = json["display_fen"]
    pgn = json["pgn"]
    pgnLast10 = json["pgn_last10"]
   
    var firstMoveNote = ""
    if (moveNumber <= 1)
      firstMoveNote = buildfirstMoveNote()

    if (processingGameFull) {
      forceFen.value = displayFen
      textareaMessage.value = pgnLast10 + "<br>" + firstMoveNote
    }


    opponentMoveCount = Math.floor(json["eng_count"])
    opponentFen = json["eng_fens"]
    opponentSan = json["eng_sans"]
    opponentVerbalSan = json["eng_verbal_sans"]

    playerMoveCount = Math.floor(json["play_count"])

    const playerFens = json["play_fens"].split(",")
    const playerFroms = json["play_froms"].split(",")
    const playerTos = json["play_tos"].split(",")
    playerSans = json["play_sans"].split(",")
    const playerVerbalSans = json["play_verbal_sans"].split("\t")
    const playerPromotions = json["play_promotion"].split(",")

    availableMoves.value = []
    for (var i=0; i < playerMoveCount; i++) {
      const oneMove = { fen : playerFens[i],
                          from : playerFroms[i],
                          to : playerTos[i],
                          san : playerSans[i],
                          verbalSan : playerVerbalSans[i],
                          promotion : playerPromotions[i] }
      availableMoves.value.push(oneMove)
    }

    if (opponentMoveCount > 0)
      processOpponentMove()
  }

  onBeforeUnmount(() => {
    clearTimeout(drawTimer)
    //console.log("**************** Lichess Game unmounted")
    stopWaiting = true
    timerCanStop = true
    
    isDoneWithLichessStream = true

  })

  // Lichess lets a game be aborted only until both players have moved; after
  // that it answers 400 to abort, and the game must be resigned.
  function canAbortGame() {
    return (moveStackChessJS.length < 2)
  }
  // The first button: Abort until both have moved, then Resign; Claim Win when the opponent
  // has gone and the wait is over. Worked out for every state Lichess sends (Dec 31: it was
  // set only when the opponent moved, so a new game said Resign where it meant Abort, and as
  // Black it went on saying Abort after the player's own first move).
  function showResignButton() {
    const label = (opponentIsGone.value && claimWinInSeconds.value == 0) ? translateEnglishWords("Claim Win")
                  : canAbortGame() ? translateEnglishWords("Abort") : translateEnglishWords("Resign")
    if (toolbarElements.value[TOOLBAR_RESIGN].label == label) return
    toolbarElements.value[TOOLBAR_RESIGN].label = label
    toolbarTrigger.value++
  }

  function buildfirstMoveNote() {
    if (noVoiceWords) return ""                // (how to say a move)
    var firstMoveNote1 = ""
    var firstMoveNote2 = ""
    switch (playKeyword) {
    case "no" :
        firstMoveNote1 = translatePhrase("No Play Keyword Required")
        firstMoveNote2 = translatePhrase("Just say e4 or echo 4")
        break;
    case "piece" :
        firstMoveNote1 = translatePhrase("Say piece name even if pawn")
        firstMoveNote2 = translatePhrase("Pawn e4 or Pawn echo 4")
        break;
    default :
        firstMoveNote1 = translatePhrase("Play Keyword Required")
        firstMoveNote2 = translatePhrase("Say 'play e4' or 'play echo 4'")
        break;
    }
    const firstMoveNote3 = translateEnglishWords("Piece Names : rook knight bishop queen king pawn")
    return ("<br>" + firstMoveNote1 + "<br>" + firstMoveNote2 + "<br>" + firstMoveNote3)
  }  
  
  // opponent made a move. display it, say it and animate it
  function processOpponentMove() {
     
    //console.log("IN PROCESS OPPONENT")
    // switch timer to player and update values with latest from lichess.org
    if (playerSecondsLeft != lichessNoTimerValue) {
        gameTimerIsCountingDown = false
        updateTimerViews()
        gameTimerAgainstPlayer = true
        timerAmount = Math.floor(playerSecondsLeft / 1000)
        gameTimerIsCountingDown = true
    }
          
    // button text
    
    showResignButton()

    statusDisplay.value = translateEnglishWords("Make Move")
    var firstMoveNote = ""

    if (moveNumber <= 1) {
      firstMoveNote = buildfirstMoveNote()
    }

    textareaMessage.value = pgnLast10 + "<br>" + firstMoveNote
    opponentMoveToRepeat = opponentVerbalSan
    animateFen.value = [forceFen.value , opponentFen]
    //console.log("************************************ here before SAY SOMETHIG OPPONENT")
    saySomething(false,opponentVerbalSan)
    //console.log("END PROCESS OPPONENT")
  }

  function getAvailableMoves(moveString) {

    var formData = {
      moves : moveString,
      color : playingColorString,
      words : fileWords,
      keyword : playKeyword
    }

    //console.log("getAvailableMoves formdata",formData)
    // worked out on the device
    setTimeout(() => localLichessProcessMoves(formData, processAvailableMovesResponse), 0)
  }

  function processLichessPlayerMoveJson(json) {
    //console.log("**** RESPONSE BACK FROM LICHESS AFTER MOVE",json)

    // WORK - check for error
    if (json.hasOwnProperty('error')) {
      if (json['lichessConnectionEnded'] == true) {
        explainTourInitialize(null,json['error'])
        return
      }
      //console.log("here")
      const errorText = "ERROR while sending move to Lichess -> " + urlSentToLichess + "\n" +
                  "Length " + urlSentToLichess.length + "\n" +
                  "*** You need to back out to the Lichess Menu and bring up 'Open Games List'\n\n" +
                  "*** PLEASE send this message to henry@chessvis.com"
      explainTourInitialize(null,errorText)
      return;
    }

    // let the stream processing handle time or game status updates

  }

  // player made a valid move from the list of valid moves. Send it to Lichess.org
  function processValidMove(index) {
    if (asked.value) closeQuestion()        // (a move made instead of an answer: the question is dropped)
 
    const fileLetters = [ "a", "b", "c", "d", "e", "f", "g", "h"]
    const oneMove = availableMoves.value[index]
    const fenString = oneMove.fen
    const from = oneMove.from
    const to = oneMove.to
    const promotion = oneMove.promotion
    const san = oneMove.san
    
    const moveDots = (playingColorString == "w") ? ". " : "... "
        
    textareaMessage.value = moveNumber + moveDots + san
    availableMoves.value = []    
    
    opponentMoveToRepeat = ""

    const fromRank = 8 - Math.floor(from/8)
    const fromFile = fileLetters[from % 8]
    const toRank = 8 - Math.floor(to/8)
    const toFile = fileLetters[to % 8]
    
    var uci = fromFile + fromRank + toFile + toRank
    if (promotion != "" && promotion != " ")
      uci += promotion

    const formData = {
    }
    urlSentToLichess = "https://lichess.org/api/board/game/" + openGameId + "/move/" + uci
    //console.log("send move to lichess    ",urlSentToLichess)
    //console.log("   uci sent & length -> ",uci,uci.length)
    getLichessData(urlSentToLichess, lichessAccessToken,formData, processLichessPlayerMoveJson) 
}

</script>

<style scoped>

/* Verify Move: "Send Nf3?" with Yes and No, in the text area */
.send-ask {
  text-align : center;
}
.send-question {
  font-size : 1.3em;
  font-weight : 600;
  margin : 4px 0 6px 0;
}
.send-buttons {
  display : flex;
  gap : 12px;
  justify-content : center;
}
.send-button {
  flex : 1 1 0;
  max-width : 220px;
  min-height : 48px;
  font-size : 1.1em;
  margin : 0;
}
/* EyeGaze Chess: Yes and No where the move buttons are, big enough to dwell on.
   Yes is the green of a move button (EyeGazeMoves.vue); No is grey, since red there opens a group. */
.send-gaze {
  display : flex;
  flex-direction : column;
  justify-content : center;
  padding : 0 2%;
}
.send-gaze-question {
  text-align : center;
  font-size : 40px;
  font-weight : 700;
  line-height : 1.2;
  margin-bottom : 10px;
}
.send-gaze-buttons {
  display : flex;
  gap : 2%;
  height : 60%;
}
.send-gaze-button {
  flex : 1 1 0;
  border : none;
  border-radius : 6px;
  font-size : 40px;
  font-weight : 700;
  color : #000;
}
.send-gaze-yes { background : #66b266; }
.send-gaze-no { background : #b8bcc4; }

/* a draw offer on the table, under the messages */
.draw-note {
  margin-top : 4px;
}

/* EyeGaze Chess: the board takes no clicks */
.eg-board {
  pointer-events: none;
}

.name-text {
  display: inline-block;
  width : 48%;
  margin-left : 2%;
  position : relative;
  text-align : left;
}

.time-text {
  display: inline-block;
  width : 48%;
  margin-right : 2%;
  position : relative;
  text-align : right;
}


</style>