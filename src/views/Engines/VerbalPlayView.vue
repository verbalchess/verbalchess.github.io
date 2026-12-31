<template>
  
  <ion-page id="verbalplay-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />

      </div>

      <div v-if="showState == SHOW_MULTIPLE_OPTIONS">
        <MultiOptions :displayArray="multipleOptionsArray"
                        :wordsSpoken="multiOptionsWordsSpoken"
                        :wordsSpokenTrigger="multiOptionsWordsSpokenTrigger"
                        @item-selected="multiOptionsClick"
                        @toolbar-click="multiOptionsToolbarClick" />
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

      <div v-show="showState == SHOW_PLAY" >
        <TopLine :style="styleTopline"  :title="playTitle" :microphoneIsMuted="microphoneIsMuted" 
                      @topline-click="toplineClick"/>
        <div :style="styleMiddle">

          <!-- EyeGaze Chess: the board takes no clicks, so it can be stared at to think;
               the moves are the big buttons beside it (EyeGazeMoves) -->
          <div id="the-board"  :style="styleBoard" :class="{ 'eg-board' : eyeGaze }">
              <CMChessboard :fen="forceFen" :validMoves="eyeGaze ? [] : availableMoves" 
                        :orientation="orientation" 
                        :boardSize="boardSize" 
                        :animateOnePly="animateFen"
                        :animateSequence="animateSequeneOfFens"
                        :pieceSet="pieceSet"
                        :arrows="gazeArrows"
                        @board-move="boardMove" />
          </div>
          <div :style="styleTextArea" :class="{ 'text-dark' : isDark,'text-light' : !isDark }">
                <!-- "End Game?" with a big Yes and No, as the Lichess screen asks "Resign?" (Dec 31).
                     (EyeGaze Chess: they take the place of the move buttons, below) -->
                <div v-if="endAsked && !eyeGaze" class="send-ask" role="group" :aria-label="endQuestion">
                  <div class="send-question" role="status" aria-live="polite">{{ endQuestion }}</div>
                  <div class="send-buttons">
                    <ion-button class="send-button" color="success" data-answer="yes" @click="answerEndGame(true)">{{ yesLabel }}</ion-button>
                    <ion-button class="send-button" color="medium" data-answer="no" @click="answerEndGame(false)">{{ noLabel }}</ion-button>
                  </div>
                </div>
                <div v-else v-html="textareaMessage"></div>
                <div v-if="endNote" class="end-note" role="status" aria-live="polite">{{ endNote }}</div>
                <div v-if="maiaDownloading != null" role="status">{{ maiaDownloadingText }} {{ maiaDownloading }}%</div>
          </div>
          <div v-if="eyeGaze" :style="styleMoves">
            <div v-if="endAsked" class="send-gaze" :style="{ height : gazeHeight + 'px' }" role="group" :aria-label="endQuestion">
              <div class="send-gaze-question" role="status" aria-live="polite">{{ endQuestion }}</div>
              <div class="send-gaze-buttons">
                <button type="button" class="send-gaze-button send-gaze-yes" data-answer="yes" @click="answerEndGame(true)">{{ yesLabel }}</button>
                <button type="button" class="send-gaze-button send-gaze-no" data-answer="no" @click="answerEndGame(false)">{{ noLabel }}</button>
              </div>
            </div>
            <EyeGazeMoves v-show="!endAsked" :moves="gazeMoves" :height="gazeHeight" :trigger="gazeTrigger"
                          @move="(index) => boardMove(index,0,0)" @choosing="gazeChoosing" @hover="gazeHover" />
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

  import CMChessboard from '@/components/CMChessboard.vue'
  import { Chess, validateFen } from 'chess.js'

  import { computed } from "@vue/reactivity"

  import { ref, watch , onMounted, onBeforeUnmount, onUnmounted } from 'vue'
  import ToolBar from '@/components/ToolBar.vue'
  import EyeGazeMoves from '@/components/EyeGazeMoves.vue'
  import { isEyeGaze } from '@/composables/eyegaze.js'
  import MultiOptions from '@/components/MultiOptions.vue'
  import SingleOption from '@/components/SingleOption.vue'

  import { useConnectionStore } from '@/stores/connectionStore';
  import { doStartupCheck } from '@/composables/startupCheck.js'

  import ExplainTour from '@/components/ExplainTour.vue'

  import { buildWordList, parseLichessCommands, parseComputerCommands, parsePlay, 
                    parseGameWordsSaid, processDescribe , processArrowKey }
                    from '@/composables/parsePlay.js'
  import { buildWordListFromChoiceList , matchValue, parseGeneralWordsSaid } from '@/composables/wordlistSupport.js'
  import { buildPieceLocationStrings, getPieceSetName , columnToNumber, 
        buildAvailableMoves, buildVerbalSan} from '@/composables/blindfoldSupport.js'

  import { buildStyleToolbar, buildStyleTopline, availableWidthHeight, buildStyleMiddle,
              calculateChessBoardRect, isScreenPortraitOrientation } from '@/composables/screenSize'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation';

  import { useWindowSizeStore } from '../../stores/windowSizeStore';
  import TopLine from '@/components/TopLine.vue'
  import { generateErrorAlertText } from '../../composables/getData.js'
  import { localUserInfo, localSetOption, localCreateGame, localEngineMove,
           localLoadOpenGame, localTakeBack, localGameEnded } from '@/composables/localGame.js'
  import { ODDS_NONE, ODDS_VALUES, ODDS_LABELS, ODDS_WORDS } from '@/composables/pieceOdds.js'
  import { warmUpStockfish } from '@/composables/stockfishEngine.js'
  import { warmUpMaia, onMaiaProgress, maiaRating } from '@/composables/maiaEngine.js'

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

  const connectionStore = useConnectionStore()
  // nobody says a move when voice is off (touch only, ChessVis, EyeGaze Chess): no Play
  // Keyword line or option, and no "Just say e4"
  const noVoiceWords = IS_CHESSVIS || connectionStore.getUseVoice == "no"

  // once we play, don't start on landing page
  connectionStore.setStartOnLandingPage("no")
  
  var playType = connectionStore.getPlayType
  const fileWords = connectionStore.getFileWords
  const languageInUse = connectionStore.getLanguageInUse

  const singleOptionWordsSpokenTrigger = ref(0)
  const multiOptionsWordsSpokenTrigger = ref(0)
  const explainTourWordsSpokenTrigger = ref(0)

  const textareaMessage = ref("")

  const availableMoves = ref([])
  var chess = new Chess()

  var openGameId = 0
  var moveNumber = 0
  var canTakeBack = false
  var playingAsWhite = 1
  var engineMoveJson = null
  var engineMoveToRepeat = ""
  var playKeywordRequired = "play"

  const playTitle = ref("Unknown")
  //console.log("PLAY TYPE",playType)
  switch (playType) {
    case "continue" :
      // On this device, the game to continue is the one open here; its own id, not the
      // separately kept playComputerGameId, which another screen can reset (Henry, Dec 20:
      // "This game isn't open on this device any more" on Continue Previous Game)
      openGameId = (connectionStore.getEngineOpenGame || {}).gameid || connectionStore.getPlayComputerGameId
      if (openGameId)
        connectionStore.setPlayComputerGameId(openGameId)
      playTitle.value = translatePhrase("Continue Game")
      break
    case "computer" :
      playTitle.value = translatePhrase("Play Computer")
      break
    case "blindfold" :
      playTitle.value = translatePhrase("Play Blindfold")
      break
  }

  const isDark = ref(connectionStore.getDarkmode != "light")
  
  const NO_GAME = 0
  const IN_GAME = 1
  const GAME_ENDED = 2

  var gameState = NO_GAME

  const SHOW_PLAY = 0
  const SHOW_MULTIPLE_OPTIONS = 1
  const SHOW_SINGLE_OPTION = 2
  const SHOW_EXPLAINTOUR = 3

  const showState = ref(SHOW_PLAY)
  var singleOptionForEndGame = false
  var explainForState = SHOW_PLAY
  var explainForStateWordList = ""

  const TOOLBAR_START_GAME = 0
  const TOOLBAR_TAKEBACK_OPTIONS = 1
  const TOOLBAR_REPLAY_REVIEW = 2
  const TOOLBAR_BLINDFOLD_REVEAL = 3
  const TOOLBAR_BLINDFOLD_EXPLAIN = 4
  const TOOLBAR_COMPUTER_EXPLAIN = 3
  const TOOLBAR_EYEGAZE_UNDO = 20       // (after Explain, which EyeGaze Chess's toolbar leaves out)

  const toolbarBlindElements = [
    { index : TOOLBAR_START_GAME, label : translateEnglishWords("Start Game") ,disabled : false},
    { index : TOOLBAR_TAKEBACK_OPTIONS, label : translateEnglishWords("Options") ,disabled : false},
    { index : TOOLBAR_REPLAY_REVIEW, label : translateEnglishWords("Review") ,disabled : true},
    { index : TOOLBAR_BLINDFOLD_REVEAL, label : translateEnglishWords("Reveal") ,disabled : true},
    { index : TOOLBAR_BLINDFOLD_EXPLAIN, label : translateEnglishWords("Explain") ,disabled : false},
  ]

   const toolbarComputerElements = [
    { index : TOOLBAR_START_GAME, label : translateEnglishWords("Start Game") ,disabled : false},
    { index : TOOLBAR_TAKEBACK_OPTIONS, label : translateEnglishWords("Options") ,disabled : false},
    { index : TOOLBAR_REPLAY_REVIEW, label : translateEnglishWords("Replay") ,disabled : true},
    { index : TOOLBAR_COMPUTER_EXPLAIN, label : translateEnglishWords("Explain") ,disabled : false},
  ]

  // EyeGaze Chess (composables/eyegaze.js): the legal moves as big buttons (EyeGazeMoves).
  // Green plays its move; red opens a smaller set, and Undo on the toolbar goes back to
  // the first set.
  const eyeGaze = isEyeGaze()
  const gazeMoves = computed(() => availableMoves.value.map((move, arrayIndex) => ({ ...move.chessJS, arrayIndex })))
  const gazeTrigger = ref(0)
  // the move of the button being looked at, as a yellow arrow on the board (EyeGazeMoves
  // "hover"). Not in Play Blindfold, where the pieces are hidden or changed.
  const gazeArrows = ref([])
  function gazeHover(move) {
    gazeArrows.value = (move && pieceSet.value == "regular") ? [ move.from + "-" + move.to + "-yellow" ] : []
  }
  const gazeHeight = ref(400)
  const styleMoves = ref({ position : "absolute", top : "0px", left : "0px", width : "0px", height : "0px" })
  if (eyeGaze)
    toolbarComputerElements.push({ index : TOOLBAR_EYEGAZE_UNDO, label : translateEnglishWords("Undo"), disabled : true })
  function gazeChoosing(open) {
    const undo = toolbarElements.value.find((element) => element.index == TOOLBAR_EYEGAZE_UNDO)
    if (undo)
      undo.disabled = !open
    toolbarTrigger.value++
  }

  const toolbarElements = ref((playType == "blindfold") ? toolbarBlindElements : toolbarComputerElements)
  // continuing a game: Start Game and Options don't apply, and the game's own
  // buttons are set once it's loaded (processOpenGameJsonResponse)
  if (playType == "continue")
    for (const element of [toolbarComputerElements, toolbarBlindElements])
      element[TOOLBAR_START_GAME].disabled = element[TOOLBAR_TAKEBACK_OPTIONS].disabled = true

  const toolbarTrigger = ref(0)
  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted",microphoneIsMuted.value)

  const microphoneTrigger = ref(0)

  const explainTourWordsSpoken = ref("")
  const explainTourScreen = ref("")

  const multiOptionsWordsSpoken = ref("")

  const singleOptionWordsSpoken = ref("")

  const wordlistPlay = buildWordList("computer",languageInUse)
  const wordlistExplain = "command done scroll up down"
  const wordlistTrigger = ref(0)
  const wordlist = ref(wordlistPlay)
  emit("word-list",wordlist.value)

  const explainTitle = ref("Title")
  const explainMessage = ref("Message")
    
  const INITIAL_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"

  const TEXTAREA_FONTSIZE = 16
  const GAZE_FONTSIZE = 22              // EyeGaze Chess: the messages, read from further away

  const windowSizeStore = useWindowSizeStore()
  const windowSizeRef = ref({ width : windowSizeStore.getWindowSize['width'],
                        height : windowSizeStore.getWindowSize['height'] })
  const boardSize = ref(100)
  var blankAppendTrigger = ""

  const initialFen = ref(INITIAL_FEN)
  const forceFen = ref(INITIAL_FEN)
  var fenOfCurrentBoard = INITIAL_FEN
  var gameStartFen = INITIAL_FEN       // differs with piece odds (standalone)

  const animateFen = ref([])
  const animateSequeneOfFens = ref([])
  const pieceSet = ref("regular")

  var fenAfterLastEngineMove = ""

  var playingWhite = 1
  var orientation = ref("white")

  var playerSans = []

  var scrollCounter = 0
  const scrollTrigger = ref(0)
  const explainScrollTrigger = ref(0)

  // move replay

  var moveHistorySans = []
  var moveHistoryFens = []
  var replayHistorySans = []
  var replayHistoryFens = []
  var fenBeforeReplay = ""
  var firstReplayMoveNumber = 1
  var startOfOpenGame = false

  var blindnessLevel = 0
  var isRevealed = false

  // OPTIONS

  // the engines run on the device; piece odds is the last option
  const blindnessHeadings = ["Blindness Difficulty","Engine for Opponent Moves", "Engine Strength", "Color You Play", "Play Keyword Required ?", "Piece Odds"]
  const blindnessHeadingWords = ["blindness difficulty blind","engine for opponent moves","engine strength skill","color","play","piece odds"]
  const blindnessVarnames = ["blindness", "engine", "skill", "color", "play_keyword", "odds"]

  const computerHeadings = ["Engine for Opponent Moves", "Engine Strength", "Color You Play", "Play Keyword Required ?", "Piece Odds"]
  const computerHeadingWords = ["engine for opponent moves","engine strength skill","color","play","piece odds"]
  const computerVarnames = ["engine", "skill", "color", "play_keyword", "odds"]

  // the option lists for the play type ("continue" becomes "computer" or
  // "blindfold" once the game is loaded: see processOpenGameJsonResponse)
  var useOptionHeadings, useOptionHeadingWords, useOptionVarnames
  function setOptionLists() {
    useOptionHeadings = (playType == "computer") ? computerHeadings : blindnessHeadings
    useOptionHeadingWords = (playType == "computer") ? computerHeadingWords : blindnessHeadingWords
    useOptionVarnames = (playType == "computer") ? computerVarnames : blindnessVarnames
  }
  setOptionLists()
  const useOptionValueStrings = []
  
  const blindnessChoiceStrings = ["Regular Pieces","One Color Pieces","Two Color Discs","One Color Disc","Empty Board"]
  const blindnessChoiceWords = ["regular pieces piece","one color pieces piece","two color discs disc","one color discs disc","empty board"]
  const blindnessChoiceValues = [ 1, 2, 3, 4, 5 ]
  var blindnessCurrentValue = 1
  var blindnessCurrentValueString = blindnessChoiceStrings[0]

  const colorChoiceStrings = ["Play as White", "Play as Black"]
  const colorChoiceWords = ["play as white", "play as black"]
  const colorChoiceValues = [ 1, 0 ]
  var colorCurrentValue = 1
  var colorCurrentValueString = colorChoiceStrings[0]

  // Stockfish, and Maia (plays like a person; composables/maiaEngine.js)
  const maiaOnDevice = true                     // Maia on the device (public from 4.0)
  const engineChoiceStrings = maiaOnDevice ? [ "1 : Stockfish", "2 : Maia - Tuned to Lichess Ratings" ] : [ "1 : Stockfish" ]
  const engineChoiceWords = maiaOnDevice ? [ "one", "two maia" ] : [ "one" ]
  const engineChoiceValues = maiaOnDevice ? [ "stockfish", "maia" ] : [ "stockfish" ]
  warmUpStockfish()     // load the engine now, so the first move doesn't wait for it
  var engineCurrentValue = "komodo"
  var engineCurrentValueString = engineChoiceStrings[0]

  const playKeywordChoiceStrings =["Play Keyword Required","Piece Name Required - Including Pawn","No Play Keyword Required"]
  const playKeywordChoiceWords = ["play", "piece", "no"]
  const playKeywordChoiceValues = ["play", "piece", "no"]
  var playKeywordCurrentValue = "no"
  var playKeywordCurrentValueString = playKeywordChoiceStrings[2]

  // the engine gives a piece (composables/pieceOdds.js)
  var oddsCurrentValue = ODDS_NONE
  var oddsCurrentValueString = ODDS_LABELS[0]

  // standalone has only Stockfish: its rating at each level (the server list's SFish column)
  const STOCKFISH_RATINGS = [1350,1430,1510,1590,1670,1750,1830,1910,1990,2070,
                             2150,2230,2310,2390,2470,2550,2630,2710,2790,2870]
  // with Maia (preview), its rating too, as the server list
  const standaloneSkillChoiceStrings = maiaOnDevice ?
          STOCKFISH_RATINGS.map((rating, skill) => "Skill " + skill + " - Stockfish (" + rating + "), Maia (" + maiaRating(skill) + ")")
                           .concat(["Skill 20 - Stockfish (Maximum), Maia (" + maiaRating(20) + ")"]) :
          STOCKFISH_RATINGS.map((rating, skill) => "Skill " + skill + " - Stockfish (" + rating + ")")
                           .concat(["Skill 20 - Stockfish (Maximum)"])
  const skillChoiceStrings = standaloneSkillChoiceStrings
  const skillChoiceWords = ["skill zero","skill one","skill two","skill three","skill four","skill five","skill six","skill seven",
                              "skill eight","skill nine","skill ten","skill eleven","skill twelve","skill thirteen","skill fourteen",
                              "skill fifteen","skill sixteen","skill seventeen","skill eighteen","skill nineteen","skill twenty maximum"]
  const skillChoiceValues = [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20]
  var skillCurrentValue = 0
  var skillCurrentValueString = skillChoiceStrings[0]

  var optionDisplay = []
  var optionDisplayWords = []
  var optionValue = []
  var optionCurrent = []
  var optionValueStrings = []

  const multipleOptionsArray = ref([])
  const singleOptionHeading = ref("")
  const singleOptionArray = ref([])
  var singleOptionDisplayWordsArray = []
  var useSingleOptionDisplayWords = ""
  var singleOptionServerField = ""
  const singleOptionSelected = ref("")

  // end OPTIONS

  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))

  const styleBoard = ref({
    position : "absolute",
    top : "0px",
    left : "0px",
    width: "0px",
    height : "0px"
  })

  const styleTextArea = ref({
    position : "absolute",
    "overflow-y" : "scroll",
    top : "0px",
    left : "0px",
    width: "0px",
    height : "0px",
    "font-size" : (eyeGaze ? GAZE_FONTSIZE : TEXTAREA_FONTSIZE) + "px",
    "text-align" : "center",
    "line-height" : "1.2em"
  })

  doStartupCheck(false,afterStartupCallbackRoutine)

  function afterStartupCallbackRoutine(stuffChanged) {

    updateWidthHeights()
    if (openGameId == 0)
       saySomething(true,translatePhrase("Shall we play a game?"))
    if (openGameId > 0)
      getOpenGame()
    else
      getUserInfo()
  }

  function updateStyleObjects(boundaries) {

    //console.log("boundaries",boundaries)
    boardSize.value = boundaries['board'].height

    styleBoard.value.height = boundaries['board'].height + "px"
    styleBoard.value.width = boundaries['board'].width + "px"
    styleBoard.value.top = boundaries['board'].top + "px"
    styleBoard.value.left = boundaries['board'].left + "px"

    styleTextArea.value.height = boundaries['textArea'].height + "px"
    styleTextArea.value.width = boundaries['textArea'].width + "px"
    styleTextArea.value.top = boundaries['textArea'].top + "px"
    styleTextArea.value.left = boundaries['textArea'].left + "px"

    //console.log("**** boardsize ",boardSize.value,styleTextArea.value,styleBoard.value)
  }

  function updateWidthHeights() {

    const availableSpace = availableWidthHeight()
    const isPortrait = isScreenPortraitOrientation(availableSpace)

    styleToolbar.value = buildStyleToolbar(availableSpace)
    styleTopline.value = buildStyleTopline(availableSpace)
    styleMiddle.value = buildStyleMiddle(availableSpace)

    const boundaries = eyeGaze ? calculateEyeGazeWidthHeights(availableSpace, isPortrait) :
                       (isPortrait) ? calculatePortraitWidthHeights(availableSpace) :
                                      calculateLandscapeWidthHeights(availableSpace)
    
    updateStyleObjects(boundaries)
    if (eyeGaze) {
      gazeHeight.value = boundaries.moves.height
      styleMoves.value = { position : "absolute", top : boundaries.moves.top + "px", left : boundaries.moves.left + "px",
                           width : boundaries.moves.width + "px", height : boundaries.moves.height + "px" }
    }
}

// EyeGaze Chess: on a monitor the board has the left half, with the messages and then the
// move buttons on the right. On an upright screen the board is on top, at most 45% of the
// height, with the messages and the buttons under it.
function calculateEyeGazeWidthHeights(availableSpace, isPortrait) {
  const indent = availableSpace.leftRightIndent
  const middleHeight = availableSpace.height - availableSpace.topIndent - 56
  const lines = Math.ceil(GAZE_FONTSIZE * 1.2 * 4)    // room for four lines of messages
  if (isPortrait) {
    const size = Math.floor(Math.min(availableSpace.width, middleHeight * 0.45) / 8) * 8
    const under = size + 6
    return {
      board : { width : size, height : size, left : indent + (availableSpace.width - size) / 2, top : 0 },
      textArea : { width : availableSpace.width, height : lines, left : indent, top : under },
      moves : { width : availableSpace.width, height : middleHeight - under - lines, left : indent, top : under + lines }
    }
  }
  const size = Math.floor(Math.min(availableSpace.width * 0.5, middleHeight) / 8) * 8
  const left = indent + size + 10
  const width = availableSpace.width - size - 10
  return {
    board : { width : size, height : size, left : indent, top : 0 },
    textArea : { width : width, height : lines, left : left, top : 0 },
    moves : { width : width, height : middleHeight - lines, left : left, top : lines }
  }
}

function calculatePortraitWidthHeights(availableSpace) {
  //console.log("available space ",availableSpace)

  const spaceForHeight = (showState.value == SHOW_PLAY) ?
                availableSpace.height - TEXTAREA_FONTSIZE * 7 * 1.2 :
                availableSpace.height /2
  // reserve space for the instruction lines
  const availableSpaceForBoard = { width : availableSpace.width ,
              height : spaceForHeight - availableSpace.topIndent - 56,
              isPortrait : true }

  const boardDimensions = calculateChessBoardRect(availableSpaceForBoard,1.0)

  const boardHeight = boardDimensions.height
  const boardWidth = boardDimensions.width
  const boardPositionTop = boardDimensions.y
  const boardPositionLeft = boardDimensions.x + availableSpace.leftRightIndent

  const textAreaPositionTop = boardPositionTop + boardHeight
  const textAreaPositionLeft = availableSpace.leftRightIndent
  const textAreaHeight = availableSpace.height - textAreaPositionTop
  const textAreaWidth = availableSpace.width - availableSpace.leftRightIndent * 2

  const result = { 
    board : {
      width : boardWidth,
      height : boardHeight,
      left : boardPositionLeft,
      top : boardPositionTop
    },
    textArea : {
      width : textAreaWidth,
      height : textAreaHeight,
      left : textAreaPositionLeft,
      top : textAreaPositionTop
    }
  }
  //console.log("board and movelist dimensions",result)
  return (result)
}

function calculateLandscapeWidthHeights(availableSpace) {

  //console.log("available space ",availableSpace)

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

  const textAreaPositionTop = 0
  const textAreaPositionLeft = boardPositionLeft + boardWidth + availableSpace.leftRightIndent
  const textAreaHeight = availableSpace.height
  const textAreaWidth = availableSpace.width - textAreaPositionLeft

  const result = { board : {
      width : boardWidth,
      height : boardHeight,
      left : boardPositionLeft,
      top : boardPositionTop
    },
    textArea : {
      width : textAreaWidth,
      height : textAreaHeight,
      left : textAreaPositionLeft,
      top : textAreaPositionTop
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
        const describeString = processArrowKey("left",fileWords,fenOfCurrentBoard)
        saySomething(true,describeString)
      }
      else
      if (keyState.ArrowRight) {
        const describeString = processArrowKey("right",fileWords,fenOfCurrentBoard)
        saySomething(true,describeString)
      }
      else
      if (keyState.ArrowUp) {
        const describeString = processArrowKey("up",fileWords,fenOfCurrentBoard)
        saySomething(true,describeString)
      }
      else
      if (keyState.ArrowDown) {
        const describeString = processArrowKey("down",fileWords,fenOfCurrentBoard)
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
  
  // Maia's first download (about 35 MB): how far it's got
  const maiaDownloading = ref(null)
  const maiaDownloadingText = translatePhrase("Downloading Maia, the first time only")
  const stopMaiaProgress = onMaiaProgress((fraction) => {
    maiaDownloading.value = (fraction < 1) ? Math.floor(fraction * 100) : null
  })

  onUnmounted(() => {
    window.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('keyup', handleKeyUp);
    stopMaiaProgress()
  })

  function incrementAppendTrigger() {
    if (blankAppendTrigger.length > 64)
      blankAppendTrigger = ""
    blankAppendTrigger += " "
  }

  function saySomething(sayAsPlayer,moveString) {
    emit('string-to-speak',sayAsPlayer,moveString)
  }

  function toplineClick(whatClicked) {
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

  function explainTourInitialize(screenPage,errorText) {
    // save which page called for an explanation
    explainForState = showState.value
    explainForStateWordList = wordlist.value

    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = (errorText == null) ? screenPage : ("ERROR:" + errorText);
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
      case "explain" :
        explainTourInitialize("options_multiple",null)
        break
      case "done" :
        // restore to who ever wanted an explanation
        showState.value = explainForState
        wordlist.value = explainForStateWordList
        emit("word-list",wordlist.value)
        wordlistTrigger.value++
        break
    }
  }

  // END Explain Tour Routines

  function repeatEngineMove() {
    if (engineMoveToRepeat == "")
      saySomething(false,translatePhrase("no engine move to repeat"))
    else
      saySomething(false,engineMoveToRepeat)
  }

 

  function multiOptionsClick(index) {
    const oneOption = multipleOptionsArray.value[index]
    singleOptionHeading.value = oneOption.heading
    singleOptionArray.value = []
    singleOptionDisplayWordsArray = []
    for (var i=0; i < oneOption.displayWords.length; i++) {
      singleOptionDisplayWordsArray.push(oneOption.displayWords[i])
      const oneDisplay = {
            index : i,
            name : translateEnglishWords(oneOption.display[i]),
            words : oneOption.displayWords[i],
            id : oneOption.values[i],
            radio : "" + oneOption.values[i]
      }
      singleOptionArray.value.push(oneDisplay)
    }
    singleOptionSelected.value = "" + oneOption.current
    singleOptionServerField = oneOption.varname
    useSingleOptionDisplayWords = buildWordListFromChoiceList(singleOptionDisplayWordsArray)

    singleOptionForEndGame = false
    wordlist.value = useSingleOptionDisplayWords
    emit("word-list",wordlist.value)
    wordlistTrigger.value++
    showState.value = SHOW_SINGLE_OPTION
  }

  function multiOptionsToolbarClick(selected) {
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
        explainTourInitialize("options_multiple",null)
        break
      case "done" :
        getUserInfo()
        switchToPlay()
        break
    }
  }

  function singleOptionClick(index) {
    const databaseValue = singleOptionArray.value[index].radio
    singleOptionSelected.value = singleOptionArray.value[index].radio
    if (singleOptionForEndGame == false) {
      setOption(singleOptionServerField,databaseValue)
    }
  }

  function singleOptionToolbarClick(selected) {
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
        if (singleOptionForEndGame) {
          if (singleOptionSelected.value == "0") {
            //console.log("**** END GAME")
            setEndGame()
          }
          else {
            //console.log("**** NO END GAME")
          }
          switchToPlay()
        }
        else
          buildMultipleOptionsDisplay()
        break
    }
  }

  // The engine's move shows 2.5 seconds after the player's move was sent: the time
  // the engine took (scoring the move, thinking, a server round trip) counts toward
  // it, so a slow reply isn't kept waiting another 2.5 seconds
  const ENGINE_REPLY_WAIT_MS = 2500
  let engineMoveAskedAt = 0

  function runDelayAfterReceiveEngineMove() {

    let timerSleepAmount = Math.max(0, ENGINE_REPLY_WAIT_MS - (Date.now() - engineMoveAskedAt))

    function oneInterval() {
      clearInterval(id)
      // toolbarElements.value[TOOLBAR_TAKEBACK].disabled = true
      // toolbarTrigger.value++

      applyEngineMove()
    }
    var id = setInterval(oneInterval, timerSleepAmount)
  }

  function getAvailableMoves(fen) {
    var fenPieces = fen.split(" ")
    fenPieces[5] = 1
    const fenFixed = fenPieces.join(" ")
    chess.load(fenFixed)
    const moves = chess.moves({ verbose: true })
    availableMoves.value = buildAvailableMoves(moves,false)
  }

  function boardMove(arrayIndex,from,to) {
    const oneMove = availableMoves.value[arrayIndex]
    closeEndQuestion()                     // (a move made instead of an answer: the question is dropped)
    endNote.value = ""
    forceFen.value = oneMove.fen
    fenOfCurrentBoard = oneMove.fen
    
    const speakString = buildVerbalSan(oneMove.chessJS,fileWords)
    //console.log("SPEAK STRING",speakString)
    saySomething(true,speakString)
    // the player mates the engine (Play Computer or Blindfold): kings and queens, as ChessVis
    if (oneMove.san.includes("#"))
      showConfetti(true)

    moveHistoryFens.push(oneMove.fen)
    moveHistorySans.push(oneMove.san)

    let replayString = buildReplayHistory()
    textareaMessage.value = "Your Move: " + oneMove.san + "<br>" + replayString

    canTakeBack = true
    toolbarElements.value[TOOLBAR_TAKEBACK_OPTIONS].disabled = false
    toolbarTrigger.value++

    getEngineMove(oneMove.fen,oneMove.from,oneMove.to,oneMove.promotion,oneMove.san)
  }

  function switchToPlay() {
    showState.value = SHOW_PLAY
    wordlist.value = wordlistPlay
    emit("word-list",wordlist.value)
    wordlistTrigger.value++
    toolbarTrigger.value++
  }
 
  function toolbarClick(arrayIndex) {
    var useIndex = arrayIndex
    // handle the different locations of the Explain button for computer & blindfold
    if ((playType == "blindfold" || blindnessLevel >= 2) && useIndex == TOOLBAR_BLINDFOLD_EXPLAIN)
      useIndex = 10
    else
    if ((playType == "computer" || blindnessLevel < 2) && useIndex == TOOLBAR_COMPUTER_EXPLAIN)
      useIndex = 10

    switch (useIndex) {
      case TOOLBAR_EYEGAZE_UNDO :
        gazeTrigger.value++             // (the first set of buttons again)
        break
      case TOOLBAR_START_GAME :
        if (gameState == GAME_ENDED)
          processWords("command new game")
        else
        if (gameState == NO_GAME)
          processWords("command start game")
        else
          processWords("command end game")
        break
      case TOOLBAR_TAKEBACK_OPTIONS :
        //console.log("process takeback")
        if (gameState == IN_GAME)
          processWords("command take back")
        else
          processWords("command options")
        break
      case TOOLBAR_REPLAY_REVIEW :
        //console.log("replay",gameState)
        if (gameState == IN_GAME)
          processWords("command replay")
        else
          processWords("command review")
        break
      case TOOLBAR_BLINDFOLD_REVEAL :
        processWords("command reveal");
        break
      case 10 :
        processWords("command explain")
        break;
    }
  }

  // "End Game?": asked on the play screen with a big Yes and a big No, and said aloud. Yes or
  // No acts at once ("command yes", "command no", or a press), and the player is told which it
  // was. (Until Dec 31 it was a list with No chosen and a Done to press, as "Resign?" was on
  // the Lichess screen: Done with No still chosen did nothing and said nothing.)
  const endAsked = ref(false)
  const endNote = ref("")                  // what became of the question, for a screen reader too
  const endQuestion = translatePhrase("End Game?")
  const yesLabel = translateEnglishWords("Yes")
  const noLabel = translateEnglishWords("No")
  function verifyEndGame() {
    endAsked.value = true
    endNote.value = ""
    saySomething(true, endQuestion + (noVoiceWords ? "" : " " + translateEnglishWords("command yes") + ", " + translateEnglishWords("command no")))
    wordlist.value = wordlistPlay + " yes no"
    emit("word-list",wordlist.value)
    wordlistTrigger.value++
  }
  // no longer asked: answered, a move was made instead, or the game ended by itself
  function closeEndQuestion() {
    if (!endAsked.value)
      return
    endAsked.value = false
    if (showState.value == SHOW_PLAY) {
      wordlist.value = wordlistPlay
      emit("word-list",wordlist.value)
      wordlistTrigger.value++
    }
  }
  function answerEndGame(saidYes) {
    if (!endAsked.value)
      return
    closeEndQuestion()
    if (saidYes && gameState == IN_GAME) {
      saySomething(true, translatePhrase("Ending the game"))
      setEndGame()
    }
    else {
      endNote.value = translatePhrase("Not ended. The game goes on.")
      saySomething(true, endNote.value)
    }
  }

  function processWordsForPlay(text) {
    // "End Game?" is waiting for an answer: "command yes", "command no". Anything else is
    // taken as usual, so a move can be said instead.
    if (endAsked.value) {
      const words = text.split(" ")
      const command = words.indexOf("command")
      if (command >= 0 && words.includes("yes", command + 1)) { answerEndGame(true); return }
      if (command >= 0 && words.includes("no", command + 1)) { answerEndGame(false); return }
    }
    const returnArray = parseGameWordsSaid(text,gameState == IN_GAME,false,availableMoves,
                    playKeywordRequired)
    //console.log("raw speech text",text)
    //console.log("command found",returnArray)

    switch (returnArray[0]) {
      case "ambiguous" :
        textareaMessage.value = returnArray[1]
        saySomething(true,returnArray[2])
        break;
      case "play" :
        if (showState.value == SHOW_PLAY) {
          const arrayIndex = returnArray[1]
          boardMove(arrayIndex,0,0)
        }
        break
      case "describe" :
        const describeString = processDescribe(returnArray[1],returnArray[2],returnArray[3],returnArray[4], 
                returnArray[5],returnArray[6],fileWords,fenOfCurrentBoard)
        saySomething(true,describeString)
        break
      case "command" :
        switch (returnArray[1]) {
          case "start game" :
            if (gameState == NO_GAME)
              createNewGame()
            break
          case "end game" :
            if (gameState == IN_GAME)
              verifyEndGame()
            break
          case "new game" :
            //console.log("***** gamestate in New game",gameState)
            if (gameState == GAME_ENDED || gameState == NO_GAME) 
               createNewGame()
            break
          case "takeback" :
            //console.log("********** TAKEBACK ",gameState,toolbarElements.value[TOOLBAR_TAKEBACK].disabled)
            if (gameState == IN_GAME && canTakeBack) {
              //console.log("*************** DID TAKEBACK")
              // did take back. reset to before last player move

              canTakeBack = false
              toolbarElements.value[TOOLBAR_TAKEBACK_OPTIONS].disabled = true
              toolbarTrigger.value++

              getMoveTakeBack()
            }
            break  
          case "reveal" :
          case "revert" :
            if (gameState == IN_GAME && blindnessLevel >= 2) {
              isRevealed = !isRevealed
              setPieces((isRevealed) ? 0 : blindnessLevel)
              //forceFen.value += " "
              toolbarElements.value[TOOLBAR_BLINDFOLD_REVEAL].label = (isRevealed) ? translateEnglishWords("Revert") : 
                                    translateEnglishWords("Reveal")
              toolbarTrigger.value++
            }
            break
          case "replay" :
            //console.log("replay command")
            if (gameState == IN_GAME) {
              buildReplayHistory()
              incrementAppendTrigger()
              forceFen.value = moveHistoryFens[0]
              animateSequeneOfFens.value = [moveHistoryFens[0]]
              for (var i=0; i < moveHistoryFens.length; i++)
                animateSequeneOfFens.value.push(moveHistoryFens[i])
            }
            break;
          case "review" :
            if (gameState != IN_GAME && moveHistorySans.length > 0) {
              connectionStore.setReviewGameId(openGameId + ",/verbalplay")
              emit("where-next","/gamereview")
            }
            break
          case "repeat" :
            repeatEngineMove()
            break
          case "options" :
            if (showState.value == SHOW_PLAY)
              buildMultipleOptionsDisplay()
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
            emit("where-next","/enginemenu")
            break;
        }
        break
    }
  }

  function processWords(text) {
    //console.log("text and state",showState.value)
    switch (showState.value) {
      case SHOW_EXPLAINTOUR :
        explainTourWordsSpoken.value = text
        explainTourWordsSpokenTrigger.value++
        break
      case SHOW_MULTIPLE_OPTIONS :
        multiOptionsWordsSpoken.value = text
        multiOptionsWordsSpokenTrigger.value++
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
    
  function buildReplayHistory() {
    var isWhiteMove = true
    var replayString = ""
    var firstIndex = 0
    var moveCounter = 0
    replayHistorySans = []
    replayHistoryFens = []
    firstReplayMoveNumber = 1
    fenBeforeReplay = gameStartFen
    
    if (moveHistorySans.length > 10) {
        if (moveHistorySans.length % 2 == 1) {
            firstIndex = moveHistorySans.length - 11
            firstReplayMoveNumber = firstIndex / 2 + 1
        }
        else {
            firstIndex = moveHistorySans.length - 10
            firstReplayMoveNumber = firstIndex / 2 + 1
        }
    }
    
    if (firstIndex > 0) {
        fenBeforeReplay = moveHistoryFens[firstIndex-1]
    }
    replayHistoryFens.push(fenBeforeReplay)
    moveCounter = firstReplayMoveNumber
    for (var i = firstIndex; i < moveHistorySans.length; i++) {
        if (isWhiteMove) {
            if (i != firstIndex) {
                replayString += " "
            }
            replayString += String(moveCounter) + "."
            moveCounter += 1
        }
        replayString += " " + moveHistorySans[i]
        replayHistoryFens.push(moveHistoryFens[i])
        replayHistorySans.push(moveHistorySans[i])
        
        isWhiteMove = !isWhiteMove
    }
    return (replayString)
  }
  
  function buildFirstMoveNote() {
    if (noVoiceWords) return ""                // (how to say a move)

    var firstMoveNote1 = ""
    var firstMoveNote2 = ""
    switch (playKeywordRequired) {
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

  function applyEngineMove() {
    var engineVerbalSan = ""
    var engineChessJS = null
    var engineSan = ""
    var engineFen = engineMoveJson['engine_fen']

    // the player's move ended the game: checkmate, stalemate or a draw
    if (handleGameOver(fenOfCurrentBoard, false))
      return
    if (engineFen == "")
      return

    // load the last player move, then get the possible engine moves against that
    //          find the move the engine made and use it's "move" record

    chess.load(fenOfCurrentBoard)
    const moves = chess.moves({ verbose: true })

    const engineFenParts = engineFen.split(" ")
    for (var i=0; i < moves.length; i++) {
      const fenParts = moves[i].after.split(" ")
      if (engineFenParts[0] == fenParts[0]) {
        engineChessJS = moves[i]
        break
      }
    }

    engineVerbalSan = buildVerbalSan(engineChessJS,fileWords)
    engineFen = moves[i].after
    engineSan = moves[i].san

    var firstMoveNote = ""
    if (startOfOpenGame || moveHistorySans.length == 0) {
       firstMoveNote = buildFirstMoveNote()
    }
    startOfOpenGame = false

    //console.log("in apply ",moveHistorySans.length, playKeywordRequired, firstMoveNote)
    animateFen.value = [forceFen.value , engineFen]
    
    saySomething(false,engineVerbalSan)
    engineMoveToRepeat = engineVerbalSan
    // fenAfterLastEngineMove = engineFen
    // fenOfCurrentBoard = engineFen

    moveHistorySans.push(engineSan)
    moveHistoryFens.push(engineFen)

    let replayString = buildReplayHistory()
    textareaMessage.value = (playingAsWhite == 1) ? translatePhrase("Black's Move") :
                                   translatePhrase("White's Move")
    textareaMessage.value += ": "
    textareaMessage.value += engineSan + "<br>" + replayString + "<br>" + firstMoveNote 
  
    // else {
    //   engineMoveToRepeat = ""
    //   let replayString = buildReplayHistory()

    //   textareaMessage.value = translatePhrase("Make Move") + "<br><br>" + replayString + "<br><br>" + firstMoveNote 
    // }

    fenOfCurrentBoard = engineFen
    getAvailableMoves(engineFen)

    toolbarElements.value[TOOLBAR_REPLAY_REVIEW].disabled = moveHistoryFens.length == 0
    toolbarTrigger.value++

    // the engine's move ended the game
    handleGameOver(engineFen, true)
  }

  // If the game is over in `fen` (the position after the player's move, or after the
  // engine's: engineMoved), says how it ended, shows the board (blindfold), and ends
  // the game, so it isn't offered to be continued (the device's games go to Game
  // History). As ChessVis's BlindfoldPlayView handleGameOver. True if it was over.
  function handleGameOver(fen, engineMoved) {
    const position = new Chess(fen)
    // (a position from a FEN has no history: repetitions are counted from the game's)
    const key = (f) => f.split(" ").slice(0, 4).join(" ")
    const repeated = [gameStartFen, ...moveHistoryFens].filter((f) => key(f) == key(fen)).length >= 3
    if (!position.isGameOver() && !repeated)
      return false

    let result = ""
    if (position.isCheckmate())
      result = engineMoved ? translatePhrase("You Got Checkmated") : translatePhrase("You Checkmated") + "!"
    else
    if (position.isStalemate())
      result = translatePhrase("Stalemate")
    else
      result = translatePhrase("Draw") + ": " +
               (repeated ? translatePhrase("the same position three times") :
                position.isInsufficientMaterial() ? translatePhrase("not enough pieces to checkmate") :
                translatePhrase("fifty moves without a capture or a pawn move"))

    // after the move (its own line is already there, and said first)
    closeEndQuestion()                     // (the game ended by itself while "End Game?" was up)
    textareaMessage.value += "<br><b>" + result + "</b>"
    saySomething(false, result)

    if (blindnessLevel >= 2 && !isRevealed) {
      isRevealed = true
      setPieces(0)
    }

    availableMoves.value = []
    setEndGame()
    return true
  }

  function processOpenGameJsonResponse (json) {
    //console.log(" in open game callback",json)
    if (json.hasOwnProperty('error')) {
      // no open game on this device after all, which isn't a bug to report
      connectionStore.setPlayComputerGameId("0")
      explainTourInitialize(null, translatePhrase("That game is no longer open on this device. Start a new one."))
      return
    }

    blindnessLevel = Math.floor(json["level"])
    setPieces(blindnessLevel) 

    // A continued game is a computer game (level 0) or a blindfold one: from
    // here on the screen behaves as that kind (its options, a new game, the
    // toolbar), and loads the player's options for when this game ends.
    if (playType == "continue") {
      playType = (blindnessLevel >= 1) ? "blindfold" : "computer"
      setOptionLists()
      getUserInfo()
    }

    playingAsWhite = json["white"]
    orientation.value = (playingAsWhite == 1) ? "white" : "black"

    forceFen.value = json['engine_fen']
    gameStartFen = json['start_fen'] || INITIAL_FEN

    playKeywordRequired = json["play_keyword"]
    startOfOpenGame = true

    engineMoveToRepeat = ""

    // (no moves yet, e.g. after taking back the first one: empty lists, not [""])
    moveHistorySans = (json["sans"] == "") ? [] : json["sans"].split(",")
    moveHistoryFens = (json["fens"] == "") ? [] : json["fens"].split(",")

    let replayString = buildReplayHistory()
    const firstMoveNote = buildFirstMoveNote()
    textareaMessage.value = translatePhrase("Make Move") + "<br>" + replayString +
              "<br>" + firstMoveNote

    fenAfterLastEngineMove = forceFen.value
    fenOfCurrentBoard = forceFen.value

    gameState = IN_GAME

    if (blindnessLevel >= 2) {
      toolbarElements.value = toolbarBlindElements
      toolbarElements.value[TOOLBAR_BLINDFOLD_REVEAL].disabled = (blindnessLevel < 2)
      toolbarElements.value[TOOLBAR_BLINDFOLD_REVEAL].label = translateEnglishWords("Reveal")
    }
    else
      toolbarElements.value = toolbarComputerElements

    toolbarElements.value[TOOLBAR_START_GAME].label = translateEnglishWords("End Game")
    toolbarElements.value[TOOLBAR_START_GAME].disabled = false
    toolbarElements.value[TOOLBAR_TAKEBACK_OPTIONS].label = translateEnglishWords("Takeback")
    toolbarElements.value[TOOLBAR_TAKEBACK_OPTIONS].disabled = true

    toolbarElements.value[TOOLBAR_REPLAY_REVIEW].disabled = moveHistorySans.length == 0
    toolbarElements.value[TOOLBAR_REPLAY_REVIEW].label = translateEnglishWords("Replay")

    isRevealed = false

    toolbarTrigger.value++

    saySomething(false,translatePhrase("Make Move"))

    getAvailableMoves(forceFen.value)
  }

  // The game is kept and played on this device (composables/localGame.js). Each of its
  // functions answers through processJsonResponse.
  function getGameData(localFunction, formData, processJsonResponse) {
    // Answer a moment later. Some calls come while the screen is still being set up
    // (getUserInfo from the startup check), before the code below them has run; an
    // immediate answer would reach processing functions and variables that don't exist yet.
    setTimeout(() => localFunction(formData, processJsonResponse), 0)
  }

  function getOpenGame() {
    var formData = {
      gameid : openGameId
    }
    getGameData(localLoadOpenGame, formData, processOpenGameJsonResponse)
  }

  function processTakeBackJsonResponse (json) {
    //console.log(" in takeback callback",json)
    if (json.hasOwnProperty('error')) {
      explainTourInitialize(null,generateErrorAlertText(json))
      return;
    }
    getOpenGame()
  }

  function getMoveTakeBack() {
    var formData = {
      gameid : openGameId,
    }
    getGameData(localTakeBack, formData, processTakeBackJsonResponse)
  }

  function getArrayIndexFromValueMatch(choiceValues,current) {
    for (var i=0; i < choiceValues.length; i++)
      if (current == choiceValues[i])
        return (i)
    return (0)
  }

  function processUserInfoJsonResponse (json) {
    console.log("*************************** in userinfo callback",json)
    if (json.hasOwnProperty('error')) {
      explainTourInitialize(null,generateErrorAlertText(json))
      return;
    }

    blindnessCurrentValue = json["blindness_number"]
    colorCurrentValue = json["color_number"]
    const engineCurrentNumber = parseInt(json["engine_number"])
    engineCurrentValue = (engineCurrentNumber == 2) ? "komodo" : "stockfish"
    switch (engineCurrentNumber) {
      case 2 :
        engineCurrentValue = "komodo"
        break
      case 3 :
        engineCurrentValue = "maia"
        break
      default :
        engineCurrentValue = "stockfish"
        break
    }
    skillCurrentValue = json["skill_number"]
    playKeywordCurrentValue = json["play_keyword"]
    oddsCurrentValue = json["odds_value"] || ODDS_NONE

    const blindnessIndex = getArrayIndexFromValueMatch(blindnessChoiceValues,blindnessCurrentValue)
    const colorIndex = getArrayIndexFromValueMatch(colorChoiceValues,colorCurrentValue)
    const engineIndex = getArrayIndexFromValueMatch(engineChoiceValues,engineCurrentValue)
    const skillIndex = getArrayIndexFromValueMatch(skillChoiceValues,skillCurrentValue)
    const playKeywordIndex = getArrayIndexFromValueMatch(playKeywordChoiceValues,playKeywordCurrentValue)

    blindnessCurrentValueString = translatePhrase(blindnessChoiceStrings[blindnessIndex])
    colorCurrentValueString = translatePhrase(colorChoiceStrings[colorIndex])
    playKeywordCurrentValueString = translatePhrase(playKeywordChoiceStrings[playKeywordIndex])
    engineCurrentValueString = translatePhrase(engineChoiceStrings[engineIndex])
    skillCurrentValueString = translateEnglishWords(skillChoiceStrings[skillIndex])
    const oddsIndex = getArrayIndexFromValueMatch(ODDS_VALUES,oddsCurrentValue)
    oddsCurrentValueString = translateEnglishWords(ODDS_LABELS[oddsIndex])
    
    // little nicer text for display with board
    var engineString = translatePhrase("Using") + " "
    switch (engineCurrentValue) {
      case "komodo" :
        engineString += translatePhrase("Komodo (Best To Start) Engine")
        break
      case "maia" :
        engineString += translatePhrase("Maia - Tuned to Lichess Ratings")
        break
      default : 
        engineString += translatePhrase("Stockfish Engine")
        break
    }

    // little nicer text for display with board
    skillCurrentValueString = translatePhrase("Skill") + " "
    skillCurrentValueString += skillCurrentValue + " - "
    if (skillCurrentValue == 20 && engineCurrentValue != "maia")
      skillCurrentValueString += translatePhrase("Maximum")
    else {
      var ratingEquivalent = 0
      switch (engineCurrentValue) {
        case "komodo" :
          ratingEquivalent = 150 + 150 * skillCurrentValue 
          break
        case "maia" :
          ratingEquivalent = 600 + 100 * skillCurrentValue 
          break
        default :
          ratingEquivalent = 1350 + 80 * skillCurrentValue
          break
      }
      skillCurrentValueString += translatePhrase("Rating Equivalent") + " " + ratingEquivalent
    }
    
    // (loaded during a continued game: keep the game's text until it ends)
    if (gameState != NO_GAME)
      return
    const keywordLine = noVoiceWords ? "" : "<br>" + playKeywordCurrentValueString
    if (playType == "computer")
      textareaMessage.value = colorCurrentValueString + "<br>" + engineString + "<br>" + skillCurrentValueString + keywordLine
    else
      textareaMessage.value = blindnessCurrentValueString + "<br>" + colorCurrentValueString + "<br>" 
                    + engineString + "<br>" + skillCurrentValueString + keywordLine
    textareaMessage.value += "<br>" + translateEnglishWords("Piece Odds") + ": " + oddsCurrentValueString
    // Maia downloads the first time it's chosen (about 35 MB); started now, so
    // the first move doesn't wait for all of it
    if (maiaOnDevice && engineCurrentValue == "maia")
      warmUpMaia()
  }

  function getUserInfo() {
    var formData = {
      blah : "blah"
    }
    getGameData(localUserInfo, formData,processUserInfoJsonResponse)
  }

  function setPieces(blindnessLevel) {
    switch (blindnessLevel) {
      case 0 :
      case 1 :
        pieceSet.value = "regular"
        break
      case 2 : 
        pieceSet.value = "one_color"
        break
      case 3 :
        pieceSet.value = "two_disks"
        break
      case 4 :
        pieceSet.value = "one_disk"
        break
      case 5 :
        pieceSet.value = "invisible"
        break
    }
  }

  function processCreateGameJsonResponse (json) {
    //console.log(" in create game callback",json)
    if (json.hasOwnProperty('error')) {
      explainTourInitialize(null,generateErrorAlertText(json))
      return;
    }

    startOfOpenGame = false
    moveNumber = 0
    openGameId = json["gameid"]

    connectionStore.setPlayComputerGameId(openGameId)

    blindnessLevel = Math.floor(json["level"])
    setPieces(blindnessLevel) 
    //console.log("******* PIECESET",blindnessLevel,pieceSet.value)

    playingAsWhite = json["white"]
    playKeywordRequired = json["play_keyword"]

    //console.log("Play keyword in CREATE GAME",playKeywordRequired)

    orientation.value = (playingAsWhite == 1) ? "white" : "black"

    // piece odds (standalone) start from a position with the engine's piece removed
    gameStartFen = json["start_fen"] || INITIAL_FEN
    fenOfCurrentBoard = gameStartFen

    incrementAppendTrigger()
    forceFen.value = gameStartFen + blankAppendTrigger
    fenAfterLastEngineMove = gameStartFen
    availableMoves.value = []

    gameState = IN_GAME
    
    const firstMoveNote = buildFirstMoveNote()
    saySomething(false,translatePhrase("Make Move"))
    textareaMessage.value = translateEnglishWords("Make Move") + "<br>" + firstMoveNote

    canTakeBack = false

    if (blindnessLevel >= 2) {
      toolbarElements.value = toolbarBlindElements
      toolbarElements.value[TOOLBAR_BLINDFOLD_REVEAL].disabled = false
      toolbarElements.value[TOOLBAR_BLINDFOLD_REVEAL].label = translateEnglishWords("Reveal")
    }
    else {
      toolbarElements.value = toolbarComputerElements
      toolbarElements.value[TOOLBAR_REPLAY_REVIEW].disabled = true
    }

    toolbarElements.value[TOOLBAR_START_GAME].label = translateEnglishWords("End Game")
    toolbarElements.value[TOOLBAR_TAKEBACK_OPTIONS].label = translateEnglishWords("Takeback")
    toolbarElements.value[TOOLBAR_TAKEBACK_OPTIONS].disabled = true
    toolbarElements.value[TOOLBAR_REPLAY_REVIEW].label = translateEnglishWords("Replay")
    toolbarElements.value[TOOLBAR_REPLAY_REVIEW].disabled = true

    isRevealed = false

    toolbarTrigger.value++

    engineMoveJson = null
    engineMoveToRepeat = ""

    moveHistorySans = []
    moveHistoryFens = []

    if (playingAsWhite == 1) {
      getAvailableMoves(gameStartFen)
    }
    else
      getEngineMove(gameStartFen,0,0,"","")

    // saySomething(false,translatePhrase("Make Move"))
  }

  function createNewGame() {
    var formData = {
      blindfold : (playType == "blindfold") ? 1 : 0
    }
    getGameData(localCreateGame, formData,
                        processCreateGameJsonResponse)
  }

  function processEngineMoveJsonResponse(json) {
    //console.log(" in engine move callback",json)
    if (json.hasOwnProperty('error')) {
      explainTourInitialize(null,generateErrorAlertText(json))
      return;
    }

    engineMoveJson = json

    // the player's move ended the game (no engine move): said at once
    if (json['engine_fen'] == "") {
      applyEngineMove()
      return
    }
    runDelayAfterReceiveEngineMove()

  }

 function getEngineMove(fen,from_square,to_square,promotion,san) {

    engineMoveJson = null
    engineMoveAskedAt = Date.now()

    availableMoves.value = []

    var formData = {
      gameid : openGameId,
      fen : fen,
      from_square : from_square,
      to_square : to_square,
      promotion : promotion,
      san : san
    }
    //console.log("in get engine move ",formData)
    getGameData(localEngineMove, formData,processEngineMoveJsonResponse)
  }

  function buildMultipleOptionsDisplay() {

    console.log("build engine choices", engineCurrentValueString,engineCurrentValue)
    if (playType == "computer") {
      optionDisplay = [ engineChoiceStrings,skillChoiceStrings,colorChoiceStrings,playKeywordChoiceStrings]
      optionDisplayWords = [ engineChoiceWords,skillChoiceWords,colorChoiceWords,playKeywordChoiceWords]
      optionValue = [ engineChoiceValues,skillChoiceValues,colorChoiceValues,playKeywordChoiceValues]
      optionCurrent = [engineCurrentValue,skillCurrentValue,colorCurrentValue,playKeywordCurrentValue]
      optionValueStrings = [engineCurrentValueString,skillCurrentValueString,colorCurrentValueString,playKeywordCurrentValueString]
    }
    else {
      optionDisplay = [ blindnessChoiceStrings,engineChoiceStrings,skillChoiceStrings,colorChoiceStrings,playKeywordChoiceStrings]
      optionDisplayWords = [ blindnessChoiceWords,engineChoiceWords,skillChoiceWords,colorChoiceWords,playKeywordChoiceWords]
      optionValue = [ blindnessChoiceValues,engineChoiceValues,skillChoiceValues,colorChoiceValues,playKeywordChoiceValues]
      optionCurrent = [blindnessCurrentValue,engineCurrentValue,skillCurrentValue,colorCurrentValue,playKeywordCurrentValue]
      optionValueStrings = [blindnessCurrentValueString,engineCurrentValueString,skillCurrentValueString,colorCurrentValueString,playKeywordCurrentValueString]
    }
    optionDisplay.push(ODDS_LABELS)
    optionDisplayWords.push(ODDS_WORDS)
    optionValue.push(ODDS_VALUES)
    optionCurrent.push(oddsCurrentValue)
    optionValueStrings.push(oddsCurrentValueString)
    
    multipleOptionsArray.value = []
    for (var i = 0; i < optionDisplay.length; i++) {
      if (noVoiceWords && useOptionVarnames[i] == "play_keyword")
        continue
      const oneOption = {
          index : multipleOptionsArray.value.length,
          heading : translateEnglishWords(useOptionHeadings[i]),
          headingWords : useOptionHeadingWords[i],
          varname : useOptionVarnames[i],
          display : optionDisplay[i],
          displayWords : optionDisplayWords[i],
          values : optionValue[i],
          current : optionCurrent[i],
          currentString : optionValueStrings[i]
      }
      multipleOptionsArray.value.push(oneOption)
    }
    //console.log("options",multipleOptionsArray.value)

    wordlist.value = buildWordListFromChoiceList(useOptionHeadingWords)
    emit("word-list",wordlist.value)
    wordlistTrigger.value++
    showState.value = SHOW_MULTIPLE_OPTIONS    
  }

  function processSetOptionJsonResponse (json) {
    //console.log(" in set option callback",json)
    if (json.hasOwnProperty('error')) {
      explainTourInitialize(null,generateErrorAlertText(json))
      return;
    }
    getUserInfo()
  }

  function setOption(fieldName,value) {

    var sendValue = value
    if (fieldName == "engine") {
      switch (value) {
        case "komodo" :
          sendValue = 2
          break
        case "maia" :
          sendValue = 3
          break
        default :
          sendValue = 1
      }
    }

    var formData = {
      name : fieldName,
      value : sendValue
    }

    console.log("Set Option ",formData)
    getGameData(localSetOption, formData,processSetOptionJsonResponse)
  }

  function processSetEndGameJsonResponse (json) {
    //console.log(" in set end game callback",json)
    if (json.hasOwnProperty('error')) {
      explainTourInitialize(null,generateErrorAlertText(json))
      return;
    }

    toolbarElements.value[TOOLBAR_START_GAME].label = translateEnglishWords("New Game")
    toolbarElements.value[TOOLBAR_TAKEBACK_OPTIONS].label = translateEnglishWords("Options")
    toolbarElements.value[TOOLBAR_TAKEBACK_OPTIONS].disabled = false

    toolbarElements.value[TOOLBAR_REPLAY_REVIEW].label = translateEnglishWords("Review")
    // (a game ended before its first move isn't kept: nothing to review)
    // (EyeGaze Chess: no Review yet, its screen has small things to click)
    toolbarElements.value[TOOLBAR_REPLAY_REVIEW].disabled = moveHistorySans.length == 0 || eyeGaze

    if (playType == "blindfold") {
      toolbarElements.value[TOOLBAR_BLINDFOLD_REVEAL].disabled = true
    }

    toolbarTrigger.value++

    connectionStore.setPlayComputerGameId("0")
    gameState = NO_GAME
    availableMoves.value = []
  }

  function setEndGame() {

    availableMoves.value = []

    var formData = {
      gameid : openGameId
    }
    getGameData(localGameEnded, formData, processSetEndGameJsonResponse)
  }

</script>

<style scoped>

/* "End Game?" with Yes and No (the same look as the Lichess screen's "Send Nf3?" and "Resign?") */
.send-ask { text-align : center; }
.send-question { font-size : 1.3em; font-weight : 600; margin : 4px 0 6px 0; }
.send-buttons { display : flex; gap : 12px; justify-content : center; }
.send-button { flex : 1 1 0; max-width : 220px; min-height : 48px; font-size : 1.1em; margin : 0; }
.send-gaze { display : flex; flex-direction : column; justify-content : center; padding : 0 2%; }
.send-gaze-question { text-align : center; font-size : 40px; font-weight : 700; line-height : 1.2; margin-bottom : 10px; }
.send-gaze-buttons { display : flex; gap : 2%; height : 60%; }
.send-gaze-button { flex : 1 1 0; border : none; border-radius : 6px; font-size : 40px; font-weight : 700; color : #000; }
.send-gaze-yes { background : #66b266; }
.send-gaze-no { background : #b8bcc4; }
.end-note { margin-top : 4px; font-weight : 600; }

/* EyeGaze Chess: the board takes no clicks */
.eg-board {
  pointer-events: none;
}

</style>