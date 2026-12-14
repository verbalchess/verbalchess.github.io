<template>
  <ion-page id="puzzlehistory-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <div v-if="showState == SHOW_MULTI_OPTIONS">
        <MultiOptions :displayArray="multipleOptionsArray"
                        :wordsSpoken="optionsWordsSpoken"
                        :wordsSpokenTrigger="optionsWordsSpokenTrigger"
                        @item-selected="multiOptionsClick"
                        @toolbar-click="multiOptionsToolbarClick" />
      </div>
      <div v-if="showState == SHOW_SINGLE_OPTION">
        <SingleOption :displayArray="singleOptionArray"
                        :descriptionHeading="singleOptionHeading"
                        :initialSelected="singleOptionSelected"
                        :wordsSpoken="optionsWordsSpoken"
                        :wordsSpokenTrigger="optionsWordsSpokenTrigger"
                        @item-selected="singleOptionClick"
                        @toolbar-click="singleOptionToolbarClick"/>
      </div>

      <div v-show="showState == SHOW_HISTORY">
        <TopLine :style="styleTopline" :title="topLineTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
        <div id="puzzle-history-list" :style="styleMiddle" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
          <div class="ph-summary" aria-live="polite">{{ summary }}</div>
          <!-- what tapping an entry did (Do over) -->
          <div v-if="notice" class="ph-notice" role="status">{{ notice }}</div>
          <div v-if="shown.length == 0" class="ph-empty">{{ emptyText }}</div>
          <button v-for="(entry, i) in shown" :key="entry.key" type="button" class="ph-entry"
                  :class="{ 'ph-queued' : isQueued(entry) }" :aria-pressed="isQueued(entry) ? 'true' : 'false'"
                  :aria-label="entryText(entry, i)" @click="toggleDoOver(entry)">
            <div class="ph-line1">
              <span>{{ i + 1 }} - {{ dateText(entry) }} · {{ categoriesText(entry) }}</span>
              <span :class="entry.solved ? 'ph-solved' : 'ph-missed'">{{ entry.solved ? "✓" : "✗" }}</span>
            </div>
            <div class="ph-line2">
              {{ ratingLabel }} {{ entry.rating }}<span v-if="entry.change"> ({{ entry.change > 0 ? "+" : "" }}{{ entry.change }})</span>
              · {{ puzzleLabel }} {{ entry.puzzleRating }} · {{ exerciseName(entry.exercise) }}
              <span v-if="entry.time"> · {{ timeWords(entry.time) }}</span>
              <span v-if="entry.visualize != null"> · {{ visualizeName(entry.visualize) }}</span>
              <span v-if="entry.doOver"> · {{ doneOverLabel }}</span>
              <span v-if="isQueued(entry)" class="ph-badge"> · ↻ {{ doOverLabel }}</span>
            </div>
          </button>
          <div v-if="shown.length < filtered.length" class="ph-more">
            <ion-button fill="outline" size="small" @click="showMore">{{ moreLabel }}</ion-button>
          </div>
        </div>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  // Puzzle History, from ChessVis: every puzzle tried on this device, newest
  // first, filtered with Options (time period, exercise, result). Download saves
  // it as a CSV file. Tapping an entry (or "command do over three") queues it to
  // be done over: it comes first next time, in whichever puzzle exercise.
  // Voice: "command read" reads five entries, "command more" the next five.

  import { IonPage, IonContent, IonButton } from '@ionic/vue'
  import { computed } from "@vue/reactivity"
  import { ref, watch } from 'vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import MultiOptions from '@/components/MultiOptions.vue'
  import SingleOption from '@/components/SingleOption.vue'
  import { buildWordListFromChoiceList } from '@/composables/wordlistSupport.js'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { doStartupCheck } from '@/composables/startupCheck.js'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { buildStyleToolbar, buildStyleTopline, buildStyleMiddle, availableWidthHeight, scrollElement } from '@/composables/screenSize'
  import { allHistory, loadDoOver, saveDoOver, timeLabel } from '@/composables/puzzleData.js'
  import { categoryName } from '@/composables/puzzleCategories.js'
  import { numbersFromWords, RATING_WORD_LIST } from '@/composables/numberWords.js'

  const emit = defineEmits(['where-next', 'word-list', 'mic-is-muted', 'string-to-speak'])
  const props = defineProps({
    wordsSaid : { type : String, default : "" },
    wordsSaidTrigger : { type : Number, default : 0 }
  })
  const wordsSaidTrigger = computed({ get() { return props.wordsSaidTrigger } })

  const connectionStore = useConnectionStore()
  const windowSizeStore = useWindowSizeStore()
  const isDark = ref(connectionStore.getDarkmode != "light")
  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted", microphoneIsMuted.value)

  const SHOW_HISTORY = 0, SHOW_EXPLAINTOUR = 1, SHOW_MULTI_OPTIONS = 2, SHOW_SINGLE_OPTION = 3
  const showState = ref(SHOW_HISTORY)
  const topLineTitle = ref(translatePhrase("Puzzle History"))
  const ratingLabel = translateEnglishWords("Rating")
  const puzzleLabel = translateEnglishWords("Puzzle")
  const doOverLabel = translatePhrase("Do over")
  const doneOverLabel = translatePhrase("Done over")
  const moreLabel = translatePhrase("Show more")
  const emptyText = translatePhrase("No puzzles yet.")
  // a stored time control ("15 + 5") in words: "15 seconds, 5 sec increment"
  const timeWords = (text) => {
    const m = /^(\d+)(?: \+ (\d+))?$/.exec(text || "")
    return m ? translateEnglishWords(timeLabel(Number(m[1]) * 100 + Number(m[2] || 0))) : text
  }

  const wordlistHistory = "command read more do over download options option explain done mute listen scroll up down " + RATING_WORD_LIST
  emit("word-list", wordlistHistory)

  // ---- the history and the filters
  const history = ref([])              // newest first
  const queued = ref(loadDoOver().map((p) => p.id))
  const PERIODS = [["today", "Today", 1], ["week", "Last 7 days", 7], ["month", "Last 30 days", 30],
                   ["year", "Last year", 365], ["lifetime", "Lifetime", 0]]
  const EXERCISE_NAMES = { all : "All puzzle types", puzzles : "Puzzles", timed : "Timed Puzzles", visualized : "Visualization Puzzles", timedvisualized : "Timed Visualization Puzzles", blindfold : "Blindfold Puzzles" }
  const visualizeName = (n) => translatePhrase("Visualize") + " " + (n == 0 ? translatePhrase("No Visualized Moves").toLowerCase()
        : n == 1 ? translatePhrase("Half Move").toLowerCase() : (n / 2) + " " + translatePhrase(n == 2 ? "Full Move" : "Full Moves").toLowerCase())
  const RESULTS = [["all", "All results"], ["solved", "Solved"], ["missed", "Not solved"]]
  const filters = ref({ period : "lifetime", exercise : "all", result : "all", speed : "all" })

  const exerciseName = (e) => translatePhrase(EXERCISE_NAMES[e] || e)
  const filtered = computed(() => {
    const f = filters.value
    const days = PERIODS.find((p) => p[0] == f.period)[2]
    const since = days ? startOfDay(Date.now()) - (days - 1) * 86400000 : 0
    return history.value.filter((h) => h.when >= since &&
      (f.exercise == "all" || h.exercise == f.exercise) &&
      (f.speed == "all" || h.time == f.speed) &&
      (f.result == "all" || (f.result == "solved") == !!h.solved))
  })
  const PAGE = 100
  const showing = ref(PAGE)
  const shown = computed(() => filtered.value.slice(0, showing.value))
  function showMore() { showing.value += PAGE }

  function startOfDay(ms) {
    const d = new Date(ms)
    d.setHours(0, 0, 0, 0)
    return d.getTime()
  }

  // "Lifetime, all puzzle types: 23 tried, 15 solved (65%)"
  const summary = computed(() => {
    const f = filters.value
    const list = filtered.value
    const solved = list.filter((h) => h.solved).length
    const period = translatePhrase(PERIODS.find((p) => p[0] == f.period)[1])
    let text = period + ", " + exerciseName(f.exercise).toLowerCase()
    if (f.result != "all")
      text += ", " + translatePhrase(RESULTS.find((r) => r[0] == f.result)[1]).toLowerCase()
    text += ": " + list.length + " " + translateEnglishWords("tried")
    if (f.result == "all" && list.length)
      text += ", " + solved + " " + translateEnglishWords("solved") + " (" + Math.round(solved * 100 / list.length) + "%)"
    if (queued.value.length)
      text += ". " + doOverLabel + ": " + queued.value.length
    return text
  })

  const pad = (n) => String(n).padStart(2, "0")
  function dateText(entry) {
    const d = new Date(entry.when)
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate())
  }
  const categoriesText = (entry) => (entry.category || "all").split(" ").map(categoryName).join(", ")
  const entryText = (entry, i) => (i + 1) + ". " + dateText(entry) + ", " + categoriesText(entry) + ", " +
        translatePhrase(entry.solved ? "Solved" : "Not solved") + ". " + ratingLabel + " " + entry.rating + ", " +
        puzzleLabel + " " + entry.puzzleRating + (entry.time ? ", " + timeWords(entry.time) : "") +
        (entry.visualize != null ? ", " + visualizeName(entry.visualize) : "") +
        (isQueued(entry) ? ". " + doOverLabel : "")

  // ---- do over
  const isQueued = (entry) => queued.value.includes(entry.id)
  // what the last tap did, shown under the summary
  const notice = ref("")

  function toggleDoOver(entry) {
    if (!entry.puzzle) {
      // an entry from before puzzles were kept with their history
      notice.value = translatePhrase("This puzzle is from before puzzles were kept in the history, so it can't be done over.")
      say(notice.value)
      return
    }
    let list = loadDoOver()
    if (list.some((p) => p.id == entry.id))
      list = list.filter((p) => p.id != entry.id)
    else
      list.push({ id : entry.id, rating : entry.puzzleRating, ...entry.puzzle })
    saveDoOver(list)
    queued.value = list.map((p) => p.id)
    notice.value = (isQueued(entry) ?
        translatePhrase("Added to Do over: it comes first the next time you start puzzles, or tap Do Over Now.") :
        translatePhrase("Taken off Do over.")) +
      " " + translatePhrase("Waiting") + ": " + list.length
    setToolbar()
    say(categoriesText(entry) + ", " + puzzleLabel + " " + entry.puzzleRating + ": " +
        (isQueued(entry) ? doOverLabel : translateEnglishWords("removed")))
  }

  // ---- download (CSV)
  function download() {
    const quote = (v) => '"' + String(v).replace(/"/g, '""') + '"'
    const rows = [["Date", "Time", "Exercise", "Puzzle", "Lichess", "Categories", "Solved", "Your rating", "Change",
                   "Puzzle rating", "Done over", "Time control", "Visualized half moves"].map(quote).join(",")]
    for (const h of filtered.value) {
      const d = new Date(h.when)
      rows.push([dateText(h), pad(d.getHours()) + ":" + pad(d.getMinutes()), h.exercise, h.id,
                 String(h.id).startsWith("chessvis-") ? "" : "https://lichess.org/training/" + h.id, categoriesText(h), h.solved ? "yes" : "no",
                 h.rating, h.change || 0, h.puzzleRating, h.doOver ? "yes" : "no", h.time || "", h.visualize != null ? h.visualize : ""].map(quote).join(","))
    }
    const blob = new Blob([rows.join("\r\n") + "\r\n"], { type : "text/csv" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = "verbalchess_puzzles_" + dateText({ when : Date.now() }) + ".csv"
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
    say(translatePhrase("Downloaded") + ": " + filtered.value.length + " " + translateEnglishWords("puzzles"), true)   // stays on (speech sheet)
  }

  // ---- toolbar: Download, Options, Explain
  const T_DOWNLOAD = 0, T_OPTIONS = 1, T_EXPLAIN = 2, T_DO_OVER_NOW = 3
  const toolbarElements = ref([])
  const toolbarTrigger = ref(0)
  function setToolbar() {
    toolbarElements.value = [
      { index : T_DOWNLOAD, label : translateEnglishWords("Download"), disabled : filtered.value.length == 0 },
      { index : T_OPTIONS, label : translateEnglishWords("Options"), disabled : false },
      { index : T_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false }]
    // the puzzles waiting to be done over, now (they come first in any puzzle exercise)
    if (queued.value.length > 0)
      toolbarElements.value.unshift({ index : T_DO_OVER_NOW, label : translatePhrase("Do Over Now") + " (" + queued.value.length + ")", disabled : false })
    toolbarTrigger.value++
  }
  watch(() => filtered.value.length, setToolbar)
  function toolbarClick(i) {
    if (i == T_DO_OVER_NOW) emit("where-next", "/puzzles/puzzles")
    else if (i == T_DOWNLOAD) download()
    else if (i == T_OPTIONS) showOptions()
    else explainTourInitialize("puzzle_history")
  }

  // ---- voice
  var readFrom = 0
  // a line the player asked for (Read, List, Time...): spoken even while this screen is quiet
  const sayAsked = (text) => say(text, true)
  function say(text, asked = false) {
    emit('string-to-speak', true, text, asked)
  }
  function readEntries(from) {
    const list = filtered.value
    if (list.length == 0) {
      sayAsked(summary.value)
      return
    }
    readFrom = from
    const part = list.slice(from, from + 5)
    if (part.length == 0) {
      sayAsked(translatePhrase("That is all."))
      return
    }
    if (from + 5 > showing.value)
      showing.value = from + 5
    sayAsked((from == 0 ? summary.value + ". " : "") + part.map((h, i) => entryText(h, from + i)).join(". ") + ".")
  }

  function processWords(text) {
    if (showState.value == SHOW_MULTI_OPTIONS || showState.value == SHOW_SINGLE_OPTION) {
      optionsWordsSpoken.value = text
      optionsWordsSpokenTrigger.value++
      return
    }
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
    if (has("explain")) explainTourInitialize("puzzle_history")
    else if (has("done")) emit("where-next", "/puzzlemenu")
    else if (has("mute")) setMuted(true)
    else if (has("scroll")) scrollElement("puzzle-history-list", has("up") ? "up" : "down")
    else if (has("listen")) setMuted(false)
    else if (has("download")) download()
    else if (has("options") || has("option")) showOptions()
    else if (has("do") && has("over")) {
      const [n] = numbersFromWords(said)
      if (n >= 1 && n <= filtered.value.length) toggleDoOver(filtered.value[n - 1])
    }
    else if (has("more")) readEntries(readFrom + 5)
    else if (has("read")) readEntries(0)
  }
  watch(wordsSaidTrigger, () => processWords(props.wordsSaid))

  function toplineClick(whatClicked) {
    if (whatClicked == "done") emit("where-next", "/puzzlemenu")
    else if (whatClicked == "microphone") setMuted(!microphoneIsMuted.value)
  }
  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  // ---- explanation pages
  const explainTourWordsSpoken = ref("")
  const explainTourWordsSpokenTrigger = ref(0)
  const explainTourScreen = ref("")
  var explainReturnTo = SHOW_HISTORY
  function explainTourInitialize(page) {
    if (showState.value == SHOW_HISTORY)
      explainReturnTo = SHOW_HISTORY
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = page
    emit("word-list", connectionStore.getExplainTourWords)
  }
  function explainTourToolbarClick(whatClicked) {
    if (whatClicked == "mute") setMuted(true)
    else if (whatClicked == "listen") setMuted(false)
    else if (whatClicked == "done") {
      if (explainReturnTo == SHOW_MULTI_OPTIONS) showOptions()
      else if (explainReturnTo == SHOW_SINGLE_OPTION) multiOptionsClick(singleOptionFor)
      else { showState.value = SHOW_HISTORY; emit("word-list", wordlistHistory) }
    }
  }

  // ---- Options: Time Period, Puzzle Type, Result
  const multipleOptionsArray = ref([])
  const singleOptionArray = ref([])
  const singleOptionHeading = ref("")
  const singleOptionSelected = ref("")
  const optionsWordsSpoken = ref("")
  const optionsWordsSpokenTrigger = ref(0)
  var singleOptionFor = 0
  const NUMBER_WORDS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"]

  function optionChoices() {
    const exercises = ["all", ...new Set(history.value.map((h) => h.exercise))]
    const rows = [
      { key : "period", heading : translatePhrase("Time Period"), headingWords : "time period",
        values : PERIODS.map((p) => p[0]), names : PERIODS.map((p) => translatePhrase(p[1])) },
      { key : "exercise", heading : translatePhrase("Puzzle Type"), headingWords : "puzzle type",
        values : exercises, names : exercises.map(exerciseName) },
      { key : "result", heading : translateEnglishWords("Result"), headingWords : "result",
        values : RESULTS.map((r) => r[0]), names : RESULTS.map((r) => translatePhrase(r[1])) },
    ]
    // Timed Speed, once there are timed puzzles in the history
    const speeds = [...new Set(history.value.filter((h) => h.time).map((h) => h.time))]
    if (speeds.length)
      rows.push({ key : "speed", heading : translatePhrase("Timed Speed"), headingWords : "timed speed",
                  values : ["all", ...speeds], names : [translatePhrase("All speeds"), ...speeds.map(timeWords)] })
    return rows.map((row, i) => ({ ...row, index : i,
      currentString : row.names[Math.max(0, row.values.indexOf(filters.value[row.key]))] }))
  }

  function showOptions() {
    multipleOptionsArray.value = optionChoices()
    emit("word-list", buildWordListFromChoiceList(multipleOptionsArray.value.map((o) => o.headingWords)))
    showState.value = SHOW_MULTI_OPTIONS
  }

  function multiOptionsClick(i) {
    singleOptionFor = i
    const option = optionChoices()[i]
    singleOptionHeading.value = option.heading
    // numbered, chosen by number as in the other lists
    singleOptionArray.value = option.values.map((value, j) => ({ index : j, name : (j + 1) + " - " + option.names[j],
        words : NUMBER_WORDS[j], id : value, radio : value }))
    singleOptionSelected.value = filters.value[option.key]
    emit("word-list", buildWordListFromChoiceList(singleOptionArray.value.map((o) => o.words)))
    showState.value = SHOW_SINGLE_OPTION
  }

  function singleOptionClick(j) {
    const option = optionChoices()[singleOptionFor]
    filters.value = { ...filters.value, [option.key] : option.values[j] }
    singleOptionSelected.value = option.values[j]
    showing.value = PAGE
  }

  function optionsToolbarClick(selected, page, returnTo) {
    if (selected == "mute") setMuted(true)
    else if (selected == "listen") setMuted(false)
    else if (selected == "explain") { explainReturnTo = returnTo; explainTourInitialize(page) }
  }
  function multiOptionsToolbarClick(selected) {
    if (selected == "done") {
      showState.value = SHOW_HISTORY
      emit("word-list", wordlistHistory)
      say(summary.value)
      return
    }
    optionsToolbarClick(selected, "options_multiple", SHOW_MULTI_OPTIONS)
  }
  function singleOptionToolbarClick(selected) {
    if (selected == "done") { showOptions(); return }
    optionsToolbarClick(selected, "options_single", SHOW_SINGLE_OPTION)
  }

  // ---- layout
  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref({ ...buildStyleMiddle(availableWidthHeight()), "overflow-y" : "auto" })
  watch(() => windowSizeStore.getWindowSize, () => {
    styleToolbar.value = buildStyleToolbar(availableWidthHeight())
    styleTopline.value = buildStyleTopline(availableWidthHeight())
    styleMiddle.value = { ...buildStyleMiddle(availableWidthHeight()), "overflow-y" : "auto" }
  })

  setToolbar()
  allHistory().then((list) => {
    history.value = list.map((h, i) => ({ ...h, key : i })).sort((a, b) => b.when - a.when)
    setToolbar()
  })
  doStartupCheck(false, () => {
    setTimeout(() => say(topLineTitle.value + ". " + summary.value + ". " + translatePhrase("Say command read to hear the puzzles.")), 300)
  })
</script>

<style scoped>
.ph-notice { margin: 6px 0 10px; padding: 8px 10px; border-left: 4px solid var(--ion-color-primary); font-weight: 600; }
.ph-summary { padding: 8px 12px; font-size: 15px; opacity: 0.9; }
.ph-empty { padding: 12px; opacity: 0.8; }
.ph-entry { display: block; width: 100%; text-align: left; background: none; border: none; color: inherit;
            border-bottom: 1px dotted rgba(128, 128, 128, 0.5); padding: 8px 12px; font: inherit; cursor: pointer; }
.ph-line1 { display: flex; justify-content: space-between; gap: 8px; font-size: 16px; }
.ph-line2 { font-size: 14px; opacity: 0.85; margin-top: 2px; }
.ph-solved { color: #2fb14f; font-weight: 700; }
.ph-missed { color: #e05252; font-weight: 700; }
.ph-queued { background: rgba(84, 112, 168, 0.25); }
.ph-badge { font-weight: 600; }
.ph-more { padding: 10px; text-align: center; }
</style>
