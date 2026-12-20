<template>
  <ion-page>
    <ion-content :fullscreen="true" class="cv-landing">
      <!-- DRAFT for Henry (Dec 20): the ChessVis build's landing page, shown on the first visit
           (and from Preferences > Show Landing Page). Look and structure from the old ChessVis
           landing (ChessVisLanding.vue); the wording updated for the free app. English only
           until the wording is settled, then translated like the rest. -->

      <div v-if="fromMainPage" class="back-row">
        <ion-button fill="clear" class="back-btn" @click="start">&lt; {{ doneLabel }}</ion-button>
      </div>

      <!-- Logo and name, then the data news (Henry: the logo, the name, then "your data has
           moved", then the landing page) -->
      <section class="hero hero-top">
        <img src="/chessvis/hero.png" alt="ChessVis" class="hero-logo-img" />
        <h1 class="hero-title">Chess<em>Vis</em></h1>
      </section>

      <!-- Coming from the old ChessVis: in this browser, their data comes in by itself -->
      <section class="returning-section">
        <template v-if="returning">
          <p class="returning-text"><b>Welcome back{{ returning.email ? ", " + returning.email : "" }}.</b>
            Your repertoires and puzzle history come with you.</p>
          <p class="returning-status">{{ pullStatus }}</p>
        </template>
        <p v-else class="returning-text"><b>Already used ChessVis?</b> Your repertoires and puzzle history can come
          with you: in Preferences, open Your Data, Sync &amp; Connections, then Get my ChessVis data.</p>
      </section>

      <!-- Dropbox -->
      <section class="dropbox-section">
        <p class="returning-text"><b>On more than one device?</b> Connect your own Dropbox, and ChessVis keeps your
          puzzles, repertoires and games the same on every device, with a copy safely backed up in your Dropbox.</p>
        <ion-button fill="outline" class="dropbox-btn" @click="setUpDropbox">Set Up Dropbox</ion-button>
      </section>

      <!-- The pitch -->
      <section class="hero hero-pitch">
        <p class="hero-tagline">Train smarter. Prepare deeper. Play better.</p>
        <p class="hero-sub">Visualization training, 5 million puzzles, and opening preparation built on
          games at your rating. Free, with no account.</p>
        <ion-button expand="block" class="hero-cta" @click="start">Start Training</ion-button>
      </section>

      <!-- Origin story -->
      <section class="origin-section">
        <p class="origin-text">ChessVis started as a visualization app. It's in the name. While other apps were
          adding more puzzles, we were asking a harder question: <em>what does it actually take to see the
          board better?</em> That question never went away. It just grew into something bigger.</p>
      </section>

      <!-- The journey -->
      <section class="journey-section">
        <h2 class="journey-title">One app. A complete training loop.</h2>

        <div class="journey-card teal-card">
          <div class="journey-step">
            <div class="step-icon-wrap teal"><ion-icon :icon="barbellOutline" aria-hidden="true" /></div>
            <div class="step-label teal-label">Step 1 · Puzzles &amp; Visualization</div>
          </div>
          <h3 class="journey-card-title">Train your board vision</h3>
          <p class="journey-card-body">Come for the puzzles and visualization: 5 million rated puzzles from Lichess,
            sorted by theme, with visualized and blindfold ways to solve them, and board tools no other app
            has built. The kind of training that makes patterns click.</p>
          <div class="journey-features">
            <div class="journey-feature" v-for="f in visionFeatures" :key="f">
              <ion-icon :icon="checkmarkOutline" class="check teal-check" aria-hidden="true" /><span>{{ f }}</span>
            </div>
          </div>
        </div>

        <div class="journey-card purple-card">
          <div class="journey-step">
            <div class="step-icon-wrap purple"><ion-icon :icon="libraryOutline" aria-hidden="true" /></div>
            <div class="step-label purple-label">Step 2 · Openings &amp; Repertoires</div>
          </div>
          <h3 class="journey-card-title">Prepare the openings you'll actually meet</h3>
          <p class="journey-card-body">Most players study openings wrong: memorizing long lines they'll rarely see,
            against players who don't play like them. The ChessVis explorer shows what players at your rating
            really play, and where each move leaves you by move 15. Build a repertoire, drill it, and practice
            it into the middlegame.</p>
          <div class="journey-features">
            <div class="journey-feature" v-for="f in openingFeatures" :key="f">
              <ion-icon :icon="checkmarkOutline" class="check purple-check" aria-hidden="true" /><span>{{ f }}</span>
            </div>
          </div>
        </div>

        <div class="journey-card ai-card">
          <div class="journey-step">
            <div class="step-icon-wrap ai"><ion-icon :icon="trophyOutline" aria-hidden="true" /></div>
            <div class="step-label ai-label">Step 3 · Play &amp; Review</div>
          </div>
          <h3 class="journey-card-title">Play, then look back</h3>
          <p class="journey-card-body">Play Stockfish or Maia on your device, or anyone on Lichess. Then bring in your Lichess
            and Chess.com games, see where each one turned, and check them against your repertoire.</p>
          <div class="journey-features">
            <div class="journey-feature" v-for="f in playFeatures" :key="f">
              <ion-icon :icon="checkmarkOutline" class="check ai-check" aria-hidden="true" /><span>{{ f }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Why ChessVis -->
      <section class="confidence-section">
        <h2 class="confidence-title">Why ChessVis?</h2>
        <div class="confidence-card">
          <h3>Built different from the start</h3>
          <p>ChessVis didn't start by copying other chess apps. It started by asking what visualization training
            should actually look like, and built the tools to answer that question. No other app has Visualized
            Puzzles or Who's Guarding Whom, because no other app started from the same place.</p>
        </div>
        <div class="confidence-card">
          <h3>Real games, at your rating</h3>
          <p>Studying the masters is a nice theory. In reality, they don't play like us. The ChessVis explorer is
            built from 200 million real games, sorted by rating, so you prepare for the moves your opponents
            will actually play.</p>
        </div>
        <div class="confidence-card">
          <h3>Yours, on your device</h3>
          <p>No subscription. No cost. No account. Your puzzles, repertoires and games stay on your device. If you
            want them on your other devices too, Dropbox sync keeps them in step.</p>
        </div>
      </section>

      <!-- Final CTA -->
      <section class="final-cta-section">
        <h2 class="final-cta-title">Start where you are.</h2>
        <p class="final-cta-sub">Everything is free. No account, no commitment: just better chess training, right now.</p>
        <ion-button expand="block" class="final-cta-btn" @click="start">Start Training</ion-button>
      </section>

      <!-- Stores -->
      <p class="also-available">Also available on</p>
      <p class="install-note not-updated before-stores">Not yet updated: the App Store and Google Play apps are still the earlier ChessVis.</p>
      <div class="store-buttons">
        <ion-button fill="outline" class="store-btn" @click="openStore('ios')">
          <ion-icon :icon="logoApple" slot="start" />App Store
        </ion-button>
        <ion-button fill="outline" class="store-btn" @click="openStore('android')">
          <ion-icon :icon="logoGooglePlaystore" slot="start" />Google Play
        </ion-button>
      </div>
      <p class="install-note">Tip: add ChessVis to your home screen from your browser's menu. It then opens like
        an app.</p>
    </ion-content>
  </ion-page>
</template>

<script setup>
  import { IonPage, IonContent, IonIcon, IonButton } from '@ionic/vue'
  import { barbellOutline, libraryOutline, trophyOutline, checkmarkOutline, logoApple, logoGooglePlaystore } from 'ionicons/icons'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { translateEnglishWords } from '@/composables/translation.js'
  import { ref } from 'vue'
  import { oldChessvisUser, autoPullOldChessvis } from '@/composables/chessvisImport.js'

  const emit = defineEmits(['where-next', 'word-list', 'mic-is-muted'])
  const props = defineProps({
    fromMainPage : { type : Boolean, default : false },
    wordsSaid : { type : String, default : "" },
    wordsSaidTrigger : { type : Number, default : 0 },
  })
  const connectionStore = useConnectionStore()
  const doneLabel = translateEnglishWords("Done")

  const visionFeatures = [
    "5 million puzzles, sorted by theme",
    "Visualized puzzles, unique to ChessVis",
    "Who's Guarding Whom, unique to ChessVis",
    "Board memory and move-following drills",
  ]
  const openingFeatures = [
    "Openings at your rating, not the masters'",
    "Where each move leaves you at move 15",
    "Repertoire builder with a daily drill",
    "Practice your repertoire into the middlegame",
  ]
  const playFeatures = [
    "Stockfish and Maia on your device",
    "Lichess games and challenges",
    "Your games' turning points, explained",
    "Your games checked against your repertoire",
  ]

  // someone who used the old ChessVis in this browser: their data comes in by itself
  const returning = oldChessvisUser()
  const pullStatus = ref("")
  if (returning) {
    const pulling = autoPullOldChessvis()
    if (pulling) {
      pullStatus.value = "Bringing in your ChessVis data..."
      pulling.then((r) => {
        if (r.error)
          pullStatus.value = "ChessVis can't be reached right now. It will try again the next time you open ChessVis."
        else {
          const parts = []
          if (r.added + r.updated) parts.push((r.added + r.updated) + " repertoires")
          if (r.puzzles) parts.push(r.puzzles + " puzzles tried")
          if (r.games) parts.push(r.games + " games")
          if (r.visualization) parts.push(r.visualization + " Visualization runs")
          pullStatus.value = parts.length ? "Your ChessVis data is here: " + parts.join(", ") + "." : "Your ChessVis data is already here."
        }
      })
    }
    else
      pullStatus.value = "Your ChessVis data is already here."
  }

  // into the app: this page isn't shown again (Preferences > Show Landing Page brings it back)
  function start(next) {
    if (props.fromMainPage) {
      emit("where-next", typeof next == "string" ? next : "/")
      return
    }
    connectionStore.setStartOnLandingPage("no")
    connectionStore.setRunRequestFromLandingPage("yes")
    try { if (typeof next == "string") sessionStorage.setItem("afterLanding", next) } catch (e) {}
    location.reload()
  }
  // Set Up Dropbox: into the app, at the Dropbox panel of Your Data, Sync & Connections
  function setUpDropbox() {
    try { sessionStorage.setItem("dataMenuPanel", "dropbox") } catch (e) {}
    start("/datamenu")
  }
  function openStore(which) {
    window.open(which == "ios" ? "https://itunes.apple.com/us/app/chessvis/id1229226444"
                               : "https://play.google.com/store/apps/details?id=com.conceptual.chessvis", "_blank")
  }
</script>

<style scoped>
.cv-landing { --background: #1a1a2e; color: #e8e8f0; }
.back-row { display: flex; padding: 4px 8px; }
.back-btn { --color: #AFA9EC; }
.returning-section { padding: 18px 24px; border-bottom: 0.5px solid #2a2a4a; }
.not-updated { color: #e0b96a; font-style: normal; margin: 0 0 10px; }
.hero-top { padding-bottom: 8px; border-bottom: none; }
.hero-top .hero-title { margin-bottom: 0; }
.hero-pitch { padding-top: 28px; }
.returning-status { font-size: 14px; color: #9FE1CB; margin: 8px 0 0; text-align: center; }
.dropbox-section { padding: 18px 24px; border-bottom: 0.5px solid #2a2a4a; display: flex; flex-direction: column; align-items: center; }
.dropbox-btn { --color: #AFA9EC; --border-color: #AFA9EC; margin-top: 10px; }
.returning-text { font-size: 14px; color: #c9c6ee; line-height: 1.6; margin: 0; text-align: center; }
/* ── Hero ── */
.hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 40px 24px 32px;
  border-bottom: 0.5px solid #2a2a4a;
}

.hero-logo {
  width: 72px;
  height: 72px;
  border-radius: 20px;
  background: linear-gradient(135deg, #085041, #3C3489);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 18px;
}

/* Replace .hero-logo and .hero-logo-icon with: */
.hero-logo-img {
  width: 100px;
  height: 100px;
  border-radius: 16px;
  margin-bottom: 18px;
}

.hero-title {
  font-size: 32px;
  font-weight: 700;
  color: #ffffff;
  margin: 0 0 10px;
  letter-spacing: -0.5px;
}

.hero-title em {
  font-style: normal;
  color: #9FE1CB;
}

.hero-tagline {
  font-size: 16px;
  font-weight: 500;
  color: #AFA9EC;
  margin: 0 0 12px;
  line-height: 1.4;
}

.hero-sub {
  font-size: 14px;
  color: #888880;
  line-height: 1.6;
  margin: 0 0 24px;
}

.hero-cta {
  --background: #1D9E75;
  --background-activated: #168a64;
  --color: #ffffff;
  --border-radius: 14px;
  font-size: 15px;
  font-weight: 600;
  height: 52px;
  width: 100%;
}

/* ── Origin ── */
.origin-section {
  padding: 24px 20px;
  border-bottom: 0.5px solid #2a2a4a;
  background: #0f0f22;
}

.origin-text {
  font-size: 14px;
  color: #aaa8c0;
  line-height: 1.7;
  margin: 0;
  font-style: italic;
}

.origin-text em {
  color: #9FE1CB;
  font-style: normal;
  font-weight: 500;
}

/* ── Journey ── */
.journey-section {
  padding: 24px 16px 16px;
  border-bottom: 0.5px solid #2a2a4a;
}

.journey-title {
  font-size: 18px;
  font-weight: 600;
  color: #ffffff;
  margin: 0 0 18px;
  text-align: center;
}

.journey-card {
  border-radius: 16px;
  padding: 20px 16px;
  margin-bottom: 14px;
  border: 0.5px solid #2a2a4a;
}

.teal-card  { background: #0a1f19; border-color: #1D9E75; }
.purple-card { background: #130f2e; border-color: #534AB7; }
.ai-card    { background: #1a1020; border-color: #7F77DD; }

.journey-step {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.step-icon-wrap {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
}

.step-icon-wrap.teal   { background: #085041; color: #9FE1CB; }
.step-icon-wrap.purple { background: #3C3489; color: #CECBF6; }
.step-icon-wrap.ai     { background: #2d2060; color: #c4bfff; }

.step-label {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.07em;
  text-transform: uppercase;
}

.teal-label   { color: #1D9E75; }
.purple-label { color: #7F77DD; }
.ai-label     { color: #AFA9EC; }

.journey-card-title {
  font-size: 17px;
  font-weight: 600;
  color: #ffffff;
  margin: 0 0 8px;
}

.journey-card-body {
  font-size: 13px;
  color: #888880;
  line-height: 1.6;
  margin: 0 0 14px;
}

.journey-features {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.journey-feature {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 13px;
  color: #c8c6d8;
  line-height: 1.4;
}

.check {
  font-size: 16px;
  flex-shrink: 0;
  margin-top: 1px;
}

.teal-check   { color: #1D9E75; }
.purple-check { color: #7F77DD; }
.ai-check     { color: #AFA9EC; }

.journey-cta-wrap { margin-top: 4px; }

.journey-cta {
  --border-radius: 10px;
  font-size: 13px;
  font-weight: 500;
  height: 40px;
}

.teal-cta   { --color: #1D9E75; --border-color: #1D9E75; }
.purple-cta { --color: #7F77DD; --border-color: #7F77DD; }

/* ── Confidence ── */
.confidence-section {
  padding: 24px 16px 8px;
  border-bottom: 0.5px solid #2a2a4a;
}

.confidence-title {
  font-size: 18px;
  font-weight: 600;
  color: #ffffff;
  margin: 0 0 16px;
  text-align: center;
}

.confidence-card {
  background: #1e1e35;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 10px;
  border: 0.5px solid #2a2a4a;
}

.confidence-card h3 {
  font-size: 15px;
  font-weight: 600;
  color: #e0e0f0;
  margin: 0 0 6px;
}

.confidence-card p {
  font-size: 13px;
  color: #b0b0bc;
  line-height: 1.6;
  margin: 0;
}

/* ── Final CTA ── */
.final-cta-section {
  padding: 32px 20px 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  text-align: center;
}

.final-cta-title {
  font-size: 22px;
  font-weight: 600;
  color: #ffffff;
  margin: 0;
}

.final-cta-sub {
  font-size: 14px;
  color: #888880;
  line-height: 1.6;
  margin: 0;
}

.final-cta-btn {
  --background: #1D9E75;
  --background-activated: #168a64;
  --color: #ffffff;
  --border-radius: 14px;
  font-size: 15px;
  font-weight: 600;
  height: 52px;
  width: 100%;
  margin-top: 8px;
}

.final-cta-secondary {
  --color: #AFA9EC;
  --border-color: #534AB7;
  --border-radius: 14px;
  font-size: 14px;
  height: 48px;
  width: 100%;
}

.also-available {
  font-size: 13px;
  color: #888880;
  margin: 0px 0 10px;
  text-align: center;
}

.store-buttons {
  display: flex;
  gap: 10px;
  width: 100%;
  justify-content: center;
  margin-bottom: 12px;
}

.store-btn {
  --color: #CECBF6;
  --border-color: #7F77DD;
  --border-radius: 10px;
  flex: 1;
  font-size: 13px;
  font-weight: 500;
  height: 44px;
}

.install-web {
  font-size: 12px;
  color: #7F77DD;
  margin: 4px 0 0;
  text-align: center;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.install-note {
  font-size: 13px;
  color: #888880;
  margin: 8px 0 0;
  text-align: center;
  font-style: italic;
}


</style>
