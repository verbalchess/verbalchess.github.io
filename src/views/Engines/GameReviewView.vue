<template>
  <ion-page id="enginemenu-page">
    <ion-content>
      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <div v-show="showState == SHOW_GAME" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
        <TopLine :style="styleTopline" :title="topLineTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
        <GameReviewPanel ref="panel" :game="game" :loadingText="loadingText"
                         @word-list="panelWords" @string-to-speak="say" @explain="explainTourInitialize(null)" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  // Game Review for a game against the engine (Play the Engine), from the
  // game's end or Game History. The game comes from the server, or from this
  // device when standalone (localGame.js), with the score kept after each move.
  // The review itself (move list with scores, up to five issues under their
  // moves, Explore) is GameReviewPanel.vue, shared with Review Games; the
  // kept scores stand in for Lichess's analysis, and Stockfish fills any gap.
  // Piece-odds games start from their own position.
  //
  // Voice: the panel's words, and "command done" (back to where the review
  // was opened from), explain, mute, listen.

  import { IonPage, IonContent } from '@ionic/vue'
  import { ref, watch } from 'vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import TopLine from '@/components/TopLine.vue'
  import GameReviewPanel from '@/components/GameReviewPanel.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { doStartupCheck } from '@/composables/startupCheck.js'
  import { useGetData, generateErrorAlertText } from '@/composables/getData.js'
  import { localGetGame } from '@/composables/localGame.js'
  import { oddsTitle } from '@/composables/pieceOdds.js'
  import { evalsFromScoreText } from '@/composables/gameReview.js'
  import { buildStyleTopline, availableWidthHeight } from '@/composables/screenSize'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'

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

  // "<game id>,<screen to go back to>"
  const [gameId, whoSent] = connectionStore.getReviewGameId.split(",")

  const SHOW_GAME = 0, SHOW_EXPLAINTOUR = 1
  const showState = ref(SHOW_GAME)
  const topLineTitle = ref(translatePhrase("Game Review"))
  const game = ref(null)
  const loadingText = ref(translatePhrase("Getting the whole game..."))
  const panel = ref(null)

  const SCREEN_WORDS = " explain done ignore mute listen"
  function panelWords(words) {
    if (showState.value == SHOW_GAME)
      emit("word-list", words + SCREEN_WORDS)
  }
  emit("word-list", "command" + SCREEN_WORDS)

  // Quiet (App.vue QUIET_SCREENS): the review is read, not spoken; the
  // screen still listens. The words stay here in case that changes.
  function say(text) {
    emit("string-to-speak", true, text, false)
  }

  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  function done() {
    if (panel.value)
      panel.value.stop()
    emit("where-next", whoSent)
  }

  function toplineClick(what) {
    if (what == "done") done()
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }

  // ---- Explain's tour (and errors, shown the same way)
  const explainTourWordsSpoken = ref("")
  const explainTourScreen = ref("")
  const explainTourWordsSpokenTrigger = ref(0)
  function explainTourInitialize(errorText) {
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = (errorText == null) ? "game_review" : ("ERROR:" + errorText)
    emit("word-list", connectionStore.getExplainTourWords)
  }
  function explainTourToolbarClick(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "done") {
      showState.value = SHOW_GAME
      if (panel.value)
        panel.value.show()            // the board comes back as it was, arrows too
    }
  }

  // ---- voice
  watch(() => props.wordsSaidTrigger, () => {
    const text = props.wordsSaid
    if (showState.value == SHOW_EXPLAINTOUR) {
      explainTourWordsSpoken.value = text
      explainTourWordsSpokenTrigger.value++
      return
    }
    if (panel.value && panel.value.handleWords(text))
      return
    const words = text.toLowerCase().split(" ").filter((w) => w != "")
    const at = words.indexOf("command")
    if (at < 0)
      return
    const said = words.slice(at + 1)
    if (said.includes("ignore")) return
    if (said.includes("mute")) setMuted(true)
    else if (said.includes("listen")) setMuted(false)
    else if (said.includes("explain")) explainTourInitialize(null)
    else if (said.includes("done")) done()
  })

  // ---- the game
  const STANDARD_START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
  function processJsonResponse(json) {
    if (json.hasOwnProperty('error')) {
      explainTourInitialize(generateErrorAlertText(json))
      return
    }
    // standalone games can start with piece odds
    const title = oddsTitle(json["odds"])
    if (title != "")
      topLineTitle.value = translatePhrase("Game Review") + " - " + translateEnglishWords(title)
    const sans = (json["sans"] || "").split(",").filter((s) => s != "")
    const scores = (json["scores"] || "").split(",")
    game.value = {
      sans,
      startFen : json["start_fen"] && json["start_fen"] != STANDARD_START ? json["start_fen"] : null,
      evals : evalsFromScoreText(sans.map((s, i) => scores[i])),
      mine : Math.floor(json["white"]) == 1 ? "w" : "b",
      evalsNote : translatePhrase("Using the scores kept with the game."),
    }
  }

  function getGame(id) {
    const formData = { id }
    if (connectionStore.getUseServer)
      useGetData("get39_blind_game.php", formData, processJsonResponse)
    else     // standalone: the games kept on this device
      setTimeout(() => localGetGame(formData, processJsonResponse), 0)
  }

  // ---- layout (the panel lays out the rest)
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  watch(() => windowSizeStore.getWindowSize, () => { styleTopline.value = buildStyleTopline(availableWidthHeight()) })

  doStartupCheck(false, () => getGame(gameId))
</script>
