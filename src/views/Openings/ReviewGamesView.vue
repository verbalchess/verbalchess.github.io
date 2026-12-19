<template>
  <ion-page id="review-games-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <!-- one game: the turning point's position, and every turning point in words -->
      <div v-if="showState == SHOW_GAME && picked" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
        <TopLine :style="styleTopline" :title="gameHeading" :microphoneIsMuted="microphoneIsMuted" @topline-click="gameTopline"/>
        <div :style="styleMiddle">
          <div :style="styleBoard" aria-hidden="true">
            <CMChessboard :fen="boardFen" :orientation="picked.game.mine == 'b' ? 'black' : 'white'" :boardSize="boardSize"
                          :arrows="boardArrows" :validMoves="[]" :flagBadMove="false" :canPromoteToAnyPiece="false"
                          :pieceSet="'regular'" />
          </div>
          <div :style="styleInfo" id="review-games-points">
            <p class="rg-status" aria-live="polite">{{ status }}</p>
            <p class="rg-summary" v-if="summary">{{ summary }}</p>
            <ol class="rg-points" v-if="points.length">
              <li v-for="(p, i) in points" :key="p.ply">
                <button type="button" class="rg-point" :class="{ 'rg-current' : i == current, 'rg-mine' : p.mover == picked.game.mine }"
                        @click="showPoint(i, true)">{{ p.text }}</button>
              </li>
            </ol>
          </div>
        </div>
        <ToolBar :style="styleToolbar" :elements="gameToolbar" :trigger="toolbarTrigger" @toolbar-click="gameToolbarClick" />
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
  // the last 30 days, whichever is more), and one of them explained in words
  // (gameReview.js). The whole game is fetched from Lichess or Chess.com when
  // it's opened (My Games keeps only the first 15 moves); Lichess's own
  // analysis is used if the game has one, otherwise Stockfish scores each
  // position here. Then up to five turning points, both sides', each named by
  // its pattern: "Move 14, you played h3. A mistake. It allowed a fork,
  // starting with Nxf7. Better was Nf5. They answered Nxf7 and took advantage."
  // The board shows the position before the move, the move played in yellow
  // and the better one in blue (a pair colour-blind players can tell apart).
  //
  // Voice: "command three" opens the third game; in a game, "command next",
  // "command previous", "command again" (or "repeat"), "command back".

  import { IonPage, IonContent } from '@ionic/vue'
  import { ref, computed, watch, nextTick, onUnmounted } from 'vue'
  import { Chess } from 'chess.js'
  import CMChessboard from '@/components/CMChessboard.vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { numbersFromWords } from '@/composables/numberWords.js'
  import { buildStyleToolbar, buildStyleTopline, buildStyleMiddle, availableWidthHeight,
           isScreenPortraitOrientation, scrollElement } from '@/composables/screenSize'
  import { currentGames } from '@/composables/userGames.js'
  import { recentGames } from '@/composables/repertoireCheck.js'
  import { fetchFullGame, reviewGame, pointText, summaryText } from '@/composables/gameReview.js'
  import { buildVerbalSan } from '@/composables/blindfoldSupport.js'
  import { stopSearch } from '@/composables/stockfishEngine.js'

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
  const fileWords = connectionStore.getFileWords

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
  const gameTitle = (game) => [dateText(game.time), siteName(game.site) + " " + speedName(game.speed),
                               translateEnglishWords(game.mine == "w" ? "White" : "Black"), resultText(game)].join(", ")
  const openingText = (game) => game.sans.slice(0, 6).map((san, i) => i % 2 == 0 ? (i / 2 + 1) + ". " + san : san).join(" ")

  async function load() {
    const games = recentGames(await currentGames())
    rows.value = games.map((game, i) => ({ game, number : i + 1 }))
    listStatus.value = games.length == 0 ? translatePhrase("No games yet. Pull your games on My Games first.") :
                       translatePhrase("Pick a game to review.")
    say(listStatus.value)
  }

  // ---- one game
  const picked = ref(null)
  const full = ref(null)
  const gameHeading = ref("")
  const status = ref("")
  const summary = ref("")
  const points = ref([])          // [{ ...point, text, spoken }]
  const current = ref(-1)
  const boardFen = ref(new Chess().fen())
  const boardArrows = ref([])
  let reviewing = 0               // which review is running; leaving the game stops it

  async function openGame(row) {
    const token = ++reviewing
    const wanted = () => token == reviewing && showState.value != SHOW_LIST
    picked.value = row
    full.value = null
    points.value = []
    current.value = -1
    summary.value = ""
    gameHeading.value = gameTitle(row.game)
    boardFen.value = new Chess().fen()
    boardArrows.value = []
    showState.value = SHOW_GAME
    setGameToolbar()
    emit("word-list", GAME_WORDS)
    status.value = translatePhrase("Getting the whole game...")
    say(row.number + ". " + gameTitle(row.game) + ". " + status.value)

    const got = await fetchFullGame(row.game)
    if (!wanted())
      return
    if (got.error) {
      status.value = translatePhrase(got.error)
      say(status.value)
      return
    }
    full.value = got
    const opponent = row.game.mine == "w" ? got.black : got.white
    gameHeading.value = translatePhrase("vs") + " " + opponent.name + (opponent.rating ? " (" + opponent.rating + ")" : "")
    status.value = got.evals ? translatePhrase("Using the game's Lichess analysis.") : translatePhrase("Stockfish is scoring the moves...")
    const result = await reviewGame(got, row.game.mine, (p) => {
      if (!wanted()) return
      status.value = p.stage == "scoring" ? translatePhrase("Stockfish is scoring the moves...") + " " + p.done + " / " + p.total
                                          : translatePhrase("Looking closer at the turning points...") + " " + p.done + " / " + p.total
    }, wanted)
    if (!result || !wanted())
      return
    const mine = row.game.mine
    points.value = result.points.map((p) => ({ ...p, text : pointText(p, mine, (m) => m.san),
                                                spoken : pointText(p, mine, (m) => buildVerbalSan(m, fileWords)) }))
    summary.value = summaryText(result.points, mine)
    status.value = ""
    setGameToolbar()
    if (points.value.length)
      showPoint(0, false, summary.value)
    else
      say(summary.value)
  }

  // the board at a turning point: the position before the move, the move in
  // yellow, the better one in blue
  function showPoint(i, asked = true, before = "") {
    if (i < 0 || i >= points.value.length)
      return
    current.value = i
    const p = points.value[i]
    const arrow = (m, color) => m.from + "-" + m.to + "-" + color
    const arrows = [arrow(p.played, "yellow")]
    if (p.better && p.better.san != p.played.san)
      arrows.push(arrow(p.better, "blue"))
    boardArrows.value = []
    nextTick(() => setTimeout(() => {
      boardFen.value = p.fenBefore
      boardArrows.value = arrows
    }, 50))
    setGameToolbar()
    say((before ? before + " " : "") + p.spoken)
  }

  function leaveGame() {
    reviewing++
    stopSearch()
    showState.value = SHOW_LIST
    emit("word-list", LIST_WORDS)
    setListToolbar()
  }
  onUnmounted(() => { reviewing++; stopSearch() })

  // ---- toolbars (at most 5)
  const listToolbar = ref([])
  const gameToolbar = ref([])
  const toolbarTrigger = ref(0)
  const L_EXPLAIN = 0
  const G_BACK = 0, G_PREVIOUS = 1, G_NEXT = 2, G_AGAIN = 3, G_EXPLAIN = 4
  function setListToolbar() {
    listToolbar.value = [{ index : L_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false }]
    toolbarTrigger.value++
  }
  function setGameToolbar() {
    const n = points.value.length, i = current.value
    gameToolbar.value = [
      { index : G_BACK, label : translateEnglishWords("Back"), disabled : false },
      { index : G_PREVIOUS, label : translateEnglishWords("Previous"), disabled : n == 0 || i <= 0 },
      { index : G_NEXT, label : translateEnglishWords("Next"), disabled : n == 0 || i >= n - 1 },
      { index : G_AGAIN, label : translateEnglishWords("Again"), disabled : n == 0 },
      { index : G_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false },
    ]
    toolbarTrigger.value++
  }
  function listToolbarClick(i) {
    if (i == L_EXPLAIN) explainTourInitialize()
  }
  function gameToolbarClick(i) {
    if (i == G_BACK) leaveGame()
    else if (i == G_PREVIOUS) showPoint(current.value - 1)
    else if (i == G_NEXT) showPoint(current.value + 1)
    else if (i == G_AGAIN) showPoint(current.value)
    else if (i == G_EXPLAIN) explainTourInitialize()
  }

  // ---- top line, explain
  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }
  function toplineClick(what) {
    if (what == "done") emit("where-next", "/mygames")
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
        emit("word-list", GAME_WORDS)
        setGameToolbar()
      }
      else {
        showState.value = SHOW_LIST
        emit("word-list", LIST_WORDS)
        setListToolbar()
      }
    }
  }

  // Openings screens are quiet for now (App.vue QUIET_SCREENS); a review is
  // what the player asked for, so it's spoken
  function say(text) {
    emit("string-to-speak", true, text, true)
  }

  // ---- voice
  const NUMBERS = "one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen " +
                  "sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred"
  const LIST_WORDS = "command scroll up down explain done mute listen " + NUMBERS
  const GAME_WORDS = "command back next previous again repeat scroll up down explain done mute listen"
  emit("word-list", LIST_WORDS)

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
    if (has("mute")) { setMuted(true); return }
    if (has("listen")) { setMuted(false); return }
    if (has("explain")) { explainTourInitialize(); return }
    if (showState.value == SHOW_GAME) {
      if (has("next")) showPoint(current.value + 1)
      else if (has("previous")) showPoint(current.value - 1)
      else if (has("again") || has("repeat")) showPoint(current.value)
      else if (has("scroll")) scrollElement("review-games-points", has("up") ? "up" : "down")
      else if (has("back") || has("done")) leaveGame()
      return
    }
    const [n] = numbersFromWords(said)
    if (n >= 1 && n <= rows.value.length) openGame(rows.value[n - 1])
    else if (has("scroll")) scrollElement("review-games-list", has("up") ? "up" : "down")
    else if (has("done")) emit("where-next", "/mygames")
  })

  // ---- layout: in a game, the board and the words beside it (landscape) or under it (portrait)
  const styleToolbar = ref({})
  const styleTopline = ref({})
  const styleMiddle = ref({})
  const styleBoard = ref({})
  const styleInfo = ref({})
  const boardSize = ref(100)
  function layout() {
    const space = availableWidthHeight()
    styleToolbar.value = buildStyleToolbar(space)
    styleTopline.value = buildStyleTopline(space)
    styleMiddle.value = buildStyleMiddle(space)
    const middleHeight = space.height - 56
    const left = space.leftRightIndent
    if (isScreenPortraitOrientation(space)) {
      const side = Math.floor(Math.min(space.width - left * 2, middleHeight * 0.5))
      boardSize.value = side
      styleBoard.value = { position : "absolute", top : "0px", left : Math.floor((space.width - side) / 2) + "px", width : side + "px", height : side + "px" }
      styleInfo.value = { position : "absolute", top : (side + 8) + "px", left : left + "px", width : (space.width - left * 2) + "px",
                          height : (middleHeight - side - 8) + "px", "overflow-y" : "auto" }
    }
    else {
      const side = Math.floor(Math.min(space.width * 0.5, middleHeight * 0.95))
      boardSize.value = side
      styleBoard.value = { position : "absolute", top : "0px", left : left + "px", width : side + "px", height : side + "px" }
      styleInfo.value = { position : "absolute", top : "0px", left : (left + side + 16) + "px", width : (space.width - side - left * 2 - 16) + "px",
                          height : middleHeight + "px", "overflow-y" : "auto" }
    }
  }
  layout()
  watch(() => windowSizeStore.getWindowSize, layout)

  setListToolbar()
  load()
</script>

<style scoped>
.rg { overflow-y: auto; padding: 8px 12px; }
.rg-status { min-height: 1.4em; font-size: 0.95em; margin: 2px 0 6px; }
.rg-summary { font-weight: bold; margin: 2px 0 6px; }
.rg-list, .rg-points { list-style: none; padding: 0; margin: 0; }
.rg-row, .rg-point { display: block; width: 100%; text-align: left; padding: 8px 10px; margin: 4px 0;
                     border: 1px solid #888; border-radius: 6px; background: transparent; color: inherit; cursor: pointer; font-size: 1em; }
.rg-head { display: block; font-weight: bold; }
.rg-moves { display: block; margin-top: 2px; opacity: 0.85; }
/* the player's own turning points marked on the left; the one shown in bold */
.rg-point.rg-mine { border-left: 6px solid #b08900; }
.rg-point.rg-current { font-weight: bold; border-top-width: 2px; border-right-width: 2px; border-bottom-width: 2px; }
</style>
