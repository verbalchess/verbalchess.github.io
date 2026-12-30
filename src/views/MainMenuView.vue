<template>
  <ion-page id="mainmenu-page">
    <ion-content>

  <div v-if="showState == SHOW_EXPLAINTOUR">
    <ExplainTour :screen="explainTourScreen"
                  :wordsSpoken="explainTourWordsSpoken"
                  :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                @toolbar-click="explainTourToolbarClick" />

  </div>


  <div v-show="showState == SHOW_MAINMENU">

     <TopLine :style="styleTopline" :showDone="showDone" :title="mainTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>

      <ion-list id="mainmenu" :style="styleMiddle">
        <!-- on an iPhone/iPad in Chrome, Edge or Firefox: suggest Safari, once -->
        <ion-item v-if="showSafariTip" lines="none" aria-live="polite">
          <ion-label class="ion-text-wrap">
            <p>{{ safariTipText }}</p>
          </ion-label>
          <ion-button slot="end" size="small" @click="dismissSafariTip">{{ translatePhrase("OK") }}</ion-button>
        </ion-item>
        <ion-item v-show="!audioCanBeHeard" class="enable-audio-item" aria-live="polite">
          <ion-button expand="block" size="medium" :disabled="disableAudioCanBeHeard" @click="sayWelcomeMp3(false)">
            <span class="ion-text-wrap">{{ enableSpeechButton }}</span>
          </ion-button>
        </ion-item>
        <!-- voice off: big tiles to tap, as Chessvis AI; voice on: the list -->
        <MenuTiles remember="main" fit v-if="!voiceOn" :items="mainTiles" tone="red" @pick="mainTilePicked" />
        <template v-if="voiceOn">
        <ion-item>
          <ion-label @click="onClick('/accountmenu')">
            {{ youLoginRegisterText }}
          </ion-label>
        </ion-item>
        <ion-item>
          <ion-label @click="onClick('/lichessmenu')">
            {{ playLichessString }}
          </ion-label>
        </ion-item>
        <ion-item>
          <ion-label @click="onClick('/enginemenu')">
            {{ playEnginesString }}
          </ion-label>
        </ion-item>
        <!-- public from 4.0 (they were behind ?preview=on).
             Visualization, Puzzles, Openings and Learn With Coach -->
        <ion-item v-if="preview">
          <ion-label @click="onClick('/puzzlemenu')">
            {{ puzzlesString }}
          </ion-label>
        </ion-item>
        <ion-item v-if="preview">
          <ion-label @click="onClick('/visualizationmenu')">
            {{ visualizationString }}
          </ion-label>
        </ion-item>
        <ion-item v-if="preview">
          <ion-label @click="onClick('/openingsmenu')">
            {{ openingsString }}
          </ion-label>
        </ion-item>
        <!-- the Beginner's Guide to Chess, and the menu's new order (Henry, Dec 30): only with
             ?preview=on, until they're turned on. Then Learn is "More Learning", and Show
             Landing Page is in Preferences -->
        <ion-item v-if="guideIsOn">
          <ion-label @click="onClick('/guide')">
            {{ guideShortString }}
          </ion-label>
        </ion-item>
        <ion-item v-if="preview">
          <ion-label @click="onClick('/learnmenu')">
            {{ guideIsOn ? moreLearningString : learnString }}
          </ion-label>
        </ion-item>
        <ion-item v-if="preview && !guideIsOn">
        <ion-label class="ion-text-wrap" @click="onClick('/whatsnew')">
          {{ whatsNewString }}<span v-if="unseenTitle">: <b>{{ unseenTitle }}</b></span><span v-else-if="lastNewsDate"> ({{ lastNewsDate }})</span>
        </ion-label>
        </ion-item>
        <ion-item v-if="!guideIsOn">
        <ion-label @click="onClick('/landingpage')">
          {{ showLandingPageString }}
        </ion-label>
        </ion-item>


        <ion-item v-if="isUrlFromAndroid">
          <ion-label @click="onClick('android')">
            {{ translatePhrase("Return To Android Version") }}
          </ion-label>
        </ion-item>
        <ion-item v-if="isUrlFromIOS">
          <ion-label @click="onClick('IOS')">
            {{ translatePhrase("Return To IOS Version") }}
          </ion-label>
        </ion-item>
        </template>
        <ion-item v-if="voiceOn">
          <ion-label color="danger">
            <h3>
              <span>{{ part1ofInfoLine }}</span>
              <span class="italics"> '{{ part2ofInfoLine }}' </span>
              <span>{{ part3ofInfoLine }}</span>
            </h3>
          </ion-label>
        </ion-item>
  
       </ion-list>
    <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
  </div>

      </ion-content>
  </ion-page>
  

</template>

<script setup>

import { IonButton, IonPage, IonContent,IonList,IonItem,IonLabel  } from '@ionic/vue';

import { computed } from "@vue/reactivity"
import { storeToRefs } from 'pinia';

import { ref, watch , onMounted } from 'vue'
import ToolBar from '@/components/ToolBar.vue'
import { inNativeApp } from '@/composables/nativeBridge.js'
import { APP_NAME } from '@/composables/appFlavour.js'
import { useConnectionStore } from '@/stores/connectionStore';
import { useWindowSizeStore } from '@/stores/windowSizeStore';
import { usePwaStore } from '@/stores/pwaStore';

import { SITE_HOST } from '@/composables/siteAddress.js'
import { translateEnglishWords, translatePhrase } from '@/composables/translation';
import { doStartupCheck } from '@/composables/startupCheck.js'
import TopLine from '@/components/TopLine.vue'
import { isEyeGaze } from '@/composables/eyegaze.js'
import { voiceAddMicrophoneSupport } from '@/composables/voicesSupport.js'
import { watchNextDeviceSpeech } from '@/composables/deviceVoices.js'
import { getURLContents } from '@/composables/getData.js'

import { buildStyleToolbar, buildStyleTopline,buildStyleMiddle,availableWidthHeight, scrollElement,
    calculateChessBoardRect, isScreenPortraitOrientation } from '@/composables/screenSize'

import ExplainTour from '@/components/ExplainTour.vue'
import MenuTiles from '@/components/MenuTiles.vue'
import { readNews, unseenNews } from '@/composables/news.js'
import { openedFrom } from '@/composables/menuReturn.js'
import { storage } from '@/composables/profileStorage.js'
import { profileLabel, playingAsText } from '@/composables/profiles.js'

const emit = defineEmits(['where-next','word-list','mic-is-muted','attempt-audio-resume','string-to-speak'])

const props = defineProps({
      wordsSaid : {
        type : String,
        default : ""
      },
      wordsSaidTrigger : {
        type : Number,
        default : 0
      },
    })


const pwaStore = usePwaStore();
const { isInstallable } = storeToRefs(pwaStore);

// ── Computed ───────────────────────────────────────────────────────────────
const isIos = computed(() =>
  /iphone|ipad|ipod/.test(navigator.userAgent.toLowerCase())
)

const isInstalled = computed(() =>
  window.matchMedia('(display-mode: standalone)').matches
)

const showIOSTile = computed(() =>
  (isIos.value && !isInstalled.value)
)

const wordsSaid = computed({get() {return props.wordsSaid}})
const wordsSaidTrigger = computed({get() {return props.wordsSaidTrigger}})

const connectionStore = useConnectionStore()

// EyeGaze Chess: its own name, with the version, which is otherwise on the Explain button
// that this mode leaves out (Henry, Dec 27)
const mainTitle = isEyeGaze() ? "EyeGaze Chess " + import.meta.env.VITE_APP_VERSION : APP_NAME     // (ChessVis in that build)
const windowSizeStore = useWindowSizeStore()

var url_a = storage.getItem("url_a")
const isUrlFromAndroid = ref(url_a != null && url_a == "android" && typeof(Android) != "undefined")
const isUrlFromIOS = ref(url_a != null && url_a == "ios")

const welcomeMp3URL = connectionStore.getWelcomeMp3URL
const audioCanBeHeard = ref(connectionStore.audioCanBeHeard)
const enableSpeechButton = ref(translatePhrase("For this device, you must click this button to allow program to speak"))

const wordlistMainMenu = (connectionStore.getPreview ? "beginner " : "") +      // ("command beginner": the Beginner's Guide, with ?preview=on)
  "command scroll up down my account preferences explain play lee chess on line online engine engines visualization puzzle puzzles opening openings explorer repertoire repertoires learn coach lesson new ignore mute listen show landing return done"
const wordlistTrigger = ref(0)

const disableAudioCanBeHeard = ref(false)

// Chrome, Edge and Firefox on iOS announce "Microphone access allowed" each
// time iOS restarts the microphone, which happens after every spoken move in
// standalone (device voices interrupt it). Safari doesn't, so it's suggested
// once; the tip doesn't come back after OK.
const IOS_OTHER_BROWSER = (/iPhone|iPad|iPod/.test(navigator.userAgent) ||
                           (navigator.platform == "MacIntel" && navigator.maxTouchPoints > 1)) &&
                          /CriOS|FxiOS|EdgiOS|OPiOS/.test(navigator.userAgent)
const APPLE_MOBILE = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
                     (navigator.platform == "MacIntel" && navigator.maxTouchPoints > 1)
const SAFARI_TIP_KEY = "safariTipDismissed"
function safariTipDismissed() {
  try { return storage.getItem(SAFARI_TIP_KEY) == "yes" } catch (e) { return false }
}
const showSafariTip = ref(IOS_OTHER_BROWSER && !safariTipDismissed())
const safariTipText = translatePhrase("For the best experience on iPhone and iPad, open verbalchess.github.io in Safari and add it to your Home Screen.")
  .replace("verbalchess.github.io", SITE_HOST)
function dismissSafariTip() {
  try { storage.setItem(SAFARI_TIP_KEY, "yes") } catch (e) {}
  showSafariTip.value = false
}

// A real phrase in each language (it was "Play on line - Lichess" word by word: "spielen ein
// linie" in German). Said as "play online", "play on line", "play on" (Henry, Dec 30), or
// "lee chess"; French "en ligne" is heard by its "ligne".
const playLichessString = ref(translatePhrase("Play Online: Lichess"))
const playEnginesString = ref(translateEnglishWords("Play Engines & Friends"))
// Everything that was behind ?preview=on is public from 4.0; the switch itself
// (connectionStore getPreview) stays for features to come.
const preview = true
const whatsNewString = ref(translatePhrase("What's New"))
// after What's New: the newest headline not seen yet, in bold (composables/news.js),
// or else the date of the latest news
const unseenTitle = ref("")
const lastNewsDate = ref("")
if (preview)
  readNews().then((items) => {
    const unseen = unseenNews()
    unseenTitle.value = (unseen.length > 0) ? unseen[0].title : ""
    lastNewsDate.value = (items.length > 0) ? (items[0].date || "") : ""
  })
const visualizationString = ref(translateEnglishWords("Visualization"))
const puzzlesString = ref(translateEnglishWords("Puzzles"))
const openingsString = ref(translatePhrase("Openings & Repertoires"))      // (with "&" in the list too: Henry, Dec 30)
// Learn & My Games: My Games and Study With Your Coach (LearnMenuView.vue)
const learnString = ref(connectionStore.getUseVoice != "no" ? translatePhrase("Learn and My Games") : translatePhrase("Learn & My Games"))
const showLandingPageString = ref(translateEnglishWords("Show Landing Page"))
// The Beginner's Guide to Chess (GuideView.vue), first in the menu. Not public yet: it shows
// only on a device where ?preview=on was opened (Henry, Dec 30: on after the January 18 rollout).
// Not in EyeGaze Chess until it has been tried by eye.
const guideIsOn = connectionStore.getPreview && !isEyeGaze()
const guideString = translatePhrase("Beginner's Guide to Chess")
const guideShortString = translatePhrase("Beginner's Guide")
const moreLearningString = translatePhrase("More Learning & My Games")      // (with "&", as "Play Engines & Friends": Henry, Dec 30)

// touch only: no "Say 'Command Explain'" line
const voiceOn = connectionStore.getUseVoice != "no"
const part1ofInfoLine = ref(translatePhrase("Say"))
const part2ofInfoLine = ref(translateEnglishWords("Command Explain"))
const part3ofInfoLine = ref(translatePhrase("for help on any screen"))
const explainString = ref(translateEnglishWords("Explain & Show New Info"))

// show "done" if IOS
const showDone = ref(isUrlFromIOS.value)

const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))

const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
emit("mic-is-muted",microphoneIsMuted.value)

const wordlist = ref(wordlistMainMenu)
emit("word-list",wordlistMainMenu)

var seenTour = connectionStore.getSeenTour

// For testing
//connectionStore.setPreviouslySeenProgramVersion("0.0.0")
//seenTour = ""

const verbalVersion = connectionStore.getVersion
const isDark = ref(connectionStore.getDarkmode != "light")

const urlParams =  new URLSearchParams(window.location.search)

const SHOW_MAINMENU = 0
const SHOW_EXPLAINTOUR = 1
const SHOW_DOWNLOADING = 2
const showState = ref(SHOW_MAINMENU)

const TOOLBAR_EXPLAIN = 0

const toolbarElements = ref([
  { index : TOOLBAR_EXPLAIN, label : explainString.value + " V(" + verbalVersion + ")" ,disabled : false},
  ])
// With ?preview=on for now (Henry, Dec 30): What's New is in Preferences, so the button is
// "Explain" with the version (its "& Show New Info" was for help pages marked new, and none
// is any more), and while there is news not seen yet a second button, "★ What's New", opens
// it. Reading the news takes that button away again.
const toolbarTrigger = ref(0)
const TOOLBAR_NEWS = 1
const newsFlag = computed(() => guideIsOn && !!unseenTitle.value)
function setMainToolbar() {
  if (!guideIsOn) return
  toolbarElements.value = [{ index : TOOLBAR_EXPLAIN, label : translateEnglishWords("Explain") + " V(" + verbalVersion + ")", disabled : false },
                           ...(newsFlag.value ? [{ index : TOOLBAR_NEWS, label : "★ " + whatsNewString.value, disabled : false }] : [])]
  toolbarTrigger.value++
}
setMainToolbar()
watch(newsFlag, setMainToolbar)


const explainTourWordsSpoken = ref("")
const explainTourScreen = ref("")
const explainTourWordsSpokenTrigger = ref(0)


// with 2+ player profiles: "Preferences: Sarah" (said by its first word, as before)
function preferencesText() {
  const name = profileLabel()
  return translateEnglishWords("Preferences") + (name ? ": " + name : "")
}

const youLoginRegisterText = ref(preferencesText())

const welcomeMessageSaid = false

// home page

var verbalHomePage = "app"

// speaking

var voices = []
var engineVoiceNumber = -1
var playerVoiceNumber = -1

 watch(wordsSaidTrigger, (newVal,oldVal) => {
     //console.log('*********** words said ',props.wordsSaid)
     processWords(props.wordsSaid)
   })

 watch(() => windowSizeStore.getWindowSize, () => {
    styleToolbar.value = buildStyleToolbar(availableWidthHeight())
    styleTopline.value = buildStyleTopline(availableWidthHeight())
    styleMiddle.value = buildStyleMiddle(availableWidthHeight())
  })

  // https://stackoverflow.com/questions/12489546/getting-a-browsers-name-client-side

  var hasPlayed = false;
  function handleFirstPlay(event) {
    if (!hasPlayed) {
      console.log("@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@ FIRST PLAY @@@@@@@@@@@@@@@@@@")
      hasPlayed = true;

      // Remove listener so this only gets called once.
      const aud = event.target;
      aud.removeEventListener("play", handleFirstPlay);

      connectionStore.setAudioCanBeHeard(true)
      audioCanBeHeard.value = true
      // Start whatever you need to do after first playback has started
    }
  }

  // the welcome, and with 2+ profiles who is playing ("Playing as Sarah")
  function welcomeText() {
    const playing = playingAsText()
    return translatePhrase("Welcome to Verbal Chess") + (playing ? ". " + playing : "")
  }

  // after the welcome clip (cloud voices), who is playing
  var playingAsWaiting = false
  function sayPlayingAsAfter(player) {
    const playing = playingAsText()
    if (!playing || !player || playingAsWaiting)
      return
    playingAsWaiting = true
    const ended = () => {
      if (!player.src.includes(welcomeMp3URL))      // another clip: wait on
        return
      player.removeEventListener("ended", ended)
      emit('string-to-speak', true, playing)
    }
    player.addEventListener("ended", ended)
  }

  // https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay

  function sayWelcomeMp3(firstTry) {
    if (!firstTry)
      disableAudioCanBeHeard.value = true

    // gemini suggestions adding this before the first speaking
    // if (navigator.audioSession) {
    //   navigator.audioSession.type = 'playback'; 
    // }

    // claude suggests this before VOSK but maybe it should be before first speaking?
    if ('audioSession' in navigator) {
      try {
        navigator.audioSession.type = 'play-and-record'
      } catch (e) {
        console.log('audioSession type not supported:', e)
      }
    }

    // Browsers (iOS always, Safari on a Mac usually) only let a page make sound after the
    // user taps something. So the welcome is tried first, and the button stays only if
    // the browser refuses it.
    // The device's voices (a copy of the app on another site: CLOUD_VOICES_HOST): the
    // welcome is said through App.vue like all other speech, and watchNextDeviceSpeech
    // tells whether it started. The tap speaks at once (an empty phrase, which unlocks
    // speech for the session) and then the welcome.
    // The cloud voices: the welcome clip, below; play() says whether
    // the browser allowed it, and a tap's play is what lets the page's audio player play
    // clips later (iOS needs a tap for that too).
    const serverVoice = connectionStore.getSpeechSource == "cloud"
    if (!serverVoice) {
      if (firstTry) {
        watchNextDeviceSpeech((allowed) => {
          if (!allowed)
            return                     // the button stays
          connectionStore.setAudioCanBeHeard(true)
          audioCanBeHeard.value = true
        })
        emit('string-to-speak', true, welcomeText())
        return
      }
      if ('speechSynthesis' in window && !inNativeApp())      // (in the apps, the app speaks)
        speechSynthesis.speak(new SpeechSynthesisUtterance(""))
      // the same tap unlocks the page's audio player, silently, so the cloud voices play
      // if they're chosen later (iOS refuses a clip in a player no tap has started)
      const player = document.getElementById("myAudio")
      if (player) {
        player.muted = true
        player.src = welcomeMp3URL
        player.play().then(() => { player.pause(); player.muted = false })
                     .catch(() => { player.muted = false })
      }
      emit('attempt-audio-resume')
      emit('string-to-speak', true, welcomeText())
      connectionStore.setAudioCanBeHeard(true)
      audioCanBeHeard.value = true
      disableAudioCanBeHeard.value = false
      return
    }

    // (No longer unlocks the device's voice here: on iPhone the empty line took the sound
    // away from the page, so the welcome faded out and the microphone stopped. eSpeak says
    // a line the server has no clip for, through the page's audio player.)
    if ('speechSynthesis' in window && !firstTry && !APPLE_MOBILE)
      speechSynthesis.speak(new SpeechSynthesisUtterance(""))

    var audioPlayer = document.getElementById("myAudio")
    audioPlayer.src = welcomeMp3URL
    sayPlayingAsAfter(audioPlayer)

    // Fire-and-forget — uses this gesture to also unlock VOSK's AudioContext
    emit('attempt-audio-resume')

    const startPlayPromise = audioPlayer.play()

    if (startPlayPromise !== undefined) {
      startPlayPromise
        .then(() => {
          connectionStore.setAudioCanBeHeard(true)
          audioCanBeHeard.value = true
          disableAudioCanBeHeard.value = false
        })
        .catch((error) => {
          console.log("***** SHOW BUTTON --- ", error)
          connectionStore.setAudioCanBeHeard(false)
          audioCanBeHeard.value = false
          disableAudioCanBeHeard.value = false
        })
    } else {
      console.log("********** start play promise is undefined")
    }
  }

  onMounted(() => {

    // give it a 500ms for the installable flag to get set
    
      setTimeout(function () {
      console.log("**** isINstallable",isInstallable.value)
      if (isInstallable.value) {
        // buttonArray.value.push({ index: 4,title : "Install App", program: "pwa", second : "", disabled:false})
        // buttonTrigger.value++
      }
    }, 500);

    if (audioCanBeHeard.value == false) {
      sayWelcomeMp3(true)
    }

  })

function getBrowserName() {
  const agent = window.navigator.userAgent.toLowerCase();
  const browser =
      agent.indexOf('edge') > -1 ? 'edge'
      : agent.indexOf('edg') > -1 ? 'chromium based edge'
      : agent.indexOf('opr') > -1 && window.opr ? 'opera'
      : agent.indexOf('chrome') > -1 && window.chrome ? 'chrome'
      : agent.indexOf('trident') > -1 ? 'ie'
      : agent.indexOf('firefox') > -1 ? 'firefox'
      : agent.indexOf('safari') > -1 ? 'safari'
      : 'other';

  //console.log(`*********************   ${agent}\n${browser}`);
  return (browser)
}

function afterStartupCallbackRoutine(stuffChanged) {

  // // look at passed URL parameter to see what the default home page is
  // if (urlParams.has('app')) {
  //   verbalHomePage = "app"
  //   connectionStore.setVerbalHomePage("app")
  // }
  // else
  // if (urlParams.has('program')) {
  //   verbalHomePage = "program"
  //   connectionStore.setVerbalHomePage("program")
  // }
  // else
  //   verbalHomePage = connectionStore.getVerbalHomePage
  // if (verbalHomePage == "program") {
  //   toolbarElements[TOOLBAR_SHOW_LANDING_PAGE].label = "Set Landing Page as web home"
  //   toolbarTrigger.value++
  // }
  
  youLoginRegisterText.value = preferencesText()

  checkForForceTour()
}

function checkForForceTour() {
    showState.value = SHOW_MAINMENU

    // (not in EyeGaze Chess: the tour is small text to scroll, about screens it leaves out)
    if (seenTour != "y" && !isEyeGaze()) {
      connectionStore.setSeenTour("y")
      connectionStore.setPreviouslySeenProgramVersion(verbalVersion)
      seenTour = "y"
      explainTourInitialize(false)
    }
    else {
      // has the version number changed?
      // let previousVersion = connectionStore.getPreviouslySeenProgramVersion
      // let previousParts = previousVersion.split(".")
      // let currentParts = verbalVersion.split(".")
      // if (previousParts[0] != currentParts[0] || previousParts[1] != currentParts[1]) {
      //       connectionStore.setPreviouslySeenProgramVersion(verbalVersion)
      //       explainTourInitialize(true)
      // }
    }
}

// the same choices as the list, as tiles (voice off), with a line under the main ones.
// Tiles have their own names and order: with voice on, the list's names are the words said.
const mainTiles = computed(() => {
  const tiles = []
  // EyeGaze Chess: only what works by eye (handoffs/eyegaze-chess.md), so nobody ends up
  // on a screen with small things to click
  if (isEyeGaze())
    return [
      { label : translatePhrase("Play Computer"), sub : translatePhrase("Play Stockfish and Maia"), go : "/enginemenu" },
      { label : translatePhrase("Play Lichess"), sub : translatePhrase("Challenge Players Everywhere"), go : "/lichessmenu" },
      // Puzzles (Henry, Dec 27, as the old EyeGaze had): straight to the regular puzzles, with
      // no menu between. Not the visualized, timed or blindfold ones. The board takes clicks.
      { label : puzzlesString.value, sub : translatePhrase("5M Puzzles From Lichess"), go : "/puzzles/puzzles" },
      // Learn (Henry, Dec 27): for someone with ALS who wants to learn the game, and so it
      // can be tried by eye and reported on. Its boards still take clicks on their squares.
      { label : translateEnglishWords("Learn"), sub : translatePhrase("First steps, books, exercises and endgames"), go : "/learnmenu" },
      { label : translateEnglishWords("Preferences"), sub : profileLabel(), go : "/accountmenu" },
      { label : translatePhrase("EyeGaze Overview"), sub : translatePhrase("What it is and how it works"), go : "/eyegazelanding" }
    ]
  // The menu's new order (Henry, Dec 30), with the Beginner's Guide: only with ?preview=on for
  // now. Preferences first, with whose profile it is; then playing, training, and learning.
  if (guideIsOn) {
    tiles.push({ label : translateEnglishWords("Preferences"), sub : profileLabel(), go : "/accountmenu" })
    tiles.push({ label : playLichessString.value, sub : translatePhrase("Challenge Players Everywhere"), go : "/lichessmenu" })
    tiles.push({ label : playEnginesString.value, sub : translatePhrase("Play Stockfish and Maia"), go : "/enginemenu" })
    tiles.push({ label : puzzlesString.value, sub : translatePhrase("5M Puzzles From Lichess"), go : "/puzzlemenu" })
    tiles.push({ label : visualizationString.value, sub : translatePhrase("Who's Guarding Whom"), go : "/visualizationmenu" })
    tiles.push({ label : openingsString.value, sub : translatePhrase("Explore and Build Repertoires"), go : "/openingsmenu" })
    tiles.push({ label : guideShortString, sub : translatePhrase("New to chess? Start here"), go : "/guide" })
    tiles.push({ label : moreLearningString, sub : translatePhrase("Exercises, endgames and your own games"), go : "/learnmenu" })
    // (What's New: in Preferences; the button at the bottom flags news not seen yet)
    if (isUrlFromAndroid.value)
      tiles.push({ label : translatePhrase("Return To Android Version"), go : "android" })
    if (isUrlFromIOS.value)
      tiles.push({ label : translatePhrase("Return To IOS Version"), go : "IOS" })
    return tiles
  }
  // Puzzles and Visualization first
  if (preview) {
    if (preview) {
      tiles.push({ label : puzzlesString.value, sub : translatePhrase("5M Puzzles From Lichess"), go : "/puzzlemenu" })
      tiles.push({ label : visualizationString.value, sub : translatePhrase("Who's Guarding Whom"), go : "/visualizationmenu" })
    }
  }
  // Maia is on the device with preview (composables/maiaEngine.js)
  tiles.push({ label : translatePhrase("Play Computer"),
               sub : preview ? translatePhrase("Play Stockfish and Maia") : translatePhrase("Play Stockfish - even or with odds"),
               go : "/enginemenu" })
  tiles.push({ label : translatePhrase("Play Lichess"), sub : translatePhrase("Challenge Players Everywhere"), go : "/lichessmenu" })
  if (preview) {
    tiles.push({ label : translatePhrase("Openings & Repertoires"), sub : translatePhrase("Explore and Build Repertoires"), go : "/openingsmenu" })
    tiles.push({ label : learnString.value, sub : translatePhrase("Exercises, endgames and your own games"), go : "/learnmenu" })
  }
  tiles.push({ label : translateEnglishWords("Preferences"), sub : profileLabel(), go : "/accountmenu" })
  if (preview)
    tiles.push({ label : whatsNewString.value, sub : unseenTitle.value || lastNewsDate.value,
                 subBold : !!unseenTitle.value, go : "/whatsnew" })
  // (Show Landing Page: in Preferences, voice off)
  // (Install App: in Preferences, Henry Dec 21)
  if (isUrlFromAndroid.value)
    tiles.push({ label : translatePhrase("Return To Android Version"), go : "android" })
  if (isUrlFromIOS.value)
    tiles.push({ label : translatePhrase("Return To IOS Version"), go : "IOS" })
  return tiles
})

function mainTilePicked(i) {
  onClick(mainTiles.value[i].go)
}

function onClick(path,puzzleOption) {

  if (path == "install") {
    console.log("install")
    if (showIOSTile.value) {
      console.log("IOS Install note")
      explainIOS()
    }
    else {
      console.log("Install APP")
      pwaStore.installApp()
    }
    return
  }

  if (path == "IOS") {
    window.webkit.messageHandlers.myHandler.postMessage('DONE');
    return
  }

  if (path == "android") {
    console.log("is android",Android)
    Android.AndroidMessage("DONE","")
    return
  }

  //console.log("################### PATH ",path,puzzleOption)
  if (path == "/puzzles" || path == "/movefollowing") {
    //console.log("path is puzzles or movefollowing")
    connectionStore.setPlayType(puzzleOption)
  }
  emit("where-next",path)
}

// function openInNewTab(href) {
//   Object.assign(document.createElement('a'), {
//     target: '_blank',
//     rel: 'noopener noreferrer',
//     href: href,
//   }).click();
// }


// function showLandingPage() {
//   openInNewTab("https://www.verbalchess.fun/?app")
//   //window.location.href = "https://www.verbalchess.fun/?app"
// }

// START Explain Tour Routines

function explainTourInitialize(startWithNew) {
  explainTourScreen.value = (startWithNew) ? "mainnew" : "main";
  wordlist.value = connectionStore.getExplainTourWords
  emit("word-list",wordlist.value)

  wordlistTrigger.value++
  showState.value = SHOW_EXPLAINTOUR
}

function explainIOS() {
  explainTourScreen.value = "install_ios";
  wordlist.value = connectionStore.getExplainTourWords
  emit("word-list",wordlist.value)

  wordlistTrigger.value++
  showState.value = SHOW_EXPLAINTOUR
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
        showState.value = SHOW_MAINMENU
        wordlist.value = wordlistMainMenu
        emit("word-list",wordlist.value)

        wordlistTrigger.value++
        break
  }
}

// END Explain Tour Routines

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

function toolbarClick(arrayIndex) {
  switch (arrayIndex) {
    case TOOLBAR_EXPLAIN :
      processWords("command explain")
      break
    case TOOLBAR_NEWS :
      openedFrom("/whatsnew", "/")
      emit("where-next", "/whatsnew")
      break
  }
}

function mainMenuProcessWord(returnArray) {
  var url = ""

  switch (returnArray[0]) {
    case "scroll" :
      scrollElement("mainmenu",returnArray[1])
      break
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
      explainTourInitialize(false)
      break;
    case "return" :
      if (isUrlFromIOS.value)
        onClick("IOS")
      else
      if (isUrlFromAndroid.value)
        onClick("android")
      break;
    case "engine" :
    case "engines" :
      //console.log("ENGINE MENU")
      emit("where-next","/enginemenu")
      break
    case "visualization" :
    case "puzzles" :
      if (preview)
        emit("where-next", (returnArray[0] == "puzzles") ? "/puzzlemenu" : "/visualizationmenu")
      break
    case "news" :
      if (preview)
        emit("where-next","/whatsnew")
      break
    case "guide" :
      emit("where-next","/guide")
      break
    case "explorer" :
    case "learn" :
      if (preview)
        emit("where-next", (returnArray[0] == "explorer") ? "/openingsmenu" : "/learnmenu")
      break
    case "lichess" :
      //console.log("LICHESS MENU")
      emit("where-next","/lichessmenu")
      break
    case "done" :
      if (isUrlFromIOS.value)
        onClick("IOS")
      break
    case "support" :
      //console.log("SUPPORT MENU")
      emit("where-next","/accountmenu")
      break
    case "landing" :
      emit("where-next","/landingpage")
      break
    case "account" :
      //console.log("Account menu")
      emit("where-next","/accountmenu")
      break
    case "set_program" :
      url = "https://www.verbalchess.fun/set_program.html"
      location.href = url
      break
    case "set_app" :
      url = "https://www.verbalchess.fun/set_app.html"
      location.href = url
      break
  }
}

function processWords(text) {
  //console.log("text in Main Menu ",showState.value,text)

  switch (showState.value) {
    case SHOW_DOWNLOADING :
      timerCanStop = true
      if (text == "model-loaded") {
        doStartupCheck(false,afterStartupCallbackRoutine)
      }
      break
    case SHOW_MAINMENU :
      const returnArray = parseWordsSaid(text)
      mainMenuProcessWord(returnArray)
      break
    case SHOW_EXPLAINTOUR :
      explainTourWordsSpoken.value = text
      explainTourWordsSpokenTrigger.value++
      break;
  }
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
      if (currentWord == "show" || currentWord == "landing") {
          return ["landing",""]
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
      
      if (currentWord == "my" || currentWord == "account" || currentWord == "preferences") {
          return ["account", ""]
      }
      if (currentWord == "lee" && nextWord == "chess") {
          return ["lichess",""]
      }
      if (currentWord == "online" || currentWord == "on" || currentWord == "line") {
          return ["lichess",""]
      }
      if (currentWord == "engine" || currentWord == "engines") {
          return ["engines",""]
      }
      if (currentWord == "visualization") {
          return ["visualization",""]
      }
      if (currentWord == "opening" || currentWord == "openings" || currentWord == "explorer" ||
          currentWord == "repertoire" || currentWord == "repertoires")
          return ["explorer",""]
      if (currentWord == "beginner" && guideIsOn) {
          return ["guide",""]
      }
      if (currentWord == "learn" || currentWord == "coach" || currentWord == "lesson") {
          return ["learn",""]
      }
      if (currentWord == "puzzle" || currentWord == "puzzles") {
          return ["puzzles",""]
      }
      if (currentWord == "new" || currentWord == "news") {
          return ["news",""]
      }
      if (currentWord == "support") {
          return ["support",""]
      }
      if (currentWord == "return") {
          return ["return",""]
      }
      if (currentWord == "explain") {
          return ["explain",""]
      }
      if (currentWord == "set" && nextWord == "landing")
        return ["set_app", ""]
      if (currentWord == "set" && nextWord == "program")
        return ["set_program", ""]

      currentWord = nextWord;
      nextWord = nextNextWord;
      nextNextWord = (i < words.length - 3) ? words[i + 3] : "xyz";
  }
  return ["ignore",""];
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

function startTimer() {
    
    function oneSecondInterval() {
      if (timerCanStop ) {
        clearInterval(id)
        return
      }
      timerAmount.value++
    }
    var id = setInterval(oneSecondInterval, 1000)
  }

</script>

<style scoped>

.enable-audio-item {
 --padding-start: 0;
  --padding-end: 0;
  border: 4px solid var(--ion-color-warning);
  border-radius: 8px;
}

ion-label {
    cursor: pointer;
 }

.italics {
  font-style: italic;
}

.myheading {
  background: #4c6ca0;
  color : white;
  font-size : 20px;
  font-style: italic;
  padding-left: 30px;
}

</style>