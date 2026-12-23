<template>
  <ion-page id="learnmenu-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <div v-show="showState == SHOW_MENU">
        <TopLine :style="styleTopline" :title="topLineTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
        <ion-list id="learn-menu-list" :style="styleMiddle">
          <MenuTiles remember="learn" fit v-if="tiles" :items="menuItems" @pick="go" />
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
  import { exercisesVisible } from '@/composables/exerciseData.js'
  // Learn & My Games: the player's own games (My Games, also in Openings, with
  // its Pull, Review, Analyze and Check), Exercises (checks, captures and threats
  // from real games; ExercisesView.vue) and Study With Your Coach (a shared board
  // with a human coach; LearnWithCoachView.vue). The Endgame Trainer goes here
  // when it's built. Chosen by tapping or by name ("command games", "command
  // exercises", "command study").

  import { IonPage, IonContent, IonList, IonItem, IonLabel } from '@ionic/vue'
  import { ref, watch, computed } from 'vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import MenuTiles from '@/components/MenuTiles.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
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
  const topLineTitle = computed(() => windowSizeStore.getWindowSize.width < 500 ? translateEnglishWords("Learn") :
                                      tiles ? translatePhrase("Learn & My Games") : translatePhrase("Learn and My Games"))
  const narrow = windowSizeStore.getWindowSize.width < 500
  // the same item, and the same name, as in Openings
  const myGames = { label : tiles ? translatePhrase("Analyze My Games") : translatePhrase("My Games"), words : ["games", "my"], where : "/mygames" }
  // a human coach: "your" coach, so it isn't read as the program coaching
  const coach = { label : narrow ? translatePhrase("Study With Coach") : translatePhrase("Study With Your Coach"),
                  words : ["study", "coach", "lesson"], where : "/learnwithcoach" }
  // checks, captures and threats, from real games (ExercisesView.vue)
  const exercises = { label : translateEnglishWords("Exercises"), words : ["exercises", "exercise"], where : "/exercises" }
  // real endgames from real games, at the player's level (EndgameView.vue)
  const endgames = { label : translatePhrase("Endgame Trainer"), words : ["endgame", "endgames", "trainer"], where : "/endgames" }
  // Capablanca's book, move by move (LessonsView.vue): a trial, in English only
  const fundamentals = { label : "Chess Fundamentals by Capablanca", words : ["fundamentals", "chess"], where : "/fundamentals" }
  // Lasker's lectures, games with side lines: the same screen, a trial too
  const commonSense = { label : "Common Sense in Chess by Lasker (in development)", words : ["common", "sense"], where : "/commonsense" }
  const english = connectionStore.getLanguageInUse == "en"
  // (Exercises and the Endgame Trainer: hidden until ready, the same switch: ?exercises=on)
  const menuItems = exercisesVisible() ? [myGames, ...(english ? [fundamentals] : []), exercises, endgames, coach, ...(english ? [commonSense] : [])] : [myGames, coach]
  const WORDS = "command done explain mute listen scroll up down games my exercises exercise endgame endgames trainer chess fundamentals common sense study coach lesson"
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
    openedFrom(menuItems[i].where, "/learnmenu")     // Done there comes back here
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
    explainTourScreen.value = "learn_menu"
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
    if (has("scroll")) scrollElement("learn-menu-list", has("up") ? "up" : "down")
    else if (has("explain")) explainTourInitialize()
    else if (has("done")) emit("where-next", "/")
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
    else {
      const i = menuItems.findIndex((m) => m.words.some(has))
      if (i >= 0) go(i)
    }
  })
</script>
