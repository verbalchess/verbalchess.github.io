<template>
  <ion-page id="review-games-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <!-- one game: the board and the whole game with its issues (GameReviewPanel.vue) -->
      <div v-if="showState != SHOW_LIST && picked" v-show="showState == SHOW_GAME" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
        <TopLine :style="styleTopline" :title="gameHeading" :microphoneIsMuted="microphoneIsMuted" @topline-click="gameTopline"/>
        <GameReviewPanel ref="panel" :game="reviewed" :loadingText="loadingText"
                         @word-list="panelWords" @string-to-speak="say" @explain="explainTourInitialize" />
      </div>

      <div v-show="showState == SHOW_LIST" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
        <TopLine :style="styleTopline" :title="title" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
        <div id="review-games-list" :style="styleMiddle" class="rg">
          <div class="rg-status" aria-live="polite">{{ listStatus }}</div>
          <ol class="rg-list">
            <li v-for="row in rows" :key="row.game.id">
              <button type="button" class="rg-row" @click="openGame(row)">
                <span class="rg-head">{{ row.number }}. {{ gameTitle(row.game) }}</span>
                <span class="rg-moves">{{ openingText(row.game) }}</span>
              </button>
            </li>
          </ol>
        </div>
        <ToolBar :style="styleToolbar" :elements="listToolbar" :trigger="toolbarTrigger" @toolbar-click="listToolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  // Review Games (from My Games): the player's recent games (the newest 50 or
  // the last 30 days, whichever is more), and one of them reviewed. The whole
  // game is fetched from Lichess or Chess.com when it's opened (My Games keeps
  // only the first 15 moves); Lichess's own analysis is used if the game has
  // one, otherwise Stockfish scores each position. The review itself (move
  // list, issues, Explore) is GameReviewPanel.vue, shared with Play the
  // Engine's Game Review.
  //
  // Opened from My Over-the-Board Games (otbGames.js: gamesSource) it is on one of
  // those games, the one picked there: no list, the whole game is already here,
  // and Done goes back to that screen.
  //
  // Voice: "command three" opens the third game; in a game, the panel's words,
  // and "command done" goes back to the list.

  import { IonPage, IonContent } from '@ionic/vue'
  import { ref, watch } from 'vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import GameReviewPanel from '@/components/GameReviewPanel.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { numbersFromWords } from '@/composables/numberWords.js'
  import { buildStyleToolbar, buildStyleTopline, buildStyleMiddle, availableWidthHeight, scrollElement } from '@/composables/screenSize'
  import { currentGames } from '@/composables/userGames.js'
  import { recentGames } from '@/composables/repertoireCheck.js'
  import { fetchFullGame } from '@/composables/gameReview.js'
  import { gamesSource, otbGames, otbDateText, otbOpponent } from '@/composables/otbGames.js'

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

  const source = gamesSource()
  const otb = source.source == "otb"
  const BACK = otb ? "/otbgames" : "/mygames"

  const SHOW_LIST = 0, SHOW_GAME = 1, SHOW_EXPLAINTOUR = 2
  const showState = ref(SHOW_LIST)
  const title = translatePhrase("Review Games")

  // ---- the list
  const rows = ref([])
  const listStatus = ref("")
  const siteName = (site) => site == "lichess" ? "Lichess" : "Chess.com"
  const speedName = (speed) => translateEnglishWords(speed.charAt(0).toUpperCase() + speed.slice(1))
  function dateText(time) {
    const d = new Date(time), now = new Date()
    const options = { month : "short", day : "numeric" }
    if (d.getFullYear() != now.getFullYear())
      options.year = "numeric"
    return d.toLocaleDateString(connectionStore.languageInUse || undefined, options)
  }
  function resultText(game) {
    if (game.result == "d") return translateEnglishWords("Draw")
    return translateEnglishWords(game.result == game.mine ? "Won" : "Lost")
  }
  const gameTitle = (game) => game.site == "otb"
    ? [otbDateText(game, connectionStore.languageInUse), translatePhrase("vs") + " " + (otbOpponent(game) || "?"),
       translateEnglishWords(game.mine == "w" ? "White" : "Black"), game.result ? resultText(game) : ""].filter((s) => s).join(", ")
    : [dateText(game.time), siteName(game.site) + " " + speedName(game.speed),
       translateEnglishWords(game.mine == "w" ? "White" : "Black"), resultText(game)].join(", ")
  const openingText = (game) => game.sans.slice(0, 6).map((san, i) => i % 2 == 0 ? (i / 2 + 1) + ". " + san : san).join(" ")

  async function load() {
    const games = otb ? otbGames().filter((g) => g.mine) : recentGames(await currentGames())
    rows.value = games.map((game, i) => ({ game, number : i + 1 }))
    // from My Over-the-Board Games: straight into the game picked there
    const wanted = otb && rows.value.find((row) => row.game.id == source.gameId)
    if (wanted) {
      openGame(wanted)
      return
    }
    listStatus.value = games.length == 0 ? translatePhrase("No games yet. Pull your games on My Online Games first.") :
                       translatePhrase("Pick a game to review.")
    say(listStatus.value)
  }

  // ---- one game
  const picked = ref(null)
  const gameHeading = ref("")
  const reviewed = ref(null)       // the game for the panel, once fetched
  const loadingText = ref("")
  const panel = ref(null)
  let opening = 0

  async function openGame(row) {
    const token = ++opening
    picked.value = row
    reviewed.value = null
    gameHeading.value = gameTitle(row.game)
    loadingText.value = otb ? "" : translatePhrase("Getting the whole game...")
    showState.value = SHOW_GAME
    emit("word-list", GAME_WORDS)
    say(row.number + ". " + gameTitle(row.game) + ". " + loadingText.value)

    const got = await fetchFullGame(row.game)
    if (token != opening || showState.value == SHOW_LIST)
      return
    if (got.error) {
      loadingText.value = translatePhrase(got.error)
      say(loadingText.value)
      return
    }
    const opponent = row.game.mine == "w" ? got.black : got.white
    gameHeading.value = translatePhrase("vs") + " " + opponent.name + (opponent.rating ? " (" + opponent.rating + ")" : "")
    reviewed.value = { sans : got.sans, evals : got.evals, startFen : null, mine : row.game.mine,
                       evalsNote : translatePhrase("Using the game's Lichess analysis.") }
  }

  function leaveGame() {
    opening++
    if (panel.value)
      panel.value.stop()
    if (otb) {                       // its list is My Over-the-Board Games
      emit("where-next", BACK)
      return
    }
    showState.value = SHOW_LIST
    picked.value = null
    emit("word-list", LIST_WORDS)
    setListToolbar()
  }

  // the panel's words, and the screen's own
  const SCREEN_WORDS = " explain done mute listen"
  function panelWords(words) {
    if (showState.value == SHOW_GAME)
      emit("word-list", words + SCREEN_WORDS)
  }

  // ---- the list's toolbar (a game's is the panel's)
  const listToolbar = ref([])
  const toolbarTrigger = ref(0)
  const L_EXPLAIN = 0
  function setListToolbar() {
    listToolbar.value = [{ index : L_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false }]
    toolbarTrigger.value++
  }
  function listToolbarClick(i) {
    if (i == L_EXPLAIN) explainTourInitialize()
  }

  // ---- top line, explain
  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }
  function toplineClick(what) {
    if (what == "done") emit("where-next", BACK)
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }
  function gameTopline(what) {
    if (what == "done") leaveGame()
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }

  const explainTourWordsSpoken = ref("")
  const explainTourScreen = ref("")
  const explainTourWordsSpokenTrigger = ref(0)
  var explainFrom = SHOW_LIST
  function explainTourInitialize() {
    explainFrom = showState.value
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = "review_games"
    emit("word-list", connectionStore.getExplainTourWords)
  }
  function explainTourToolbarClick(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "done") {
      if (explainFrom == SHOW_GAME && picked.value) {
        showState.value = SHOW_GAME
        if (panel.value)
          panel.value.show()          // the board comes back as it was, arrows too
        else
          emit("word-list", GAME_WORDS)
      }
      else {
        showState.value = SHOW_LIST
        emit("word-list", LIST_WORDS)
        setListToolbar()
      }
    }
  }


  // Quiet (App.vue QUIET_SCREENS): the review is read, not spoken; the
  // screen still listens. The words stay here in case that changes.
  function say(text) {
    emit("string-to-speak", true, text, false)
  }

  // ---- voice
  const NUMBERS = "one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen " +
                  "sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred"
  const LIST_WORDS = "command scroll up down explain done mute listen " + NUMBERS
  const GAME_WORDS = "command" + SCREEN_WORDS      // while the game is fetched
  emit("word-list", LIST_WORDS)

  watch(() => props.wordsSaidTrigger, () => {
    const text = props.wordsSaid
    if (showState.value == SHOW_EXPLAINTOUR) {
      explainTourWordsSpoken.value = text
      explainTourWordsSpokenTrigger.value++
      return
    }
    if (showState.value == SHOW_GAME && panel.value && panel.value.handleWords(text))
      return
    const words = text.toLowerCase().split(" ").filter((w) => w != "")
    const at = words.indexOf("command")
    if (at < 0)
      return
    const said = words.slice(at + 1)
    const has = (w) => said.includes(w)
    if (has("mute")) { setMuted(true); return }
    if (has("listen")) { setMuted(false); return }
    if (has("explain")) { explainTourInitialize(); return }
    if (showState.value == SHOW_GAME) {
      if (has("done")) leaveGame()
      return
    }
    const [n] = numbersFromWords(said)
    if (n >= 1 && n <= rows.value.length) openGame(rows.value[n - 1])
    else if (has("scroll")) scrollElement("review-games-list", has("up") ? "up" : "down")
    else if (has("done")) emit("where-next", BACK)
  })

  // ---- layout (the list; a game lays itself out)
  const styleToolbar = ref({})
  const styleTopline = ref({})
  const styleMiddle = ref({})
  function layout() {
    const space = availableWidthHeight()
    styleToolbar.value = buildStyleToolbar(space)
    styleTopline.value = buildStyleTopline(space)
    styleMiddle.value = buildStyleMiddle(space)
  }
  layout()
  watch(() => windowSizeStore.getWindowSize, layout)

  setListToolbar()
  load()
</script>
<style scoped>
.rg { overflow-y: auto; padding: 8px 12px; }
.rg-status { min-height: 1.4em; font-size: 0.95em; margin: 2px 0 6px; }
.rg-list { list-style: none; padding: 0; margin: 0; }
.rg-row { display: block; width: 100%; text-align: left; padding: 8px 10px; margin: 4px 0;
          border: 1px solid #888; border-radius: 6px; background: transparent; color: inherit; cursor: pointer; font-size: 1em; }
.rg-head { display: block; font-weight: bold; }
.rg-moves { display: block; margin-top: 2px; opacity: 0.85; }
</style>
