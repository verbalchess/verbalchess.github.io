<template>
  <ion-page id="eyegazelanding-page">
    <ion-content>
      <!-- EyeGaze Chess's landing page (composables/eyegaze.js): shown the first time someone
           arrives with ?a=eyegaze, always with ?a=eyegazelanding, and from EyeGaze Overview
           on the main menu. The look and most of the words are from the old ChessVis
           (EyeGazeChessLanding.vue), rewritten for what this program has: Play Computer,
           Play Lichess, Puzzles and Learn, all free. Every line through T (translatePhrase), in 6 languages.
           The page scrolls with the toolbar's Up and Down. -->
      <TopLine :style="styleTopline" title="EyeGaze Chess" :showDone="fromMainPage" :showMute="false"
               @topline-click="start" />

      <div id="eyegaze-landing" :style="styleMiddle" class="eg-landing">

        <section class="hero">
          <img src="/eyegaze/hero.jpg" :alt="T('Two eyes on either side of a glowing chess king')" class="hero-image" />
          <div class="hero-text">
            <h1 class="hero-title">EyeGaze Chess</h1>
            <p class="hero-tagline">{{ T("Chess doesn't stop. Neither do you.") }}</p>
            <p class="hero-sub">{{ T("Play chess against the computer or against people around the world, and solve puzzles, using only your eyes. Free, with no account.") }}</p>
            <button type="button" class="big-btn" @click="start">{{ T("Start Playing") }}</button>
            <p class="hero-note">{{ T("Works with any eye tracker that clicks the mouse where you look.") }}</p>
          </div>
        </section>

        <section class="block">
          <h2>{{ T("Chess was made for the mind.") }}</h2>
          <p>{{ T("ALS and other conditions take so much. But they can't take the ability to think three moves ahead, to see a combination, to outplay an opponent. Chess belongs to the mind, and the mind doesn't stop.") }}</p>
          <p>{{ T("What stops is the ability to reach the board, to click the mouse, to tap the screen. That's the problem EyeGaze Chess solves.") }}</p>
          <p>{{ T("Henry Feldman has spent years making chess accessible, first with Verbal Chess, chess played by voice for blind players and players who can't use their hands. EyeGaze Chess is the next step.") }}</p>
        </section>

        <section v-for="part in parts" :key="part.title" class="block">
          <h2>{{ T(part.title) }}</h2>
          <div class="cards">
            <div v-for="card in part.cards" :key="card[0]" class="card" :class="{ highlight : part.highlight }">
              <h3>{{ T(card[0]) }}</h3>
              <p>{{ T(card[1]) }}</p>
            </div>
          </div>
        </section>

        <section class="block center">
          <p class="part-of">{{ T("EyeGaze Chess is part of Verbal Chess. It is free, with no account.") }}</p>
          <!-- where the code is (the same phrase and address as Verbal Chess's landing page) -->
          <p class="part-of">{{ T("Verbal Chess is open source (MIT license):") }}
            <a :href="SOURCE" target="_blank" rel="noopener" class="source-link">{{ SOURCE.replace("https://", "") }}</a></p>
        </section>

        <section class="block">
          <div class="card contact">
            <h3>{{ T("Tell Henry How It Works for You") }}</h3>
            <p>{{ T("EyeGaze Chess is new here. If something is hard to do by eye, please write. It helps.") }}</p>
            <button type="button" class="big-btn outline" @click="email">{{ T("Send Email") }}</button>
          </div>
        </section>

        <section class="block center last">
          <h2>{{ T("Chess doesn't stop. Neither do you.") }}</h2>
          <button type="button" class="big-btn" @click="start">{{ T("Start Playing") }}</button>
        </section>
      </div>

      <ToolBar :style="styleToolbar" :elements="toolbarElements" scroll="eyegaze-landing" @toolbar-click="start" />
    </ion-content>
  </ion-page>
</template>

<script setup>
  import { IonPage, IonContent } from '@ionic/vue'
  import { ref, watch } from 'vue'
  import TopLine from '@/components/TopLine.vue'
  import ToolBar from '@/components/ToolBar.vue'
  import { translatePhrase } from '@/composables/translation.js'
  import { buildStyleToolbar, buildStyleTopline, buildStyleMiddle, availableWidthHeight } from '@/composables/screenSize'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { eyeGazeLandingSeen } from '@/composables/eyegaze.js'

  // fromMainPage: opened from EyeGaze Overview on the main menu (the top line has Done then)
  defineProps({ fromMainPage : { type : Boolean, default : false } })
  const emit = defineEmits(['where-next', 'word-list', 'mic-is-muted'])

  const T = translatePhrase
  const EMAIL = "henry@chessvis.com"            // (as on Stay in Touch)
  const SOURCE = "https://github.com/verbalchess/verbalchess.github.io"

  // the sections of cards: [ heading, text ]
  const parts = [
    { title : "Stay connected. Stay competitive.", cards : [
      [ "Play the Computer, Anytime", "At 3 in the morning, when sleep won't come but the mind is sharp. Play Stockfish at the level you choose, or Maia, which plays like a person. There is no clock, and nobody is waiting." ],
      [ "Play Anyone in the World", "EyeGaze Chess connects to Lichess.org: millions of players and real opponents around the clock. It is the same Lichess everyone else plays. You need a free Lichess account." ],
      // (Henry, Dec 27: Puzzles and Learn are on the EyeGaze menu now. Said as it is: Learn's boards take clicks)
      [ "Solve Puzzles, Learn the Game", "Over 5 million puzzles from Lichess, matched to your rating, with the same big move buttons. And under Learn: first steps, two classic books, exercises and endgames. In Learn you click on the board's squares." ],
      // (the Endgame Trainer's Blindfold Level, under Learn: the only blindfold training this mode has so far)
      [ "Train Without Seeing the Board", "Endgames from real games can be played with the pieces hidden, a step at a time: every piece the same color, then plain discs, then an empty board." ] ] },
    { title : "The board problem, solved.", highlight : true, cards : [
      [ "No Small Squares to Hit", "You don't click on the board. Your legal moves are big buttons beside it, easy to look at and hold." ],
      [ "Think Without Moving", "In other programs, staring at the board to think can play a move by accident. Here the board takes no clicks. Look at it as long as you want. When you're ready, look at the move buttons." ],
      [ "Never More Than 8 Buttons", "A green button plays its move. A red button opens a smaller set. A move takes 2 or 3 choices, and almost always 3 or fewer. Undo goes back to the first set." ] ] },
    { title : "Made for eye gaze.", cards : [
      [ "Big Tiles and Blocks", "Every menu is a few big tiles, and every list is big blocks." ],
      [ "Up and Down Buttons", "Scrolling by eye is very hard. A long list gets big Up and Down buttons on the toolbar." ],
      [ "Done, Always in the Same Corner", "The toolbar along the bottom is twice as high, and Done is always its last button." ],
      [ "Works With Your Eye Tracker", "It works with any eye tracker that clicks the mouse where you look, such as the Tobii PCEye. It is made for a monitor." ] ] }
  ]

  const toolbarElements = ref([ { index : 0, label : T("Start Playing"), disabled : false } ])

  // into the program: the page isn't shown by itself again
  function start() {
    eyeGazeLandingSeen()
    emit("where-next", "/")
  }
  function email() {
    window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("EyeGaze Chess")
  }

  const windowSizeStore = useWindowSizeStore()
  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))
  watch(() => windowSizeStore.getWindowSize, () => {
    styleToolbar.value = buildStyleToolbar(availableWidthHeight())
    styleTopline.value = buildStyleTopline(availableWidthHeight())
    styleMiddle.value = buildStyleMiddle(availableWidthHeight())
  })
</script>

<style scoped>
/* dark, as the old page was, in the light look too; the words are big, to read from a monitor */
.eg-landing {
  background: #0a0a1a;
  color: #e8e8f4;
  font-size: 22px;
  line-height: 1.45;
}
.hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  border-bottom: 1px solid #1a1a3a;
}
.hero-image {
  width: 100%;
  max-height: 340px;
  object-fit: cover;
  object-position: center;
}
.hero-text {
  padding: 28px 24px 36px;
  max-width: 900px;
}
.hero-title {
  font-size: 2.2em;
  font-weight: 700;
  color: #fff;
  margin: 0 0 10px;
}
.hero-tagline {
  font-size: 1.3em;
  color: #f5c542;
  margin: 0 0 14px;
}
.hero-sub { margin: 0 0 24px; }
.hero-note {
  font-size: 0.85em;
  color: #a8a8c8;
  margin: 16px 0 0;
}
.block {
  max-width: 1100px;
  margin: 0 auto;
  padding: 32px 24px 8px;
}
.block.center { text-align: center; }
.block.last { padding-bottom: 48px; }
.block h2 {
  font-size: 1.5em;
  font-weight: 700;
  color: #fff;
  margin: 0 0 16px;
}
.block p { margin: 0 0 16px; }
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 380px), 1fr));
  gap: 16px;
}
.card {
  background: #14142e;
  border: 1px solid #24244a;
  border-radius: 12px;
  padding: 20px 22px 6px;
}
.card.highlight { border-color: #f5c542; }
.card.contact { padding-bottom: 22px; }
.card h3 {
  font-size: 1.15em;
  font-weight: 700;
  color: #fff;
  margin: 0 0 8px;
}
.part-of { color: #a8a8c8; }
.source-link {
  display: inline-block;
  padding: 10px 6px;
  color: #f5c542;
  overflow-wrap: anywhere;
}
/* big enough to look at and hold */
.big-btn {
  display: inline-block;
  min-width: min(100%, 420px);
  min-height: 100px;
  padding: 16px 32px;
  border: none;
  border-radius: 12px;
  background: #f5c542;
  color: #14142e;
  font-size: 1.3em;
  font-weight: 700;
  cursor: pointer;
}
.big-btn:hover { filter: brightness(1.1); }
.big-btn.outline {
  background: transparent;
  color: #f5c542;
  border: 2px solid #f5c542;
}
</style>
