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
        <div :style="styleMiddle" class="mg">
          <div v-for="site in SITES" :key="site" class="mg-site">
            <label class="mg-label" :for="'mg-' + site">{{ siteName(site) }}</label>
            <input :id="'mg-' + site" class="mg-input" type="text" autocomplete="off" autocapitalize="off"
                   spellcheck="false" :placeholder="usernameText" v-model="names[site]"
                   @change="saveUsername(site, names[site].trim())" @keyup.enter="download()" />
            <div class="mg-note">{{ siteNote[site] }}</div>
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
          <div class="mg-status" aria-live="polite">{{ scoreStatus }}</div>
        </div>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  // My Games: the player's Lichess and Chess.com usernames, and Download,
  // which brings their games onto this device (all of them the first time,
  // then the new ones: userGames.js). The table counts them by site and speed.
  // Then Stockfish scores them here, in the background, after moves 9, 12, 15,
  // 18 and 21, for Slice & Dice (draws aren't scored, as they aren't counted).
  // Scoring goes on while this screen or Slice & Dice is open.
  //
  // Voice: "command download", "command explain", "command done".

  import { IonPage, IonContent } from '@ionic/vue'
  import { ref, watch, onUnmounted } from 'vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { buildStyleToolbar, buildStyleTopline, buildStyleMiddle, availableWidthHeight } from '@/composables/screenSize'
  import { SITES, SPEEDS, loadUsernames, saveUsername, loadGames, downloadGames, siteMeta,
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

  const SHOW_GAMES = 0, SHOW_EXPLAINTOUR = 1
  const showState = ref(SHOW_GAMES)
  const title = translatePhrase("My Games")
  const usernameText = translateEnglishWords("Username")
  const totalText = translateEnglishWords("Total")
  const siteName = (site) => site == "lichess" ? "Lichess" : "Chess.com"
  const speedName = (speed) => translateEnglishWords(speed.charAt(0).toUpperCase() + speed.slice(1))

  const names = ref(loadUsernames())
  const siteNote = ref({ lichess : "", chesscom : "" })
  const counts = ref({ lichess : {}, chesscom : {} })
  const total = ref(0)
  const status = ref("")
  const scoreStatus = ref("")
  const busy = ref(false)

  function dateText(ms) {
    const d = new Date(ms), two = (n) => String(n).padStart(2, "0")
    return d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate())
  }

  async function refresh() {
    const games = await loadGames()
    const c = { lichess : {}, chesscom : {} }
    for (const g of games) {
      c[g.site][g.speed] = (c[g.site][g.speed] || 0) + 1
      c[g.site].all = (c[g.site].all || 0) + 1
    }
    counts.value = c
    total.value = games.length
    for (const site of SITES) {
      const meta = await siteMeta(site)
      const newest = games.filter((g) => g.site == site).reduce((t, g) => Math.max(t, g.time), 0)
      siteNote.value[site] = meta ? translatePhrase("Downloaded for") + " " + meta.name +
                                    (newest ? ", " + translatePhrase("newest game") + " " + dateText(newest) : "") : ""
    }
    setToolbar()
  }

  async function download() {
    if (busy.value)
      return
    const sites = SITES.filter((site) => names.value[site].trim())
    if (sites.length == 0) {
      status.value = translatePhrase("Type your Lichess or Chess.com username first.")
      say(status.value)
      return
    }
    stopScoring()
    busy.value = true
    setToolbar()
    const done = []
    for (const site of sites) {
      saveUsername(site, names.value[site].trim())
      status.value = siteName(site) + ": " + translatePhrase("downloading...")
      const result = await downloadGames(site, names.value[site], (p) => {
        status.value = siteName(site) + ": " + p.games + " " + translateEnglishWords("games") + (p.note ? " (" + p.note + ")" : "")
      })
      done.push(siteName(site) + ": " + (result.error ? translatePhrase(result.error) :
                (result.added || 0) + " " + translatePhrase("new games")))
      await refresh()
    }
    busy.value = false
    status.value = done.join(". ")
    say(status.value)
    await refresh()
    startScoring()
  }

  // ---- Stockfish scoring, in the background
  async function startScoring() {
    const left = await unscoredCount()
    if (left == 0) {
      scoreStatus.value = total.value ? translatePhrase("All games scored.") : ""
      return
    }
    scoreStatus.value = translatePhrase("Stockfish is scoring the games") + ": " + left + " " + translatePhrase("to go")
    await scoreGames((p) => {
      scoreStatus.value = translatePhrase("Stockfish is scoring the games") + ": " + p.left + " " + translatePhrase("to go")
    })
    const after = await unscoredCount()
    if (after == 0) scoreStatus.value = translatePhrase("All games scored.")
  }
  onUnmounted(stopScoring)

  // ---- toolbar: Download, Explain (Slice & Dice to come)
  const T_DOWNLOAD = 0, T_EXPLAIN = 2
  const toolbarElements = ref([])
  const toolbarTrigger = ref(0)
  function setToolbar() {
    toolbarElements.value = [
      { index : T_DOWNLOAD, label : translateEnglishWords("Download"), disabled : busy.value },
      { index : T_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false },
    ]
    toolbarTrigger.value++
  }

  function toolbarClick(i) {
    if (i == T_DOWNLOAD) download()
    else if (i == T_EXPLAIN) explainTourInitialize()
  }

  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  function toplineClick(what) {
    if (what == "done") emit("where-next", "/openingsmenu")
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
  const WORDS = "command download explain done mute listen"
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
    if (has("download")) download()
    else if (has("explain")) explainTourInitialize()
    else if (has("done")) emit("where-next", "/openingsmenu")
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
  })

  // ---- layout
  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))
  watch(() => windowSizeStore.getWindowSize, () => {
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
.mg-note { font-size: 0.85em; opacity: 0.8; margin-top: 3px; min-height: 1.2em; }
.mg-table { border-collapse: collapse; margin: 6px 0 12px; }
.mg-table th, .mg-table td { padding: 3px 10px; text-align: right; border-bottom: 1px dotted rgba(128, 128, 128, 0.5); }
.mg-table th:first-child { text-align: left; }
.mg-status { min-height: 1.4em; font-size: 0.95em; }
</style>
