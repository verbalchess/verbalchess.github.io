<template>
  <ion-page id="blindfoldtrainer-page">
    <ion-content>
      <TopLine :style="styleTopline" :title="topLineTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
      <ion-list id="blindfold-trainer-list" :style="styleMiddle">
        <ion-item class="text-message" lines="none">
          <ion-label class="ion-text-wrap" color="medium">{{ introText }}</ion-label>
        </ion-item>
        <ion-item v-for="(step, i) in steps" :key="step.key" button @click="open(i)"
                  :class="{ 'bt-current' : i == current }" :aria-current="i == current ? 'step' : undefined">
          <ion-label class="ion-text-wrap">
            {{ i + 1 }}. {{ stepName(step) }}
            <div class="indent">{{ markText(step) }}</div>
            <div class="indent bt-status" :class="{ 'bt-passed' : step.passed }">{{ statusText(step, i) }}</div>
          </ion-label>
        </ion-item>
      </ion-list>
      <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
    </ion-content>
  </ion-page>
</template>

<script setup>
  // Blindfold Trainer: the blindfold exercises as seven steps, with where the
  // player stands on each (composables/blindfoldTrainer.js). Every step opens
  // its exercise, passed or not: nothing is locked. Tap a step or say
  // "command" and its number; "command start" opens the player's own step.

  import { IonPage, IonContent, IonList, IonItem, IonLabel } from '@ionic/vue'
  import { computed } from "@vue/reactivity"
  import { ref, watch } from 'vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { doStartupCheck } from '@/composables/startupCheck.js'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { buildStyleToolbar, buildStyleTopline, buildStyleMiddle, availableWidthHeight, scrollElement } from '@/composables/screenSize'
  import { numberFromWords } from '@/composables/numberWords.js'
  import { STEPS, trainerStatus, trainerData } from '@/composables/blindfoldTrainer.js'

  const emit = defineEmits(['where-next', 'word-list', 'mic-is-muted', 'string-to-speak'])
  const props = defineProps({
    wordsSaid : { type : String, default : "" },
    wordsSaidTrigger : { type : Number, default : 0 }
  })
  const wordsSaidTrigger = computed({ get() { return props.wordsSaidTrigger } })

  const connectionStore = useConnectionStore()
  const windowSizeStore = useWindowSizeStore()

  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))

  const topLineTitle = ref(translatePhrase("Blindfold Trainer"))
  const introText = translatePhrase("Seven steps to a whole game without a board. Nothing is locked.")
  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted", microphoneIsMuted.value)

  const wordlistMenu = "command scroll up down done ignore mute listen start repeat one two three four five six seven"
  emit("word-list", wordlistMenu)

  // before the saved results are read: nothing passed
  const steps = ref(STEPS.map((step) => ({ ...step, daysDone : 0, passed : false, passedOn : 0 })))
  const current = ref(0)

  const stepName = (step) => translatePhrase(step.name)
  const markText = (step) => translatePhrase(step.mark) + (step.days > 1 ? ", " + translatePhrase("on two different days") : "")
  const dateText = (ms) => new Date(ms).toLocaleDateString(connectionStore.languageInUse || undefined, { month : "short", day : "numeric" })
  function statusText(step, i) {
    if (step.passed)
      return translatePhrase("Passed") + (step.passedOn ? " " + dateText(step.passedOn) : "")
    const yours = (i == current.value) ? translatePhrase("Your step") : ""
    const oneDay = (step.daysDone > 0) ? translatePhrase("One day done") : ""
    return [yours, oneDay].filter(Boolean).join(". ")
  }

  const toolbarElements = [{ index : 0, label : translateEnglishWords("Start"), disabled : false }]
  const toolbarTrigger = ref(0)

  // "Blindfold Trainer. Your step: 2, Static Board. 8 pieces or more, ..."
  function whereYouAre() {
    if (current.value < 0)
      return translatePhrase("Blindfold Trainer") + ". " + translatePhrase("Every step passed.")
    const step = steps.value[current.value]
    return translatePhrase("Blindfold Trainer") + ". " + translatePhrase("Your step") + ": " + (current.value + 1) + ", " +
           stepName(step) + ". " + markText(step) + "."
  }
  // asked: spoken on this quiet screen (App.vue QUIET_SCREENS)
  const sayAsked = (text) => emit('string-to-speak', true, text, true)

  doStartupCheck(true, async () => {
    const status = trainerStatus(await trainerData())
    steps.value = status.steps
    current.value = status.current
    sayAsked(whereYouAre())
  })

  watch(wordsSaidTrigger, () => processWords(props.wordsSaid))
  watch(() => windowSizeStore.getWindowSize, () => {
    styleToolbar.value = buildStyleToolbar(availableWidthHeight())
    styleTopline.value = buildStyleTopline(availableWidthHeight())
    styleMiddle.value = buildStyleMiddle(availableWidthHeight())
  })

  function open(i) {
    if (i >= 0 && i < steps.value.length)
      emit("where-next", steps.value[i].go)
  }
  // the player's own step; with every step passed, the last one
  const openCurrent = () => open(current.value < 0 ? steps.value.length - 1 : current.value)

  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  function toolbarClick() {
    openCurrent()
  }

  function toplineClick(whatClicked) {
    if (whatClicked == "done")
      emit("where-next", "/visualizationmenu")
    else if (whatClicked == "microphone")
      setMuted(!microphoneIsMuted.value)
  }

  function processWords(text) {
    const words = text.toLowerCase().split(" ").filter((w) => w != "")
    const at = words.indexOf("command")
    if (at < 0)
      return
    const said = words.slice(at + 1)
    const has = (word) => said.includes(word)
    const number = numberFromWords(said)
    if (has("start")) openCurrent()
    else if (has("done")) emit("where-next", "/visualizationmenu")
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
    else if (has("repeat")) sayAsked(whereYouAre())
    else if (has("scroll")) scrollElement("blindfold-trainer-list", has("up") ? "up" : "down")
    else if (number >= 1 && number <= steps.value.length) open(number - 1)
  }
</script>

<style scoped>
.indent {
  margin-left: 16px;
  font-size: 0.9em;
  opacity: 0.8;
}
.bt-status {
  font-weight: 600;
  opacity: 1;
}
.bt-passed {
  color: var(--ion-color-success-shade, #28a745);
}
.bt-current {
  --background: rgba(84, 112, 168, 0.18);
}
</style>
