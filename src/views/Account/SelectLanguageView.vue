<template>
  <ion-page id="selectlanguage-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>
      <div v-show="showState == SHOW_LANGUAGES" :class="{ 'text-dark' : isDark,'text-light' : !isDark }">
        <TopLine :style="styleTopline" :title="selectLanageTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
        <!-- the Verbal Chess apps that listen in English only (nativeBridge.js) -->
        <div v-if="englishOnly" id="select-language" :style="styleLanguagesAvailable" class="app-note">
          <p>In the Verbal Chess app, speech recognition is in English only, so the app is in English.</p>
          <p>For Spanish, French, German, Italian or Portuguese, open <b>verbalchess.github.io</b> in your browser.</p>
        </div>
        <!-- the other apps: the language's speech model, first downloaded if it isn't there -->
        <div v-else-if="modelStep != ''" id="select-language" :style="styleLanguagesAvailable" class="app-note">
          <h2>{{ languageDisplayName }}</h2>
          <template v-if="modelStep == 'ask'">
            <p>{{ translatePhrase("You are using mobile data.") }}</p>
            <ion-button id="language-download" @click="fetchLanguage(true)">{{ translatePhrase("Download") }} ({{ modelMegabytes(targetLanguage) }} MB)</ion-button>
          </template>
          <p v-else-if="modelStep == 'error'" role="alert"><b>{{ translatePhrase(modelError) }}</b></p>
          <template v-else>
            <p role="status">{{ translatePhrase(modelStep == 'downloading' ? "Downloading the language" : "Loading") }}...</p>
            <ion-progress-bar :type="modelStep == 'downloading' ? 'determinate' : 'indeterminate'" :value="modelPercent / 100" />
          </template>
          <ion-button id="language-cancel" fill="outline" @click="cancelLanguage">{{ translatePhrase("Cancel") }}</ion-button>
        </div>
        <!-- (eg-languages: EyeGaze Chess, each language a big block) -->
        <ion-list v-else id="select-language" :style="styleLanguagesAvailable" :class="{ 'eg-languages' : eyeGaze }">
          
          <ion-item>
            <ion-label color="danger">
              <h2><b>{{ translatePhrase("When you ' Update ' the language, the program will restart!") }}</b></h2>
            </ion-label>
          </ion-item>

          <ion-item v-for="item in languageItems" v-bind:key="item.index" @click="onClick(item.index)"
                 :class="{
                  'selected-text-dark' : item.selected && isDark,
                  'selected-text-light' : item.selected && !isDark
                  }"
              >
            <ion-label>
              {{ item.display }} 
            </ion-label>
          </ion-item> 
        </ion-list>
        <div  :style="styleLanguageSelected">
          <ion-item>
            <ion-label>
              <span v-show="currentSelectedLanguage == originalLanguage">
                  <b>{{ translateEnglishWords("Current Language") }} : </b>
              </span>
              <span v-show="currentSelectedLanguage != originalLanguage">
                  <b>{{ translateEnglishWords("Update language to") }} : </b>
              </span>
              {{ languageDisplayName }}
            </ion-label>
          </ion-item>
        </div>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" scroll="select-language" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
  
</template>

<script setup>

  import { IonPage, IonContent,IonList,IonItem,IonLabel,IonButton,IonProgressBar  } from '@ionic/vue';
  import { computed } from "@vue/reactivity"
  import { useGetData , generateErrorAlertText } from '../../composables/getData.js'

  import { ref, watch, onUnmounted } from 'vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import ToolBar from '@/components/ToolBar.vue'
  import { useRouter } from 'vue-router';
  import { useConnectionStore } from '@/stores/connectionStore';
  import { useWindowSizeStore } from '@/stores/windowSizeStore';

  import { buildStyleToolbar, buildStyleTopline,buildStyleMiddle,availableWidthHeight, scrollElement,
    calculateChessBoardRect, isScreenPortraitOrientation } from '@/composables/screenSize'

  import { doStartupCheck } from '@/composables/startupCheck.js'
  import TopLine from '@/components/TopLine.vue'
  import { parseWordsSaid , buildWordListFromChoiceList, parseNumberWords } from '@/composables/wordlistSupport.js'
import { translateEnglishWords , translatePhrase } from '@/composables/translation';
import { IS_CHESSVIS } from '@/composables/appFlavour.js'
  import { isEyeGaze } from '@/composables/eyegaze.js'
  const eyeGaze = isEyeGaze()
import { inNativeApp, nativeSwitchesLanguages, deviceLocale } from '@/composables/nativeBridge.js'
  import { requestNativeLanguage, setLanguageDeclined, nativeLanguageError } from '@/composables/nativeLanguage.js'
  import { SPEECH_MODELS, supportedLanguage, modelMegabytes } from '@/composables/speechModels.mjs'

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

  const isDark = ref(connectionStore.getDarkmode != "light")

  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted",microphoneIsMuted.value)

  const wordlistTrigger = ref(0)
  const wordlistVoices = "command scroll up down language explain done update ignore mute listen system " +
                          SPEECH_MODELS.map((m) => m.english.toLowerCase()).join(" ")
  const wordlist = ref(wordlistVoices)
  emit("word-list",wordlistVoices)

  const SHOW_LANGUAGES = 0
  const SHOW_EXPLAINTOUR = 1
  const showState = ref(SHOW_LANGUAGES)

  const TOOLBAR_UPDATE_LANGUAGE = 0
  const TOOLBAR_EXPLAINTOUR = 1

  const toolbarElements = ref([
    { index : TOOLBAR_UPDATE_LANGUAGE, label : translateEnglishWords("Update Language") ,disabled : true},
  ])

  const englishOnly = inNativeApp() && !nativeSwitchesLanguages()
  const selectLanageTitle = ref(translateEnglishWords("Select Language"))
  const originalLanguage = connectionStore.getLanguageInUse

  const toolbarTrigger = ref(0)
  const isLoading = ref(true)
  const currentSelectedLanguage = ref(originalLanguage)

  var scrollTop = 0

  const explainTourWordsSpoken = ref("")
  const explainTourScreen = ref("")
  const explainTourWordsSpokenTrigger = ref(0)


  const languageDisplayName = ref("")

  // each language in its own name too, for someone who can't read this one
  function languageLabel(m) {
    const name = translateEnglishWords(m.english)
    return name.toLowerCase() == m.ownName.toLowerCase() ? m.ownName : m.ownName + " (" + name + ")"
  }

  const languageItems = ref([
      { index : 0, display : translateEnglishWords("System"), abbr : "",   name : "system", selected : false},
      ...SPEECH_MODELS.map((m, i) => (
      { index : i + 1, display : languageLabel(m), abbr : m.lang, name : m.english.toLowerCase(), selected : false})),
  ])

  for (var i=0; i < languageItems.value.length; i++)
    if (originalLanguage == languageItems.value[i].abbr) {
      languageDisplayName.value = languageItems.value[i].display
      break
    }

  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleLanguagesAvailable = ref(buildStyleMiddle(availableWidthHeight()))
  const styleLanguageSelected = ref(buildStyleMiddle(availableWidthHeight()))
  updateWidthHeights()

  watch(wordsSaidTrigger, (newVal,oldVal) => {
     //console.log('*********** words said ',props.wordsSaid)
     processWords(props.wordsSaid)
   })
  watch(() => windowSizeStore.getWindowSize, () => {
      //console.log('*********** Explorer -- window size changes detected')
      updateWidthHeights()
  })

  doStartupCheck(false,afterStartupCallbackRoutine)

  function afterStartupCallbackRoutine(stuffChanged) {
  }

  function updateWidthHeights() {

    const heightOfSelected = 50
    const availableSpace = availableWidthHeight()

    styleToolbar.value = buildStyleToolbar(availableSpace)
    styleTopline.value = buildStyleTopline(availableSpace)
    styleLanguagesAvailable.value = buildStyleMiddle(availableWidthHeight())
    styleLanguageSelected.value = buildStyleMiddle(availableWidthHeight())

    // (EyeGaze Chess: the list stops above the "Current Language" line, so no block is half under it)
    const availableHeight = (availableSpace.height - heightOfSelected) - (eyeGaze ? 56 : 0)
    const selectedTop = (availableSpace.topIndent + availableSpace.height - heightOfSelected)
    styleLanguagesAvailable.value.height = availableHeight + "px"
    styleLanguageSelected.value.top =  selectedTop+ "px"
    styleLanguageSelected.value.height = heightOfSelected + "px"
  }

  // START Explain Tour Routines

  function explainTourInitialize(errorText) {
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = (errorText == null) ? "select_language" : ("ERROR:" + errorText);
    wordlist.value = connectionStore.getExplainTourWords
    emit("word-list",wordlist.value)            // the tour's words ("command next")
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
        showState.value = SHOW_LANGUAGES
        wordlist.value = wordlistVoices
        emit("word-list",wordlistVoices)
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
      case TOOLBAR_UPDATE_LANGUAGE :
        processWords("command update")
        break
      case TOOLBAR_EXPLAINTOUR :
        processWords("command explain")
        break
    }
 
  }

  function onClick(index) {
    if (englishOnly || modelStep.value != "")
      return

    for (var i=0; i < languageItems.value.length; i++)
      languageItems.value[i].selected = false

    languageItems.value[index].selected = true

    languageDisplayName.value = languageItems.value[index].display
    currentSelectedLanguage.value = languageItems.value[index].abbr
    //console.log("click on ",index)

    toolbarElements.value[TOOLBAR_UPDATE_LANGUAGE].disabled = 
              currentSelectedLanguage.value == originalLanguage
    toolbarTrigger.value++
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
        if (currentWord == "done" || currentWord == "mute" || currentWord == "listen")
          return [currentWord,""]

        if (currentWord == "scroll") {
            if (nextWord == "up") {
                return ["scroll", "up"]
            }
            if (nextWord == "down") {
                return ["scroll", "down"]
            }
        }
        
        // add choices here
        if (currentWord == "update") {
          return (["update",""])
        }
        if (languageItems.value.some((item) => item.name == currentWord)) {
          return [currentWord, ""]
        }
        currentWord = nextWord;
        nextWord = nextNextWord;
        nextNextWord = (i < words.length - 3) ? words[i + 3] : "xyz";
    }
    return (["ignore",""]);
  }

  function processWords(text) {
    //console.log("text in engine Menu ",text)
    var returnArray = parseWordsSaid(text,parseCommands)
    //console.log("command found",returnArray)

    if (showState.value == SHOW_EXPLAINTOUR) {
      explainTourWordsSpoken.value = text
      explainTourWordsSpokenTrigger.value++
      return;
    }

    const spokenLanguage = languageItems.value.find((item) => item.name == returnArray[0])
    if (spokenLanguage)
      onClick(spokenLanguage.index)

    switch (returnArray[0]) {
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
      case "scroll" :
        scrollElement("select-language",returnArray[1])
        break
      case "update" :
        if (currentSelectedLanguage.value == originalLanguage)
          return
        updateLanguage()
        break
      case "explain" :
        explainTourInitialize(null)
        break
      case "done" :                                // (by voice, or the Done button)
        emit("where-next", IS_CHESSVIS ? "/accountmenu" : "/voicesmenu")   // (ChessVis: no voices menu)
        break
    }
  }

  function updateLanguage() {
    if (nativeSwitchesLanguages() && connectionStore.getUseVoice != "no") {
      if (modelStep.value == "")
        fetchLanguage(false)
      return
    }
    saveLanguage()
  }

  function saveLanguage() {
    setLanguageDeclined(null)
    // zap the voices too
    connectionStore.setLanguageIncludingSystem(currentSelectedLanguage.value)
    setLanguageOnServer()
  }

  // START The store apps' speech model (nativeLanguage.js). The language changes only once
  // the app can hear it; until then, and after an error, the player stays in this one.

  const modelStep = ref("")                 // "" (the list), ask, downloading, loading, error
  const modelPercent = ref(0)
  const modelError = ref("")
  const targetLanguage = ref("")

  async function fetchLanguage(download) {
    targetLanguage.value = currentSelectedLanguage.value || supportedLanguage(deviceLocale())
    modelPercent.value = 0
    modelStep.value = download ? "downloading" : "loading"
    const answer = await requestNativeLanguage(targetLanguage.value, download, (progress) => {
      modelStep.value = progress.state
      modelPercent.value = Number(progress.percent) || 0
    })
    if (answer.state == "cancelled")
      return
    if (answer.state == "ready") {
      modelStep.value = "done"
      saveLanguage()
    }
    else if (answer.state == "missing" && !download) {
      if (answer.mobileData === true)
        modelStep.value = "ask"
      else
        fetchLanguage(true)
    }
    else {
      modelError.value = nativeLanguageError(answer.reason)
      modelStep.value = "error"
    }
  }

  // back to the list, and the app back to this screen's language
  function cancelLanguage() {
    modelStep.value = ""
    requestNativeLanguage(originalLanguage)
  }
  onUnmounted(() => {
    if (modelStep.value != "" && modelStep.value != "done")
      requestNativeLanguage(originalLanguage)
  })

  // END The store apps' speech model

  function processLanguageJsonResponse (json) {

    // in case this came from somebody on the landing page
    connectionStore.setRunRequestFromLandingPage("yes")

    emit("where-next","/restartasr")
  }

  //
  function setLanguageOnServer() {
    var formData = {
      language : currentSelectedLanguage.value,
    }

    //console.log("Set language ",formData)
    if (connectionStore.getUseServer)
      useGetData("set_verbal_language.php", formData,processLanguageJsonResponse)
    else     // standalone: the language is already saved on this device
      setTimeout(() => processLanguageJsonResponse({}), 0)
  }

</script>

<style scoped>

.selected-text-light {
  padding: 2px;
  border : solid 1px black;
  border-radius: 3px;
}

.selected-text-dark {
  padding: 2px;
  border : solid 1px #fff;
  border-radius: 3px;
}

ion-label {
    cursor: pointer;
    margin: 0px;
    padding : 0px;
 }


/* EyeGaze Chess: each language is a big block */
.eg-languages ion-item {
  --min-height: 84px;
  font-size: 1.5em;
  cursor: pointer;
}

.app-note {
  padding: 16px;
  font-size: 1.1em;
  line-height: 1.5;
}
</style>
