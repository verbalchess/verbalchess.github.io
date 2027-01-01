<!-- The store apps, before anything else, when the phone's language needs a speech model
     that isn't on the phone yet: download it, or go on in English. Shown (and spoken) in
     the phone's language. By touch only: the app can't hear that language yet. -->
<template>
  <ion-page id="nativelanguage-page">
    <ion-content>
      <TopLine :style="styleTopline" :showDone="false" :showMute="false" title="Verbal Chess"/>
      <div :style="styleMiddle" class="native-language">
        <div v-if="step == 'checking'" role="status"><p>{{ translatePhrase("Loading") }}...</p></div>
        <template v-else>
          <h1>{{ headline }}</h1>
          <p v-if="error" role="alert"><b>{{ translatePhrase(error) }}</b></p>
          <p v-if="mobileData && step == 'ask'">{{ translatePhrase("You are using mobile data.") }}</p>
          <ion-button v-if="step == 'ask'" id="native-language-download" expand="block" size="large"
                      class="ion-text-wrap" @click="download">
            {{ downloadLabel }}
          </ion-button>
          <div v-else>
            <p role="status">{{ translatePhrase(step == 'loading' ? "Loading" : "Downloading the language") }}...</p>
            <ion-progress-bar :type="step == 'loading' ? 'indeterminate' : 'determinate'" :value="percent / 100" />
          </div>
          <ion-button id="native-language-english" expand="block" size="large" fill="outline"
                      class="ion-text-wrap" @click="english">
            {{ translatePhrase("Continue in English") }} · Continue in English
          </ion-button>
        </template>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  import { IonPage, IonContent, IonButton, IonProgressBar } from '@ionic/vue';
  import { ref, watch, onMounted, onUnmounted } from 'vue'
  import TopLine from '@/components/TopLine.vue'
  import { useWindowSizeStore } from '@/stores/windowSizeStore';
  import { buildStyleTopline, buildStyleMiddle, availableWidthHeight } from '@/composables/screenSize'
  import { translatePhrase } from '@/composables/translation';
  import { modelMegabytes } from '@/composables/speechModels.mjs'
  import { requestNativeLanguage, languageDeclined, setLanguageDeclined, nativeLanguageError } from '@/composables/nativeLanguage.js'
  import { speakWithDeviceVoice, forgetQueuedSpeech } from '@/composables/deviceVoices.js'
  import { nativeStopSpeaking } from '@/composables/nativeBridge.js'

  const props = defineProps({ language : { type : String, required : true } })
  const emit = defineEmits(['settled'])          // the language the app now listens in

  const windowSizeStore = useWindowSizeStore()
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))
  watch(() => windowSizeStore.getWindowSize, () => {
    styleTopline.value = buildStyleTopline(availableWidthHeight())
    styleMiddle.value = buildStyleMiddle(availableWidthHeight())
  })

  const step = ref("checking")                   // checking, ask, downloading, loading
  const percent = ref(0)
  const mobileData = ref(false)
  const error = ref("")
  const headline = translatePhrase("Verbal Chess is available in your language.")
  const downloadLabel = translatePhrase("Download your language") + " (" + modelMegabytes(props.language) + " MB)"

  let settled = false
  function settle(language) {
    if (settled)
      return
    settled = true
    forgetQueuedSpeech()
    nativeStopSpeaking()
    emit("settled", language)
  }

  function say(text) {
    speakWithDeviceVoice(text, props.language, "", false)
  }

  function ask(answer) {
    mobileData.value = answer.mobileData === true
    error.value = answer.state == "error" ? nativeLanguageError(answer.reason) : ""
    step.value = "ask"
    say([ error.value ? translatePhrase(error.value) : headline, downloadLabel + ".",
          translatePhrase("Continue in English") + "." ].join(" "))
  }

  async function request(download) {
    const answer = await requestNativeLanguage(props.language, download, (progress) => {
      if (step.value == "checking")
        return                                   // already on the phone: just loading
      step.value = progress.state
      percent.value = Number(progress.percent) || 0
    })
    if (settled || answer.state == "cancelled")
      return
    if (answer.state == "ready")
      settle(props.language)
    else
      ask(answer)
  }

  function download() {
    forgetQueuedSpeech()
    nativeStopSpeaking()
    error.value = ""
    percent.value = 0
    step.value = "downloading"
    request(true)
  }

  function english() {
    setLanguageDeclined(props.language)
    requestNativeLanguage("en")                  // (also stops a download)
    settle("en")
  }

  onMounted(() => {
    if (languageDeclined(props.language)) {
      requestNativeLanguage("en")
      settle("en")
    }
    else
      request(false)
  })
  onUnmounted(() => { settled = true })
</script>

<style scoped>
.native-language {
  padding: 24px;
  box-sizing: border-box;
  overflow-y: auto;
}
.native-language h1 {
  font-size: 1.6em;
  margin-bottom: 24px;
}
.native-language ion-button {
  margin-top: 20px;
  min-height: 64px;
  text-transform: none;
}
</style>
