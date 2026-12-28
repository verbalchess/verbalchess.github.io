<template>
  <ion-page id="repertoire-check-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <!-- Add to Repertoire with several repertoires reaching the position: which one -->
      <div v-if="showState == SHOW_CHOOSE">
        <SingleOption :displayArray="chooseArray" :descriptionHeading="chooseHeading" initialSelected=""
                      :wordsSpoken="optionsWordsSpoken" :wordsSpokenTrigger="optionsWordsSpokenTrigger"
                      @item-selected="chooseClick" @toolbar-click="chooseToolbarClick" />
      </div>

      <!-- one game: the position where it happened -->
      <div v-if="showState == SHOW_GAME && picked" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
        <TopLine :style="styleTopline" :title="gameTitle(picked)" :microphoneIsMuted="microphoneIsMuted" @topline-click="gameTopline"/>
        <div :style="styleMiddle">
          <div :style="styleBoard" aria-hidden="true">
            <CMChessboard :fen="boardFen" :orientation="picked.game.mine == 'b' ? 'black' : 'white'" :boardSize="boardSize"
                          :arrows="boardArrows" :validMoves="[]" :flagBadMove="false" :canPromoteToAnyPiece="false"
                          :pieceSet="'regular'" />
          </div>
          <div :style="styleInfo">
            <p class="rc-note">{{ noteText(picked) }}</p>
            <div class="rc-detail" v-if="picked.check.repertoires.length">
              {{ repertoiresLabel(picked.check) }}:
              <ul class="rc-reps"><li v-for="r in picked.check.repertoires" :key="r.id">{{ r.name }}</li></ul>
            </div>
            <p class="rc-detail" v-if="movesText">{{ movesText }}</p>
            <p class="rc-status" aria-live="polite">{{ status }}</p>
          </div>
        </div>
        <ToolBar :style="styleToolbar" :elements="gameToolbar" :trigger="toolbarTrigger" @toolbar-click="gameToolbarClick" />
      </div>

      <div v-show="showState == SHOW_LIST" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
        <TopLine :style="styleTopline" :title="title" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
        <div id="repertoire-check-list" :style="styleMiddle" class="rc">
          <div class="rc-status" aria-live="polite">{{ summary }}</div>
          <div class="rc-against">{{ againstText }}</div>
          <label class="rc-filter">
            <input type="checkbox" v-model="onlyLeft" />
            {{ onlyLeftText }}
          </label>
          <!-- each row in one colour (heading, moves and note): left your repertoire
               yellow, as its arrow; a gap blue; the others plain. A small diagram
               (left or gap) shows the position, with the arrows. -->
          <ol class="rc-list" :class="{ 'rc-on-dark' : isDark }">
            <template v-for="row in shown" :key="row.game.id">
              <li v-if="row.firstSeen" class="rc-divider" role="separator">{{ alreadySeenText }}</li>
              <li>
                <button type="button" class="rc-row" :class="['rc-' + row.check.kind, { 'rc-narrow' : narrow }]" @click="openGame(row)">
                  <span v-if="row.diagram" class="rc-diagram" v-html="row.diagram"></span>
                  <span class="rc-text">
                    <span class="rc-head">{{ row.number }}. {{ gameTitle(row) }}</span>
                    <span class="rc-moves" v-if="row.moves.before || row.moves.last">{{ row.moves.before }} <b class="rc-last" v-if="row.moves.last">{{ row.moves.last }}</b></span>
                    <span class="rc-line">{{ noteText(row) }}</span>
                  </span>
                </button>
              </li>
            </template>
          </ol>
        </div>
        <ToolBar :style="styleToolbar" :elements="listToolbar" :trigger="toolbarTrigger" @toolbar-click="listToolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  // Check Repertoire (from My Games): the player's recent games (the newest 50
  // or the last 30 days, whichever is more), each checked against their
  // repertoires (repertoireCheck.js): where they left the repertoire, where the
  // opponent took them into a gap, or that they followed it. Games pulled since
  // the last visit come first, then "Already seen". A game opens on the
  // position where it happened, with one action: Add to Drill (they left the
  // repertoire) makes the lines through the move they missed due today in
  // Daily Drill; Add to Repertoire (a gap) adds the opponent's move and the
  // reply they played, on this screen. Each row is in one colour, yellow (left)
  // or blue (gap), with its moves and a small diagram of the position with the
  // move played (miniBoard.js).
  //
  // Voice: "command three" opens the third game; "command only" shows only
  // the games where they left the repertoire (again: all); in a game, "command
  // add" (or "command drill"), "command back".

  import { IonPage, IonContent } from '@ionic/vue'
  import { ref, computed, watch, nextTick } from 'vue'
  import { Chess } from 'chess.js'
  import CMChessboard from '@/components/CMChessboard.vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import SingleOption from '@/components/SingleOption.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { numbersFromWords } from '@/composables/numberWords.js'
  import { buildStyleToolbar, buildStyleTopline, buildStyleMiddle, availableWidthHeight,
           isScreenPortraitOrientation, scrollElement } from '@/composables/screenSize'
  import { currentGames } from '@/composables/userGames.js'
  import { gamesSource, otbGames, otbDateText, otbOpponent } from '@/composables/otbGames.js'
  import { loadRepertoires, loadMoves } from '@/composables/repertoireData.js'
  import { recentGames, checkGame, checkedRepertoires, moveText, drillMissedMove, addGapToRepertoire, seenThrough, setSeenThrough } from '@/composables/repertoireCheck.js'
  import { boardSvg } from '@/composables/miniBoard.js'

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

  const SHOW_LIST = 0, SHOW_GAME = 1, SHOW_EXPLAINTOUR = 2, SHOW_CHOOSE = 3
  const showState = ref(SHOW_LIST)

  const title = translatePhrase("Check Repertoire")
  const onlyLeftText = translatePhrase("Only games where I left my repertoire")
  const alreadySeenText = translatePhrase("Already seen")
  const repertoiresLabel = (check) => translateEnglishWords(check.repertoires.length > 1 ? "Repertoires" : "Repertoire")

  // ---- the games, checked
  const rows = ref([])            // [{ game, check, isNew, number, firstSeen }]
  const onlyLeft = ref(false)
  const summary = ref(translatePhrase("Checking your games..."))
  const againstText = ref("")

  // which repertoires the games are checked against: those with Drill on, per
  // colour; a colour with none on: all of that colour
  function against(repertoires) {
    const colour = (c) => translateEnglishWords(c == "w" ? "White" : "Black")
    const drilled = [], all = []
    for (const c of ["w", "b"]) {
      const own = repertoires.filter((r) => r.color == c)
      if (own.length == 0)
        continue
      if (own.some((r) => r.drill))
        drilled.push(own.filter((r) => r.drill).length + " " + colour(c))
      else
        all.push(c)
    }
    if (drilled.length == 0 && all.length == 0)
      return translatePhrase("You have no repertoires yet.")
    if (drilled.length == 0)
      return translatePhrase("None of your repertoires has Drill on, so all of them are used.")
    let text = translatePhrase("Checked against your repertoires with Drill on:") + " " + drilled.join(", ") + "."
    for (const c of all)
      text += " " + translatePhrase(c == "w" ? "No White repertoire has Drill on, so all of them are used." :
                                               "No Black repertoire has Drill on, so all of them are used.")
    return text
  }
  const status = ref("")

  // from My Over-the-Board Games (otbGames.js: gamesSource): those games, all of them
  // and all of each (they are kept whole), with nothing marked new or seen
  const otb = gamesSource().source == "otb"
  const BACK = otb ? "/otbgames" : "/mygames"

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
  const gameTitle = (row) => row.game.site == "otb"
    ? [otbDateText(row.game, connectionStore.languageInUse), translatePhrase("vs") + " " + (otbOpponent(row.game) || "?"),
       translateEnglishWords(row.game.mine == "w" ? "White" : "Black"), row.game.result ? resultText(row.game) : ""].filter((s) => s).join(", ")
    : [dateText(row.game.time), siteName(row.game.site) + " " + speedName(row.game.speed),
       translateEnglishWords(row.game.mine == "w" ? "White" : "Black"), resultText(row.game)].join(", ")

  function noteText(row) {
    const c = row.check
    if (c.kind == "left")
      return translatePhrase("You left your repertoire at") + " " + moveText(c.ply, c.played) + ". " + expectedText(c)
    if (c.kind == "gap")
      return translatePhrase("Your repertoire has no answer yet to") + " " + moveText(c.ply, c.played) + "."
    if (c.kind == "end")
      return translatePhrase("You followed your repertoire to its end.")
    if (c.kind == "through")
      return otb ? translatePhrase("You followed your repertoire to the end of the game.")
                 : translatePhrase("You followed your repertoire as far as the game is kept (move 15).")
    return translatePhrase("None of your repertoires covers this game.")
  }

  async function load() {
    const repertoires = loadRepertoires()
    const movesCache = {}
    const movesOf = (id) => movesCache[id] || (movesCache[id] = loadMoves(id))
    const seenBefore = otb ? Infinity : seenThrough()
    const games = otb ? otbGames().filter((g) => g.mine) : recentGames(await currentGames())
    const checked = games.map((game) => {
      const check = checkGame(game, repertoires, movesOf)
      return { game, check, isNew : (game.time || 0) > seenBefore, moves : rowMoves(game, check), diagram : rowDiagram(game, check) }
    })
    // new ones first (they are, newest first), then the seen ones
    rows.value = checked
    if (games.length && !otb)
      setSeenThrough(Math.max(...games.map((g) => g.time || 0)))
    const fresh = checked.filter((r) => r.isNew).length
    summary.value = games.length == 0 ? translatePhrase(otb ? "No games yet. Add your games on My Over-the-Board Games first." : "No games yet. Pull your games on My Online Games first.") :
      otb ? games.length + " " + translateEnglishWords(games.length == 1 ? "game" : "games") + ". " +
            checked.filter((r) => r.check.kind == "left").length + " " + translatePhrase("where you left your repertoire") + "." :
      fresh + " " + translatePhrase(fresh == 1 ? "new game" : "new games") + ", " + (games.length - fresh) + " " + translatePhrase("already seen") + ". " +
      checked.filter((r) => r.check.kind == "left").length + " " + translatePhrase("where you left your repertoire") + "."
    againstText.value = against(repertoires)
    say(summary.value + " " + againstText.value)
  }

  // a row's moves: up to and including the move where it happened (bold);
  // followed: as far as the repertoire went; none: the first few
  function rowMoves(game, check) {
    const numbered = (sans) => sans.map((san, i) => i % 2 == 0 ? (i / 2 + 1) + ". " + san : san)
    if (check.kind == "left" || check.kind == "gap") {
      const all = numbered(game.sans.slice(0, check.ply + 1))
      const last = all.pop()
      return { before : all.join(" "), last }
    }
    const upTo = check.kind == "none" ? Math.min(6, game.sans.length) : check.ply
    return { before : numbered(game.sans.slice(0, upTo)).join(" "), last : "" }
  }

  // the small diagram: the position before the move, with the move played
  const DIAGRAM = 120
  function rowDiagram(game, check) {
    if (check.kind != "left" && check.kind != "gap")
      return ""
    const arrow = (uci, color) => ({ from : uci.slice(0, 2), to : uci.slice(2, 4), color })
    const arrows = [arrow(check.playedUci, check.kind == "left" ? "yellow" : "blue")]
    return boardSvg(check.before, { size : DIAGRAM, flipped : game.mine == "b", arrows, pieceStyle : connectionStore.getPieceStyle })
  }

  // the list as shown: filtered, numbered, with the divider before the first seen game
  const shown = computed(() => {
    const list = rows.value.filter((r) => !onlyLeft.value || r.check.kind == "left")
    let dividerDone = !list.some((r) => r.isNew)       // all seen: no divider
    return list.map((r, i) => {
      const firstSeen = !r.isNew && !dividerDone
      if (firstSeen) dividerDone = true
      return { ...r, number : i + 1, firstSeen }
    })
  })
  watch(onlyLeft, (on) => say(on ? onlyLeftText : translatePhrase("All games")))

  // ---- one game
  const picked = ref(null)
  const boardFen = ref(new Chess().fen())
  const boardArrows = ref([])
  const movesText = ref("")

  function openGame(row) {
    picked.value = row
    status.value = ""
    const c = row.check
    const chess = new Chess()
    const upTo = (c.kind == "left" || c.kind == "gap") ? c.ply : Math.min(c.ply, row.game.sans.length)
    for (const san of row.game.sans.slice(0, upTo))
      chess.move(san)
    const arrow = (uci, color) => uci.slice(0, 2) + "-" + uci.slice(2, 4) + "-" + color
    const arrows = c.kind == "left" ? [arrow(c.playedUci, "yellow"), ...[...new Set(c.expected.map((e) => e.uci))].map((uci) => arrow(uci, "green"))]
                 : c.kind == "gap" ? [arrow(c.playedUci, "blue")] : []
    // the board shows a position given once it's there (it starts at the start)
    boardFen.value = new Chess().fen()
    boardArrows.value = []
    nextTick(() => setTimeout(() => {
      boardFen.value = chess.fen()
      boardArrows.value = arrows
    }, 50))
    movesText.value = chess.history().map((san, i) => i % 2 == 0 ? (i / 2 + 1) + ". " + san : san).join(" ")
    showState.value = SHOW_GAME
    setGameToolbar()
    emit("word-list", GAME_WORDS)
    say(row.number + ". " + gameTitle(row) + ". " + noteText(row))
  }

  // the game's one action: Add to Drill (left) or Add to Repertoire (gap)
  function act() {
    const row = picked.value
    if (!row || row.done)
      return
    if (row.check.kind == "left") {
      const n = drillMissedMove(row.check)
      status.value = n == 0 ? translatePhrase("That position isn't on a line of your repertoire.") :
                     n + " " + translatePhrase(n == 1 ? "line added to today's drill" : "lines added to today's drill")
    }
    else if (row.check.kind == "gap") {
      if (row.check.repertoires.length > 1) {
        openChooser()
        return
      }
      addTo(row.check.repertoire)
      return
    }
    else
      return
    say(status.value)
  }

  // the gap into one repertoire
  function addTo(repertoire) {
    const row = picked.value
    {
      const name = repertoire.name
      const result = addGapToRepertoire(row.check, row.game, repertoire.id)
      if (result.locked)
        status.value = translatePhrase("Locked: untick Lock to change it.")
      else if (result.error)
        status.value = translatePhrase("That move couldn't be added.")
      else {
        status.value = translatePhrase("Added") + " " + result.added[0] +
                       (result.added[1] ? " " + translatePhrase("and your reply") + " " + result.added[1] : "") +
                       " " + translateEnglishWords("to") + " " + name + "."
        recheck()
        picked.value = { ...picked.value, done : true }      // added: the button goes off
        setGameToolbar()
      }
    }
    say(status.value)
  }

  // ---- which repertoire (several reach the gap's position)
  const chooseArray = ref([])
  const chooseHeading = translatePhrase("Add to which repertoire?")
  const optionsWordsSpoken = ref("")
  const optionsWordsSpokenTrigger = ref(0)
  function openChooser() {
    const list = picked.value.check.repertoires
    chooseArray.value = list.map((r, i) => ({ index : i, name : (i + 1) + ". " + r.name, id : r.id, words : NUMBER_WORDS[i] || "", radio : r.id }))
    showState.value = SHOW_CHOOSE
    emit("word-list", "command done " + list.map((r, i) => NUMBER_WORDS[i]).join(" "))
    say(chooseHeading + " " + list.map((r, i) => (i + 1) + ", " + r.name).join(". "))
  }
  function chooseClick(j) {
    const repertoire = picked.value.check.repertoires[j]
    backToGame()
    if (repertoire)
      addTo(repertoire)
  }
  function chooseToolbarClick(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "explain") explainTourInitialize()
    else if (what == "done") backToGame()
  }
  function backToGame() {
    showState.value = SHOW_GAME
    emit("word-list", GAME_WORDS)
    setGameToolbar()
  }
  const NUMBER_WORDS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"]

  // "Your repertoire plays 3. d4." / "Your repertoires play 3. d4 (Scotch) or 3. Bc4 (Italian)."
  function expectedText(c) {
    const bySan = new Map()
    for (const e of c.expected)
      bySan.set(e.san, [...(bySan.get(e.san) || []), e.repertoire.name])
    if (bySan.size == 1 && c.expected.length == 1)
      return translatePhrase("Your repertoire plays") + " " + moveText(c.ply, c.expected[0].san) + "."
    return translatePhrase("Your repertoires play") + " " +
           [...bySan].map(([san, names]) => moveText(c.ply, san) + " (" + names.join(", ") + ")").join(" " + translateEnglishWords("or") + " ") + "."
  }

  // the repertoires changed: every game checked again (what's seen stays)
  function recheck() {
    const repertoires = loadRepertoires()
    againstText.value = against(repertoires)
    rows.value = rows.value.map((r) => {
      const check = checkGame(r.game, repertoires)
      return { ...r, check, moves : rowMoves(r.game, check), diagram : rowDiagram(r.game, check) }
    })
    setGameToolbar()
  }

  function backToList() {
    showState.value = SHOW_LIST
    emit("word-list", LIST_WORDS)
    setListToolbar()
  }

  // ---- toolbars (at most 5)
  const listToolbar = ref([])
  const gameToolbar = ref([])
  const toolbarTrigger = ref(0)
  const L_EXPLAIN = 0
  const G_BACK = 0, G_ACT = 1, G_EXPLAIN = 2
  function setListToolbar() {
    listToolbar.value = [
      { index : L_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false },
    ]
    toolbarTrigger.value++
  }
  // in a game: its one action, if it has one (the game as it was opened: once
  // added, a gap is answered, and the button says so by being off)
  function setGameToolbar() {
    const kind = picked.value ? picked.value.check.kind : ""
    const list = [{ index : G_BACK, label : translateEnglishWords("Back"), disabled : false }]
    if (kind == "left")
      list.push({ index : G_ACT, label : translatePhrase("Add to Drill"), disabled : false })
    else if (kind == "gap")
      list.push({ index : G_ACT, label : translatePhrase("Add to Repertoire"), disabled : !!picked.value.done })
    list.push({ index : G_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false })
    gameToolbar.value = list
    toolbarTrigger.value++
  }
  function listToolbarClick(i) {
    if (i == L_EXPLAIN) explainTourInitialize()
  }
  function gameToolbarClick(i) {
    if (i == G_BACK) backToList()
    else if (i == G_ACT) act()
    else if (i == G_EXPLAIN) explainTourInitialize()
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
    if (what == "done") backToList()
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }

  const explainTourWordsSpoken = ref("")
  const explainTourScreen = ref("")
  const explainTourWordsSpokenTrigger = ref(0)
  var explainFrom = SHOW_LIST
  function explainTourInitialize() {
    explainFrom = showState.value
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = "repertoire_check"
    emit("word-list", connectionStore.getExplainTourWords)
  }
  function explainTourToolbarClick(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "done") {
      if ((explainFrom == SHOW_GAME || explainFrom == SHOW_CHOOSE) && picked.value) {
        showState.value = SHOW_GAME
        emit("word-list", GAME_WORDS)
      }
      else backToList()
    }
  }

  // Openings screens are quiet for now (App.vue QUIET_SCREENS); what this
  // screen says is what the player asked for: the list's summary, a game.
  function say(text) {
    emit("string-to-speak", true, text, true)
  }

  // ---- voice
  const NUMBERS = "one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen " +
                  "sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred"
  const LIST_WORDS = "command scroll up down only all explain done mute listen " + NUMBERS
  const GAME_WORDS = "command back add drill explain done mute listen"
  emit("word-list", LIST_WORDS)

  watch(() => props.wordsSaidTrigger, () => {
    const text = props.wordsSaid
    if (showState.value == SHOW_EXPLAINTOUR) {
      explainTourWordsSpoken.value = text
      explainTourWordsSpokenTrigger.value++
      return
    }
    if (showState.value == SHOW_CHOOSE) {
      optionsWordsSpoken.value = text
      optionsWordsSpokenTrigger.value++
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
      if (has("add") || has("drill")) act()
      else if (has("back") || has("done")) backToList()
      return
    }
    const [n] = numbersFromWords(said)
    if (n >= 1 && n <= shown.value.length) openGame(shown.value[n - 1])
    else if (has("only")) onlyLeft.value = true
    else if (has("all")) onlyLeft.value = false
    else if (has("scroll")) scrollElement("repertoire-check-list", has("up") ? "up" : "down")
    else if (has("done")) emit("where-next", BACK)
  })

  // ---- layout: in a game, the board and the text beside it (landscape) or under it (portrait)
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
      const side = Math.floor(Math.min(space.width - left * 2, middleHeight * 0.6))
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
  // a phone held upright: the diagram above the text
  const narrow = computed(() => windowSizeStore.getWindowSize.width < 500)

  setListToolbar()
  load()
</script>

<style scoped>
.rc { overflow-y: auto; padding: 8px 12px; }
.rc-status { min-height: 1.4em; font-size: 0.95em; margin-bottom: 2px; }
.rc-against { font-size: 0.9em; opacity: 0.85; margin-bottom: 6px; }
.rc-filter { display: flex; align-items: center; gap: 10px; font-size: 1.05em; margin: 4px 0 8px; cursor: pointer; }
.rc-filter input { width: 22px; height: 22px; }
.rc-list { list-style: none; padding: 0; margin: 0; }
.rc-row { display: flex; gap: 12px; align-items: flex-start; width: 100%; text-align: left; padding: 8px 10px; margin: 4px 0;
          border: 1px solid #888; border-radius: 6px; background: transparent; color: inherit; cursor: pointer; font-size: 1em; }
.rc-row.rc-narrow { flex-direction: column; }
.rc-diagram { flex-shrink: 0; line-height: 0; }
.rc-text { display: block; min-width: 0; }
.rc-head { display: block; font-weight: bold; }
.rc-moves { display: block; margin-top: 2px; }
.rc-last { text-decoration: underline; }
.rc-line { display: block; margin-top: 2px; }
/* the whole row in its colour: yellow (left, as its arrow), blue (a gap) */
.rc-list .rc-left { color: #7a5c00; border-color: #b08900; border-width: 2px; }
.rc-list .rc-gap { color: #1f5fbf; border-color: #1f5fbf; border-width: 2px; }
.rc-on-dark .rc-left { color: #ffd54f; border-color: #ffd54f; }
.rc-on-dark .rc-gap { color: #8ab4f8; border-color: #8ab4f8; }
.rc-divider { margin: 14px 0 6px; padding-top: 6px; border-top: 2px solid #888; font-weight: bold; opacity: 0.8; }
.rc-note { font-size: 1.15em; margin: 4px 0 8px; }
.rc-detail { margin: 4px 0; opacity: 0.85; }
.rc-reps { margin: 2px 0 6px 0; padding-left: 22px; }
.rc-reps li { margin: 1px 0; }
</style>
