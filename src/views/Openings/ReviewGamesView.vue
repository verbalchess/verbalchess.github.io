<template>
  <ion-page id="review-games-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <!-- one game: the board, and the whole game with its issues under their moves (or Explore) -->
      <div v-if="showState == SHOW_GAME && picked" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
        <TopLine :style="styleTopline" :title="gameHeading" :microphoneIsMuted="microphoneIsMuted" @topline-click="gameTopline"/>
        <div :style="styleMiddle">
          <div :style="styleBoard" aria-hidden="true">
            <CMChessboard :fen="boardFen" :orientation="picked.game.mine == 'b' ? 'black' : 'white'" :boardSize="boardSize"
                          :arrows="boardArrows" :validMoves="exploring ? availableMoves : []" :flagBadMove="false"
                          :canPromoteToAnyPiece="false" :pieceSet="'regular'" @board-move="boardMove" />
          </div>

          <!-- Explore: from the position shown, any moves, with Stockfish's best four -->
          <div v-if="exploring" id="review-games-explore" :style="styleInfo" class="explore-panel">
            <div class="explore-heading">{{ exploreHeading }}</div>
            <div class="explore-line">{{ exploreLineText || exploreHint }}</div>
            <div v-if="exploreOver" class="explore-over" role="status">{{ exploreOver }}</div>
            <div v-else-if="thinking" class="explore-thinking" role="status">{{ thinkingText }}</div>
            <button type="button" v-for="l in lines" :key="l.uci" class="explore-move" @click="playUci(l.uci)">
              <span class="explore-san">{{ l.san }}</span>
              <span class="explore-score" :class="{ 'explore-plus' : l.white > 0, 'explore-minus' : l.white < 0 }">{{ l.text }}</span>
            </button>
            <div class="explore-note">{{ exploreNote }}</div>
          </div>

          <div v-show="!exploring" :style="styleInfo" id="review-games-moves">
            <p class="rg-status" aria-live="polite">{{ status }}</p>
            <p class="rg-summary" v-if="summary">{{ summary }}</p>
            <div v-for="pair in pairs" :key="pair.number">
              <div class="rg-pair">
                <span class="rg-number">{{ pair.number }}.</span>
                <template v-for="ply in pair.plies" :key="ply">
                  <button type="button" :id="'rg-ply-' + ply" class="rg-move"
                          :class="{ 'rg-selected' : ply == selected, 'rg-issue' : moves[ply].point >= 0 }"
                          @click="goPly(ply)">{{ moves[ply].san + moves[ply].mark }}</button>
                  <span class="rg-score">{{ moves[ply].score }}</span>
                </template>
              </div>
              <button type="button" v-for="ply in pair.issues" :key="'issue' + ply" :id="'rg-issue-' + ply"
                      class="rg-point" :class="{ 'rg-current' : ply == selected, 'rg-mine' : moves[ply].mover == picked.game.mine }"
                      @click="goPly(ply)">{{ points[moves[ply].point].text }}</button>
            </div>
          </div>
        </div>
        <ToolBar :style="styleToolbar" :elements="exploring ? exploreToolbar : gameToolbar" :trigger="toolbarTrigger" @toolbar-click="gameToolbarClick" />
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
  // the last 30 days, whichever is more), and one of them reviewed
  // (gameReview.js). The whole game is fetched from Lichess or Chess.com when
  // it's opened (My Games keeps only the first 15 moves); Lichess's own
  // analysis is used if the game has one, otherwise Stockfish scores each
  // position here.
  //
  // A game is shown as its whole move list, each move with its score, to be
  // stepped through. Up to five issues (turning points, both sides') sit under
  // their moves, marked ?! ? ?? and explained in words: "Move 14, you played
  // h3. A mistake. It allowed a fork, starting with Nxf7. Better was Nf5. They
  // answered Nxf7 and took advantage." On an issue the board shows the move
  // played in yellow and the better one in blue (a pair colour-blind players
  // can tell apart). Explore branches off from the position shown: any moves,
  // with Stockfish's best four and their scores; Moves goes back to the list.
  //
  // Toolbar: Back, Next (a move each), Issue (the next issue), Explore/Moves,
  // Explain. Voice: "command three" opens the third game; in a game,
  // "command next", "command back", "command issue", "command move 15",
  // "command first", "command last", "command explore"; exploring, "play" and
  // a move, "command back" takes one back, "command moves".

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
  import { fetchFullGame, reviewGame, pointText, summaryText, severityMark, MATE } from '@/composables/gameReview.js'
  import { buildVerbalSan, buildAvailableMoves } from '@/composables/blindfoldSupport.js'
  import { parsePlay, SQUARE_WORD_LIST } from '@/composables/parsePlay.js'
  import { stopSearch, analyseLines } from '@/composables/stockfishEngine.js'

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
  const START_FEN = new Chess().fen()
  const picked = ref(null)
  const gameHeading = ref("")
  const status = ref("")
  const summary = ref("")
  const reviewed = ref(false)      // the scores and issues are in; Explore can use Stockfish
  const moves = ref([])            // each ply: { san, move, fenBefore, fenAfter, mover, score, mark, point }
  const points = ref([])           // the issues: [{ ...point, text, spoken }]
  const selected = ref(-1)         // the ply shown, -1 the start
  const boardFen = ref(START_FEN)
  const boardArrows = ref([])
  let reviewing = 0                // which review is running; leaving the game stops it

  // the move list in pairs: "15. h3? +0.4 Bh5 -0.1", then the issues of those two moves
  const pairs = computed(() => {
    const out = []
    for (let ply = 0; ply < moves.value.length; ply += 2) {
      const plies = ply + 1 < moves.value.length ? [ply, ply + 1] : [ply]
      out.push({ number : ply / 2 + 1, plies, issues : plies.filter((p) => moves.value[p].point >= 0) })
    }
    return out
  })

  // a score, White's view in centipawns, as "+0.35", "-1.20", "#3", "-#3"
  function scoreText(cp) {
    if (cp == null)
      return ""
    if (Math.abs(cp) > MATE - 1000) {
      const n = MATE - Math.abs(cp)
      return n == 0 ? "#" : (cp > 0 ? "#" : "-#") + n
    }
    const pawns = cp / 100
    return (pawns > 0 ? "+" : "") + pawns.toFixed(1)
  }

  async function openGame(row) {
    const token = ++reviewing
    const wanted = () => token == reviewing && showState.value != SHOW_LIST
    picked.value = row
    moves.value = []
    points.value = []
    selected.value = -1
    summary.value = ""
    reviewed.value = false
    exploring.value = false
    gameHeading.value = gameTitle(row.game)
    boardFen.value = START_FEN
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
    const opponent = row.game.mine == "w" ? got.black : got.white
    gameHeading.value = translatePhrase("vs") + " " + opponent.name + (opponent.rating ? " (" + opponent.rating + ")" : "")

    // the moves can be stepped through while the scores come in
    const chess = new Chess()
    const list = []
    for (const san of got.sans) {
      const fenBefore = chess.fen()
      let move = null
      try { move = chess.move(san) } catch (e) {}
      if (!move)
        break
      list.push({ san : move.san, move, fenBefore, fenAfter : chess.fen(), mover : move.color, score : "", mark : "", point : -1 })
    }
    moves.value = list
    setGameToolbar()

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
    moves.value = moves.value.map((m, ply) => {
      const point = points.value.findIndex((p) => p.ply == ply)
      return { ...m, score : scoreText(result.scores[ply + 1]), point, mark : point >= 0 ? severityMark(points.value[point].drop) : "" }
    })
    summary.value = summaryText(result.points, mine)
    status.value = ""
    reviewed.value = true
    // straight to the first issue, after the summary; Back steps back from there
    if (points.value.length)
      goPly(points.value[0].ply, summary.value)
    else {
      setGameToolbar()
      say(summary.value)
    }
  }

  // the position after a move (-1 the start); on an issue, the move played in
  // yellow and the better one in blue
  function goPly(ply, before = "") {
    if (ply < -1 || ply >= moves.value.length)
      return
    selected.value = ply
    const m = ply >= 0 ? moves.value[ply] : null
    const p = m && m.point >= 0 ? points.value[m.point] : null
    const arrow = (mv, color) => mv.from + "-" + mv.to + "-" + color
    const arrows = []
    if (p) {
      arrows.push(arrow(p.played, "yellow"))
      if (p.better && p.better.san != p.played.san)
        arrows.push(arrow(p.better, "blue"))
    }
    boardArrows.value = []
    nextTick(() => setTimeout(() => {
      boardFen.value = m ? m.fenAfter : START_FEN
      boardArrows.value = arrows
    }, 50))
    setGameToolbar()
    nextTick(() => scrollIntoList(document.getElementById(p ? "rg-issue-" + ply : "rg-ply-" + ply)))
    let words = ""
    if (p)
      words = p.spoken
    else if (m)
      words = translateEnglishWords("Move") + " " + (Math.floor(ply / 2) + 1) + ", " + buildVerbalSan(m.move, fileWords) + "."
    else
      words = translatePhrase("the start")
    say((before ? before + " " : "") + words)
  }

  // the next issue after the move shown, round to the first after the last
  function nextIssue() {
    if (points.value.length == 0)
      return
    const after = points.value.find((p) => p.ply > selected.value)
    goPly((after || points.value[0]).ply)
  }

  // "command move 15": White's 15th move
  function goMoveNumber(n) {
    if (n >= 1)
      goPly(Math.min((n - 1) * 2, moves.value.length - 1))
  }

  // centre a move (or an issue) in the list by scrolling only the list
  function scrollIntoList(element) {
    const list = document.getElementById("review-games-moves")
    if (!element || !list)
      return
    const listBox = list.getBoundingClientRect()
    const box = element.getBoundingClientRect()
    list.scrollTop += (box.top + box.height / 2) - (listBox.top + listBox.height / 2)
  }

  function leaveGame() {
    reviewing++
    analysisToken++
    exploring.value = false
    stopSearch()
    showState.value = SHOW_LIST
    emit("word-list", LIST_WORDS)
    setListToolbar()
  }
  onUnmounted(() => { reviewing++; analysisToken++; stopSearch() })

  // ---- Explore: from the position shown, the player makes any moves, and
  // Stockfish (on the device) shows its best four with their scores (as in
  // Play the Engine's Game Review); Moves goes back to the move list where it was.
  const exploring = ref(false)
  const availableMoves = ref([])
  const lines = ref([])                 // { uci, san, white (score for White), text }
  const thinking = ref(false)
  const exploreOver = ref("")
  const exploreLineText = ref("")
  const exploreHeading = ref("")
  const voiceOn = connectionStore.getUseVoice != "no"
  const exploreHint = translatePhrase("Make a move on the board, or tap one of Stockfish's.") +
                      (voiceOn ? " (" + translateEnglishWords("play") + " " + translateEnglishWords("move") + ")" : "")
  const thinkingText = translatePhrase("Stockfish is thinking") + "..."
  const exploreNote = translatePhrase("Scores are for White: + White is better, - Black is better.")
  let exploreChess = null
  let exploreFromFen = ""
  let analysisToken = 0

  function startExplore() {
    if (!reviewed.value)
      return                          // Stockfish is still scoring the game
    const m = selected.value >= 0 ? moves.value[selected.value] : null
    exploreFromFen = m ? m.fenAfter : START_FEN
    exploreChess = new Chess(exploreFromFen)
    exploreHeading.value = translatePhrase("Exploring from") + " " + positionName()
    exploring.value = true
    boardArrows.value = []
    emit("word-list", EXPLORE_WORDS)
    exploreChanged()
    say(exploreHeading.value)
  }

  // "the start" or "15. h3" or "15... Bh5"
  function positionName() {
    const ply = selected.value
    if (ply < 0)
      return translatePhrase("the start")
    return (Math.floor(ply / 2) + 1) + (ply % 2 == 0 ? ". " : "... ") + moves.value[ply].san
  }

  function backToMoves() {
    analysisToken++
    stopSearch()
    exploring.value = false
    thinking.value = false
    availableMoves.value = []
    emit("word-list", GAME_WORDS)
    goPly(selected.value)
  }

  function boardMove(i) {
    const chosen = exploring.value && availableMoves.value[i] && availableMoves.value[i].chessJS
    if (chosen)
      play({ from : chosen.from, to : chosen.to, promotion : chosen.promotion })
  }

  function playUci(uci) {
    play({ from : uci.slice(0, 2), to : uci.slice(2, 4), promotion : uci[4] })
  }

  function play(move) {
    let made = null
    try { made = exploreChess.move(move) } catch (e) { return }
    exploreChanged()
    if (made)
      say(buildVerbalSan(made, fileWords))
  }

  function takeBack() {
    if (exploreChess.history().length == 0)
      return
    exploreChess.undo()
    exploreChanged()
  }

  // "play" and a move, while exploring: any legal move. Something heard that
  // isn't possible is said back with "Not possible."
  function moveSaid(words, from) {
    const result = parsePlay(words, from, availableMoves, false)
    if (result[0] == "ambiguous") {
      say(words.slice(from).join(" ") + ". " + translatePhrase("Not possible."))
      return
    }
    if (result[0] == "play")
      boardMove(result[1])
  }

  // the moves made while exploring, numbered from where it started ("15... Bh5 16. Qd2")
  function lineText() {
    const parts = exploreFromFen.split(" ")
    let number = parseInt(parts[5]) || 1
    let white = parts[1] == "w"
    const out = []
    exploreChess.history().forEach((san, i) => {
      if (white) out.push(number + ". " + san)
      else out.push((i == 0 ? number + "... " : "") + san)
      if (!white) number++
      white = !white
    })
    return out.join(" ")
  }

  async function exploreChanged() {
    boardFen.value = exploreChess.fen()
    availableMoves.value = buildAvailableMoves(exploreChess.moves({ verbose : true }), false)
    exploreLineText.value = lineText()
    setExploreToolbar()
    lines.value = []
    exploreOver.value = ""
    if (exploreChess.isGameOver()) {
      thinking.value = false
      exploreOver.value = exploreChess.isCheckmate() ? translatePhrase("Checkmate") :
                          exploreChess.isStalemate() ? translatePhrase("Stalemate") : translatePhrase("Draw")
      return
    }
    const token = ++analysisToken
    thinking.value = true
    const fenNow = exploreChess.fen()
    const whiteToMove = exploreChess.turn() == "w"
    let found = []
    try { found = await analyseLines(fenNow, 4, 800) } catch (e) {}
    if (token != analysisToken)
      return                          // the position changed while it thought
    thinking.value = false
    lines.value = found.map((l) => {
      const test = new Chess(fenNow)
      let san = l.move
      try { san = test.move({ from : l.move.slice(0, 2), to : l.move.slice(2, 4), promotion : l.move[4] }).san } catch (e) {}
      const sign = whiteToMove ? 1 : -1
      if (l.score.type == "mate") {
        const white = sign * Math.sign(l.score.value) * 1000
        return { uci : l.move, san, white, text : (white > 0 ? "#" : "-#") + Math.abs(l.score.value) }
      }
      const white = sign * l.score.value / 100
      return { uci : l.move, san, white, text : (white > 0 ? "+" : "") + white.toFixed(2) }
    })
  }

  // ---- toolbars (at most 5)
  const listToolbar = ref([])
  const gameToolbar = ref([])
  const exploreToolbar = ref([])
  const toolbarTrigger = ref(0)
  const L_EXPLAIN = 0
  const G_BACK = 0, G_NEXT = 1, G_ISSUE = 2, G_EXPLORE = 3, G_EXPLAIN = 4
  const E_TAKE_BACK = 10, E_MOVES = 11
  function setListToolbar() {
    listToolbar.value = [{ index : L_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false }]
    toolbarTrigger.value++
  }
  function setGameToolbar() {
    const n = moves.value.length, ply = selected.value
    gameToolbar.value = [
      { index : G_BACK, label : translateEnglishWords("Back"), disabled : ply < 0 },
      { index : G_NEXT, label : translateEnglishWords("Next"), disabled : ply >= n - 1 },
      { index : G_ISSUE, label : translateEnglishWords("Issue"), disabled : points.value.length == 0 },
      { index : G_EXPLORE, label : translateEnglishWords("Explore"), disabled : !reviewed.value },
      { index : G_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false },
    ]
    toolbarTrigger.value++
  }
  // exploring, the toggle reads Moves where Explore was
  function setExploreToolbar() {
    exploreToolbar.value = [
      { index : E_TAKE_BACK, label : translateEnglishWords("Back"), disabled : exploreChess.history().length == 0 },
      { index : G_NEXT, label : translateEnglishWords("Next"), disabled : true },
      { index : G_ISSUE, label : translateEnglishWords("Issue"), disabled : true },
      { index : E_MOVES, label : translateEnglishWords("Moves"), disabled : false },
      { index : G_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false },
    ]
    toolbarTrigger.value++
  }
  function listToolbarClick(i) {
    if (i == L_EXPLAIN) explainTourInitialize()
  }
  function gameToolbarClick(i) {
    if (i == G_BACK) goPly(selected.value - 1)
    else if (i == G_NEXT) goPly(selected.value + 1)
    else if (i == G_ISSUE) nextIssue()
    else if (i == G_EXPLORE) startExplore()
    else if (i == G_EXPLAIN) explainTourInitialize()
    else if (i == E_TAKE_BACK) takeBack()
    else if (i == E_MOVES) backToMoves()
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
        emit("word-list", exploring.value ? EXPLORE_WORDS : GAME_WORDS)
        if (exploring.value)
          setExploreToolbar()
        else
          goPly(selected.value)       // the board comes back as it was, arrows too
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
  const GAME_WORDS = "command back next issue move first last explore scroll up down explain done mute listen " + NUMBERS
  const MOVE_WORDS = "play rook bishop knight king queen pawn takes capture castle short long to " + SQUARE_WORD_LIST
  const EXPLORE_WORDS = "command back moves explain done mute listen " + MOVE_WORDS
  emit("word-list", LIST_WORDS)

  watch(() => props.wordsSaidTrigger, () => {
    const text = props.wordsSaid
    if (showState.value == SHOW_EXPLAINTOUR) {
      explainTourWordsSpoken.value = text
      explainTourWordsSpokenTrigger.value++
      return
    }
    const words = text.toLowerCase().split(" ").filter((w) => w != "")
    if (showState.value == SHOW_GAME && exploring.value) {
      const playAt = words.indexOf("play")
      if (playAt >= 0) {
        moveSaid(words, playAt + 1)
        return
      }
    }
    const at = words.indexOf("command")
    if (at < 0)
      return
    const said = words.slice(at + 1)
    const has = (w) => said.includes(w)
    if (has("mute")) { setMuted(true); return }
    if (has("listen")) { setMuted(false); return }
    if (has("explain")) { explainTourInitialize(); return }
    if (showState.value == SHOW_GAME && exploring.value) {
      if (has("moves")) backToMoves()
      else if (has("back")) takeBack()
      else if (has("done")) leaveGame()
      return
    }
    if (showState.value == SHOW_GAME) {
      if (has("move")) goMoveNumber(numbersFromWords(said.slice(said.indexOf("move") + 1))[0] || 0)
      else if (has("next")) goPly(selected.value + 1)
      else if (has("back")) goPly(selected.value - 1)
      else if (has("issue")) nextIssue()
      else if (has("first")) goPly(-1)
      else if (has("last")) goPly(moves.value.length - 1)
      else if (has("explore")) startExplore()
      else if (has("scroll")) scrollElement("review-games-moves", has("up") ? "up" : "down")
      else if (has("done")) leaveGame()
      return
    }
    const [n] = numbersFromWords(said)
    if (n >= 1 && n <= rows.value.length) openGame(rows.value[n - 1])
    else if (has("scroll")) scrollElement("review-games-list", has("up") ? "up" : "down")
    else if (has("done")) emit("where-next", "/mygames")
  })

  // ---- layout: in a game, the board and the moves beside it (landscape) or under it (portrait)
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
.rg-list { list-style: none; padding: 0; margin: 0; }
.rg-row, .rg-point { display: block; width: 100%; text-align: left; padding: 8px 10px; margin: 4px 0;
                     border: 1px solid #888; border-radius: 6px; background: transparent; color: inherit; cursor: pointer; font-size: 1em; }
.rg-head { display: block; font-weight: bold; }
.rg-moves { display: block; margin-top: 2px; opacity: 0.85; }

/* the move list: "15.  h3?  +0.4   Bh5  -0.1" */
.rg-pair { display: grid; grid-template-columns: 3em 1fr 4em 1fr 4em; column-gap: 6px; align-items: center; padding: 1px 0; }
.rg-number { opacity: 0.7; }
.rg-move { text-align: left; padding: 3px 6px; border: 1px solid transparent; border-radius: 4px;
           background: transparent; color: inherit; cursor: pointer; font-size: 1em; }
.rg-move.rg-issue { font-weight: bold; }
.rg-move.rg-selected { border-color: currentColor; background: rgba(128, 128, 128, 0.35); }
.rg-score { font-variant-numeric: tabular-nums; font-size: 0.9em; opacity: 0.8; }

/* an issue, under its move: the player's own marked on the left; the one shown in bold */
.rg-point { margin: 2px 0 8px; }
.rg-point.rg-mine { border-left: 6px solid #b08900; }
.rg-point.rg-current { font-weight: bold; border-top-width: 2px; border-right-width: 2px; border-bottom-width: 2px; }

.explore-panel { padding: 4px 2px; }
.explore-heading { font-weight: 700; margin-bottom: 4px; }
.explore-line { margin-bottom: 8px; min-height: 1.2em; }
.explore-thinking, .explore-over { font-style: italic; margin: 6px 0; }
.explore-over { font-weight: 700; font-style: normal; }
.explore-move { display: flex; width: 100%; justify-content: space-between; padding: 8px 10px; margin: 4px 0; border: none;
                border-radius: 6px; cursor: pointer; color: inherit; font-size: 1em; background: rgba(var(--ion-color-primary-rgb), 0.12); }
.explore-san { font-weight: 600; }
.explore-score { font-variant-numeric: tabular-nums; }
.explore-plus { color: var(--ion-color-success); }
.explore-minus { color: var(--ion-color-danger); }
.explore-note { font-size: 0.8em; opacity: 0.7; margin-top: 8px; }
</style>
