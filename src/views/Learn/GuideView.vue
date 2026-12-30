<template>
  <ion-page id="guide-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <div v-show="showState == SHOW_MENU">
        <TopLine :style="styleTopline" :title="topLineTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
        <ion-list id="guide-list" :style="styleMiddle">
          <!-- the contents page opens with what the Guide is for (Henry, Dec 30) -->
          <p v-if="!chapterNo" class="guide-about">{{ about }}</p>
          <MenuTiles :remember="'guide' + chapterNo" fit v-if="tiles" :items="items" :split="false" @pick="go" />
          <template v-if="!tiles">
          <ion-item v-for="(item, i) in items" :key="i" button @click="go(i)">
            <ion-label class="ion-text-wrap">{{ item.label }}{{ item.mark }}<p v-if="item.here" class="guide-here">{{ youAreHere }}</p></ion-label>
          </ion-item>
          </template>
          <!-- for a parent: the two kids' versions, one tap from here and not under Preferences
               (Henry, Dec 30). Where they're offered (kids/look.js): English, and not public yet -->
          <div v-if="!chapterNo && kidsHere" class="guide-kids">
            <p>{{ kidsAsk }}</p>
            <ion-button id="guide-fun-screen" size="small" fill="outline" @click="pickLook('screen')">{{ funScreenLabel }}</ion-button>
            <ion-button id="guide-fun-text" size="small" fill="outline" @click="pickLook(look == 'text' ? 'original' : 'text')">{{ funTextLabel }}</ion-button>
          </div>
        </ion-list>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  // The Beginner's Guide to Chess (composables/beginnersGuide.js): its contents page, the
  // chapters in order, and one page for each chapter, its parts in order. A tick on what's
  // done and "You are here" on what comes next. Every part opens a screen that was there
  // before the Guide: a step of First Steps (FirstStepsView.vue, PawnGameView.vue) or a
  // lesson of First Lessons (LessonsView.vue). Done there, and Go On, come back to the page.
  // Chosen by tapping or by number ("command chapter three", "command three"), and
  // "command continue" opens what comes next.

  import { IonPage, IonContent, IonList, IonItem, IonLabel, IonButton } from '@ionic/vue'
  import { kidsLook, kidsOffered } from '@/kids/look.js'
  import { setKidsWords } from '@/kids/kidsText.js'
  import { ref, watch, computed } from 'vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import MenuTiles from '@/components/MenuTiles.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { bookOf } from '@/lessons/books.js'
  import { bookIsIn, translatedBook } from '@/lessons/translate.js'
  import { GUIDE_HOME, chapterAddress, guideNow, bookmark, readingFrom, openPartOf } from '@/composables/beginnersGuide.js'
  import { NUMBER_WORD_LIST, numberFromWords } from '@/composables/numberWords.js'
  import { buildStyleToolbar, buildStyleTopline, buildStyleMiddle, availableWidthHeight, scrollElement } from '@/composables/screenSize'

  const emit = defineEmits(['where-next', 'word-list', 'mic-is-muted'])
  const props = defineProps({
    wordsSaid : { type : String, default : "" },
    wordsSaidTrigger : { type : Number, default : 0 },
    chapter : { type : Number, default : 0 }           // 0: the contents page
  })
  const chapterNo = props.chapter

  const connectionStore = useConnectionStore()
  // voice off: big tiles to tap (MenuTiles); voice on: the list
  const tiles = connectionStore.getUseVoice == "no"
  const windowSizeStore = useWindowSizeStore()
  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted", microphoneIsMuted.value)
  readingFrom("")                                      // (back on a page of the Guide)

  const about = translatePhrase("This interactive guide will take you from only being able to recognize a chessboard to winning games against your fellow beginners. Analysis of millions of beginner games has informed this beginner's guide.")
  const youAreHere = translatePhrase("You are here")

  // The kids' versions (kids/look.js), as Preferences > Kids' Version sets them: Fun Screen,
  // the pond, takes the main menu's place; Fun Text is this program with kids' words, and its
  // button turns it off again.
  const kidsHere = kidsOffered(connectionStore.getLanguageInUse)
  const look = kidsLook(connectionStore.getLanguageInUse)
  const kidsAsk = translatePhrase("Teaching a child? There are two versions for ages 6 to 9.")
  const funScreenLabel = translatePhrase("Fun Screen") + ": " + translatePhrase("a pond, all tapping")
  const funTextLabel = look == "text" ? translatePhrase("Fun Text") + ": " + translatePhrase("turn off")
                                      : translatePhrase("Fun Text") + ": " + translatePhrase("these screens, with kids' words")
  function pickLook(to) {
    connectionStore.setKidsLook(to)
    setKidsWords(to != "original")
    // Fun Screen doesn't listen: with voice on, the program starts again without the microphone
    if (to == "screen" && connectionStore.getUseVoice != "no") { location.href = location.pathname; return }
    emit("where-next", to == "screen" ? "/" : GUIDE_HOME)      // (the pond; or this page again, in its new words)
  }

  // the Guide as it is for this player. The lessons' names come with the book, in the
  // player's language: until it has come, the pages are empty
  const chapters = ref([])
  const language = connectionStore.getLanguageInUse
  const firstLessons = bookOf("first_steps")
  const namesOf = (book) => Object.fromEntries(book.lessons.map((l) => [l.id, l.name]))
  let lessonNames = {}
  const show = (names) => { lessonNames = names; chapters.value = guideNow(names) }
  if (bookIsIn(firstLessons.id, language))
    firstLessons.load().then(async ({ default : english }) => show(namesOf(await translatedBook(english, firstLessons.id, language).catch(() => english))))
                       .catch(() => show({}))
  else show({})

  const chapter = computed(() => chapters.value.find((c) => c.no == chapterNo) || null)
  const next = computed(() => bookmark(chapters.value))
  const narrow = windowSizeStore.getWindowSize.width < 500
  const topLineTitle = computed(() => chapter.value ? chapter.value.no + ". " + translatePhrase(chapter.value.name)
                                      : narrow ? translatePhrase("Beginner's Guide") : translatePhrase("Beginner's Guide to Chess"))
  const partName = (part) => part.step ? translatePhrase(part.label) : lessonNames[part.lesson]
  // label: its number and name; mark: a tick, or how far along (the list); sub: the same, or
  // "You are here" (the tiles)
  const items = computed(() => {
    const row = (no, name, here, done, count, of) => {
      const far = done ? "✓" : count ? count + "/" + of : ""
      return { no, label : no + ". " + name, here, mark : far ? (done ? " " : " (") + far + (done ? "" : ")") : "",
               sub : here ? youAreHere : far, ...(here ? { highlight : true } : {}) }
    }
    if (chapter.value)
      return chapter.value.parts.map((p, i) => row(i + 1, partName(p), next.value?.part == p, p.done, 0, 0))
    return chapters.value.map((c) => row(c.no, translatePhrase(c.name), next.value?.chapter == c, c.done, c.count, c.of))
  })

  const WORDS = "command done explain mute listen scroll up down chapter continue " + (kidsHere && !chapterNo ? "kids " : "") + NUMBER_WORD_LIST
  emit("word-list", WORDS)

  const SHOW_MENU = 0, SHOW_EXPLAINTOUR = 1
  const showState = ref(SHOW_MENU)
  const T_CONTINUE = 0, T_EXPLAIN = 1
  const toolbarElements = computed(() => [{ index : T_CONTINUE, label : translateEnglishWords("Continue"), disabled : !next.value || (chapter.value && next.value.chapter != chapter.value) },
                                          { index : T_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false }])
  const toolbarTrigger = ref(0)
  watch(toolbarElements, () => toolbarTrigger.value++)

  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))
  watch(() => windowSizeStore.getWindowSize, () => {
    styleToolbar.value = buildStyleToolbar(availableWidthHeight())
    styleTopline.value = buildStyleTopline(availableWidthHeight())
    styleMiddle.value = buildStyleMiddle(availableWidthHeight())
  })

  // a part's own screen: its Done comes back to the page it's on (a chapter of one part has
  // no page: the contents page)
  function openPart(inChapter, part) {
    emit("where-next", openPartOf(chapters.value, lessonNames, inChapter, inChapter.parts.indexOf(part)))
  }
  function openChapter(c) {
    if (c.of == 1) openPart(c, c.parts[0])
    else emit("where-next", chapterAddress(c.no))
  }
  function go(i) {
    if (chapter.value) { if (chapter.value.parts[i]) openPart(chapter.value, chapter.value.parts[i]) }
    else if (chapters.value[i]) openChapter(chapters.value[i])
  }
  // by its number, as shown
  function goTo(number) {
    go(items.value.findIndex((x) => x.no == number))
  }
  // Continue: what comes next, here (a chapter's page: only in that chapter)
  function goOn() {
    const to = next.value
    if (to && (!chapter.value || to.chapter == chapter.value)) openPart(to.chapter, to.part)
  }
  const leave = () => emit("where-next", chapterNo ? GUIDE_HOME : "/")

  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  function toplineClick(what) {
    if (what == "done") leave()
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }
  function toolbarClick(i) {
    if (i == T_CONTINUE) goOn()
    else explainTourInitialize()
  }

  const explainTourWordsSpoken = ref("")
  const explainTourScreen = ref("")
  const explainTourWordsSpokenTrigger = ref(0)

  function explainTourInitialize() {
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = "beginners_guide"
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
    const words = text.toLowerCase().split(" ").filter((w) => w != "")
    const at = words.indexOf("command")
    if (at < 0)
      return
    const said = words.slice(at + 1)
    const has = (w) => said.includes(w)
    if (has("scroll")) scrollElement("guide-list", has("up") ? "up" : "down")
    else if (has("explain")) explainTourInitialize()
    else if (has("done")) leave()
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
    else if (has("continue")) goOn()
    else if (has("kids") && kidsHere && !chapterNo) pickLook("screen")
    else {
      const number = numberFromWords(said)
      if (number >= 1) goTo(number)
    }
  })
</script>

<style scoped>
  .guide-about { margin : 0; padding : 12px 16px; font-size : 1.05em; line-height : 1.4; text-align : center; }
  .guide-here { font-weight : 700; }
  .guide-kids { padding : 8px 16px 12px; text-align : center; }
  .guide-kids p { margin : 0 0 6px; }
  .guide-kids ion-button { text-transform : none; white-space : normal; height : auto; --padding-top : 6px; --padding-bottom : 6px; }
</style>
