<template>
  <ion-page id="repertoire-export-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <div v-show="showState == SHOW_LIST" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
        <TopLine :style="styleTopline" :title="title" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
        <div :style="styleMiddle">
          <div class="ex-status" aria-live="polite">{{ status }}</div>
          <ag-grid-vue :class="isDark ? 'ag-theme-alpine-dark' : 'ag-theme-alpine'" class="ex-grid"
                       :columnDefs="columnDefs" :rowData="rowData" :getRowId="(p) => p.data.id"
                       :suppressCellFocus="true" :overlayNoRowsTemplate="noRowsText"
                       @grid-ready="gridReady" @row-clicked="(e) => toggle(e.data.id)" />
        </div>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  // Repertoire export, as ChessVis's: the repertoires in a table, as in the
  // manager, with Export ticks (kept with each repertoire, as ChessVis's
  // do_export), and Download: one PGN file of the ticked ones
  // (repertoireExport.js). Select-All and Clear tick or untick them all.
  //
  // Voice: "command three" ticks or unticks the third; "command download",
  // "command select all", "command clear", "command explain", "command done".

  import { IonPage, IonContent } from '@ionic/vue'
  import { ref, watch } from 'vue'
  import { AgGridVue } from 'ag-grid-vue3'
  import 'ag-grid-community/styles/ag-grid.css'
  import 'ag-grid-community/styles/ag-theme-alpine.css'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { numbersFromWords } from '@/composables/numberWords.js'
  import { buildStyleToolbar, buildStyleTopline, buildStyleMiddle, availableWidthHeight } from '@/composables/screenSize'
  import { bandRange } from '@/composables/explorerData.js'
  import { loadRepertoires, storeRepertoire, gamesInText } from '@/composables/repertoireData.js'
  import { repertoiresPgn, downloadPgn, exportFileName } from '@/composables/repertoireExport.js'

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

  const SHOW_LIST = 0, SHOW_EXPLAINTOUR = 1
  const showState = ref(SHOW_LIST)
  const title = translatePhrase("Select For Export")
  const noRowsText = "<span>" + translatePhrase("No repertoires yet. Tap Add to make one.") + "</span>"
  const status = ref("")

  // ticked unless unticked (a new repertoire is in the export)
  const isTicked = (r) => r.export !== false

  const colorText = (c) => translateEnglishWords(c == "w" ? "White" : "Black")
  function dateText(ms) {
    const d = new Date(ms), two = (n) => String(n).padStart(2, "0")
    return d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate()) + " " + two(d.getHours()) + ":" + two(d.getMinutes())
  }

  const rowData = ref([])
  var columnApi = null

  function exportBox(params) {
    const box = document.createElement("input")
    box.type = "checkbox"
    box.checked = isTicked(params.data)
    box.setAttribute("aria-label", translateEnglishWords("Export") + ": " + params.data.name)
    box.addEventListener("click", (e) => {
      e.stopPropagation()
      toggle(params.data.id)
    })
    return box
  }

  const columnDefs = [
    { headerName : "#", colId : "number", valueGetter : (p) => p.node.rowIndex + 1, width : 55 },
    { headerName : translateEnglishWords("Export"), colId : "export", valueGetter : (p) => isTicked(p.data), cellRenderer : exportBox, width : 85 },
    { headerName : translateEnglishWords("Color"), field : "color", valueFormatter : (p) => colorText(p.value), width : 90 },
    { headerName : translateEnglishWords("Name"), field : "name", flex : 1, minWidth : 110 },
    { headerName : translateEnglishWords("Rating"), colId : "rating", valueGetter : (p) => bandRange(p.data.band, p.data.bandTo), width : 115 },
    { headerName : translatePhrase("Percent Target"), field : "percent",
      valueFormatter : (p) => p.value + "% (" + translatePhrase("1 game in") + " " + gamesInText(p.value) + ")", width : 190 },
    { headerName : translatePhrase("Last Update"), field : "updated", valueFormatter : (p) => dateText(p.value), width : 160 },
  ]

  function refresh() {
    rowData.value = loadRepertoires()
    setToolbar()
  }

  function gridReady(params) {
    columnApi = params.columnApi
    fitColumns()
  }

  function fitColumns() {
    if (!columnApi)
      return
    const width = availableWidthHeight().width
    const phone = width < 600
    columnApi.setColumnVisible("updated", width >= 900)
    columnApi.setColumnVisible("percent", !phone)
    columnApi.setColumnWidth("number", phone ? 42 : 55)
    columnApi.setColumnWidth("export", phone ? 66 : 85)
    columnApi.setColumnWidth("color", phone ? 72 : 90)
    columnApi.setColumnWidth("rating", phone ? 92 : 115)
  }

  // a tick doesn't change the repertoire's Last Update
  function setTick(r, ticked) {
    storeRepertoire(r.id, { ...r, export : ticked })
  }

  function toggle(id) {
    const r = rowData.value.find((x) => x.id == id)
    if (!r)
      return
    setTick(r, !isTicked(r))
    status.value = ""
    refresh()
    say(r.name + ": " + translateEnglishWords(isTicked(r) ? "Unticked" : "Ticked"))
  }

  function setAll(ticked) {
    for (const r of rowData.value)
      if (isTicked(r) != ticked)
        setTick(r, ticked)
    status.value = ""
    refresh()
    say(translatePhrase(ticked ? "All ticked." : "All unticked."))
  }

  function download() {
    const ticked = rowData.value.filter(isTicked)
    const text = repertoiresPgn(ticked)
    if (text == "") {
      status.value = translatePhrase("Nothing to download: tick a repertoire with moves.")
      say(status.value)
      return
    }
    downloadPgn(text)
    const games = text.split("[Event ").length - 1
    status.value = translatePhrase("Downloaded") + ": " + exportFileName() + " (" + games + " " +
                   translateEnglishWords(games == 1 ? "repertoire" : "repertoires") + ")"
    say(status.value)
  }

  // ---- toolbar: Download, Select-All, Clear, Explain
  const T_DOWNLOAD = 0, T_ALL = 1, T_CLEAR = 2, T_EXPLAIN = 3
  const toolbarElements = ref([])
  const toolbarTrigger = ref(0)
  function setToolbar() {
    const any = rowData.value.some(isTicked)
    toolbarElements.value = [
      { index : T_DOWNLOAD, label : translateEnglishWords("Download"), disabled : !any },
      { index : T_ALL, label : translatePhrase("Select-All"), disabled : rowData.value.length == 0 },
      { index : T_CLEAR, label : translateEnglishWords("Clear"), disabled : !any },
      { index : T_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false },
    ]
    toolbarTrigger.value++
  }

  function toolbarClick(i) {
    if (i == T_DOWNLOAD) download()
    else if (i == T_ALL) setAll(true)
    else if (i == T_CLEAR) setAll(false)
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
    explainTourScreen.value = "repertoire_export"
    emit("word-list", connectionStore.getExplainTourWords)
  }

  function explainTourToolbarClick(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "done") {
      showState.value = SHOW_LIST
      emit("word-list", WORDS)
    }
  }

  // ---- voice
  const WORDS = "command scroll up down download select all clear explain done mute listen " +
                "one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen " +
                "sixteen seventeen eighteen nineteen twenty thirty"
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
    const [n] = numbersFromWords(said)
    if (has("download")) download()
    else if (has("select") || has("all")) setAll(true)
    else if (has("clear")) setAll(false)
    else if (has("explain")) explainTourInitialize()
    else if (has("done")) emit("where-next", "/openingsmenu")
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
    else if (n >= 1 && n <= rowData.value.length) toggle(rowData.value[n - 1].id)
  })

  // ---- layout
  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))
  watch(() => windowSizeStore.getWindowSize, () => {
    styleToolbar.value = buildStyleToolbar(availableWidthHeight())
    styleTopline.value = buildStyleTopline(availableWidthHeight())
    styleMiddle.value = buildStyleMiddle(availableWidthHeight())
    fitColumns()
  })

  refresh()
</script>

<style scoped>
.ex-status { min-height: 1.4em; padding: 2px 8px; font-size: 0.9em; }
.ex-grid { width: 100%; height: calc(100% - 1.6em); --ag-cell-horizontal-padding: 8px; }
</style>
