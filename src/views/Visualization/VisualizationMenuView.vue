<template>
  <ion-page id="visualizationmenu-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <div v-show="showState == SHOW_MENU">
        <TopLine :style="styleTopline" :title="topLineTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
        <ion-list id="visualization-menu-list" :style="styleMiddle">
          <MenuTiles remember="visualization" fit v-if="tiles" :items="menuItems" @pick="(i) => open(menuItems[i].key)" />
          <template v-if="!tiles">
          <ion-item v-for="(item, i) in menuItems" :key="item.key" button @click="open(item.key)">
            <ion-label class="ion-text-wrap">
              {{ item.label }}
              <div class="indent">{{ item.detail }}</div>
            </ion-label>
          </ion-item>
          </template>
          <!-- voice off: not shown (the tiles are enough) -->
          <ion-item v-if="!tiles" class="text-message">
            <ion-label class="ion-text-wrap" color="medium">{{ lastRunText }}</ion-label>
          </ion-item>
        </ion-list>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  // The Visualization section: exercises that train holding a position in
  // your head. Each runs on the device, in both versions.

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
  import { guardingSessions } from '@/composables/visualizationProgress.js'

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

  const topLineTitle = ref(translateEnglishWords("Visualization"))
  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted", microphoneIsMuted.value)

  // chosen by the first word of the name ("command who", "command static", ...); no numbers
  const wordlistMenu = "command scroll up down done explain ignore mute listen who guarding attacking static random game follow"
  emit("word-list", wordlistMenu)

  const menuItems = [
    { key : "guarding", label : translatePhrase("Who's Guarding Whom"),
      detail : translatePhrase("Four pieces, then moves you follow in your head: which pieces guard which?") },
    { key : "attacking", label : translatePhrase("Who's Attacking Whom"),
      detail : translatePhrase("Three white pieces against three black ones, then moves you follow in your head: which pieces attack which?") },
    { key : "static", label : translatePhrase("Static Board"),
      detail : translatePhrase("Look at a real position, then put the pieces back from memory.") },
    { key : "random", label : translatePhrase("Random Location Moves"),
      detail : translatePhrase("Pick up a real game in the middle, follow the moves in your head, then update the board.") },
    { key : "beginning", label : translatePhrase("Game Beginning Moves"),
      detail : translatePhrase("Follow a real game from the first move, a few moves at a time.") },
    { key : "specific", label : translatePhrase("Follow Specific Pieces"),
      detail : translatePhrase("Made-up games with only the pieces you choose.") },
  ]

  // the last run, if any
  const runs = guardingSessions()
  const last = runs.at(-1)
  const lastRunText = ref(last ? translatePhrase("Last time") + ": " + translatePhrase("Positions checked") + " " +
                                 last.positions + ", " + translatePhrase("Errors") + " " + last.errors : "")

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
    if (key == "guarding")
      emit("where-next", "/whoguardswhom")
    else if (key == "attacking")
      emit("where-next", "/whoattackswhom")
    else if (key == "static")
      emit("where-next", "/staticboard")
    else if (["random", "beginning", "specific"].includes(key))
      emit("where-next", "/movefollowing/" + key)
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
    explainTourScreen.value = "visualization_menu"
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
    // "who's attacking whom" has "who" in it too, so attacking is looked for first
    if (has("attacking")) open("attacking")
    else if (has("who") || has("guarding")) open("guarding")
    else if (has("static")) open("static")
    else if (has("random")) open("random")
    else if (has("game")) open("beginning")
    else if (has("follow")) open("specific")
    else if (has("explain")) explainTourInitialize()
    else if (has("done")) emit("where-next", "/")
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
    else if (has("scroll")) scrollElement("visualization-menu-list", has("up") ? "up" : "down")
  }
</script>

<style scoped>
.indent {
  margin-left: 16px;
  font-size: 0.9em;
  opacity: 0.8;
}
</style>
