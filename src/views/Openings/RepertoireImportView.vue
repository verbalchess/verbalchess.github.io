<template>
  <ion-page id="repertoire-import-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <!-- any file: an iPhone or iPad greys out .pgn files when only .pgn is accepted
           (it doesn't know the type); one that isn't PGN is said so after reading -->
      <input ref="fileInput" type="file" multiple class="hidden-file" @change="filesChosen" />

      <!-- the holding area: what the files hold, by colour, to tick and import -->
      <div v-show="showState == SHOW_LIST" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
        <TopLine :style="styleTopline" :title="title" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
        <!-- a PGN file can also be dropped anywhere here, or PGN text pasted (Ctrl+V / ⌘V) -->
        <div :style="styleMiddle" class="im-middle" :class="{ 'im-dragging' : dragging }"
             @dragover.prevent="dragging = true" @dragleave="dragging = false" @drop.prevent="dropped">
          <div class="im-status" role="status" aria-live="polite">
            <div v-for="(line, i) in statusLines" :key="i">{{ line }}</div>
          </div>
          <div class="im-empty" v-if="entries.length == 0">
            <p>{{ emptyText }}</p>
            <p>{{ dropText }}</p>
          </div>
          <div class="im-paste">
            <button type="button" class="im-paste-button" @click="pasteClicked">{{ pasteLabel }}</button>
            <div v-if="pasteBoxOpen" class="im-paste-box">
              <label for="im-paste-text">{{ pasteHereText }}</label>
              <textarea id="im-paste-text" ref="pasteBox" v-model="pastedText" rows="6"></textarea>
              <button type="button" class="im-paste-button" @click="pasteBoxAdd">{{ addLabel }}</button>
            </div>
          </div>
          <template v-for="group in groups" :key="group.key">
            <h3 class="im-head" v-if="group.items.length">{{ group.title }}</h3>
            <div v-for="item in group.items" :key="item.entry.id" class="im-row"
                 :class="{ 'im-selected' : item.entry.id == selectedId }" @click="select(item.entry.id)">
              <input type="checkbox" :checked="item.entry.ticked" :aria-label="item.number + '. ' + importWord + ': ' + item.entry.name"
                     @click.stop="toggle(item.entry.id)" />
              <span class="im-num" aria-hidden="true">{{ item.number }}.</span>
              <!-- the name selects the row, for Color and Tree (a button, so a screen reader can reach it) -->
              <button type="button" class="im-name" :aria-pressed="item.entry.id == selectedId"
                      @click.stop="select(item.entry.id)">{{ item.entry.name }}</button>
              <span class="im-detail">{{ detail(item.entry) }}</span>
              <div class="im-note" v-if="item.entry.dropped">{{ droppedText(item.entry) }}</div>
            </div>
          </template>
        </div>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>

      <!-- one entry's moves as a tree, before importing it -->
      <div v-if="showState == SHOW_TREE" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
        <TopLine :style="styleTopline" :title="treeTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
        <div :style="styleMiddle" class="im-middle">
          <RepertoireTree :preview="treePreview" :showComments="true" :showInit="true" :startClosed="true" />
        </div>
        <ToolBar :style="styleToolbar" :elements="treeToolbar" :trigger="toolbarTrigger" @toolbar-click="treeToolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  // Import Repertoires: PGN files into repertoires (repertoireImport.js). Choose
  // File reads one or more files into a holding area, as ChessVis's legacy import:
  // the White repertoires, the Black ones, those whose colour couldn't be told
  // (to be set), and played games (a game collection, not ticked). Each row has
  // its number, a tick (ticked ones are imported), its name, how many moves and
  // how deep, and the moves of the player's own left out (one per position, as
  // the builder keeps). Tapping a row selects it, for Color (White / Black) and
  // Tree (its moves as a tree, before importing). Import makes each ticked one a
  // new repertoire, at the explorer's rating bands, and takes it off the list.
  //
  // A ChessVis legacy repertoire comes in this way: export it from ChessVis's
  // legacy repertoires, then choose the file here. Files can also be dragged
  // onto the screen, and PGN text pasted (Ctrl+V / ⌘V, or Paste PGN).
  //
  // Voice (numbered, as Export): "command three" selects the third row; said
  // again, with the third selected, it ticks or unticks it. "command white" /
  // "command black" sets the selected one's colour;
  // "command tree", "command import", "command explain", "command done".
  // Choosing a file needs a tap (browsers allow it only from one). Nothing is
  // spoken here: the status line is read by a screen reader (aria-live).

  import { IonPage, IonContent } from '@ionic/vue'
  import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import RepertoireTree from '@/components/RepertoireTree.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { numbersFromWords } from '@/composables/numberWords.js'
  import { buildStyleToolbar, buildStyleTopline, buildStyleMiddle, availableWidthHeight } from '@/composables/screenSize'
  import { loadExplorerSettings } from '@/composables/explorerSettings.js'
  import { readEntries, setColor, importEntry } from '@/composables/repertoireImport.js'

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

  const SHOW_LIST = 0, SHOW_EXPLAINTOUR = 1, SHOW_TREE = 2
  const showState = ref(SHOW_LIST)
  const phone = () => windowSizeStore.getWindowSize.width < 500
  const title = computed(() => phone() ? translateEnglishWords("Import") : translatePhrase("Import Repertoires"))
  const emptyText = translatePhrase("Choose a PGN file of repertoires: from ChessVis (its legacy repertoires' export), Lichess studies, Chessable or another program.")
  const importWord = translateEnglishWords("Import")
  const dropText = translatePhrase("You can also drag PGN files here, or paste PGN text.")
  const pasteLabel = translatePhrase("Paste PGN")
  const pasteHereText = translatePhrase("Paste the PGN text here:")
  const addLabel = translateEnglishWords("Add")
  const pastedName = translatePhrase("Pasted text")
  const statusLines = ref([])

  const entries = ref([])
  const selectedId = ref(null)
  const selected = () => entries.value.find((e) => e.id == selectedId.value) || null

  // the holding area's groups, numbered through, as the rows show
  const groups = computed(() => {
    const list = [
      { key : "w", title : translatePhrase("White Repertoires"), items : entries.value.filter((e) => !e.played && e.color == "w") },
      { key : "b", title : translatePhrase("Black Repertoires"), items : entries.value.filter((e) => !e.played && e.color == "b") },
      { key : "u", title : translatePhrase("Unknown Color - set White or Black"), items : entries.value.filter((e) => !e.played && !e.color) },
      { key : "p", title : translatePhrase("Played Games (only their first 12 moves come in)"),
        items : entries.value.filter((e) => e.played) },
    ]
    let n = 0
    return list.map((g) => ({ ...g, items : g.items.map((entry) => ({ entry, number : ++n })) }))
  })
  const ordered = () => groups.value.flatMap((g) => g.items.map((i) => i.entry))

  function detail(e) {
    const lines = e.played ? e.games + " " + translateEnglishWords("games") + ", " : ""
    const color = e.played && e.color ? translateEnglishWords(e.color == "w" ? "White" : "Black") + ", " : ""
    return "(" + color + lines + e.moves + " " + translateEnglishWords("moves") + ", " +
           translatePhrase("up to move") + " " + Math.ceil(e.plies / 2) + ")"
  }
  const droppedText = (e) => e.dropped + " " + translatePhrase("moves left out: one move of yours per position is kept, the main line's.")

  // ---- choosing files

  const fileInput = ref(null)
  function chooseFile() {
    fileInput.value.value = ""
    fileInput.value.click()
  }

  async function filesChosen() {
    await addFiles(Array.from(fileInput.value.files || []))
  }

  // a PGN file bigger than this is a whole database, not a repertoire
  const MAX_FILE_BYTES = 50 * 1024 * 1024

  // files (chosen or dropped) or pasted text: [{ name, text }] into the list
  async function addFiles(files) {
    if (!files.length)
      return
    const sources = []
    for (const file of files) {
      try {
        if (file.size > MAX_FILE_BYTES)
          throw new Error("too big")
        sources.push({ name : file.name, text : await file.text() })
      } catch (e) {
        sources.push({ name : file.name, text : "" })
      }
    }
    addSources(sources)
  }

  function addSources(sources) {
    const lines = []
    for (const source of sources) {
      let found
      try {
        found = readEntries(source.text, source.name.replace(/\.(pgn|txt)$/i, ""))
        if (found.entries.length == 0)
          throw new Error("no games")
      } catch (e) {
        console.warn("import: could not read", source.name, e)
        lines.push(source.name + ": " + translatePhrase("not a PGN file this can read."))
        continue
      }
      const repertoires = found.entries.filter((e) => !e.played).length
      let line = source.name + ": " + repertoires + " " + translateEnglishWords(repertoires == 1 ? "repertoire" : "repertoires")
      const played = found.entries.find((e) => e.played)
      if (played)
        line += ", " + played.games + " " + translatePhrase("played games")
      if (found.skipped)
        line += ". " + found.skipped + " " + translatePhrase("games start from another position and were left out")
      if (found.illegal)
        line += ". " + found.illegal + " " + translatePhrase("moves couldn't be played and were left out, with the moves after them")
      lines.push(line + ".")
      entries.value = entries.value.concat(found.entries)
    }
    statusLines.value = lines
    if (!selected() && entries.value.length)
      selectedId.value = ordered()[0].id
    setToolbar()
  }

  // ---- dragging files in, pasting text

  const dragging = ref(false)
  function dropped(event) {
    dragging.value = false
    const files = Array.from(event.dataTransfer.files || [])
    if (files.length)
      addFiles(files)
    else {
      const text = event.dataTransfer.getData("text/plain")
      if (text)
        addSources([{ name : pastedName, text }])
    }
  }

  // Ctrl+V / ⌘V anywhere on the screen (not into the paste box, which has its own Add)
  function pastedAnywhere(event) {
    if (showState.value != SHOW_LIST || event.target == pasteBox.value)
      return
    const files = Array.from((event.clipboardData && event.clipboardData.files) || [])
    const text = event.clipboardData ? event.clipboardData.getData("text/plain") : ""
    if (files.length || text)
      event.preventDefault()
    if (files.length)
      addFiles(files)
    else if (text)
      addSources([{ name : pastedName, text }])
  }
  onMounted(() => document.addEventListener("paste", pastedAnywhere))
  onUnmounted(() => document.removeEventListener("paste", pastedAnywhere))

  // Paste PGN: the clipboard read at once where the browser allows it; else
  // (or if it's refused) a box to paste into
  const pasteBoxOpen = ref(false)
  const pastedText = ref("")
  const pasteBox = ref(null)
  async function pasteClicked() {
    let text = ""
    try {
      text = await navigator.clipboard.readText()
    } catch (e) {}
    if (text.trim()) {
      addSources([{ name : pastedName, text }])
      return
    }
    pasteBoxOpen.value = true
    nextTick(() => pasteBox.value && pasteBox.value.focus())
  }
  function pasteBoxAdd() {
    if (pastedText.value.trim())
      addSources([{ name : pastedName, text : pastedText.value }])
    pastedText.value = ""
    pasteBoxOpen.value = false
  }

  // ---- the rows

  function select(id) {
    selectedId.value = id
    setToolbar()
  }

  function toggle(id) {
    const e = entries.value.find((x) => x.id == id)
    if (!e)
      return
    e.ticked = !e.ticked
    selectedId.value = id
    entries.value = [...entries.value]
    setToolbar()
    return e
  }

  function changeColor(color) {
    const e = selected()
    if (!e)
      return
    setColor(e, color || (e.color == "w" ? "b" : "w"))
    if (!e.played)
      e.ticked = true
    entries.value = [...entries.value]
    setToolbar()
  }

  function doImport() {
    const ticked = entries.value.filter((e) => e.ticked)
    const noColor = ticked.filter((e) => !e.color)
    const ready = ticked.filter((e) => e.color && e.moves > 0)
    if (!ready.length) {
      statusLines.value = [noColor.length ? translatePhrase("Set White or Black for the ticked ones first.")
                                          : translatePhrase("Nothing to import: tick a repertoire first.")]
      return
    }
    const { band, bandTo } = loadExplorerSettings()
    const names = []
    for (const e of ready) {
      names.push(importEntry(e, band, bandTo).name)
    }
    entries.value = entries.value.filter((e) => !ready.includes(e))
    if (!selected())
      selectedId.value = entries.value.length ? ordered()[0].id : null
    statusLines.value = [translatePhrase("Imported") + ": " + names.join(", ") + ". " + translatePhrase("They're in Repertoire Manager.")]
    if (noColor.length)
      statusLines.value.push(translatePhrase("Set White or Black for the ticked ones first."))
    setToolbar()
  }

  // ---- the tree of one entry

  const treePreview = ref(null)
  const treeTitle = ref("")
  function showTree() {
    const e = selected()
    if (!e)
      return
    const { band, bandTo } = loadExplorerSettings()
    // with no colour yet, every move shows (as White, for the tree's marks)
    treePreview.value = { color : e.color || "w", band, bandTo, positions : e.positions }
    treeTitle.value = e.name
    showState.value = SHOW_TREE
  }

  // ---- toolbars: Choose File, Color, Tree, Import, Explain / Back

  const T_FILE = 0, T_COLOR = 1, T_TREE = 2, T_IMPORT = 3, T_EXPLAIN = 4
  const toolbarElements = ref([])
  const toolbarTrigger = ref(0)
  function setToolbar() {
    const e = selected()
    const short = phone()
    toolbarElements.value = [
      { index : T_FILE, label : short ? translateEnglishWords("File") : translatePhrase("Choose File"), disabled : false },
      { index : T_COLOR, label : !e || !e.color ? translateEnglishWords("Color")
                               : translateEnglishWords(e.color == "w" ? "Black" : "White"), disabled : !e },
      { index : T_TREE, label : translateEnglishWords("Tree"), disabled : !e || e.moves == 0 },
      { index : T_IMPORT, label : importWord, disabled : !entries.value.some((x) => x.ticked) },
      { index : T_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false },
    ]
    toolbarTrigger.value++
  }
  const treeToolbar = [{ index : 0, label : translateEnglishWords("Back"), disabled : false }]

  function toolbarClick(i) {
    if (i == T_FILE) chooseFile()
    else if (i == T_COLOR) changeColor(null)
    else if (i == T_TREE) showTree()
    else if (i == T_IMPORT) doImport()
    else if (i == T_EXPLAIN) explainTourInitialize()
  }

  function treeToolbarClick() {
    showState.value = SHOW_LIST
    setToolbar()
  }

  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  function toplineClick(what) {
    if (what == "done") {
      if (showState.value == SHOW_TREE) treeToolbarClick()
      else emit("where-next", "/openingsmenu")
    }
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }

  // ---- explain
  const explainTourWordsSpoken = ref("")
  const explainTourScreen = ref("")
  const explainTourWordsSpokenTrigger = ref(0)

  function explainTourInitialize() {
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = "repertoire_import"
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
  const WORDS = "command scroll up down import white black color tree back explain done mute listen " +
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
    if (showState.value == SHOW_TREE) {
      if (has("back") || has("done")) treeToolbarClick()
      else if (has("mute")) setMuted(true)
      else if (has("listen")) setMuted(false)
      return
    }
    const [n] = numbersFromWords(said)
    const list = ordered()
    if (has("import")) doImport()
    else if (has("white")) changeColor("w")
    else if (has("black")) changeColor("b")
    else if (has("color")) changeColor(null)
    else if (has("tree")) showTree()
    else if (has("explain")) explainTourInitialize()
    else if (has("done")) emit("where-next", "/openingsmenu")
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
    else if (n >= 1 && n <= list.length) {
      // the row first; its number again (once it's the selected one) ticks or unticks it
      const id = list[n - 1].id
      if (id == selectedId.value) toggle(id)
      else select(id)
    }
  })

  // ---- layout
  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))
  watch(() => windowSizeStore.getWindowSize, () => {
    styleToolbar.value = buildStyleToolbar(availableWidthHeight())
    styleTopline.value = buildStyleTopline(availableWidthHeight())
    styleMiddle.value = buildStyleMiddle(availableWidthHeight())
    setToolbar()
  })

  setToolbar()
</script>

<style scoped>
.hidden-file { display: none; }
.im-middle { overflow-y: auto; padding: 0 8px; }
.im-status { min-height: 1.4em; padding: 4px 0; font-size: 0.9em; }
.im-empty { padding: 12px 0; }
.im-head { margin: 10px 0 0; padding: 4px 8px; background: #3a3a8a; color: white; text-align: center; font-size: 1em; font-weight: normal; }
.im-dragging { outline: 3px dashed #4a8cff; outline-offset: -3px; }
.im-paste { margin: 4px 0 6px; }
.im-paste-button { padding: 4px 12px; border-radius: 4px; border: 1px solid #4a8cff; background: transparent; color: inherit; cursor: pointer; }
.im-paste-box { margin-top: 6px; display: flex; flex-direction: column; gap: 4px; }
.im-paste-box textarea { width: 100%; font-family: monospace; font-size: 0.85em; }
.im-paste-box .im-paste-button { align-self: flex-start; }
.im-row { padding: 6px 4px; border-bottom: 1px solid rgba(128, 128, 128, 0.35); cursor: pointer; }
.im-row input { margin-right: 6px; vertical-align: middle; }
.im-selected { background: rgba(160, 160, 160, 0.3); }
.im-num { margin-right: 6px; opacity: 0.7; }
.im-name { font-weight: bold; margin-right: 6px; padding: 0; border: none; background: none; color: inherit; font-size: 1em; cursor: pointer; text-align: left; }
.im-detail { font-size: 0.85em; opacity: 0.8; }
.im-note { font-size: 0.8em; opacity: 0.75; margin-left: 26px; font-style: italic; }
</style>
