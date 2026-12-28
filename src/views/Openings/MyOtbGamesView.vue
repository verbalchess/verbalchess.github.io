<template>
  <ion-page id="my-otb-games-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <div v-show="showState == SHOW_GAMES" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }"
           @dragover.prevent @drop.prevent="dropped">
        <TopLine :style="styleTopline" :title="title" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
        <div id="otb-games-list" :style="styleMiddle" class="ob">
          <input ref="fileInput" type="file" multiple accept=".pgn,.txt,text/plain,application/x-chess-pgn" class="ob-file" @change="filesChosen" />

          <label class="ob-label" for="ob-name">{{ nameLabel }}</label>
          <input id="ob-name" class="ob-input" type="text" autocomplete="off" autocapitalize="words"
                 spellcheck="false" v-model="name" @change="nameChanged" @keyup.enter="nameChanged" />

          <div class="ob-status" aria-live="polite">{{ status }}</div>

          <ol class="ob-list">
            <li v-for="row in rows" :key="row.game.id" class="ob-item">
              <button type="button" class="ob-row" @click="review(row)">
                <span class="ob-head">{{ row.number }}. {{ headText(row.game) }}</span>
                <span class="ob-more">{{ moreText(row.game) }}</span>
              </button>
              <template v-if="removing == row.game.id">
                <span class="ob-ask">{{ removeText }}</span>
                <button type="button" class="ob-small" @click="remove(row)">{{ yesText }}</button>
                <button type="button" class="ob-small" @click="removing = ''">{{ noText }}</button>
              </template>
              <template v-else>
                <button type="button" class="ob-small" :class="{ 'ob-unknown' : !row.game.mine }"
                        :aria-label="colourLabel(row.game)" @click="switchColour(row)">{{ colourText(row.game) }}</button>
                <button type="button" class="ob-small ob-remove" :aria-label="removeWord" @click="removing = row.game.id">&times;</button>
              </template>
            </li>
          </ol>
        </div>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  // My Over-the-Board Games: the player's games from the board, brought in from
  // PGN files written by the program they keep them in (otbGames.js). Apart from My
  // Online Games (MyGamesView.vue) on purpose: these are few and slow, so the
  // screen is a list of games, newest first, and a game is gone through one at a
  // time. There is no Analyze here: a handful of games makes no statistics.
  //
  // A game: tap it (or say its number) for its review (ReviewGamesView.vue, on
  // the whole game). Its colour button switches which side was the player's;
  // the name box settles that for every game whose names it fits. The cross
  // removes the game, after a yes.
  // Toolbar: Add Games (a file; one can be dropped on the screen too), Check
  // Repertoire (RepertoireCheckView.vue on these games, all of each), Export
  // (the games as a PGN file: the moves played), Explain.
  //
  // Voice: "command add", "command three" (review the third), "command white
  // three" / "command black three", "command remove three" then "command yes",
  // "command check repertoire", "command export", "command explain", "command done".

  import { menuToReturnTo } from '@/composables/menuReturn.js'
  import { IonPage, IonContent } from '@ionic/vue'
  import { ref, watch } from 'vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { numbersFromWords } from '@/composables/numberWords.js'
  import { buildStyleToolbar, buildStyleTopline, buildStyleMiddle, availableWidthHeight, scrollElement } from '@/composables/screenSize'
  import { otbGames, otbName, setOtbName, applyOtbName, addOtbPgn, removeOtbGame, setOtbColour, otbPgn,
           setGamesSource, otbDateText, otbOpponent, otbOpponentElo } from '@/composables/otbGames.js'
  import { downloadPgn } from '@/composables/repertoireExport.js'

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
  const narrow = () => windowSizeStore.getWindowSize.width < 500
  // a phone held upright: the short title, so it isn't cut off
  const title = ref("")
  const nameLabel = translatePhrase("Your name, as it is written on your games")
  const removeText = translatePhrase("Remove this game?")
  const removeWord = translateEnglishWords("Remove")
  const yesText = translateEnglishWords("Yes")
  const noText = translateEnglishWords("No")

  const name = ref(otbName())
  const rows = ref([])
  const status = ref("")
  const removing = ref("")          // the game being asked about

  // ---- the list

  function resultText(game) {
    if (game.result == "d") return translateEnglishWords("Draw")
    if (!game.result || !game.mine) return ""
    return translateEnglishWords(game.result == game.mine ? "Won" : "Lost")
  }
  // "Nov 23, 2015, vs Lukas Nieheus (1625), Won"; both names until the colour is known
  function headText(game) {
    const opponent = otbOpponent(game), elo = otbOpponentElo(game)
    const who = game.mine ? translatePhrase("vs") + " " + (opponent || "?") + (elo ? " (" + elo + ")" : "")
                          : (game.white || "?") + " - " + (game.black || "?")
    return [otbDateText(game, connectionStore.languageInUse), who, resultText(game)].filter((s) => s).join(", ")
  }
  // "U1800 November 2015, round 2 · 1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5"
  function moreText(game) {
    const event = [game.event, game.round ? translatePhrase("round") + " " + game.round : ""].filter((s) => s).join(", ")
    const moves = game.sans.slice(0, 6).map((san, i) => i % 2 == 0 ? (i / 2 + 1) + ". " + san : san).join(" ")
    return [event, moves].filter((s) => s).join(" · ")
  }
  const colourText = (game) => game.mine == "w" ? translateEnglishWords("White") : game.mine == "b" ? translateEnglishWords("Black") : "?"
  const colourLabel = (game) => translatePhrase("Your color in this game") + ": " + colourText(game)

  function refresh(say = "") {
    rows.value = otbGames().map((game, i) => ({ game, number : i + 1 }))
    removing.value = ""
    if (say !== null)
      status.value = say || (rows.value.length == 0 ? translatePhrase("No games yet. Add a PGN file from the program you keep your games in.")
        : rows.value.some((r) => !r.game.mine) ? translatePhrase("Set your color on the games marked with a question mark.")
        : translatePhrase("Pick a game to review."))
    setToolbar()
  }

  // ---- the name: settles the colour of every game it fits

  function nameChanged() {
    if (name.value.trim() == otbName())
      return
    setOtbName(name.value)
    const settled = applyOtbName()
    refresh()
    if (settled)
      speak(status.value)
  }

  // ---- adding files

  const fileInput = ref(null)
  function chooseFile() {
    fileInput.value.value = ""
    fileInput.value.click()
  }
  async function filesChosen() {
    await addFiles(Array.from(fileInput.value.files || []))
  }
  async function dropped(event) {
    await addFiles(Array.from(event.dataTransfer?.files || []))
  }
  // a PGN file bigger than this is a whole database, not one player's games
  const MAX_FILE_BYTES = 20 * 1024 * 1024
  async function addFiles(files) {
    if (!files.length)
      return
    const total = { added : 0, already : 0, skipped : 0, unknown : 0, full : false }
    for (const file of files) {
      let text = ""
      try {
        if (file.size <= MAX_FILE_BYTES)
          text = await file.text()
      } catch (e) {}
      if (!text) {
        total.skipped++
        continue
      }
      const result = addOtbPgn(text)
      for (const key of ["added", "already", "skipped", "unknown"])
        total[key] += result[key]
      total.full = total.full || !!result.full
    }
    const count = (n, one, many) => n + " " + translatePhrase(n == 1 ? one : many)
    const parts = [count(total.added, "game added", "games added")]
    if (total.already) parts.push(count(total.already, "already here", "already here"))
    if (total.skipped) parts.push(count(total.skipped, "could not be read", "could not be read"))
    let text = parts.join(", ") + "."
    if (total.full)
      text = translatePhrase("There is no room left on this device to keep these games.")
    else if (total.unknown)
      text += " " + translatePhrase(otbName() ? "Set your color on the games marked with a question mark."
                                              : "Type your name above, and your color in each game is filled in.")
    refresh(text)
    speak(text)
  }

  // ---- a game: its review, its colour, removing it

  function review(row) {
    if (!row.game.mine) {
      status.value = translatePhrase("Set your color in this game first: tap the question mark.")
      speak(status.value)
      return
    }
    setGamesSource("otb", row.game.id)
    emit("where-next", "/reviewgames")
  }
  function switchColour(row, to = null) {
    setOtbColour(row.game.id, to || (row.game.mine == "w" ? "b" : "w"))
    refresh()
  }
  function remove(row) {
    removeOtbGame(row.game.id)
    refresh()
  }

  // ---- toolbar: Add Games, Check Repertoire, Export, Explain

  const T_ADD = 0, T_CHECK = 1, T_EXPORT = 2, T_EXPLAIN = 3
  const toolbarElements = ref([])
  const toolbarTrigger = ref(0)
  function setToolbar() {
    const none = rows.value.length == 0
    title.value = narrow() ? translatePhrase("Over-the-Board Games") : translatePhrase("My Over-the-Board Games")
    toolbarElements.value = [
      { index : T_ADD, label : narrow() ? translateEnglishWords("Add") : translatePhrase("Add Games"), disabled : false },
      { index : T_CHECK, label : narrow() ? translateEnglishWords("Check") : translatePhrase("Check Repertoire"), disabled : none },
      { index : T_EXPORT, label : translateEnglishWords("Export"), disabled : none },
      { index : T_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false },
    ]
    toolbarTrigger.value++
  }
  function checkRepertoire() {
    if (rows.value.length == 0)
      return
    setGamesSource("otb")
    emit("where-next", "/repertoirecheck")
  }
  function exportGames() {
    if (rows.value.length == 0)
      return
    downloadPgn(otbPgn(), "over-the-board-games.pgn")
    status.value = rows.value.length + " " + translatePhrase(rows.value.length == 1 ? "game written to a PGN file." : "games written to a PGN file.")
    speak(status.value)
  }
  function toolbarClick(i) {
    if (i == T_ADD) chooseFile()
    else if (i == T_CHECK) checkRepertoire()
    else if (i == T_EXPORT) exportGames()
    else if (i == T_EXPLAIN) explainTourInitialize()
  }

  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }
  function toplineClick(what) {
    if (what == "done") emit("where-next", menuToReturnTo("/otbgames", "/openingsmenu"))
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }
  function speak(text) {
    emit("string-to-speak", true, text)
  }

  // ---- explain

  const explainTourWordsSpoken = ref("")
  const explainTourScreen = ref("")
  const explainTourWordsSpokenTrigger = ref(0)
  function explainTourInitialize() {
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = "my_otb_games"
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

  const NUMBERS = "one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen " +
                  "sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred"
  const WORDS = "command add games check repertoire export white black remove yes no explain done mute listen scroll up down " + NUMBERS
  emit("word-list", WORDS)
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
    const [n] = numbersFromWords(said)
    const row = n >= 1 && n <= rows.value.length ? rows.value[n - 1] : null
    const asked = rows.value.find((r) => r.game.id == removing.value)
    if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
    else if (has("explain")) explainTourInitialize()
    else if (asked && has("yes")) remove(asked)
    else if (asked && has("no")) removing.value = ""
    else if (row && has("remove")) removing.value = row.game.id
    else if (row && (has("white") || has("black"))) switchColour(row, has("white") ? "w" : "b")
    else if (row) review(row)
    else if (has("add")) chooseFile()
    else if (has("check") || has("repertoire")) checkRepertoire()
    else if (has("export")) exportGames()
    else if (has("scroll")) scrollElement("otb-games-list", has("up") ? "up" : "down")
    else if (has("done")) emit("where-next", menuToReturnTo("/otbgames", "/openingsmenu"))
  })

  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))
  watch(() => windowSizeStore.getWindowSize, () => {
    setToolbar()
    styleToolbar.value = buildStyleToolbar(availableWidthHeight())
    styleTopline.value = buildStyleTopline(availableWidthHeight())
    styleMiddle.value = buildStyleMiddle(availableWidthHeight())
  })

  refresh()
</script>

<style scoped>
.ob { overflow-y: auto; padding: 8px 12px; }
.ob-file { display: none; }
.ob-label { display: block; font-weight: bold; margin-bottom: 4px; }
.ob-input { width: 100%; max-width: 360px; font-size: 1.1em; padding: 6px 8px; border-radius: 4px;
            border: 1px solid #9aa0a6; background: transparent; color: inherit; }
.ob-status { min-height: 1.4em; font-size: 0.95em; margin: 10px 0 6px; }
.ob-list { list-style: none; padding: 0; margin: 0; }
.ob-item { display: flex; align-items: stretch; gap: 6px; margin: 4px 0; }
.ob-row { flex: 1; min-width: 0; text-align: left; padding: 8px 10px; border: 1px solid #888; border-radius: 6px;
          background: transparent; color: inherit; cursor: pointer; font-size: 1em; }
.ob-head { display: block; font-weight: bold; }
.ob-more { display: block; margin-top: 2px; opacity: 0.85; overflow-wrap: anywhere; }
.ob-small { flex: 0 0 auto; min-width: 3em; padding: 4px 10px; border: 1px solid #888; border-radius: 6px;
            background: transparent; color: inherit; cursor: pointer; font-size: 0.95em; }
.ob-unknown { border-color: #e0a100; border-width: 2px; font-weight: bold; }
.ob-remove { font-size: 1.3em; line-height: 1; }
.ob-ask { align-self: center; font-size: 0.95em; }
</style>
