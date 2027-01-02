<template>
  <ion-page id="accountmenu-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
          <ExplainTour :screen="explainTourScreen"
                  :wordsSpoken="explainTourWordsSpoken"
                  :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                @toolbar-click="explainTourToolbarClick" />
      </div>

      <div v-if="showState == SHOW_KIDS_VERSION">
        <SingleOption :displayArray="kidsChoices" :descriptionHeading="kidsTitle" :initialSelected="look"
                      :wordsSpoken="kidsWordsSpoken" :wordsSpokenTrigger="kidsWordsSpokenTrigger"
                      @item-selected="pickLook" @toolbar-click="kidsButton" />
      </div>

      <div v-show="showState == SHOW_MENU">
        <TopLine :style="styleTopline" :title="inMore ? installAndTermsString : accountMenuString" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>

        <!-- voice off: tiles to tap; voice on: the list -->
        <MenuTiles :remember="inMore ? 'accountmore' : 'account'" fit v-if="tiles" id="account-menu" :style="styleMiddle" :split="false" :items="shownTiles" :tone="inMore ? 'teal' : 'navy'"
                   @pick="(i) => onClick(shownTiles[i].type, shownTiles[i].go)" />
        <ion-list v-else id="account-menu" :style="styleMiddle">

        <!-- Install App and Terms of Service, the two under one line of Preferences (Dec 31) -->
        <template v-if="inMore">
        <ion-item>
          <ion-label @click="onClick('install','')">
            {{ translateEnglishWords("Install App") }}
          </ion-label>
        </ion-item>
        <ion-item>
          <ion-label @click="onClick('list','terms')">
            {{ translatePhrase("Terms of Service") }}
          </ion-label>
        </ion-item>
        </template>
        <template v-else>

        <ion-item>
          <ion-label @click="onClick('route','/boardpreferences')">
            {{ translateEnglishWords("Board & Play Preferences") }}
          </ion-label>
        </ion-item>

        <ion-item>
          <ion-label @click="onClick('route','/voicesmenu')">
            {{ translateEnglishWords("Language, Voice Selection & Recognizer Practice") }}
          </ion-label>
        </ion-item>

        <ion-item>
          <ion-label @click="onClick('route','/datamenu')">
            {{ translatePhrase("Your Data, Sync & Connections") }}
          </ion-label>
        </ion-item>

        <ion-item>
          <ion-label @click="onClick('route','/profiles')">
            {{ translatePhrase("Player Profiles") }}
          </ion-label>
        </ion-item>

        <ion-item v-if="kidsInPreferences">
          <ion-label @click="onClick('list','kids')">
            {{ translatePhrase("Kids' Version") }}
          </ion-label>
        </ion-item>


        <ion-item>
          <ion-label @click="onClick('route','/stayintouch')">
            {{ translatePhrase("Stay in Touch") }}
          </ion-label>
        </ion-item>


        <!-- What's New (Henry, Dec 30: it moves here from the main menu), with the newest
             headline not seen yet, or the date of the latest -->
        <ion-item>
          <ion-label class="ion-text-wrap" @click="openWhatsNew">
            {{ whatsNewString }}<span v-if="unseenTitle">: <b>{{ unseenTitle }}</b></span><span v-else-if="lastNewsDate"> ({{ lastNewsDate }})</span>
          </ion-label>
        </ion-item>

        <!-- here with voice on too (Henry, Dec 30: it moves off the main menu) -->
        <ion-item>
          <ion-label @click="onClick('route','/landingpage')">
            {{ translateEnglishWords("Show Landing Page") }}
          </ion-label>
        </ion-item>

        <!-- one line for the two (Henry, Dec 31: eight items; the apps do all an installed
             web page did, and few read the terms). Last in the list. Nothing to install: the terms alone -->
        <ion-item v-if="installOffered">
          <ion-label @click="onClick('more','')">
            {{ installAndTermsString }}
          </ion-label>
        </ion-item>
        <ion-item v-else>
          <ion-label @click="onClick('list','terms')">
            {{ translatePhrase("Terms of Service") }}
          </ion-label>
        </ion-item>
        </template>
      </ion-list>
      <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
    </div>
  </ion-content>
</ion-page>


</template>

<script setup>

  import { IonPage, IonContent,IonList,IonItem,IonLabel  } from '@ionic/vue';
  import { computed } from "@vue/reactivity"

  import { ref, watch } from 'vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import { useConnectionStore } from '@/stores/connectionStore';
  import { useWindowSizeStore } from '@/stores/windowSizeStore';
  import { doStartupCheck } from '@/composables/startupCheck.js'
  import { generateErrorAlertText } from '../../composables/getData.js'
  import { parseWordsSaid , buildWordListFromChoiceList } from '@/composables/wordlistSupport.js'
  import SingleOption from '@/components/SingleOption.vue'
  import MenuTiles from '@/components/MenuTiles.vue'
  import { profileLabel } from '@/composables/profiles.js'
  import { readNews, unseenNews } from '@/composables/news.js'
  import { openedFrom, menuToReturnTo } from '@/composables/menuReturn.js'
  import { LOOKS, looksOffered, kidsLook, kidsOffered } from '@/kids/look.js'
  import { setKidsWords } from '@/kids/kidsText.js'

  import { buildStyleToolbar, buildStyleTopline,buildStyleMiddle,availableWidthHeight, scrollElement,
    calculateChessBoardRect, isScreenPortraitOrientation } from '@/composables/screenSize'
  import { translateEnglishWords , translatePhrase } from '@/composables/translation.js';
  import { IS_CHESSVIS } from '@/composables/appFlavour.js'
  import { isEyeGaze } from '@/composables/eyegaze.js'
  import { inNativeApp } from '@/composables/nativeBridge.js'
  import { usePwaStore } from '@/stores/pwaStore'
  import { storeToRefs } from 'pinia'
  import { getPlatforms } from '@ionic/vue'

  const emit = defineEmits(['where-next','word-list','mic-is-muted'])

  const props = defineProps({
        wordsSaid : {
          type : String,
          default : ""
        },
        wordsSaidTrigger : {
          type : Number,
          default : 0
        },
        kidsVersion : { type : Boolean, default : false }       // open at Kids' Version (from Fun Screen)
      })

  const wordsSaid = computed({get() {return props.wordsSaid}})
  const wordsSaidTrigger = computed({get() {return props.wordsSaidTrigger}})

  const connectionStore = useConnectionStore()
  const windowSizeStore = useWindowSizeStore()

  const dummyRef = ref(connectionStore.getDummy)
  const isDark = ref(connectionStore.getDarkmode != "light")
  const coordinate = ref(connectionStore.getCoordinateLocation)
  
  const wordlistTrigger = ref(0)

  // the same choices as tiles (voice off), with shorter names
  const tiles = connectionStore.getUseVoice == "no"

  // Preferences, as on the main menu (voice on or off); with 2+ profiles: "Preferences: Sarah"
  const accountMenuString = translateEnglishWords("Preferences") + (profileLabel() ? ": " + profileLabel() : "")
  // Install App (moved from the main menu, Henry Dec 21): in a browser only, never in
  // the store apps (the Verbal Chess apps' web view, the ChessVis app's Capacitor)
  const pwaStore = usePwaStore()
  const { isInstallable } = storeToRefs(pwaStore)
  const inStoreApp = inNativeApp() || getPlatforms().includes("capacitor") ||
                     !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform())
  const isIos = /iphone|ipad|ipod/.test(navigator.userAgent.toLowerCase())
  const isInstalled = window.matchMedia('(display-mode: standalone)').matches
  // iPhone: Safari has no install button, so it explains how (Share, Add to Home Screen)
  const iosInstallNote = isIos && !isInstalled
  const installOffered = computed(() => !inStoreApp && (iosInstallNote || isInstallable.value))

  // Kids' Version (kids/look.js): the usual program, the usual look with kids' words, or the pond.
  // Only here, not in the address (Henry, Dec 24); kept with the profile
  const kidsHere = kidsOffered(connectionStore.getLanguageInUse)
  // Not a line of Preferences any more where the Beginner's Guide is shown (Henry, Dec 30): its
  // Options button is the way in, and the pond's grown-ups' page. Where the Guide isn't shown
  // yet (no ?preview=on, the kids' versions reached by a ?ui= link), it stays here, or there
  // would be no way to change back. This screen itself is still opened by both ("/kidsversion").
  const kidsInPreferences = kidsHere && !connectionStore.getPreview
  const look = ref(kidsLook(connectionStore.getLanguageInUse))
  const lookName = (which) => translatePhrase({ original : "Regular Text", text : "Fun Text", screen : "Fun Screen" }[which])      // ("Regular Text": Henry, Dec 30; it was "Original")
  const LOOK_SAYS = { original : "", text : ": " + translatePhrase("the same screens, with kids' words (First Steps, First Lessons, First Openings, Chess Fundamentals and Exercises, for now)"), screen : ": " + translatePhrase("Hop's pond, for ages 6 to 9") }
  const kidsTitle = translatePhrase("Kids' Version")
  // (without Fun Screen, which is hidden for now: look.js. It is the last of LOOKS, so the numbers stay)
  const kidsChoices = looksOffered().map((which, index) => ({ index, id : which, radio : which, name : index + 1 + " - " + lookName(which) + LOOK_SAYS[which], words : ["one", "two", "three"][index] }))
  const kidsWordsSpoken = ref(""), kidsWordsSpokenTrigger = ref(0)
  function openKidsVersion() {
    showState.value = SHOW_KIDS_VERSION
    wordlist.value = buildWordListFromChoiceList(kidsChoices.map((c) => c.words))
    emit("word-list", wordlist.value)
  }
  function pickLook(index) {
    const before = look.value
    look.value = LOOKS[index]
    connectionStore.setKidsLook(look.value)
    setKidsWords(look.value != "original")
    // Fun Screen doesn't listen: with voice on, the program starts again with or without the microphone
    if (connectionStore.getUseVoice != "no" && (before == "screen") != (look.value == "screen"))
      location.reload()
  }
  function kidsButton(what) {
    if (what == "mute" || what == "listen") {
      microphoneIsMuted.value = what == "mute"
      emit("mic-is-muted", microphoneIsMuted.value)
      connectionStore.setMicrophoneIsMuted(microphoneIsMuted.value)
    }
    else if (what == "explain") explainTourInitialize("options_single", null)
    else if (look.value == "screen") emit("where-next", "/")                             // (to the pond)
    else if (props.kidsVersion) emit("where-next", menuToReturnTo("/kidsversion", "/"))   // (opened at it: back to the Beginner's Guide, or the main menu)
    else {
      showState.value = SHOW_MENU
      wordlist.value = wordlistMenu
      emit("word-list", wordlist.value)
    }
  }

  // What's New, here since Dec 30 (it was on the main menu): its line shows the newest headline
  // not seen yet (composables/news.js), or else the date of the latest
  const whatsNewString = translatePhrase("What's New")
  const unseenTitle = ref(""), lastNewsDate = ref("")
  readNews().then((items) => {
    const unseen = unseenNews()
    unseenTitle.value = unseen.length > 0 ? unseen[0].title : ""
    lastNewsDate.value = items.length > 0 ? (items[0].date || "") : ""
  })
  function openWhatsNew() {
    openedFrom("/whatsnew", "/accountmenu")
    emit("where-next", "/whatsnew")
  }
  const accountTiles = computed(() => {
    const list = []
    // EyeGaze Chess: only the two that work by eye (Henry, Dec 26). Board & Pieces has the
    // setting that turns EyeGaze Chess off
    if (isEyeGaze())
      return [
        { label : translatePhrase("Board & Pieces"), type : "route", go : "/boardpreferences" },
        { label : translateEnglishWords("Language"), type : "route", go : "/selectlanguage" }
      ]
    list.push({ label : translatePhrase("Board & Pieces"), type : "route", go : "/boardpreferences" })
    // ChessVis offers no voice (Henry, Dec 20): just the language, straight to its list
    if (IS_CHESSVIS)
      list.push({ label : translateEnglishWords("Language"), type : "route", go : "/selectlanguage" })
    else
      list.push({ label : translatePhrase("Language & Toggle Speech Recognition"), type : "route", go : "/voicesmenu" })
    list.push({ label : translatePhrase("Your Data, Sync & Connections"), type : "route", go : "/datamenu" })
    list.push({ label : translatePhrase("Player Profiles"), sub : profileLabel(), type : "route", go : "/profiles" })
    if (kidsInPreferences)
      list.push({ label : translatePhrase("Kids' Version"), sub : lookName(look.value), type : "list", go : "kids" })
    // the Lichess team, the newsletter and email
    list.push({ label : translatePhrase("Stay in Touch"), type : "route", go : "/stayintouch" })
    list.push({ label : whatsNewString, sub : unseenTitle.value || lastNewsDate.value, subBold : !!unseenTitle.value, type : "news", go : "" })
    // here rather than on the main menu (voice off), which keeps to 8 tiles (the ChessVis
    // build shows its own landing page)
    list.push({ label : translateEnglishWords("Show Landing Page"), type : "route", go : "/landingpage" })
    // last (Henry, Dec 31): the least used
    if (installOffered.value)
      list.push({ label : installAndTermsString, type : "more", go : "" })
    else
      list.push({ label : translatePhrase("Terms of Service"), type : "list", go : "terms" })
    return list
  })
  // Install App and Terms of Service share one line of Preferences, which opens the two
  // (Henry, Dec 31: Preferences down to eight items). inMore: the two are showing
  const inMore = ref(false)
  const installAndTermsString = translatePhrase("Install App & Terms of Service")
  const moreTiles = computed(() => [
    { label : translateEnglishWords("Install App"), type : "install", go : "" },
    { label : translatePhrase("Terms of Service"), type : "list", go : "terms" }])
  const shownTiles = computed(() => inMore.value ? moreTiles.value : accountTiles.value)
  const wordlistMenu =
        "command stay terms board language your data sync connections player profiles kids install show landing page new news explain ignore done mute listen scroll down up";
  
  const wordlist = ref(wordlistMenu)
  emit("word-list",wordlist.value)

  const explainTourWordsSpoken = ref("")
  const explainTourScreen = ref("")
  const explainTourWordsSpokenTrigger = ref(0)

  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))

  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted",microphoneIsMuted.value)

  const SHOW_MENU = 0
  const SHOW_EXPLAINTOUR = 1
  const SHOW_KIDS_VERSION = 2
  
  const showState = ref(SHOW_MENU)

  const TOOLBAR_EXPLAIN = 0

  const toolbarElements = ref([
    { index : TOOLBAR_EXPLAIN, label : translateEnglishWords("Explain") ,disabled : false}
  ])
  const toolbarTrigger = ref(0)

  doStartupCheck(true,afterStartupCallbackRoutine)
  if (props.kidsVersion && kidsHere) openKidsVersion()

   watch(wordsSaidTrigger, (newVal,oldVal) => {
     //console.log('*********** words said ',props.wordsSaid)
     processWords(props.wordsSaid)
   })

   watch(() => windowSizeStore.getWindowSize, () => {
    styleToolbar.value = buildStyleToolbar(availableWidthHeight())
    styleTopline.value = buildStyleTopline(availableWidthHeight())
    styleMiddle.value = buildStyleMiddle(availableWidthHeight())
  })

  function afterStartupCallbackRoutine(stuffChanged) {
    dummyRef.value = connectionStore.getDummy
  }

  function onClick(clickType,option) {
    //console.log("################### Click ",clickType,option)

    if (clickType == 'news') { openWhatsNew(); return }
    if (clickType == 'more') { inMore.value = true; return }
    if (clickType == 'install') {
      if (iosInstallNote)
        explainTourInitialize("install_ios",null)
      else
        pwaStore.installApp()
      return
    }

    if (clickType == 'route') {
      emit("where-next",option)

      //router.replace({ path: option })
      return
    }

    switch (option) {
      case "kids" :
        openKidsVersion()
        break;
      case "terms" :
        explainTourInitialize(termsPage,null)
        break;
    }
  }

  // START Explain Tour Routines

  // short, friendly terms (free, the data stays on the device)
  const termsPage = "terms_standalone"

  function explainTourInitialize(page,html) {
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value =  (page != null) ? page : html;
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
      processWords("command explain")
  }

function processWords(text) {
  //console.log("text in Account Menu ",text)

  var returnArray = []

  switch (showState.value) {
    case SHOW_EXPLAINTOUR :
      explainTourWordsSpoken.value = text
      explainTourWordsSpokenTrigger.value++
      break;
    case SHOW_KIDS_VERSION :
      kidsWordsSpoken.value = text
      kidsWordsSpokenTrigger.value++
      break;
    case SHOW_MENU :
      returnArray = parseWordsSaid(text,parseMenuCommands)
      //console.log("menu command found",returnArray)
      switch (returnArray[0]) {
        case "scroll" :
          scrollElement("account-menu",returnArray[1])
          break
        case "explain" :
          explainTourInitialize("account_menu",null)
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
        case "terms" :
          if (installOffered.value && !inMore.value) onClick("more","")
          else explainTourInitialize(termsPage,null)
          break
       case "language" :
          emit("where-next","/voicesmenu")
          break
        case "board" :
          emit("where-next","/boardpreferences")
          break
        case "data" :
          emit("where-next","/datamenu")
          break
        case "profiles" :
          emit("where-next","/profiles")
          break
        case "landing" :
          emit("where-next","/landingpage")
          break
        case "news" :
          openWhatsNew()
          break
        case "kids" :
          if (kidsInPreferences)
            openKidsVersion()
          break
        case "stay" :
          emit("where-next","/stayintouch")
          break
        case "install" :
          // (the line that holds the two opens them; said again there, it installs)
          if (installOffered.value)
            onClick(inMore.value ? "install" : "more","")
          break
        case "done" :
          if (inMore.value) { inMore.value = false; break }      // (from the two, back to Preferences)
          emit("where-next","/")
          //router.replace({ path: "/"})
          break
      }
      break
  }
}
  
function parseMenuCommands(words,currentWordIndex) {
  
  //console.log("in parse menu commands",words,currentWordIndex)
  var currentWord = (words.length > currentWordIndex) ? words[currentWordIndex] : "xyz"
  var nextWord = (words.length > currentWordIndex+1) ? words[currentWordIndex+1] : "xyz"
  var nextNextWord = (words.length > currentWordIndex+2) ? words[currentWordIndex+2] : "xyz"

  for (var i = 0; i < words.length; i++) {
      if (currentWord == "ignore" || currentWord == "explain" || currentWord == "done" 
              || currentWord == "mute" || currentWord == "listen")
          return [currentWord,""];
      if (currentWord == "scroll") {
          if (nextWord == "up") {
              return ["scroll", "up"]
          }
          if (nextWord == "down") {
              return ["scroll", "down"]
          }
      }
      if (currentWord == "board")
        return ["board",""]
      if (currentWord == "language")
        return ["language",""]
      // "Your Data, Sync & Connections": any of its words
      if (currentWord == "data" || currentWord == "your" || currentWord == "sync" || currentWord == "connections")
        return ["data",""]
      // "Player Profiles": either word
      if (currentWord == "player" || currentWord == "profiles")
        return ["profiles",""]
      if (currentWord == "kids")
        return ["kids",""]
      if (currentWord == "show" || currentWord == "landing")
        return ["landing",""]
      if (currentWord == "new" || currentWord == "news")
        return ["news",""]
      if (currentWord == "stay")
        return ["stay",""]
      if (currentWord == "install")
        return ["install",""]
      if (currentWord == "terms")
        return ["terms",""]
      currentWord = nextWord;
      nextWord = nextNextWord;
      nextNextWord = (i < words.length - 3) ? words[i + 3] : "xyz";
  }
  return ["ignore",""];
}

</script>

<style scoped>

ion-label {
    cursor: pointer;
 }


</style>