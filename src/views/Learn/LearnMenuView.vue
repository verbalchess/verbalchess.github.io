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
          <MenuTiles :remember="menu.remember" fit v-if="tiles" :items="menuItems" :tone="props.menu == 'learn' ? 'navy' : 'teal'" @pick="go" />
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
  // Learn & My Games, with a menu for each group under it: First Steps (for new players: the
  // squares, a piece alone, FirstStepsView.vue, and the first lessons) and Interactive Books.
  // Then Exercises (ExercisesView.vue), the Endgame Trainer (EndgameView.vue), Study With Your
  // Coach (LearnWithCoachView.vue) and the player's own games (also in Openings).
  // Chosen by tapping or by name ("command first", "command exercises", "command study").

  import { IonPage, IonContent, IonList, IonItem, IonLabel } from '@ionic/vue'
  import { ref, watch, computed } from 'vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import MenuTiles from '@/components/MenuTiles.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { BOOKS } from '@/lessons/books.js'
  import { bookIsIn } from '@/lessons/translate.js'
  import { PIECES, stepsDone, addressOf } from '@/composables/firstSteps.js'
  import { openedFrom } from '@/composables/menuReturn.js'
  import { readingFrom } from '@/composables/beginnersGuide.js'
  import { isEyeGaze } from '@/composables/eyegaze.js'
  import { buildStyleToolbar, buildStyleTopline, buildStyleMiddle, availableWidthHeight, scrollElement } from '@/composables/screenSize'

  const emit = defineEmits(['where-next', 'word-list', 'mic-is-muted'])
  readingFrom("")          // what's opened from these menus comes back to them, not to the Beginner's Guide
  const props = defineProps({
    wordsSaid : { type : String, default : "" },
    wordsSaidTrigger : { type : Number, default : 0 },
    menu : { type : String, default : "learn" }        // learn, or one under it: firststeps, pieces, books
  })

  const connectionStore = useConnectionStore()
  // voice off: the menu as big tiles to tap (MenuTiles); voice on: the numbered list
  const tiles = connectionStore.getUseVoice == "no"
  const windowSizeStore = useWindowSizeStore()
  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted", microphoneIsMuted.value)

  // a phone held upright: the short title, so it isn't cut off
  // (and in EyeGaze Chess, which leaves My Games out)
  const topLineTitle = computed(() => menu.title ? menu.title : (windowSizeStore.getWindowSize.width < 500 || isEyeGaze()) ? translateEnglishWords("Learn") :
                                      tiles ? translatePhrase("Learn & My Games") : translatePhrase("Learn and My Games"))
  const narrow = windowSizeStore.getWindowSize.width < 500
  // the same item, and the same name, as in Openings
  const myGames = { label : translatePhrase("My Online Games"), words : ["games", "my"], where : "/mygames" }
  const otbGames = { label : translatePhrase("My Over-the-Board Games"), words : ["games", "board", "over"], where : "/otbgames" }
  // a human coach: "your" coach, so it isn't read as the program coaching
  const coach = { label : narrow ? translatePhrase("Study With Coach") : translatePhrase("Study With Your Coach"),
                  words : ["study", "coach", "lesson"], where : "/learnwithcoach" }
  // checks, captures and threats, from real games (ExercisesView.vue)
  const exercises = { label : translateEnglishWords("Exercises"), words : ["exercises", "exercise"], where : "/exercises" }
  // real endgames from real games, at the player's level (EndgameView.vue)
  const endgames = { label : translatePhrase("Endgame Trainer"), words : ["endgame", "endgames", "trainer"], where : "/endgames" }
  const language = connectionStore.getLanguageInUse
  // the books (lessons/books.js, LessonsView.vue), those in the player's language: the classics
  // are in Interactive Books, the one for new players is in First Steps
  const books = BOOKS.filter((b) => bookIsIn(b.id, language)).map((b) => ({ label : translatePhrase(b.menu), words : b.words, where : b.where, beginner : !!b.beginner, own : !!b.own }))
  // Learn, with two menus of its own under it (Henry, Dec 24): First Steps (FirstStepsView.vue)
  // and Interactive Books
 const guideIsShown = !!connectionStore.getPreview && !isEyeGaze()
  const done = stepsDone()                         // (a tick for what's been finished)
  const step = (what, label, words) => ({ label : translatePhrase(label) + (done[what] ? " ✓" : ""), words, where : addressOf(what) })
  const pieces = [step("rook", "The Rook", ["rook"]), step("bishop", "The Bishop", ["bishop"]), step("queen", "The Queen", ["queen"]),
                  step("king", "The King", ["king"]), step("knight", "The Knight", ["knight"]), step("pawn", "The Pawn", ["pawn"]),
                  step("values", "Piece Values", ["values"])]
  const MENUS = {
    learn : { here : "/learnmenu", back : "/", remember : "learn", items : [
      // (not where the Beginner's Guide is shown, ?preview=on for now: it is all of First
      // Steps in the order of a book, and this menu is then "More Learning". Henry, Dec 31)
      ...(guideIsShown ? [] : [{ label : translatePhrase("First Steps"), words : ["first", "steps"], where : "/firststepsmenu" }]),
      ...books.filter((b) => b.own),
      // (not in a language that has none of them yet)
      ...(books.some((b) => !b.beginner) ? [{ label : translatePhrase("Interactive Books"), words : ["books"], where : "/booksmenu" }] : []),
      exercises, endgames,
      // (EyeGaze Chess: not the two that start with typing, a room name or a user name)
      ...(isEyeGaze() ? [] : [coach, myGames, otbGames])] },
    firststeps : { here : "/firststepsmenu", back : "/learnmenu", remember : "firststeps", title : translatePhrase("First Steps"), items : [
      step("setup", "Set Up the Board", ["set", "board"]),
      step("squares", "Find the Square", ["square", "squares", "find"]),
      { label : translatePhrase("The Pieces") + (PIECES.every((p) => done[p]) ? " ✓" : ""), words : ["pieces"], where : "/piecesmenu" },
      step("game", "Pawn Wars", ["game"]),
      step("notation", "Move Notation", ["notation", "moves"]),
      ...books.filter((b) => b.beginner && !b.own),
      step("ends", "How Games End", ["how", "end"]),
      step("firstgame", "Your First Game", ["your", "play"])] },
    pieces : { here : "/piecesmenu", back : "/firststepsmenu", remember : "pieces", title : translatePhrase("The Pieces"), items : pieces },
    books : { here : "/booksmenu", back : "/learnmenu", remember : "books", title : translatePhrase("Interactive Books"), items : books.filter((b) => !b.beginner) }
  }
  const menu = MENUS[props.menu]
  const menuItems = menu.items
  // a book can still be named from Learn itself ("command fundamentals"), and a piece from First Steps
  const shortcuts = props.menu == "learn" ? books.filter((b) => !b.beginner) : props.menu == "firststeps" ? pieces : []
  const WORDS = "command done explain mute listen scroll up down " + [...new Set([...menuItems, ...shortcuts].flatMap((m) => m.words))].join(" ")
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
    openedFrom(menuItems[i].where, menu.here)     // Done there comes back here
    emit("where-next", menuItems[i].where)
  }

  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  function toplineClick(what) {
    if (what == "done") emit("where-next", menu.back)
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }

  const explainTourWordsSpoken = ref("")
  const explainTourScreen = ref("")
  const explainTourWordsSpokenTrigger = ref(0)

  function explainTourInitialize() {
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = ["firststeps", "pieces"].includes(props.menu) ? "first_steps_board" : "learn_menu"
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
    else if (has("done")) emit("where-next", menu.back)
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
    else {
      // the item with the most of its words said ("games" is in two of them)
      const said = (m) => m.words.filter(has).length
      const most = Math.max(0, ...menuItems.map(said))
      const i = most ? menuItems.findIndex((m) => said(m) == most) : -1
      if (i >= 0) { go(i); return }
      const book = shortcuts.find((m) => m.words.some(has))
      if (book) { openedFrom(book.where, menu.here); emit("where-next", book.where) }
    }
  })
</script>
