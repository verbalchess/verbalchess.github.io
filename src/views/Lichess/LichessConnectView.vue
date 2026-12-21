<template>
   <ion-page id="lichessarena-page">
    <ion-content>
      <TopLine :style="styleTopline" title="Lichess Connect" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
      <div :style="styleMiddle" id="lichess_connect">
        <ion-item>
          <ion-label>
            <h1>{{  title }}</h1>
          </ion-label>
        </ion-item>
        <ion-item>
          <div v-html="brand(message)"></div>
        </ion-item>
      </div>
      <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
    </ion-content>
  </ion-page>
  
</template>

<script setup>

  import { IonPage, IonContent,IonList,IonItem,IonLabel  } from '@ionic/vue';
  import { computed } from "@vue/reactivity"

  import { buildStyleToolbar, buildStyleTopline,buildStyleMiddle,availableWidthHeight,  scrollElement,
    calculateChessBoardRect, isScreenPortraitOrientation } from '@/composables/screenSize'

  import { ref, watch } from 'vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import { useRouter } from 'vue-router';
  import { useConnectionStore } from '@/stores/connectionStore';
  import { useWindowSizeStore } from '@/stores/windowSizeStore';

  import { doStartupCheck } from '@/composables/startupCheck.js'
  import { startLichessLogin, finishLichessLogin, isReturnFromLichess } from '@/composables/lichessLogin.js'
  import { brand } from '@/composables/appFlavour.js'      // "Verbal Chess" -> "ChessVis" in the ChessVis build
  import { pendingLichessInvite, lichessInviteDestination, clearLichessInvite } from '@/composables/lichessInvite.js'
  import { useGetData, getWebSiteURL } from '../../composables/getData.js'
  import SingleOption from '@/components/SingleOption.vue'
  import { parseWordsSaid , parseGeneralWordsSaid } from '@/composables/wordlistSupport.js'

  const emit = defineEmits(['where-next','word-list','mic-is-muted'])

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
  const windowSizeStore = useWindowSizeStore()

  var lichessAccessToken = connectionStore.getLichessAccessToken

  const isDark = ref(connectionStore.getDarkmode != "light")

  const wordlist = ref("command done connect ignore")
  const wordlistTrigger = ref(0)

  const title = ref("Connect to Lichess")
  // voice off: tap rather than say
  const message = ref((connectionStore.getUseVoice == "no" ? "Tap 'Connect'" : "Say 'command connect'") +
                      " to bring up a lichess.org screen where you'll indicate to Lichess that 'Verbal Chess' has permission to play using your Lichess account." +
                      (connectionStore.getUseVoice == "no" ? "" :
                       " (Some browser's require an actual 'click' on the 'Connect' button to bring up the Lichess webpage.)<p>Note: the speech recognizer doesn't help with the Lichess Login."))

  // came from an invite link (composables/lichessInvite.js): the challenge comes next
  const invitedBy = pendingLichessInvite()
  if (invitedBy != "")
    message.value = "To play '" + invitedBy + "', connect Verbal Chess to your Lichess account first.<p>" + message.value

  // after connecting: the invite's challenge, or the Lichess menu
  function whereAfterConnecting() {
    return (pendingLichessInvite() != "") ? lichessInviteDestination() : "/lichessmenu"
  }

  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))

  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted",microphoneIsMuted.value)

  const TOOLBAR_CONNECT = 0

  const toolbarElements = ref([
    { index : TOOLBAR_CONNECT, label : "Connect" ,disabled : false},
  ])
  const toolbarTrigger = ref(0)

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
    if (isReturnFromLichess())
      completeLichessLogin()
    else
    // an invite, and the hosted version's startup check found this account's token
    if (invitedBy != "" && connectionStore.getLichessAccessToken != "")
      emit("where-next",whereAfterConnecting())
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

  function explainTourInitialize(errorText) {
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = (errorText == null) ? "lichess_connect" : ("ERROR:" + errorText);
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
        showState.value = SHOW_MENU
        wordlist.value = wordlistMenu
        emit("word-list",wordlist.value)

        wordlistTrigger.value++
        break
    }
  }

  // END Explain Tour Routines

  function toolbarClick(arrayIndex) {
    if (arrayIndex == 0)
      processWords("command connect")
    else
      processWords("command done")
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
        if (currentWord == "connect") {
            return ["connect",""]
        }
        if (currentWord == "done") {
            return ["done",""]
        }
       
        currentWord = nextWord;
        nextWord = nextNextWord;
        nextNextWord = (i < words.length - 3) ? words[i + 3] : "xyz";
    }
    return (["ignore",""]);
  }

  function processWords(text) {
    //console.log("text in Connect ",text)
    var returnArray = parseWordsSaid(text,parseCommands)
    //console.log("command found",returnArray)

    switch (returnArray[0]) {
      case "connect" :
        //console.log("********* CONNECT")
        connectToLichess()
        break
      case "done" :
        clearLichessInvite()        // not connecting: the invite is dropped
        emit("where-next","/lichessmenu")
        //router.replace({ path: "/lichessmenu"})
        break
    }
  }

  // Sends this tab to Lichess to give permission. Lichess sends it back to the
  // app, which opens this screen again and finishes in completeLichessLogin().
  function connectToLichess() {
    message.value = "Opening Lichess…"
    startLichessLogin().catch((e) => {
      message.value = "Couldn't open the Lichess sign-in: " + e.message
    })
  }

  async function completeLichessLogin() {
    title.value = "Connecting to Lichess"
    message.value = "Finishing the connection…"

    const result = await finishLichessLogin()
    if (result.error) {
      title.value = "Not connected"
      message.value = result.error
      return
    }

    // The Lichess screens use the token from the browser.
    connectionStore.setLichessAccessToken(result.token)
    connectionStore.setLichessUserid(result.lichessUserid)

    // The hosted version also keeps it with the user's account, so the
    // other devices and apps they sign in on are connected too.
    // Standalone stops here: the token stays on this device.
    if (!connectionStore.getUseServer) {
      title.value = "Connected"
      message.value = "Verbal Chess is connected to your Lichess account '" + result.lichessUserid + "'."
      emit("where-next",whereAfterConnecting())
      return
    }
    useGetData("getweb_verbal_lichess_save_token.php", { t: result.token }, (json) => {
      if (json.hasOwnProperty('error'))
        console.log("Lichess token not saved on the server", json)
      title.value = "Connected"
      message.value = "Verbal Chess is connected to your Lichess account '" + result.lichessUserid + "'."
      emit("where-next",whereAfterConnecting())
    })
  }

</script>

<style scoped>

</style>