<template>

  <ion-page id="lichesschallenge-page">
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
                        @item-selected="multipleOptionSelected"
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

      <div v-show="showState == SHOW_CHALLENGE">
        <TopLine :style="styleTopline" :title="challengeTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>

        <div :style="styleMiddle" id="lichess-challenge">
          <ion-item v-show="isLoading">
            <ion-label class="ion-text-center">
              <h1>{{ translatePhrase("Loading Lichess Challenge Options") }}</h1>
            </ion-label>
          </ion-item>
          <ion-item>
            <ion-label class="ion-text-center">
              <h2>{{ parameterString1 }}</h2>
              <h2>{{ parameterString2 }}</h2>
              <h2>{{ parameterString3 }}</h2>
              <h2 v-if="parameterString4 != ''">{{ parameterString4 }}</h2>
              <h2 v-if="parameterString5 != ''">{{ parameterString5 }}</h2>
              <h2 v-if="parameterString6 != ''">{{ parameterString6 }}</h2>
              <p>&nbsp;</p>
            </ion-label>
          </ion-item>
          <!-- "Issue Challenge ?" looked like a link but wasn't one. With voice off it's a big
               button that does what Challenge on the toolbar does -->
          <div v-if="statusAsks" class="ask-row">
            <button type="button" class="ask-btn" @click="toolbarClick(TOOLBAR_CHALLENGE)">{{ statusString }}</button>
          </div>
          <ion-item v-else>
            <ion-label class="ion-text-center  overline-label" color="danger">
              <h1>
            <b>{{ statusString }}</b>
            </h1>
            </ion-label>
          </ion-item>
          </div>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
        <!-- a friend's challenge, arriving on this screen's event stream -->
        <IncomingChallenge v-if="incomingChallenge" :title="incomingTitle" :details="incomingDetails"
                           :status="incomingStatus" :busy="incomingBusy" :useVoice="connectionStore.getUseVoice != 'no'"
                           :isDark="connectionStore.getDarkmode != 'light'" @answer="answerChallenge" />
      </ion-content>
  </ion-page>
  

</template>

<script setup>

  import { IS_CHESSVIS } from '@/composables/appFlavour.js'
  import { IonPage, IonContent,IonList,IonItem,IonLabel  } from '@ionic/vue';
  import { buildStyleToolbar, buildStyleTopline,buildStyleMiddle,availableWidthHeight, scrollElement,
    calculateChessBoardRect, isScreenPortraitOrientation } from '@/composables/screenSize'
  import { computed } from "@vue/reactivity"

  import { ref, watch, onBeforeUnmount } from 'vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import { useConnectionStore } from '@/stores/connectionStore';
  import { useWindowSizeStore } from '@/stores/windowSizeStore';

  import AsyncLichessStream from '@/components/AsyncLichessStream.vue'

  import { doStartupCheck } from '@/composables/startupCheck.js'
  import { v4 as uuidv4 } from 'uuid';
  import { getLichessData, generateErrorAlertText, Utf8ArrayToStr } from '../../composables/getData.js'
  import { localLichessOptions, localSetLichessOption } from '@/composables/localLichess.js'
  import { BOT_CHOICES, DEFAULT_BOT, botChoice, isBotAccount, botAccountName, botAccountsOnline } from '@/composables/lichessBots.js'
  import { buildWordListFromChoiceList , matchValue, parseGeneralWordsSaid } from '@/composables/wordlistSupport.js'
  import MultiOptions from '@/components/MultiOptions.vue'
  import SingleOption from '@/components/SingleOption.vue'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation.js';
  import IncomingChallenge from '@/components/IncomingChallenge.vue'
  import { acceptChallenge, declineChallenge, isChallengeForMe, describeChallenge } from '@/composables/lichessChallenges.js'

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

  const botVideo = ref(false)
  const wordsSaid = computed({get() {return props.wordsSaid}})
  const wordsSaidTrigger = computed({get() {return props.wordsSaidTrigger}})

  const connectionStore = useConnectionStore()
  // nobody says a move when voice is off (touch only, ChessVis, EyeGaze Chess): no Play
  // Keyword line or option, and no "Just say e4"
  const noVoiceWords = IS_CHESSVIS || connectionStore.getUseVoice == "no"
  const windowSizeStore = useWindowSizeStore()

  const singleOptionWordsSpokenTrigger = ref(0)
  const multiOptionsWordsSpokenTrigger = ref(0)
  
  const multiOptionsWordsSpoken = ref("")
  const singleOptionWordsSpoken = ref("")

  var isDoneWithLichessStream = false
  var exitWhenAborted = false
  var waitingToExitTimerCount = 0
  var exitDestination = "/lichessmenu"

  var hasActiveLichessStream = false
  var challengeType = connectionStore.getPlayType

  if (challengeType == "bot" && botVideo.value)
    challengeType = "bot_video"

  const lichessAccessToken = connectionStore.getLichessAccessToken

  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted",microphoneIsMuted.value)

  var challengeIssued = false
  const isLoading = ref(true)

  const lichessURLEventStream = "https://lichess.org/api/stream/event"

  const parameterString1 = ref("")
  const parameterString2 = ref("")
  const parameterString3 = ref("")
  const parameterString4 = ref("")
  const parameterString5 = ref("")     // the robot opponent, for a bot challenge
  const parameterString6 = ref("")     // "Verify Move: Yes", when it's on

  const statusString = ref("")

  var friendInfo = {}

  const challengeTitle = ref("Unknown")
  //console.log("CHALLENGE TYPE",challengeType)
  switch (challengeType) {
    case "rapid" :
      challengeTitle.value = "Rapid Challenge"
      break
    case "correspondence" :
      challengeTitle.value = "Correspondence Challenge"
      break
    case "bot_video" :
      challengeTitle.value = "' Rapid ' Challenge"
      break
    case "bot" :
      challengeTitle.value = "Robot Challenge"
      break
    case "friend" :
      friendInfo = connectionStore.getLichessFriend
      challengeTitle.value = "Challenge Friend: " + friendInfo.name
      break 

  }
  challengeTitle.value = translateEnglishWords(challengeTitle.value)
  if (challengeType == "bot")
    challengeTitle.value += " (Bots)"   // "robot" is a speech word; "Bots" is what Lichess calls them

  const isDark = ref(connectionStore.getDarkmode != "light")
  
  const SHOW_CHALLENGE = 0
  const SHOW_EXPLAINTOUR = 1
  const SHOW_MULTIPLE_OPTIONS = 2
  const SHOW_SINGLE_OPTION = 3
  const showState = ref(SHOW_CHALLENGE)

  var singleOptionForChallenge = false

  const TOOLBAR_CHALLENGE = 0
  const TOOLBAR_OPTIONS = 1
  const TOOLBAR_EXPLAIN = 2

  const toolbarElements = ref([
    { index : TOOLBAR_CHALLENGE, label : translateEnglishWords("Challenge") ,disabled : false},
    { index : TOOLBAR_OPTIONS, label : translateEnglishWords("Options") ,disabled : false},
    { index : TOOLBAR_EXPLAIN, label : translateEnglishWords("Explain") ,disabled : false},
  ])

  // the status asks whether to send ("Issue Challenge ?", "Send Challenge Again ?",
  // "Challenge Expired. Send Again ?") and Challenge can be pressed
  const statusAsks = computed(() => noVoiceWords && statusString.value.includes("?")
                                    && !toolbarElements.value[TOOLBAR_CHALLENGE].disabled)

  const toolbarTrigger = ref(0)

  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))

  const wordlistChallenge = "command challenge option options explain done mute listen scroll up down"
  const wordlistExplain = "command done"
  const wordlistTrigger = ref(0)
  const wordlist = ref(wordlistChallenge)
  emit("word-list",wordlistChallenge)

  const explainTourWordsSpoken = ref("")
  const explainTourScreen = ref("")
  const explainTourWordsSpokenTrigger = ref(0)

  // OPTIONS

  const colorChoiceStrings = ["Random Color","Play as White", "Play as Black"]
  const colorChoiceWords = ["random","play as white", "play as black"]
  const colorChoiceValues = [ "r", "w" , "b" ]
  var colorCurrentValue = "r"
  var colorCurrentValueString = colorChoiceStrings[0]

  const ratedChoiceStrings = ["Yes","No"]
  const ratedChoiceWords = ["yes","no"]
  const ratedChoiceValues = [ 1, 0 ]
  var ratedCurrentValue = 1
  var ratedCurrentValueString = colorChoiceStrings[0]

  const playKeywordChoiceStrings =["Play Keyword Required","Piece Name Required - Including Pawn","No Play Keyword Required"]
  const playKeywordChoiceWords = ["play", "piece", "no"]
  const playKeywordChoiceValues = ["play", "piece", "no"]
  var playKeywordCurrentValue = "no"
  var playKeywordCurrentValueString = playKeywordChoiceStrings[2]
        
  const timeControlChoiceStrings = [
          "5 minutes , 5 sec increment",
					"10 minutes , no increment",
          "10 minutes , 5 sec increment",
					"15 minutes , 10 sec increment", 
          "30 minutes , no increment",
					"30 minutes , 20 sec increment", 
          "30 minutes , 30 sec increment",
					"45 minutes , 45 sec increment"]
  const timeControlChoiceWords = [
          "five minutes and five second sec increment",
					"ten minutes and no increment","ten minutes and five second sec increment",
					"fifteen minutes and ten second sec increment","thirty minutes and no increment",
					"thirty minutes and twenty second sec increment",
					"thirty minutes and thirty second sec increment",
					"forty five minutes and forty five second sec increment"]
  const timeControlChoiceValues = [ 505,1000,1005,1510,3000,3020,3030,4545 ]
  var timeControlCurrentValue = 505
  var timeControlCurrentValueString = colorChoiceStrings[0]

  const correspondenceChoiceStrings = ["1 day", "3 days", "5 days", "7 days", "14 days"]
  const correspondenceChoiceWords = ["one day","three days","five days","seven days","fourteen days"]
  const correspondenceChoiceValues = [ 1,3,5,7,14 ]
  var correspondenceCurrentValue = 1
  var correspondenceCurrentValueString = colorChoiceStrings[0]

  // a friend challenge: a clock, or days per move (Lichess correspondence).
  // Kept on this device in both modes (connectionStore lichessOptions.friend_days).
  const friendDaysChoiceStrings = ["No - Use Time Control", ...correspondenceChoiceStrings]
  const friendDaysChoiceWords = ["no", ...correspondenceChoiceWords]
  const friendDaysChoiceValues = [ 0, ...correspondenceChoiceValues ]
  var friendDaysCurrentValue = 0
  var friendDaysCurrentValueString = ""

  // Verify Move (Henry, Dec 27): before a move goes to Lichess the play screen asks "Send Nf3?",
  // for a slip of the finger, a misheard move or a wrong dwell. For every Lichess game, the
  // ones opened from the Open Games List too. Kept with the Lichess options (lichessOptions.verify_move).
  const verifyChoiceStrings = ["Yes","No"]
  const verifyChoiceWords = ["yes","no"]
  const verifyChoiceValues = [ 1, 0 ]
  var verifyCurrentValue = 0
  var verifyCurrentValueString = ""

  // the robot opponent (composables/lichessBots.js), kept on this device in both modes
  var botCurrentValue = DEFAULT_BOT
  var botCurrentValueString = ""
  var botOnline = {}                   // { maia1 : true, ... } once Lichess answers
  if (challengeType == "bot")
    botAccountsOnline().then((online) => { botOnline = online })



  var optionDisplay = []
  var optionDisplayWords = []
  var optionValue = []
  var optionCurrent = []
  var optionValueStrings = []

  const rapidHeadings = ["Color You Play","Time Control", "Rated Game ?","Play Keyword Required ?","Verify Move ?"]
  const rapidHeadingWords = ["color you play","time control","rated game","play keyword","verify move"]
  const rapidVarnames = ["color", "time_control","rated","play_keyword","verify_move"]

  const correspondenceHeadings = ["Color You Play","Time Control", "Rated Game ?","Play Keyword Required ?","Verify Move ?"]
  const correspondenceHeadingWords = ["color you play","time control","rated game","play keyword","verify move"]
  const correspondenceVarnames = ["color", "correspondence","rated","play_keyword","verify_move"]

  // days per move after the time control: one or the other is sent
  const friendHeadings = ["Color You Play","Time Control","Days per Move","Rated Game ?","Play Keyword Required ?","Verify Move ?"]
  const friendHeadingWords = ["color you play","time control","days","rated game","play keyword","verify move"]
  const friendVarnames = ["color", "time_control","friend_days","rated","play_keyword","verify_move"]

  const botHeadings = ["Robot Opponent", ...rapidHeadings]
  const botHeadingWords = ["robot opponent", ...rapidHeadingWords]
  const botVarnames = ["bot", ...rapidVarnames]

 
  var useOptionHeadings = []
  var useOptionHeadingWords = []
  var useOptionVarnames = []

  switch (challengeType) {
    case "bot" :
      useOptionHeadings = botHeadings
      useOptionHeadingWords = botHeadingWords
      useOptionVarnames = botVarnames
      break
    case "friend" :
      useOptionHeadings = friendHeadings
      useOptionHeadingWords = friendHeadingWords
      useOptionVarnames = friendVarnames
      break
    case "rapid" :
    case "bot_video" :
      useOptionHeadings = rapidHeadings
      useOptionHeadingWords = rapidHeadingWords
      useOptionVarnames = rapidVarnames
      break
    case "correspondence" :
      useOptionHeadings = correspondenceHeadings
      useOptionHeadingWords = correspondenceHeadingWords
      useOptionVarnames = correspondenceVarnames
      break
  }

  const multipleOptionsArray = ref([])
  const singleOptionHeading = ref("")
  const singleOptionArray = ref([])
  var singleOptionDisplayWordsArray = []
  var useSingleOptionDisplayWords = ""
  var singleOptionServerField = ""
  const singleOptionSelected = ref("")

  var scrollCounter = 0
  const scrollTrigger = ref(0)
  const explainScrollTrigger = ref(0)
  const multiScrollTrigger = ref(0)

  var controller = null

  setupFetch(lichessURLEventStream,lichessAccessToken)

  watch(wordsSaidTrigger, (newVal,oldVal) => {
     //console.log('*********** words said ',props.wordsSaid)
     processWords(props.wordsSaid)
   })

  watch(() => windowSizeStore.getWindowSize, () => {
    styleToolbar.value = buildStyleToolbar(availableWidthHeight())
    styleTopline.value = buildStyleTopline(availableWidthHeight())
    styleMiddle.value = buildStyleMiddle(availableWidthHeight())
  })

  doStartupCheck(false,afterStartupCallbackRoutine)

  function afterStartupCallbackRoutine(stuffChanged) {
    getChallengeOptions()
  }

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

  var pendingEventText = ""

  function receivedEventString(string) {
    //console.log("***** GOT EVENT STRING ->",challengeIssued,string)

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

    // a line can arrive in two pieces: keep the unfinished end for next time
    const events = (pendingEventText + string).split("\n");
    pendingEventText = events.pop()
    //console.log("***** Events",events)
    for (var i=0; i < events.length; i++) {
      if (events[i].length == 0)
        continue
      var oneEvent
      try {
        oneEvent = JSON.parse(events[i])
      } catch (e) {
        continue
      }
      // until this user's challenge is issued, only friends' challenges count: when the
      // stream opens Lichess also lists games already in progress, which mustn't start here
      if (challengeIssued == false && !["challenge", "challengeCanceled", "challengeDeclined"].includes(oneEvent['type']))
        continue
      if (challengeIssued == false && oneEvent['type'] == "challengeDeclined" &&
          !(incomingChallenge.value && oneEvent['challenge']?.['id'] == incomingChallenge.value.id))
        continue
      //console.log("*** event ",i,oneEvent)
      if (oneEvent.hasOwnProperty('type')) {
        switch (oneEvent['type']) {
          case "gameStart" :
            stopChallengeTimer()
            statusString.value = translateEnglishWords("Challenge Accepted !")
            const oneGame = oneEvent['game']
            const gameId = oneGame['gameId']
            //console.log("*** one game",oneGame)
            //console.log("**** game ID",gameId)
            playGame(gameId)
            break
          case "gameFinish" :
            break
          case "challenge" :
            // a friend's challenge to this user (Lichess also sends this user's own)
            if (isChallengeForMe(oneEvent, connectionStore.getLichessUserid))
              incomingChallengeArrived(oneEvent['challenge'])
            break
          case "challengeCanceled" :
            if (incomingChallenge.value && oneEvent['challenge']?.['id'] == incomingChallenge.value.id)
              closeIncoming()
            break
          case "challengeDeclined" :
            if (incomingChallenge.value && oneEvent['challenge']?.['id'] == incomingChallenge.value.id) {
              closeIncoming()
              break
            }
            // a bot says why (already in the player's language): "This time control is too fast for me" ...
            stopChallengeTimer()
            const reason = oneEvent['challenge']?.['declineReason']
            statusString.value = translateEnglishWords("Challenge Declined") + ((reason) ? " : " + reason : "")
            toolbarElements.value[TOOLBAR_CHALLENGE].disabled = false
            toolbarElements.value[TOOLBAR_OPTIONS].disabled = false
            toolbarTrigger.value++
            break
        }
      }
  
    }
  }

  onBeforeUnmount(() => {
    //console.log("**************** Lichess Challenge unmounted")
    stopChallengeTimer()
    
    isDoneWithLichessStream = true

  })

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

  // the screen Explain was opened from (the challenge, the options list or one
  // option) and its words, so Done goes back there, as in VerbalPlayView
  var explainForState = null
  var explainForStateWordList = null

  function explainTourInitialize(pageName,errorText) {
    //console.log("in explain tour initialize")
    if (showState.value != SHOW_EXPLAINTOUR) {
      explainForState = showState.value
      explainForStateWordList = wordlist.value
    }
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = (errorText == null) ? pageName : ("ERROR:" + errorText);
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
        // back to where Explain was opened (the challenge if that's unknown)
        if (explainForState != null && explainForState != SHOW_EXPLAINTOUR) {
          showState.value = explainForState
          wordlist.value = explainForStateWordList
        }
        else {
          showState.value = SHOW_CHALLENGE
          wordlist.value = wordlistChallenge
        }
        explainForState = null
        emit("word-list",wordlist.value)
        wordlistTrigger.value++
        break
    }
  }

  // END Explain Tour Routines

    function multiOptionsToolbarClick(selected) {
    //console.log("multioption toolbar click",selected)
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
        switchToChallenge()
        break
    }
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
        buildMultipleOptionsDisplay()
        break
    }
  }

  function toolbarClick(arrayIndex) {
    //console.log("toolbar click and show state ",arrayIndex,showState.value)
    switch (arrayIndex) {
      case TOOLBAR_CHALLENGE :
        processWords("command challenge")
        break
      case TOOLBAR_OPTIONS :
        processWords("command options")
        break
      case TOOLBAR_EXPLAIN :
        processWords("command explain")
        break
    }
  }

  function switchToChallenge() {
    showState.value = SHOW_CHALLENGE
    wordlist.value = wordlistChallenge
    emit("word-list",wordlist.value)
    wordlistTrigger.value++
    toolbarTrigger.value++
  }

  function multipleOptionSelected(selected) {
    //console.log("**** MULTIPLE Option Selected",selected,useOptionHeadingWords[selected])

    //console.log("**** DO SINGLE FOR CHOICE -> ",selected)
    const oneOption = multipleOptionsArray.value[selected]
    //console.log("ONE OPTION",oneOption)
    singleOptionHeading.value = oneOption.heading
    singleOptionArray.value = []
    singleOptionDisplayWordsArray = []
    for (var i=0; i < oneOption.displayWords.length; i++) {
      singleOptionDisplayWordsArray.push(oneOption.displayWords[i])
      const oneDisplay = {
            index : i,
            name : translateEnglishWords(oneOption.display[i]),
            id : oneOption.values[i],
            words : oneOption.displayWords[i],
            radio : "" + oneOption.values[i]
      }
      singleOptionArray.value.push(oneDisplay)
    }
    singleOptionSelected.value = "" + oneOption.current
    singleOptionServerField = oneOption.varname
    useSingleOptionDisplayWords = buildWordListFromChoiceList(singleOptionDisplayWordsArray)
    //console.log("****************** single option array",singleOptionArray.value)
    //console.log("****************** single option word list",useSingleOptionDisplayWords)

    wordlist.value = useSingleOptionDisplayWords
    emit("word-list",wordlist.value)
    wordlistTrigger.value++

    showState.value = SHOW_SINGLE_OPTION
    //processWordsForMultipleOptions("command " + useOptionHeadingWords[selected])
  }

  function singleOptionClick(index) {
    //console.log("**** SINGLE Option Selected",index)

    const databaseValue = singleOptionArray.value[index].radio
    //console.log("**** SINGLE VALUE SELECTED -> ",databaseValue)

    singleOptionSelected.value = singleOptionArray.value[index].radio
    //console.log("single server field",singleOptionServerField)
    setOption(singleOptionServerField,databaseValue)
  }

  // function singleOptionClick(selected) {
  //   //console.log("**** SINGLE Option Selected",selected,singleOptionDisplayWordsArray[selected])
  //   processWordsForSingleOption("command " + singleOptionDisplayWordsArray[selected])
  // }

  function setupMultipleOptions() {
    multipleOptionsArray.value = []
    for (var i = 0; i < optionDisplay.length; i++) {
      const oneOption = {
          index : i,
          heading : useOptionHeadings[i],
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

    showState.value = SHOW_MULTIPLE_OPTIONS
    
    wordlist.value = buildWordListFromChoiceList(useOptionHeadingWords)
    emit("word-list",wordlist.value)
    wordlistTrigger.value++
  }

  function parseCommands(words,currentWordIndex) {
    
    //console.log("in parse commands",words,currentWordIndex)
    var currentWord = (words.length > currentWordIndex) ? words[currentWordIndex] : "xyz"
    var nextWord = (words.length > currentWordIndex+1) ? words[currentWordIndex+1] : "xyz"
    var nextNextWord = (words.length > currentWordIndex+2) ? words[currentWordIndex+2] : "xyz"

    for (var i = 0; i < words.length; i++) {
        if (currentWord == "ignore") {
            return ["ignore",""];
        }
        if (currentWord == "explain") {
            return ["explain",""]
        }
        if (currentWord == "listen") {
            return ["listen",""]
        }
        if (currentWord == "mute") {
            return ["mute",""]
        }
        if (currentWord == "done") {
            return ["done",""]
        }
        if (currentWord == "scroll") {
            if (nextWord == "up") {
                return ["scroll", "up"]
            }
            if (nextWord == "down") {
                return ["scroll", "down"]
            }
        }
        
        // add choices here
      
        if (currentWord == "options") {
          return (["options", ""])
        }
        if (currentWord == "challenge") {
            return ["challenge",""]
        }

        currentWord = nextWord;
        nextWord = nextNextWord;
        nextNextWord = (i < words.length - 3) ? words[i + 3] : "xyz";
    }
    return (["ignore",""]);
  }

  function parseWordsSaid(str) {
  
    const words = str.split(" ")

    //console.log("string ",str)
    //console.log("words",words,words.length)
    if (words.length == 0) {
        return ["ignore",""];
    }

    var currentWord = (words.length > 0) ? words[0] : "xyz"
    var nextWord = (words.length > 1) ? words[1] : "xyz"
    var nextNextWord = (words.length > 2) ? words[2] : "xyz"
          
    //console.log("current word",currentWord)

    for (var i = 0; i < words.length; i++) {
        if (currentWord == "ignore") {
            return ["ignore",""];
        }

        if (currentWord == "command") {
          let returnArray = parseCommands(words, i+1)
            return returnArray
        }
        currentWord = nextWord;
        nextWord = nextNextWord;
        nextNextWord = (i < words.length - 3) ? words[i + 3] : "xyz";
    }
    return ["ignore",""]
  }

  function processWordsForChallenge(text) {
    //console.log("***** words for challenge",text)
    const returnArray = parseWordsSaid(text)
    //console.log("command found",returnArray)

    switch (returnArray[0]) {
          case "scroll" :
            scrollElement("lichess-challenge",returnArray[1])
            break
          case "options" :
            //console.log("options",showState.value)
            if (showState.value == SHOW_CHALLENGE)
              buildMultipleOptionsDisplay()
            break
          case "explain" :
            explainTourInitialize("lichess_challenge",null)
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
            emit("where-next","/lichessmenu")

            /*
            // if there isn't an active stream, we can leave. Other flag to end stream
            if (!hasActiveLichessStream)
              emit("where-next","/lichessmenu")
            else {
              isDoneWithLichessStream = true
              exitWhenAborted = true;
              waitingToExitTimer()
            }
            //router.replace({ path: "/lichessmenu"})
            */
            break;
          case "challenge" :
            toolbarElements.value[TOOLBAR_CHALLENGE].disabled = true
            toolbarElements.value[TOOLBAR_OPTIONS].disabled = true
            statusString.value = translateEnglishWords("*** Challenge Issued ***")
            switch (challengeType) {
              case "rapid" :
                sendRapidChallenge()
                break
              case "friend" :
                sendFriendChallenge()
                break
              case "correspondence" :
                sendCorrespondenceChallenge()
                break
              case "bot" :
              case "bot_video" :
                sendBotChallenge()
                break
            }
            break;
    }
  }

  // ---- a friend's challenge (composables/lichessChallenges.js)
  //
  // Shown over this screen and spoken; while it shows, the words are accept,
  // decline, mute and listen. Accept starts the game (its id is the
  // challenge's); Decline tells the friend. Variants other than standard chess
  // are declined for the user, as Verbal Chess plays standard chess.

  const incomingChallenge = ref(null)
  const incomingTitle = ref("")
  const incomingDetails = ref("")
  const incomingStatus = ref("")
  const incomingBusy = ref(false)
  const wordlistIncoming = "command accept decline mute listen"

  function incomingChallengeArrived(c) {
    if (c.variant && c.variant.key && c.variant.key != "standard") {
      declineChallenge(lichessAccessToken, c.id, "standard")
      return
    }
    if (incomingChallenge.value && incomingChallenge.value.id == c.id)
      return
    const d = describeChallenge(c)
    incomingChallenge.value = c
    incomingTitle.value = d.who + " " + translatePhrase("challenges you")
    // the time and colour are built from words in the word table ("10 minutes + 5 seconds")
    incomingDetails.value = translateEnglishWords(d.time) + ", " + translateEnglishWords(d.rated) + ", " +
                            translatePhrase("you play") + " " + translateEnglishWords(d.color) + "."
    incomingStatus.value = ""
    incomingBusy.value = false
    emit("word-list", wordlistIncoming)
    emit("string-to-speak", true, incomingTitle.value + ". " + incomingDetails.value + " " +
                                  translatePhrase("Say: command accept, or command decline."))
  }

  function closeIncoming() {
    incomingChallenge.value = null
    emit("word-list", wordlist.value)
  }

  async function answerChallenge(answer) {
    const c = incomingChallenge.value
    if (!c || incomingBusy.value)
      return
    incomingBusy.value = true
    let ok = false
    try {
      ok = (answer == "accept") ? await acceptChallenge(lichessAccessToken, c.id) : await declineChallenge(lichessAccessToken, c.id)
    } catch (e) {}
    if (!ok) {
      incomingBusy.value = false
      incomingStatus.value = translatePhrase("Lichess didn't take that. The challenge may have been withdrawn.")
      return
    }
    closeIncoming()
    if (answer == "accept") {
      stopChallengeTimer()
      playGame(c.id)
    }
  }

  function processIncomingWords(text) {
    const words = text.toLowerCase().split(" ")
    const at = words.indexOf("command")
    if (at < 0)
      return
    const said = words.slice(at + 1)
    if (said.includes("accept"))
      answerChallenge("accept")
    else
    if (said.includes("decline"))
      answerChallenge("decline")
    else
    if (said.includes("mute") || said.includes("listen")) {
      microphoneIsMuted.value = said.includes("mute")
      emit("mic-is-muted", microphoneIsMuted.value)
      connectionStore.setMicrophoneIsMuted(microphoneIsMuted.value)
    }
  }

  function processWords(text) {
    if (incomingChallenge.value) {
      processIncomingWords(text)
      return
    }
       switch (showState.value) {
      case SHOW_EXPLAINTOUR :
        //console.log("*** words for explain tour",text)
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
      case SHOW_CHALLENGE :
        processWordsForChallenge(text)
        break
    }
  }

  function displayStatus() {
    parameterString1.value = colorCurrentValueString
    parameterString3.value = translateEnglishWords("Rated") + ": " + ratedCurrentValueString
    parameterString4.value = noVoiceWords ? "" : playKeywordCurrentValueString
    parameterString2.value = (challengeType == "correspondence") ? 
                correspondenceCurrentValueString : timeControlCurrentValueString
    if (challengeType == "friend" && friendDaysCurrentValue > 0)
      parameterString2.value = friendDaysCurrentValueString + " " + translateEnglishWords("per move")
    if (challengeType == "bot") {
      parameterString5.value = botCurrentValueString
      if (!isBotAccount(botCurrentValue))   // Lichess AI games are never rated
        parameterString3.value = translateEnglishWords("Rated") + ": " + translateEnglishWords("No")
    }
    parameterString6.value = verifyCurrentValue ? translateEnglishWords("Verify Move") + ": " + verifyCurrentValueString : ""
    statusString.value = translatePhrase("Issue Challenge ?")
  }
    

  function buildMultipleOptionsDisplay() {
    if (challengeType == "correspondence") {
      optionDisplay = [ colorChoiceStrings,correspondenceChoiceStrings,ratedChoiceStrings,playKeywordChoiceStrings]
      optionDisplayWords = [ colorChoiceWords,correspondenceChoiceWords,ratedChoiceWords,playKeywordChoiceWords]
      optionValue = [ colorChoiceValues,correspondenceChoiceValues,ratedChoiceValues,playKeywordChoiceValues]
      optionCurrent = [colorCurrentValue,correspondenceCurrentValue,ratedCurrentValue,playKeywordCurrentValue]
      optionValueStrings = [colorCurrentValueString,correspondenceCurrentValueString,ratedCurrentValueString,playKeywordCurrentValueString]
    }
    else {
      optionDisplay = [ colorChoiceStrings,timeControlChoiceStrings,ratedChoiceStrings,playKeywordChoiceStrings]
      optionDisplayWords = [ colorChoiceWords,timeControlChoiceWords,ratedChoiceWords,playKeywordChoiceWords]
      optionValue = [ colorChoiceValues,timeControlChoiceValues,ratedChoiceValues,playKeywordChoiceValues]
      optionCurrent = [colorCurrentValue,timeControlCurrentValue,ratedCurrentValue,playKeywordCurrentValue]
      optionValueStrings = [colorCurrentValueString,timeControlCurrentValueString,ratedCurrentValueString,playKeywordCurrentValueString]
    }
    // last in every list
    optionDisplay.push(verifyChoiceStrings)
    optionDisplayWords.push(verifyChoiceWords)
    optionValue.push(verifyChoiceValues)
    optionCurrent.push(verifyCurrentValue)
    optionValueStrings.push(verifyCurrentValueString)
    if (challengeType == "bot") {
      // the opponent first; a bot account Lichess says is offline is marked
      optionDisplay.unshift(BOT_CHOICES.map((c) => 
            (isBotAccount(c.value) && botOnline[botAccountName(c.value)] == false) ? c.label + " - offline" : c.label))
      optionDisplayWords.unshift(BOT_CHOICES.map((c) => c.words))
      optionValue.unshift(BOT_CHOICES.map((c) => c.value))
      optionCurrent.unshift(botCurrentValue)
      optionValueStrings.unshift(botCurrentValueString)
    }
    if (challengeType == "friend") {
      optionDisplay.splice(2, 0, friendDaysChoiceStrings)
      optionDisplayWords.splice(2, 0, friendDaysChoiceWords)
      optionValue.splice(2, 0, friendDaysChoiceValues)
      optionCurrent.splice(2, 0, friendDaysCurrentValue)
      optionValueStrings.splice(2, 0, friendDaysCurrentValueString)
    }
    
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

  function getArrayIndexFromValueMatch(choiceValues,current) {
    for (var i=0; i < choiceValues.length; i++)
      if (current == choiceValues[i])
        return (i)
    return (0)
  }

  function processOptionsJsonResponse (json) {
    //console.log(" in lichess options callback",json)
    if (json.hasOwnProperty('error')) {
      explainTourInitialize(null,generateErrorAlertText(json))
      return;
    }

    colorCurrentValue = json["color"]
    ratedCurrentValue = json["rated"]
    //console.log("from database rated and color",ratedCurrentValue,colorCurrentValue)
    timeControlCurrentValue = json["time_control"]
    correspondenceCurrentValue = json["correspondence"]
    playKeywordCurrentValue = json["play_keyword"]

    const colorIndex = getArrayIndexFromValueMatch(colorChoiceValues,colorCurrentValue)
    // not rated unless it says so (the first choice is "Yes")
    if (!ratedChoiceValues.some((value) => value == ratedCurrentValue))
      ratedCurrentValue = 0
    const ratedIndex = getArrayIndexFromValueMatch(ratedChoiceValues,ratedCurrentValue)
    const timeControlIndex = getArrayIndexFromValueMatch(timeControlChoiceValues,timeControlCurrentValue)
    const correspondenceIndex = getArrayIndexFromValueMatch(correspondenceChoiceValues,correspondenceCurrentValue)
    const playKeywordIndex = getArrayIndexFromValueMatch(playKeywordChoiceValues,playKeywordCurrentValue)

    // A value that isn't one of the choices (missing, or from an older
    // version) is shown as the first choice; send that same choice, so what's
    // on the screen is what Lichess gets.
    colorCurrentValue = colorChoiceValues[colorIndex]
    ratedCurrentValue = ratedChoiceValues[ratedIndex]
    timeControlCurrentValue = timeControlChoiceValues[timeControlIndex]
    correspondenceCurrentValue = correspondenceChoiceValues[correspondenceIndex]
    playKeywordCurrentValue = playKeywordChoiceValues[playKeywordIndex]

    colorCurrentValueString = translateEnglishWords(colorChoiceStrings[colorIndex])
    ratedCurrentValueString = translateEnglishWords(ratedChoiceStrings[ratedIndex])
    timeControlCurrentValueString = translateEnglishWords(timeControlChoiceStrings[timeControlIndex])
    correspondenceCurrentValueString = translateEnglishWords(correspondenceChoiceStrings[correspondenceIndex])
    playKeywordCurrentValueString = translatePhrase(playKeywordChoiceStrings[playKeywordIndex])

    botCurrentValue = botChoice(connectionStore.getLichessOptions.bot).value
    botCurrentValueString = translateEnglishWords(botChoice(botCurrentValue).label)

    const friendDaysIndex = getArrayIndexFromValueMatch(friendDaysChoiceValues, connectionStore.getLichessOptions.friend_days)
    friendDaysCurrentValue = friendDaysChoiceValues[friendDaysIndex]
    friendDaysCurrentValueString = translateEnglishWords(friendDaysChoiceStrings[friendDaysIndex])

    const verifyIndex = (connectionStore.getLichessOptions.verify_move == 1) ? 0 : 1      // No unless it says Yes
    verifyCurrentValue = verifyChoiceValues[verifyIndex]
    verifyCurrentValueString = translateEnglishWords(verifyChoiceStrings[verifyIndex])

    displayStatus()
    isLoading.value = false
  }
  

  function getChallengeOptions() {
    var formData = {
    }

    // the options kept on this device
    setTimeout(() => localLichessOptions(formData, processOptionsJsonResponse), 0)
  }

  function processSetOptionJsonResponse (json) {
    //console.log(" in set option callback",json)
    if (json.hasOwnProperty('error')) {
      explainTourInitialize(null,generateErrorAlertText(json))
      return;
    }
    getChallengeOptions()
  }

  function setOption(fieldName,value) {
    var formData = {
      name : fieldName,
      value : value
    }

    //console.log("Set Option ",formData)
    if (fieldName == "bot" || fieldName == "friend_days" || fieldName == "verify_move") {       // kept on the device
      connectionStore.setLichessOptions({ ...connectionStore.getLichessOptions,
                                          [fieldName] : (fieldName == "bot") ? value : parseInt(value) })
      setTimeout(() => getChallengeOptions(), 0)
      return
    }
    setTimeout(() => localSetLichessOption(formData, processSetOptionJsonResponse), 0)
  }

  function processRapidGameJsonResponse (json) {
    //console.log(" in rapid game callback",json)
    if (json.hasOwnProperty('error')) {
      explainTourInitialize(null,generateErrorAlertText(json))
      return;
    }

    if (json.hasOwnProperty("gameid")) {
      toolbarElements.value[TOOLBAR_CHALLENGE].disabled = false
      toolbarElements.value[TOOLBAR_OPTIONS].disabled = false
      toolbarTrigger.value++
      statusString.value = translateEnglishWords("Game Created")
      const gameId = json['gameid']
      //console.log("game created! ",gameId)
      playGame(gameId)
    }
    else {
      toolbarElements.value[TOOLBAR_CHALLENGE].disabled = false
      toolbarElements.value[TOOLBAR_OPTIONS].disabled = false
      toolbarTrigger.value++
      statusString.value = translateEnglishWords("Game Not Created")
    }
  }

  // Lichess AI: the game starts at once. A BOT account: wait for it to accept
  // (gameStart on the event stream) or decline (challengeDeclined); real-time
  // challenges expire after 20 seconds.
  function sendBotChallenge() {
          
    const ratedString = (ratedCurrentValue == 1) ? "true" : "false"
    var colorString = "random"
    var postData = ""
    var urlStr = "https://lichess.org/api/challenge/"
    
    if (colorCurrentValue == "w")
      colorString = "white"
    else
    if (colorCurrentValue == "b")
      colorString = "black"
    const timeControl = parseInt(timeControlCurrentValue)
    const minutes = Math.floor(timeControl / 100)
    const seconds = minutes * 60
    const increment = timeControl % 100

    challengeIssued = true

    if (isBotAccount(botCurrentValue)) {
      const formData = {
        color : colorString,
        rated : ratedString,
        "clock.limit" : seconds,
        "clock.increment" : increment
      }
      statusString.value = translateEnglishWords("Waiting") + " : " + botAccountName(botCurrentValue)
      startFriendChallengeTimer()      // re-enables the buttons once the challenge expires
      getLichessData(urlStr + botAccountName(botCurrentValue), lichessAccessToken, formData, processBotAccountChallengeResponse)
      return
    }

    const formData = {
      level : botCurrentValue.substring(2),       // "ai3" -> 3
      color : colorString,
      "clock.limit" : seconds,
      "clock.increment" : increment
    }
    getLichessData(urlStr + "ai", lichessAccessToken,formData, processLichessBotChallengeResponse) 
  }

  function processLichessBotChallengeResponse(json) {
    //console.log("**** JSON from BOT",json)
    toolbarElements.value[TOOLBAR_CHALLENGE].disabled = false
    toolbarElements.value[TOOLBAR_OPTIONS].disabled = false
    toolbarTrigger.value++

    if (json.hasOwnProperty('id')) {
      const gameId = json['id']
      playGame(gameId)
    }
    else
    if (json.hasOwnProperty('error'))
      statusString.value = (json['lichessConnectionEnded'] == true) ? json['error'] 
                                    : translateEnglishWords("Game Not Created")
  }

  // The challenge is sent; the game starts when the bot accepts (event stream).
  // Lichess refuses some challenges outright, e.g. a time control the bot won't play.
  function processBotAccountChallengeResponse(json) {
    //console.log("**** JSON from BOT account",json)
    if (json.hasOwnProperty('error')) {
      toolbarElements.value[TOOLBAR_CHALLENGE].disabled = false
      toolbarElements.value[TOOLBAR_OPTIONS].disabled = false
      toolbarTrigger.value++
      stopChallengeTimer()
      if (json['lichessConnectionEnded'] == true) {
        statusString.value = json['error']
        return
      }
      const lichessMessage = json.error?.response?.data?.error
      statusString.value = translateEnglishWords("Challenge Declined") + ((lichessMessage) ? " : " + lichessMessage : "")
    }
  }

  // A clock challenge: the buttons come back now, and the screen waits for the
  // friend (gameStart, challengeDeclined, or the timer when it expires).
  // Days per move: the friend can accept any time, here or later; the game is
  // then in Open Games. Lichess refuses some outright (e.g. a friend who takes
  // no challenges), and says why.
  function processFriendChallengeResponse(json) {
    //console.log("************   Friend Challenge Response",json)
    toolbarElements.value[TOOLBAR_CHALLENGE].disabled = false
    toolbarElements.value[TOOLBAR_OPTIONS].disabled = false
    toolbarTrigger.value++
    if (json.hasOwnProperty('error')) {
      stopChallengeTimer()
      if (json['lichessConnectionEnded'] == true) {
        statusString.value = json['error']
        return
      }
      const lichessMessage = json.error?.response?.data?.error
      statusString.value = translateEnglishWords("Challenge Declined") + ((lichessMessage) ? " : " + lichessMessage : "")
      return
    }
    if (friendDaysCurrentValue > 0)
      statusString.value = translatePhrase("When Challenge Accepted, it will be in your 'Open Games' list")
  }

  function processRapidChallengeResponse(json) {
    //console.log("************   Rapid Challenge Response",json)
    toolbarElements.value[TOOLBAR_CHALLENGE].disabled = false
    toolbarElements.value[TOOLBAR_OPTIONS].disabled = false
    toolbarTrigger.value++
    statusString.value = translateEnglishWords("*** Send Challenge Again ? ***")
  }

  var challengeTimerId = null

  function stopChallengeTimer() {
    if (challengeTimerId != null)
      clearInterval(challengeTimerId)
    challengeTimerId = null
  }

  function startFriendChallengeTimer() {
    const timerSleepAmount = 21000

    stopChallengeTimer()
    function oneInterval() {
      stopChallengeTimer()
      toolbarElements.value[TOOLBAR_CHALLENGE].disabled = false
      toolbarElements.value[TOOLBAR_OPTIONS].disabled = false
      toolbarTrigger.value++
      statusString.value = translateEnglishWords("*** Challenge Expired .  Send Again ? ***")
    }
    challengeTimerId = setInterval(oneInterval, timerSleepAmount)
  }

  // send Friend challenges straight to lichess.org
  function sendFriendChallenge() {
          
    const ratedString = (ratedCurrentValue == 1) ? "true" : "false"
    var colorString = "random"
    var postData = ""
    var urlStr = "https://lichess.org/api/challenge/" + friendInfo.id
    
    if (colorCurrentValue == "w")
      colorString = "white"
    else
    if (colorCurrentValue == "b")
      colorString = "black"
      
    const minutes = Math.floor(timeControlCurrentValue / 100)
    const seconds = minutes * 60
    const increment = timeControlCurrentValue % 100

    var formData = {
      color : colorString,
      rated : ratedString,
      "clock.limit" : seconds,
      "clock.increment" : increment
    }
    if (friendDaysCurrentValue > 0)
      formData = {
        color : colorString,
        rated : ratedString,
        days : friendDaysCurrentValue
      }
        
    //console.log("URL",urlStr)
    //console.log("formdata",formData)
    //console.log("accesstoken",lichessAccessToken)

    challengeIssued = true
    if (friendDaysCurrentValue == 0)     // a correspondence challenge doesn't expire
      startFriendChallengeTimer()
    getLichessData(urlStr, lichessAccessToken,formData, processFriendChallengeResponse) 
  }

  function sendRapidChallenge() {
          
    const ratedString = (ratedCurrentValue == 1) ? "true" : "false"
    var colorString = "random"
    var postData = ""
    var urlStr = "https://lichess.org/api/board/seek"
    
    if (colorCurrentValue == "w")
      colorString = "white"
    else
    if (colorCurrentValue == "b")
      colorString = "black"
      
    const minutes = Math.floor(timeControlCurrentValue / 100)
    const seconds = minutes * 60
    const increment = timeControlCurrentValue % 100

    var formData = {
      color : colorString,
      rated : ratedString,
      "time" : minutes,
      "increment" : increment
    }
        
    //console.log("URL",urlStr)
    //console.log("accesstoken",lichessAccessToken)
    //console.log("formData",formData)

    challengeIssued = true
    getLichessData(urlStr, lichessAccessToken,formData, processRapidChallengeResponse) 
  }

  function playGame(gameId) {
    connectionStore.setLichessGameId(gameId + ",/lichesschallenge")
    isDoneWithLichessStream = true
    // if there isn't an active stream, we can leave. Other flag to end stream
    emit("where-next","/lichessplay")

    // if (!hasActiveLichessStream)
    //   emit("where-next","/lichessplay")
    // else {
    //   exitDestination = "/lichessplay"
    //   isDoneWithLichessStream = true
    //   exitWhenAborted = true;
    //   waitingToExitTimer()
    // }
    //router.replace("/lichessplay")
    // router push
  }

  // this comes back from lichess.org
  function processLichessCorrespondenceChallengeResponse(json) {
    //console.log(" in lichess correspondence challenge callback",json)
    if (json.hasOwnProperty('error')) {
      explainTourInitialize(null,generateErrorAlertText(json))
      return;
    }

    statusString.value = translatePhrase("When Challenge Accepted, it will be in your 'Open Games' list")
    toolbarElements.value[TOOLBAR_CHALLENGE].disabled = false
    toolbarElements.value[TOOLBAR_OPTIONS].disabled = false
    toolbarTrigger.value++
  }

  // send correspondence challenges straight to lichess.org
  function sendCorrespondenceChallenge() {
          
    const ratedString = (ratedCurrentValue == 1) ? "true" : "false"
    var colorString = "random"
    var postData = ""
    var urlStr = "https://lichess.org/api/board/seek"
    
    if (colorCurrentValue == "w")
        colorString = "white"
    else
    if (colorCurrentValue == "b")
        colorString = "black"

    const days = parseInt(correspondenceCurrentValue)

    var formData = {
      color : colorString,
      rated : ratedString,
      days : days
    }  

    //console.log("URL",urlStr)
    //console.log("accesstoken",lichessAccessToken)
    //console.log("formdata",formData)

    challengeIssued = true
    getLichessData(urlStr, lichessAccessToken,formData, processLichessCorrespondenceChallengeResponse) 
  }

  function processFriendGameJsonResponse (json) {
    //console.log(" in friend game callback",json)
    if (json.hasOwnProperty('error')) {
      explainTourInitialize(null,generateErrorAlertText(json))
      return;
    }

    toolbarElements.value[TOOLBAR_CHALLENGE].disabled = false
    toolbarElements.value[TOOLBAR_OPTIONS].disabled = false
    toolbarTrigger.value++

    if (json.hasOwnProperty("gameid")) {
      const gameId = json['gameid']
      if (gameId == "DECLINE")
        statusString.value = translatePhrase("Challenge Declined")
      else {
        statusString.value = translatePhrase("Challenge Accepted")
        //console.log("game created! ",gameId)
        playGame(gameId)
      }
    }
    else
      statusString.value = translateEnglishWords("No Response")
  }

</script>

<style scoped>

.ask-row {
  text-align: center;
  padding: 24px 16px;
}
.ask-btn {
  min-width: min(100%, 520px);
  min-height: 110px;
  padding: 16px 32px;
  border: none;
  border-radius: 12px;
  background: #1b1b6b;
  color: #fff;
  font-size: 1.8em;
  font-weight: 700;
  cursor: pointer;
}
.ask-btn:hover { filter: brightness(1.35); }

.overline-label {
  text-decoration-line: underline; /* Applies an overline to the text */
  text-decoration-color: red; /* Sets the color of the overline */
  text-decoration-thickness: 3px; /* Sets the thickness of the overline */
}

</style>