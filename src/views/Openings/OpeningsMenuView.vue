<template>
  <ion-page id="openingsmenu-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <div v-show="showState == SHOW_MENU">
        <TopLine :style="styleTopline" :title="topLineTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
        <ion-list id="openings-menu-list" :style="styleMiddle">
          <MenuTiles remember="openings" fit v-if="tiles" :items="menuItems" @pick="go" />
          <template v-if="!tiles">
          <ion-item v-for="(item, i) in menuItems" :key="i" button @click="go(i)">
            <ion-label>{{ item.label }}</ion-label>
          </ion-item>
          </template>
        </ion-list>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="explainTourInitialize" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  // Openings and Repertoires: the opening explorer, the repertoire manager,
  // the daily drill and practice, so the main menu stays short. Chosen by tapping, by
  // number ("command two") or by name ("command repertoires").

  import { IonPage, IonContent, IonList, IonItem, IonLabel } from '@ionic/vue'
  import { ref, watch, computed } from 'vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import MenuTiles from '@/components/MenuTiles.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { dueCount } from '@/composables/drillData.js'
  import { currentRepertoire } from '@/composables/repertoireData.js'
  import { openedFrom } from '@/composables/menuReturn.js'
  import { buildStyleToolbar, buildStyleTopline, buildStyleMiddle, availableWidthHeight, scrollElement } from '@/composables/screenSize'

  const emit = defineEmits(['where-next', 'word-list', 'mic-is-muted'])
  const props = defineProps({
    wordsSaid : { type : String, default : "" },
    wordsSaidTrigger : { type : Number, default : 0 }
  })

  const connectionStore = useConnectionStore()
  // voice off: the menu as big tiles to tap (MenuTiles); voice on: the numbered list
  const tiles = connectionStore.getUseVoice == "no"
  const windowSizeStore = useWindowSizeStore()
  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted", microphoneIsMuted.value)

  // a phone held upright: the short title, so it isn't cut off
  const topLineTitle = computed(() => windowSizeStore.getWindowSize.width < 500 ? translateEnglishWords("Openings") :
                                      tiles ? translatePhrase("Openings & Repertoires") : translatePhrase("Openings and Repertoires"))
  // Build, the Tree Viewer and Practice work on the current repertoire (the one highlighted in
  // Repertoires); with none, they go to Repertoires to pick one
  const current = currentRepertoire()
  const pickOne = tiles ? translatePhrase("pick one in Repertoire Manager") : translatePhrase("pick one in Repertoires")
  const onCurrent = (label) => label + (current ? ": " + current.name : " - " + pickOne)
  const explorer = { label : translatePhrase("Opening Explorer"), words : ["explorer", "opening"], where : "/explorer" }
  const repertoires = { label : tiles ? translatePhrase("Repertoire Manager") : translateEnglishWords("Repertoires"),
                        words : ["repertoires", "manager"], where : "/repertoires" }
  const build = { label : onCurrent(translatePhrase("Build Repertoire")), words : ["build", "builder"], where : current ? "/repertoirebuild" : "/repertoires" }
  const tree = { label : onCurrent(translatePhrase("Tree Viewer")), words : ["tree", "viewer"], where : current ? "/repertoiretree" : "/repertoires" }
  const practice = { label : onCurrent(translateEnglishWords("Practice")), words : ["practice"], where : current ? "/repertoirepractice" : "/repertoires" }
  // the lines due today from the repertoires ticked Drill
  const drill = { label : translatePhrase("Daily Drill") + " (" + dueCount() + ")", words : ["drill", "daily"], where : "/repertoiredrill" }
  // the repertoires to a PGN file
  const exportPgn = { label : translatePhrase("Export Repertoires"), words : ["export"], where : "/repertoireexport" }
  // PGN files (other sites', ChessVis's legacy repertoires) into repertoires
  const importPgn = { label : translatePhrase("Import Repertoires"), words : ["import"], where : "/repertoireimport" }
  // the player's own games: the online ones from Lichess and Chess.com (for Slice & Dice),
  // and, apart from them, the ones from the board, out of PGN files
  const myGames = { label : translatePhrase("My Online Games"), words : ["games", "my"], where : "/mygames" }
  const otbGames = { label : translatePhrase("My Over-the-Board Games"), words : ["games", "board", "over"], where : "/otbgames" }
  const menuItems = [explorer, repertoires, build, tree, drill, practice, importPgn, exportPgn, myGames, otbGames]
  const WORDS = "command done explain mute listen scroll up down explorer opening repertoires manager build builder tree viewer practice drill daily import export games my board over"
  emit("word-list", WORDS)

  const SHOW_MENU = 0, SHOW_EXPLAINTOUR = 1
  const showState = ref(SHOW_MENU)
  const toolbarElements = [{ index : 0, label : translateEnglishWords("Explain"), disabled : false }]
  const toolbarTrigger = ref(0)

  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))
  watch(() => windowSizeStore.getWindowSize, () => {
    styleToolbar.value = buildStyleToolbar(availableWidthHeight())
    styleTopline.value = buildStyleTopline(availableWidthHeight())
    styleMiddle.value = buildStyleMiddle(availableWidthHeight())
  })

  function go(i) {
    if (!menuItems[i])
      return
    openedFrom(menuItems[i].where, "/openingsmenu")  // My Games is in Learn & My Games too
    emit("where-next", menuItems[i].where)
  }

  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  function toplineClick(what) {
    if (what == "done") emit("where-next", "/")
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }

  const explainTourWordsSpoken = ref("")
  const explainTourScreen = ref("")
  const explainTourWordsSpokenTrigger = ref(0)

  function explainTourInitialize() {
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = "openings_menu"
    emit("word-list", connectionStore.getExplainTourWords)
  }

  function explainTourToolbarClick(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "done") {
      showState.value = SHOW_MENU
      emit("word-list", WORDS)
    }
  }

  watch(() => props.wordsSaidTrigger, () => {
    const text = props.wordsSaid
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
    const has = (w) => said.includes(w)
    // chosen by name (the first word of each is different): no numbers
    if (has("scroll")) scrollElement("openings-menu-list", has("up") ? "up" : "down")
    else if (has("explain")) explainTourInitialize()
    else if (has("done")) emit("where-next", "/")
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
    else {
      // the item with the most of its words said ("games" is in two of them)
      const said = (m) => m.words.filter(has).length
      const most = Math.max(0, ...menuItems.map(said))
      const i = most ? menuItems.findIndex((m) => said(m) == most) : -1
      if (i >= 0) go(i)
    }
  })
</script>
