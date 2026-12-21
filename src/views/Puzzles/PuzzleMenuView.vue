<template>
  <ion-page id="puzzlemenu-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <div v-show="showState == SHOW_MENU">
        <TopLine :style="styleTopline" :title="topLineTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
        <ion-list id="puzzle-menu-list" :style="styleMiddle">
          <MenuTiles remember="puzzles" fit v-if="tiles" :items="menuTiles" @pick="(i) => open(menuItems[i].key)" />
          <template v-if="!tiles">
          <ion-item v-for="(item, i) in menuItems" :key="item.key" button @click="open(item.key)">
            <ion-label class="ion-text-wrap">
              {{ item.label }}
              <div class="indent">{{ item.detail }}</div>
            </ion-label>
          </ion-item>
          </template>
          <ion-item v-if="lastRunText" class="text-message">
            <ion-label class="ion-text-wrap" color="medium">{{ lastRunText }}</ion-label>
          </ion-item>
        </ion-list>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  // The Puzzles section: the puzzle exercises (each with its own rating) and
  // the history of every puzzle tried. All on the device, in both versions.

  import { IonPage, IonContent, IonList, IonItem, IonLabel } from '@ionic/vue'
  import { computed } from "@vue/reactivity"
  import { ref, watch } from 'vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import MenuTiles from '@/components/MenuTiles.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { doStartupCheck } from '@/composables/startupCheck.js'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { buildStyleToolbar, buildStyleTopline, buildStyleMiddle, availableWidthHeight, scrollElement } from '@/composables/screenSize'
  import { loadRating } from '@/composables/puzzleData.js'

  const emit = defineEmits(['where-next', 'word-list', 'mic-is-muted'])
  const props = defineProps({
    wordsSaid : { type : String, default : "" },
    wordsSaidTrigger : { type : Number, default : 0 }
  })
  const wordsSaidTrigger = computed({ get() { return props.wordsSaidTrigger } })

  const connectionStore = useConnectionStore()
  // voice off: the menu as big tiles to tap (MenuTiles); voice on: the numbered list
  const tiles = connectionStore.getUseVoice == "no"
  const windowSizeStore = useWindowSizeStore()

  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))

  const topLineTitle = ref(translateEnglishWords("Puzzles"))
  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted", microphoneIsMuted.value)

  // each exercise by name (no numbers): puzzle(s), visualization (visualize, visualized), timed, blindfold, history
  const wordlistMenu = "command scroll up down done explain ignore mute listen puzzles puzzle history visualization visualize visualized timed blindfold"
  emit("word-list", wordlistMenu)

  const ratingText = (exercise) => {
    const rating = loadRating(exercise)
    return rating ? translatePhrase("Your rating") + ": " + Math.round(rating.r) : ""
  }
  const menuItems = [
    { key : "puzzles", label : translatePhrase("Puzzles"),
      detail : translatePhrase("Find the best move in positions from real games.") + " " + ratingText("puzzles") },
    { key : "visualized", label : translatePhrase("Visualization Puzzles"),
      detail : translatePhrase("The board is shown some moves earlier: follow them in your head, then solve.") + " " + ratingText("visualized") },
    { key : "timed", label : translatePhrase("Timed Puzzles"),
      detail : translatePhrase("The same, against the clock.") + " " + ratingText("timed") },
    { key : "blindfold", label : translatePhrase("Blindfold Puzzles"),
      detail : translatePhrase("The pieces are shown as discs, or not at all, with their squares listed.") + " " + ratingText("blindfold") },
    { key : "history", label : translatePhrase("Puzzle History"),
      detail : translatePhrase("Every puzzle you've tried: filter, download, or do one over.") },
  ]
  // as tiles (voice off): the name, and the rating under it
  const menuTiles = menuItems.map((m) => ({ label : m.label, sub : m.key == "history" ? "" : ratingText(m.key) }))
  const lastRunText = ref("")

  const SHOW_MENU = 0
  const SHOW_EXPLAINTOUR = 1
  const showState = ref(SHOW_MENU)

  const toolbarElements = [{ index : 0, label : translateEnglishWords("Explain"), disabled : false }]
  const toolbarTrigger = ref(0)

  const explainTourWordsSpoken = ref("")
  const explainTourScreen = ref("")
  const explainTourWordsSpokenTrigger = ref(0)

  doStartupCheck(true, () => {})

  watch(wordsSaidTrigger, () => processWords(props.wordsSaid))
  watch(() => windowSizeStore.getWindowSize, () => {
    styleToolbar.value = buildStyleToolbar(availableWidthHeight())
    styleTopline.value = buildStyleTopline(availableWidthHeight())
    styleMiddle.value = buildStyleMiddle(availableWidthHeight())
  })

  function open(key) {
    if (key == "history")
      emit("where-next", "/puzzlehistory")
    else
      emit("where-next", "/puzzles/" + key)
  }

  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  function toolbarClick() {
    explainTourInitialize()
  }

  function toplineClick(whatClicked) {
    if (whatClicked == "done")
      emit("where-next", "/")
    else if (whatClicked == "microphone")
      setMuted(!microphoneIsMuted.value)
  }

  function explainTourInitialize() {
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = "puzzle_menu"
    emit("word-list", connectionStore.getExplainTourWords)
  }

  function explainTourToolbarClick(whatClicked) {
    if (whatClicked == "mute") setMuted(true)
    else if (whatClicked == "listen") setMuted(false)
    else if (whatClicked == "done") {
      showState.value = SHOW_MENU
      emit("word-list", wordlistMenu)
    }
  }

  function processWords(text) {
    if (showState.value == SHOW_EXPLAINTOUR) {
      explainTourWordsSpoken.value = text
      explainTourWordsSpokenTrigger.value++
      return
    }
    const words = text.toLowerCase().split(" ")
    const at = words.indexOf("command")
    if (at < 0)
      return
    const said = words.slice(at + 1)
    const has = (word) => said.includes(word)
    // (the names before "puzzles": "command timed puzzles" is Timed)
    if (has("history")) open("history")
    else if (has("visualization") || has("visualize") || has("visualized")) open("visualized")
    else if (has("timed")) open("timed")
    else if (has("blindfold")) open("blindfold")
    else if (has("puzzles") || has("puzzle")) open("puzzles")
    else if (has("explain")) explainTourInitialize()
    else if (has("done")) emit("where-next", "/")
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
    else if (has("scroll")) scrollElement("puzzle-menu-list", has("up") ? "up" : "down")
  }
</script>

<style scoped>
.indent {
  margin-left: 16px;
  font-size: 0.9em;
  opacity: 0.8;
}
</style>
