<template>
  <ion-page id="my-games-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <div v-show="showState == SHOW_GAMES" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
        <TopLine :style="styleTopline" :title="title" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
        <div id="my-games-list" :style="styleMiddle" class="mg">
          <div v-for="site in SITES" :key="site" class="mg-site">
            <label class="mg-label" :for="'mg-' + site">{{ siteName(site) }} {{ userNameText }}</label>
            <input :id="'mg-' + site" class="mg-input" type="text" autocomplete="off" autocapitalize="off"
                   spellcheck="false" v-model="names[site]"
                   @change="nameChanged(site)" @keyup.enter="download(site)" />
          </div>

          <div class="mg-pulled" aria-live="polite">
            <div v-for="site in SITES" :key="site"><b>{{ siteName(site) }}</b> {{ siteNote[site] }}</div>
            <div>{{ waitingText }}: {{ waiting }}<span v-if="waiting && estimate"> ({{ estimate }})</span></div>
          </div>

          <table v-if="total > 0" class="mg-table">
            <thead>
              <tr><th></th><th v-for="speed in SPEEDS" :key="speed">{{ speedName(speed) }}</th><th>{{ totalText }}</th></tr>
            </thead>
            <tbody>
              <tr v-for="site in SITES" :key="site">
                <th>{{ siteName(site) }}</th>
                <td v-for="speed in SPEEDS" :key="speed">{{ counts[site][speed] || "" }}</td>
                <td>{{ counts[site].all || 0 }}</td>
              </tr>
            </tbody>
          </table>

          <div class="mg-status" aria-live="polite">{{ status }}</div>
        </div>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  // My Online Games (it was "My Games" until the over-the-board games got a screen of
  // their own, MyOtbGamesView.vue), as ChessVis's download screen: the player's Lichess and
  // Chess.com usernames, and Pull Games, which brings their games from both
  // sites onto this device, the two at once (all of them the first time, then the
  // new ones: userGames.js), how far each has been pulled, and how many games
  // wait for a score. Stockfish scores them here, in the background, at move
  // 15 (ChessVis does it on a server), while this screen is open. The table
  // counts them by site and speed. Analyze: the games in the explorer
  // ("Analyzing Your Downloaded Games"). Review: one game explained, its
  // turning points (ReviewGamesView.vue). Check Repertoire: the recent games
  // against the repertoires (RepertoireCheckView.vue).
  //
  // Voice: "command pull" (both sites), "command pull lichess" or
  // "command pull chess com" (one), "command review", "command analyze", "command check
  // repertoire", "command explain", "command done".

  import { menuToReturnTo } from '@/composables/menuReturn.js'
  import { IonPage, IonContent } from '@ionic/vue'
  import { ref, watch, onUnmounted } from 'vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { buildStyleToolbar, buildStyleTopline, buildStyleMiddle, availableWidthHeight, scrollElement } from '@/composables/screenSize'
  import { setGamesSource } from '@/composables/otbGames.js'
  import { SITES, SPEEDS, loadUsernames, changeUsername, currentGames, downloadGames, siteMeta,
           scoreGames, stopScoring, unscoredCount } from '@/composables/userGames.js'

  const emit = defineEmits(['where-next', 'word-list', 'mic-is-muted', 'string-to-speak'])
  const props = defineProps({
    wordsSaid : { type : String, default : "" },
    wordsSaidTrigger : { type : Number, default : 0 }
  })

  const connectionStore = useConnectionStore()
  const windowSizeStore = useWindowSizeStore()
  const isDark = ref(connectionStore.getDarkmode != "light")
  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted", microphoneIsMuted.value)

  setGamesSource("online")       // Review and Check Repertoire, opened from here, are on these games

  const SHOW_GAMES = 0, SHOW_EXPLAINTOUR = 1
  const showState = ref(SHOW_GAMES)
  const title = translatePhrase("My Online Games")
  const userNameText = translatePhrase("User Name")
  const waitingText = translatePhrase("Games waiting for a Stockfish score")
  const totalText = translateEnglishWords("Total")
  const siteName = (site) => site == "lichess" ? "Lichess" : "Chess.com"
  const speedName = (speed) => translateEnglishWords(speed.charAt(0).toUpperCase() + speed.slice(1))

  const names = ref(loadUsernames())
  const siteNote = ref({ lichess : "", chesscom : "" })
  const counts = ref({ lichess : {}, chesscom : {} })
  const total = ref(0)
  const status = ref("")
  const waiting = ref(0)
  const estimate = ref("")         // the scoring time left, once a game has been scored
  const busy = ref(false)

  // as ChessVis: "pulled through 2026-02-02 17:41:01 (UTC)", "pulled through Year: 2024 Month: 2"
  function pulledText(site, meta) {
    if (!meta || !meta.since)
      return translatePhrase("not pulled yet")
    if (site == "lichess")
      return translatePhrase("pulled through") + " " + new Date(meta.since).toISOString().slice(0, 19).replace("T", " ") + " (UTC)"
    const [year, month] = meta.since.split("/")
    return translatePhrase("pulled through") + " " + translateEnglishWords("Year") + ": " + year + " " +
           translateEnglishWords("Month") + ": " + parseInt(month)
  }

  async function refresh() {
    const games = await currentGames()
    const c = { lichess : {}, chesscom : {} }
    for (const g of games) {
      c[g.site][g.speed] = (c[g.site][g.speed] || 0) + 1
      c[g.site].all = (c[g.site].all || 0) + 1
    }
    counts.value = c
    total.value = games.length
    for (const site of SITES)
      siteNote.value[site] = pulledText(site, await siteMeta(site))
    waiting.value = await unscoredCount()
    setToolbar()
  }

  // Pull Games: every site with a user name, at the same time. One site
  // (Enter in its box, or "command pull lichess"): just that one.
  async function download(only = null) {
    if (busy.value)
      return
    const sites = (only ? [only] : SITES).filter((site) => names.value[site].trim())
    if (!sites.length) {
      status.value = translatePhrase(only == "lichess" ? "Type your Lichess user name first." :
                                     only == "chesscom" ? "Type your Chess.com user name first." :
                                     "Type your Lichess or Chess.com user name first.")
      say(status.value)
      return
    }
    stopScoring()
    busy.value = true
    setToolbar()
    const line = {}
    const show = () => { status.value = sites.map((site) => siteName(site) + ": " + line[site]).join(" · ") }
    for (const site of sites) {
      line[site] = translatePhrase("downloading...")
      await nameChanged(site)
    }
    show()
    await Promise.all(sites.map(async (site) => {
      const result = await downloadGames(site, names.value[site].trim(), (p) => {
        line[site] = p.games + " " + translateEnglishWords("games") + (p.note ? " (" + p.note + ")" : "")
        show()
      })
      line[site] = result.error ? translatePhrase(result.error) : (result.added || 0) + " " + translatePhrase("new games")
      show()
    }))
    busy.value = false
    say(status.value)
    await refresh()
    startScoring()
  }

  // A new user name: the old name's games are removed (here and on the other
  // devices), and the site is pulled from the beginning
  async function nameChanged(site) {
    const removed = await changeUsername(site, names.value[site])
    if (removed) {
      status.value = siteName(site) + ": " + removed + " " + translatePhrase("games of the old user name removed.")
      say(status.value)
    }
    await refresh()
  }

  // ---- Stockfish scoring, in the background
  async function startScoring() {
    waiting.value = await unscoredCount()
    estimate.value = ""
    if (waiting.value == 0)
      return
    await scoreGames((p) => {
      waiting.value = p.left
      estimate.value = timeLeft(p.left * p.msEach)
    })
    waiting.value = await unscoredCount()
  }

  // "about 25 minutes", "about 2 hours 10 minutes", "under a minute"
  function timeLeft(ms) {
    const minutes = Math.round(ms / 60000)
    if (minutes < 1)
      return translatePhrase("under a minute")
    const hours = Math.floor(minutes / 60), rest = minutes % 60
    const part = (n, one, many) => n + " " + translateEnglishWords(n == 1 ? one : many)
    return translateEnglishWords("about") + " " +
           (hours ? part(hours, "hour", "hours") + (rest ? " " : "") : "") +
           (rest || !hours ? part(rest, "minute", "minutes") : "")
  }
  onUnmounted(stopScoring)

  // ---- toolbar: Pull Games, Review, Analyze, Check Repertoire, Explain
  const T_PULL = 0, T_REVIEW = 1, T_ANALYZE = 2, T_CHECK = 3, T_EXPLAIN = 4
  const toolbarElements = ref([])
  const toolbarTrigger = ref(0)
  function setToolbar() {
    // a phone held upright: just the site's name, so the buttons don't wrap
    const narrow = windowSizeStore.getWindowSize.width < 500
    toolbarElements.value = [
      { index : T_PULL, label : narrow ? translatePhrase("Pull") : translatePhrase("Pull Games"), disabled : busy.value },
      { index : T_REVIEW, label : translateEnglishWords("Review"), disabled : busy.value || total.value == 0 },
      { index : T_ANALYZE, label : translateEnglishWords("Analyze"), disabled : busy.value || total.value == 0 },
      { index : T_CHECK, label : narrow ? translateEnglishWords("Check") : translatePhrase("Check Repertoire"), disabled : busy.value || total.value == 0 },
      { index : T_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false },
    ]
    toolbarTrigger.value++
  }

  function toolbarClick(i) {
    if (i == T_PULL) download()
    else if (i == T_REVIEW) { setGamesSource("online"); emit("where-next", "/reviewgames") }
    else if (i == T_ANALYZE) emit("where-next", "/mygamesanalysis")
    else if (i == T_CHECK) { setGamesSource("online"); emit("where-next", "/repertoirecheck") }
    else if (i == T_EXPLAIN) explainTourInitialize()
  }

  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  function toplineClick(what) {
    if (what == "done") emit("where-next", menuToReturnTo("/mygames", "/openingsmenu"))
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }

  function say(text) {
    emit("string-to-speak", true, text)
  }

  // ---- explain
  const explainTourWordsSpoken = ref("")
  const explainTourScreen = ref("")
  const explainTourWordsSpokenTrigger = ref(0)

  function explainTourInitialize() {
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = "my_games"
    emit("word-list", connectionStore.getExplainTourWords)
  }

  function explainTourToolbarClick(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "done") {
      showState.value = SHOW_GAMES
      emit("word-list", WORDS)
    }
  }

  // ---- voice
  const WORDS = "command lichess lee chess com dot pull games review analyze analysis check repertoire explain done mute listen scroll up down"
  emit("word-list", WORDS)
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
    if (has("scroll")) scrollElement("my-games-list", has("up") ? "up" : "down")
    // "check repertoire" before "chess" (Chess.com), as the recognizer can hear "check" near "chess"
    else if ((has("check") || has("repertoire")) && total.value) emit("where-next", "/repertoirecheck")
    // "pull lee chess" (the recognizer hears Lichess as "lee chess") before "chess" (Chess.com)
    else if (has("lichess") || has("lee")) download("lichess")
    else if (has("chess") || has("com")) download("chesscom")
    else if (has("pull") || has("games")) download()
    else if (has("review") && total.value) emit("where-next", "/reviewgames")
    else if ((has("analyze") || has("analysis")) && total.value) emit("where-next", "/mygamesanalysis")
    else if (has("explain")) explainTourInitialize()
    else if (has("done")) emit("where-next", menuToReturnTo("/mygames", "/openingsmenu"))
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
  })

  // ---- layout
  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))
  watch(() => windowSizeStore.getWindowSize, () => {
    setToolbar()
    styleToolbar.value = buildStyleToolbar(availableWidthHeight())
    styleTopline.value = buildStyleTopline(availableWidthHeight())
    styleMiddle.value = buildStyleMiddle(availableWidthHeight())
  })

  setToolbar()
  refresh().then(startScoring)
</script>

<style scoped>
.mg { overflow-y: auto; padding: 8px 12px; }
.mg-site { margin-bottom: 14px; }
.mg-label { display: block; font-weight: bold; margin-bottom: 4px; }
.mg-input { width: 100%; max-width: 360px; font-size: 1.1em; padding: 6px 8px; border-radius: 4px;
            border: 1px solid #9aa0a6; background: transparent; color: inherit; }
.mg-pulled { margin: 4px 0 10px; line-height: 1.9; font-style: italic; }
.mg-pulled b { font-style: italic; }
.mg-table { border-collapse: collapse; margin: 6px 0 12px; }
.mg-table th, .mg-table td { padding: 3px 10px; text-align: right; border-bottom: 1px dotted rgba(128, 128, 128, 0.5); }
.mg-table th:first-child { text-align: left; }
.mg-status { min-height: 1.4em; font-size: 0.95em; }
</style>
