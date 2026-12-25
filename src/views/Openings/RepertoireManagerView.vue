<template>
  <ion-page id="repertoires-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <!-- a repertoire's settings: the list of them, then one setting's choices -->
      <div v-if="showState == SHOW_MULTIPLE_OPTIONS">
        <MultiOptions :displayArray="multipleOptionsArray"
                      :wordsSpoken="optionsWordsSpoken" :wordsSpokenTrigger="optionsWordsSpokenTrigger"
                      @item-selected="optionSelected" @toolbar-click="optionsToolbarClick" />
      </div>

      <div v-if="showState == SHOW_SINGLE_OPTION">
        <SingleOption :displayArray="singleOptionArray" :descriptionHeading="singleOptionHeading"
                      :initialSelected="singleOptionSelected"
                      :wordsSpoken="optionsWordsSpoken" :wordsSpokenTrigger="optionsWordsSpokenTrigger"
                      @item-selected="singleOptionClick" @toolbar-click="singleOptionToolbarClick" />
      </div>

      <div v-if="showState == SHOW_BAND_PICKER">
        <RatingBandPicker :band="editing.band" :bandTo="editing.bandTo"
                          :wordsSpoken="optionsWordsSpoken" :wordsSpokenTrigger="optionsWordsSpokenTrigger"
                          @change="(band, bandTo) => change({ band, bandTo })" @toolbar-click="bandPickerToolbarClick"
                          @word-list="(list) => emit('word-list', list)" @string-to-speak="(a, text) => say(text)" />
      </div>

      <!-- the name: typed; it starts selected, so the first key replaces it -->
      <div v-if="showState == SHOW_NAME" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
        <TopLine :style="styleTopline" :title="nameTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="nameTopline"/>
        <div :style="styleMiddle" class="rp-name">
          <input ref="nameInput" class="rp-name-input" type="text" maxlength="60" v-model="nameText"
                 :aria-label="nameTitle" @keyup.enter="nameDone" />
          <p class="rp-note">{{ nameNote }}</p>
        </div>
        <ToolBar :style="styleToolbar" :elements="nameToolbar" :trigger="toolbarTrigger" @toolbar-click="nameDone" />
      </div>

      <div v-show="showState == SHOW_LIST" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
        <TopLine :style="styleTopline" :title="listTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
        <div :style="styleMiddle">
          <div class="rp-status" aria-live="polite">{{ status }}</div>
          <ag-grid-vue :class="isDark ? 'ag-theme-alpine-dark' : 'ag-theme-alpine'" class="rp-grid"
                       :columnDefs="columnDefs" :rowData="rowData" :getRowId="(p) => p.data.id"
                       rowSelection="single" :suppressCellFocus="true" :defaultColDef="defaultColDef"
                       :overlayNoRowsTemplate="noRowsText" @grid-ready="gridReady" @row-clicked="rowClicked"
                       @sort-changed="sortChanged" />
        </div>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  // The repertoire manager, as ChessVis's: the user's repertoires in a table
  // (Drill, Color, Name, Rating, Percent Target, Lock, Last Used, Last Update),
  // sorted by tapping a column's heading (again: the other way, then as they
  // were); the sort is kept on this device. Last Used is when it was last
  // opened in Build, the Tree Viewer or Practice, or drilled. # and "command
  // three" go by the rows as shown. And Add,
  // Edit, Copy, Delete (asked first). A repertoire's settings (Edit, and after
  // Add) are a two-level list, as elsewhere: Name (typed), Color, Rating Band
  // (bands next to each other, as in the explorer), Percent Target; Drill and
  // Lock are ticked in the table. A locked repertoire can't be edited or
  // deleted until it's unlocked; it can be copied.
  //
  // Voice: "command three" picks the third repertoire; "command drill three"
  // and "command lock three" tick or untick; "command add", "command edit",
  // "command copy", "command delete" (with a number, or the one picked).
  // The highlighted repertoire is the current one: the builder and Practice
  // (Openings and Repertoires) work on it.

  import { IonPage, IonContent } from '@ionic/vue'
  import { ref, watch, nextTick } from 'vue'
  import { AgGridVue } from 'ag-grid-vue3'
  import 'ag-grid-community/styles/ag-grid.css'
  import 'ag-grid-community/styles/ag-theme-alpine.css'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import MultiOptions from '@/components/MultiOptions.vue'
  import SingleOption from '@/components/SingleOption.vue'
  import RatingBandPicker from '@/components/RatingBandPicker.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { numbersFromWords } from '@/composables/numberWords.js'
  import { buildWordListFromChoiceList } from '@/composables/wordlistSupport.js'
  import { buildStyleToolbar, buildStyleTopline, buildStyleMiddle, availableWidthHeight } from '@/composables/screenSize'
  import { BANDS } from '@/composables/explorerData.js'
  import { bandText } from '@/composables/bandText.js'
  import { loadExplorerSettings } from '@/composables/explorerSettings.js'
  import { loadRepertoires, saveRepertoire, newRepertoire, copyRepertoire, deleteRepertoire,
           defaultName, PERCENT_TARGETS, gamesInText, setCurrent, currentId, loadMoves } from '@/composables/repertoireData.js'
  import { forgetSchedule } from '@/composables/drillData.js'
import { storage } from '@/composables/profileStorage.js'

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

  const SHOW_LIST = 0, SHOW_EXPLAINTOUR = 1, SHOW_MULTIPLE_OPTIONS = 2, SHOW_SINGLE_OPTION = 3,
        SHOW_BAND_PICKER = 4, SHOW_NAME = 5
  const showState = ref(SHOW_LIST)

  const listTitle = translateEnglishWords("Repertoires")
  const nameTitle = translateEnglishWords("Name")
  const nameNote = translatePhrase("Type a name, then Done.")
  const noRowsText = "<span>" + translatePhrase("No repertoires yet. Tap Add to make one.") + "</span>"
  const status = ref("")

  // ---- labels
  const colorText = (c) => translateEnglishWords(c == "w" ? "White" : "Black")
  const yesNo = (b) => translateEnglishWords(b ? "Yes" : "No")
  const ratingText = (r) => bandText(r.band, r.bandTo)
  const percentText = (p) => p + "% (" + translatePhrase("1 game in") + " " + gamesInText(p) + ")"
  const bandsText = (r) => {
    const first = translatePhrase(BANDS[r.band].name), last = translatePhrase(BANDS[r.bandTo].name)
    return (r.band == r.bandTo ? first : first + " - " + last) + " (" + ratingText(r) + ")"
  }
  function dateText(ms) {
    const d = new Date(ms), two = (n) => String(n).padStart(2, "0")
    return d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate()) + " " + two(d.getHours()) + ":" + two(d.getMinutes())
  }

  // ---- the table
  const rowData = ref([])
  var gridApi = null
  var columnApi = null
  // the highlighted row is the current repertoire (repertoireData.js), which
  // the builder and Practice work on; it's kept, and comes back highlighted
  const selectedId = ref(currentId() || null)
  watch(selectedId, (id) => { if (id != currentId()) setCurrent(id) })
  const selected = () => rowData.value.find((r) => r.id == selectedId.value) || null

  function checkboxCell(field, label) {
    return (params) => {
      const box = document.createElement("input")
      box.type = "checkbox"
      box.checked = !!params.value
      box.setAttribute("aria-label", label + ": " + params.data.name)
      box.addEventListener("click", (e) => {
        e.stopPropagation()
        toggleField(params.data.id, field)
      })
      return box
    }
  }

  // every column sorts, but #, which numbers the rows as shown
  const defaultColDef = { sortable : true }
  const byText = (a, b) => String(a || "").localeCompare(String(b || ""), undefined, { sensitivity : "base" })
  const byTime = (a, b) => (a || 0) - (b || 0)
  const columnDefs = [
    { headerName : "#", colId : "number", valueGetter : (p) => p.node.rowIndex + 1, width : 55, sortable : false },
    { headerName : translateEnglishWords("Drill"), field : "drill", cellRenderer : checkboxCell("drill", translateEnglishWords("Drill")), width : 75 },
    { headerName : translateEnglishWords("Color"), field : "color", valueFormatter : (p) => colorText(p.value), width : 90 },
    { headerName : translateEnglishWords("Name"), field : "name", flex : 1, minWidth : 110, comparator : byText },
    { headerName : translateEnglishWords("Rating"), colId : "rating", valueGetter : (p) => ratingText(p.data), width : 115,
      comparator : (a, b, nodeA, nodeB) => (nodeA.data.band - nodeB.data.band) || (nodeA.data.bandTo - nodeB.data.bandTo) },
    { headerName : translatePhrase("Percent Target"), field : "percent", valueFormatter : (p) => percentText(p.value), width : 190 },
    { headerName : translateEnglishWords("Lock"), field : "locked", cellRenderer : checkboxCell("locked", translateEnglishWords("Lock")), width : 75 },
    { headerName : translatePhrase("Last Used"), field : "used", valueFormatter : (p) => p.value ? dateText(p.value) : "", width : 160,
      comparator : byTime, sortingOrder : ["desc", "asc", null] },
    { headerName : translatePhrase("Last Update"), field : "updated", valueFormatter : (p) => dateText(p.value), width : 160,
      comparator : byTime, sortingOrder : ["desc", "asc", null] },
  ]

  // the sort chosen, kept on this device: [{ colId, sort }]
  const SORT_KEY = "repertoireManagerSort"
  function sortChanged() {
    if (!columnApi)
      return
    const sort = columnApi.getColumnState().filter((c) => c.sort).map((c) => ({ colId : c.colId, sort : c.sort }))
    try { storage.setItem(SORT_KEY, JSON.stringify(sort)) } catch (e) {}
    gridApi.refreshCells({ force : true })        // the # column follows the new order
  }
  function restoreSort() {
    let sort = []
    try { sort = JSON.parse(storage.getItem(SORT_KEY)) || [] } catch (e) {}
    if (sort.length)
      columnApi.applyColumnState({ state : sort, defaultState : { sort : null } })
  }

  // the rows as shown (sorted), for # and the numbers said
  function shownRows() {
    if (!gridApi)
      return rowData.value
    const rows = []
    gridApi.forEachNodeAfterFilterAndSort((node) => rows.push(node.data))
    return rows
  }

  function refresh() {
    rowData.value = loadRepertoires()
    if (selectedId.value && !selected())
      selectedId.value = null
    setToolbar()
    nextTick(markSelected)
  }

  function markSelected() {
    if (!gridApi)
      return
    gridApi.forEachNode((node) => node.setSelected(node.data.id == selectedId.value))
    gridApi.refreshCells({ force : true })        // the # column after a row comes or goes
  }

  function gridReady(params) {
    gridApi = params.api
    columnApi = params.columnApi
    restoreSort()
    fitColumns()
    markSelected()
  }

  // a narrow screen leaves out Last Update, then Last Used, then (a phone) Percent Target and
  // Lock, and narrows the rest so the name fits
  function fitColumns() {
    if (!columnApi)
      return
    const width = availableWidthHeight().width
    const phone = width < 600
    columnApi.setColumnVisible("used", width >= 800)
    columnApi.setColumnVisible("updated", width >= 1000)
    columnApi.setColumnVisible("locked", !phone)
    columnApi.setColumnVisible("percent", !phone)
    columnApi.setColumnWidth("number", phone ? 42 : 55)
    columnApi.setColumnWidth("drill", phone ? 58 : 75)
    columnApi.setColumnWidth("color", phone ? 72 : 90)
    columnApi.setColumnWidth("rating", phone ? 92 : 115)
  }

  function rowClicked(event) {
    pick(event.data.id)
  }

  function pick(id) {
    selectedId.value = id
    setToolbar()
    markSelected()
    const r = selected()
    if (r) {
      const n = shownRows().findIndex((x) => x.id == r.id) + 1
      say(n + ", " + r.name + ", " + colorText(r.color) + (r.locked ? ", " + translateEnglishWords("locked") : ""))
    }
  }

  function toggleField(id, field) {
    const r = rowData.value.find((x) => x.id == id)
    if (!r)
      return
    saveRepertoire({ ...r, [field] : !r[field] })
    refresh()
    say(r.name + ": " + translateEnglishWords(field == "drill" ? "Drill" : "Lock") + " " + yesNo(!r[field]))
  }

  // ---- toolbar: Add, Edit, Copy, Delete (asked first), Explain (the builder and
  // Practice are in the Openings menu, on the highlighted one)
  const T_ADD = 0, T_DELETE = 1, T_EDIT = 2, T_COPY = 3, T_EXPLAIN = 4
  const toolbarElements = ref([])
  const toolbarTrigger = ref(0)
  const nameToolbar = [{ index : 0, label : translateEnglishWords("Done"), disabled : false }]

  function setToolbar() {
    const r = selected()
    toolbarElements.value = [
      { index : T_ADD, label : translateEnglishWords("Add"), disabled : false },
      { index : T_EDIT, label : translateEnglishWords("Edit"), disabled : !r },
      { index : T_COPY, label : translateEnglishWords("Copy"), disabled : !r },
      { index : T_DELETE, label : translateEnglishWords("Delete"), disabled : !r || r.locked },
      { index : T_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false },
    ]
    toolbarTrigger.value++
  }

  function toolbarClick(i) {
    status.value = ""
    if (i == T_ADD) add()
    else if (i == T_EDIT) edit()
    else if (i == T_COPY) copy()
    else if (i == T_DELETE) confirmDelete()
    else if (i == T_EXPLAIN) explainTourInitialize("repertoire_manager")
  }

  // a new one: White, the explorer's rating bands, 1%; its name next
  function add() {
    const explorer = loadExplorerSettings()
    const r = newRepertoire(explorer.band, explorer.bandTo)
    selectedId.value = r.id
    refresh()
    editing = r
    openName()
  }

  function copy() {
    const r = selected()
    if (!r)
      return
    const c = copyRepertoire(r)
    selectedId.value = c.id
    refresh()
    editing = c
    openName()
  }

  function edit() {
    const r = selected()
    if (!r)
      return
    // locked: nothing to edit (Drill and Lock are ticked in the table)
    if (r.locked) {
      status.value = translatePhrase("Locked: untick Lock to change it.")
      return
    }
    editing = r
    openOptions()
  }

  // ---- delete: asked first, as Yes / No
  var asking = null            // "delete", or null for a setting's choices
  var deleteFromOptions = false   // asked from Edit's list (No goes back there), or by voice from the table

  function confirmDelete(fromOptions = false) {
    deleteFromOptions = fromOptions
    const r = selected()
    if (!r)
      return
    if (r.locked) {
      status.value = translatePhrase("Locked: untick Lock to change it.")
      return
    }
    asking = "delete"
    singleOptionHeading.value = translateEnglishWords("Delete") + " '" + r.name + "' ?"
    singleOptionArray.value = [{ index : 0, name : yesNo(true), id : "yes", words : "yes", radio : "yes" },
                               { index : 1, name : yesNo(false), id : "no", words : "no", radio : "no" }]
    singleOptionSelected.value = ""
    showState.value = SHOW_SINGLE_OPTION
    emit("word-list", buildWordListFromChoiceList(["yes", "no"]))
    say(singleOptionHeading.value)
  }

  // ---- a repertoire's settings
  var editing = null
  const OPTIONS = [
    { key : "name", heading : "Name", words : "name" },
    { key : "color", heading : "Color", words : "color" },
    { key : "band", heading : "Rating Band", words : "rating band" },
    { key : "percent", heading : "Percent Target", words : "percent target" },
    // (Drill and Lock are ticked in the table; Delete is on the toolbar)
  ]
  const multipleOptionsArray = ref([])
  const optionsWordsSpoken = ref("")
  const optionsWordsSpokenTrigger = ref(0)
  const singleOptionArray = ref([])
  const singleOptionHeading = ref("")
  const singleOptionSelected = ref("")
  var singleOptionKey = null

  function shownOptions() {
    return OPTIONS
  }

  // "12 moves" under Delete
  function moveCount(id) {
    return Object.values(loadMoves(id)).reduce((n, list) => n + list.length, 0)
  }

  function optionValue(key) {
    const r = editing
    if (key == "name") return r.name
    if (key == "color") return colorText(r.color)
    if (key == "band") return bandsText(r)
    if (key == "percent") return percentText(r.percent)
    if (key == "drill") return yesNo(r.drill)
    if (key == "delete") return moveCount(r.id) + " " + translateEnglishWords("moves")
    return r.locked ? yesNo(true) + " - " + translatePhrase("Locked: untick Lock to change it.") : yesNo(false)
  }

  function openOptions() {
    const shown = shownOptions()
    multipleOptionsArray.value = shown.map((o, i) => ({
      index : i, heading : translatePhrase(o.heading), headingWords : o.words, varname : o.key,
      display : [], displayWords : [], values : [], current : "", currentString : optionValue(o.key)
    }))
    showState.value = SHOW_MULTIPLE_OPTIONS
    emit("word-list", buildWordListFromChoiceList(shown.map((o) => o.words)))
  }

  function change(fields) {
    editing = { ...editing, ...fields }
    saveRepertoire(editing)
    refresh()
  }

  // a default name ("White 2") follows the colour
  const isDefaultName = (name) => /^(White|Black) \d+$/.test(name)

  function optionSelected(i) {
    const key = shownOptions()[i].key
    if (key == "name") { openName(); return }
    if (key == "delete") { confirmDelete(true); return }
    if (key == "band") { showState.value = SHOW_BAND_PICKER; return }
    if (key == "drill" || key == "locked") {          // Yes / No: a tap changes it
      change({ [key] : !editing[key] })
      openOptions()
      return
    }
    asking = null
    singleOptionKey = key
    const choices = (key == "color")
      ? [{ name : colorText("w"), words : "white", value : "w" }, { name : colorText("b"), words : "black", value : "b" }]
      : PERCENT_TARGETS.map((p) => ({ name : percentText(p), words : PERCENT_WORDS[p], value : "" + p }))
    singleOptionHeading.value = translatePhrase(OPTIONS.find((o) => o.key == key).heading)
    singleOptionArray.value = choices.map((c, j) => ({ index : j, name : c.name, id : c.value, words : c.words, radio : c.value }))
    singleOptionSelected.value = key == "color" ? editing.color : "" + editing.percent
    showState.value = SHOW_SINGLE_OPTION
    emit("word-list", buildWordListFromChoiceList(choices.map((c) => c.words)))
  }
  const PERCENT_WORDS = { 0.1 : "thousand", 0.5 : "two hundred", 1 : "one hundred", 2 : "fifty", 5 : "twenty" }

  function singleOptionClick(j) {
    const value = singleOptionArray.value[j].radio
    singleOptionSelected.value = value
    if (asking == "delete") {
      asking = null
      if (value == "yes") {
        const r = selected()
        if (r && !r.locked) {
          deleteRepertoire(r.id)
          forgetSchedule(r.id)
          say(translateEnglishWords("Deleted") + ": " + r.name)
        }
        selectedId.value = null
        refresh()
        backToList()
      }
      else if (deleteFromOptions) openOptions()
      else backToList()
      return
    }
    if (singleOptionKey == "color") {
      const fields = { color : value }
      if (isDefaultName(editing.name) && value != editing.color)
        fields.name = defaultName(value, loadRepertoires().filter((r) => r.id != editing.id))
      change(fields)
    }
    else
      change({ percent : parseFloat(value) })
  }

  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  function optionsToolbarClick(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "explain") explainTourInitialize("options_multiple")
    else if (what == "done") backToList()
  }

  function singleOptionToolbarClick(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "explain") explainTourInitialize("options_single")
    else if (what == "done") {
      if (asking == "delete") { asking = null; deleteFromOptions ? openOptions() : backToList() }
      else openOptions()
    }
  }

  function bandPickerToolbarClick(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "explain") explainTourInitialize("repertoire_manager")
    else if (what == "done") openOptions()
  }

  // ---- the name
  const nameText = ref("")
  const nameInput = ref(null)

  function openName() {
    nameText.value = editing.name
    showState.value = SHOW_NAME
    emit("word-list", "command done")
    nextTick(() => {
      if (nameInput.value) {
        nameInput.value.focus()
        nameInput.value.select()          // the first key replaces it
      }
    })
  }

  function nameDone() {
    const name = nameText.value.trim()
    if (name != "" && name != editing.name)
      change({ name })
    openOptions()
  }

  function nameTopline(what) {
    if (what == "done") nameDone()
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }

  function backToList() {
    showState.value = SHOW_LIST
    emit("word-list", WORDS)
    refresh()
  }

  // ---- top line, explain, voice
  function toplineClick(what) {
    if (what == "done") emit("where-next", "/openingsmenu")
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }

  const explainTourWordsSpoken = ref("")
  const explainTourScreen = ref("")
  const explainTourWordsSpokenTrigger = ref(0)
  var explainFrom = SHOW_LIST

  function explainTourInitialize(screen) {
    explainFrom = showState.value
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = screen
    emit("word-list", connectionStore.getExplainTourWords)
  }

  function explainTourToolbarClick(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "done") {
      if (explainFrom == SHOW_LIST) backToList()
      else if (explainFrom == SHOW_BAND_PICKER) showState.value = SHOW_BAND_PICKER
      else if (explainFrom == SHOW_SINGLE_OPTION && asking == null) optionSelected(shownOptions().findIndex((o) => o.key == singleOptionKey))
      else openOptions()
    }
  }

  function say(text) {
    emit("string-to-speak", true, text)
  }

  const WORDS = "command scroll up down add edit copy delete drill lock explain done mute listen " +
                "one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen " +
                "sixteen seventeen eighteen nineteen twenty thirty"
  emit("word-list", WORDS)

  watch(() => props.wordsSaidTrigger, () => processWords(props.wordsSaid))

  function processWords(text) {
    if (showState.value == SHOW_EXPLAINTOUR) {
      explainTourWordsSpoken.value = text
      explainTourWordsSpokenTrigger.value++
      return
    }
    if (showState.value != SHOW_LIST) {
      if (showState.value == SHOW_NAME) {
        if (text.toLowerCase().split(" ").includes("done")) nameDone()
        return
      }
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
    const [n] = numbersFromWords(said)
    const rows = shownRows()
    const row = (n >= 1 && n <= rows.length) ? rows[n - 1] : null
    if (row && !has("drill") && !has("lock"))
      pick(row.id)
    status.value = ""
    if (has("add")) add()
    else if (has("drill") || has("lock")) {
      const target = row || selected()
      if (target)
        toggleField(target.id, has("drill") ? "drill" : "locked")
    }
    else if (has("edit")) edit()
    else if (has("copy")) copy()
    else if (has("delete")) { if (selected()) { editing = selected(); confirmDelete() } }
    else if (has("explain")) explainTourInitialize("repertoire_manager")
    else if (has("done")) emit("where-next", "/openingsmenu")
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
  }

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
.rp-status { min-height: 1.4em; padding: 2px 8px; font-size: 0.9em; }
.rp-grid { width: 100%; height: calc(100% - 1.6em); --ag-cell-horizontal-padding: 8px; }
.rp-name { padding: 16px; }
.rp-name-input { width: 100%; max-width: 500px; font-size: 1.3em; padding: 8px; }
.rp-note { opacity: 0.75; margin-top: 8px; }
</style>
