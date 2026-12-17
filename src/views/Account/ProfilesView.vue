<template>
  <ion-page id="profiles-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <!-- Delete: asked first -->
      <div v-if="showState == SHOW_CONFIRM">
        <SingleOption :displayArray="confirmArray" :descriptionHeading="confirmHeading" initialSelected=""
                      :wordsSpoken="optionsWordsSpoken" :wordsSpokenTrigger="optionsWordsSpokenTrigger"
                      @item-selected="confirmClick" @toolbar-click="confirmToolbarClick" />
      </div>

      <!-- the name: typed; it starts selected, so the first key replaces it -->
      <div v-if="showState == SHOW_NAME" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
        <TopLine :style="styleTopline" :title="nameTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="nameTopline"/>
        <div :style="styleMiddle" class="pf-pad">
          <input ref="nameInput" class="pf-name-input" type="text" maxlength="30" v-model="nameText"
                 :aria-label="nameTitle" @keyup.enter="nameDone" />
          <p class="pf-note">{{ nameNote }}</p>
        </div>
        <ToolBar :style="styleToolbar" :elements="nameToolbar" :trigger="toolbarTrigger" @toolbar-click="nameDone" />
      </div>

      <div v-show="showState == SHOW_LIST" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
        <TopLine :style="styleTopline" :title="listTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
        <div :style="styleMiddle" id="profiles-list" class="pf-pad">
          <div class="pf-status" aria-live="polite">{{ status }}</div>
          <ol class="pf-list">
            <li v-for="(p, i) in profiles" :key="p.id">
              <button type="button" class="pf-row" :class="{ 'pf-picked' : p.id == selectedId }"
                      :aria-pressed="p.id == selectedId" @click="pick(p.id)">
                {{ (i + 1) + ". " + p.name }}<span v-if="p.id == active" class="pf-active"> - {{ inUseText }}</span>
              </button>
            </li>
          </ol>
          <label class="pf-check">
            <input type="checkbox" v-model="readOnlyBox" />
            {{ readOnlyText }}
          </label>
          <p class="pf-note">{{ readOnlyNote }}</p>
        </div>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  // Player profiles (Preferences): the players who share this device, numbered.
  // Pick one (tap, or "command two"), then Switch: the app starts again as that
  // player. With Read-Only ticked, the profile opens only to look: nothing is
  // saved (a parent checking a child's puzzle history). Add, Rename (typed),
  // Delete (asked first; not the first profile, nor the one in use).
  //
  // Voice: "command two" picks the second; "command switch" (or "command
  // switch two"); "command read only" ticks or unticks Read-Only; "command
  // add", "command rename", "command delete".

  import { IonPage, IonContent } from '@ionic/vue'
  import { ref, watch, nextTick } from 'vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import SingleOption from '@/components/SingleOption.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { numbersFromWords } from '@/composables/numberWords.js'
  import { buildWordListFromChoiceList } from '@/composables/wordlistSupport.js'
  import { buildStyleToolbar, buildStyleTopline, buildStyleMiddle, availableWidthHeight, scrollElement } from '@/composables/screenSize'
  import { activeProfile, isReadOnly } from '@/composables/profileStorage.js'
  import { loadProfiles, addProfile, renameProfile, deleteProfile, cantDelete, switchToProfile } from '@/composables/profiles.js'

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

  const SHOW_LIST = 0, SHOW_EXPLAINTOUR = 1, SHOW_CONFIRM = 2, SHOW_NAME = 3
  const showState = ref(SHOW_LIST)

  const listTitle = translatePhrase("Player Profiles")
  const nameTitle = translateEnglishWords("Name")
  const nameNote = translatePhrase("Type a name, then Done.")
  const readOnlyText = translatePhrase("Read-Only")
  const readOnlyNote = translatePhrase("Read-Only: Switch opens the profile to look at, and nothing is saved.")
  const inUseText = isReadOnly() ? translatePhrase("Read-Only") : translateEnglishWords("playing")
  const status = ref("")

  const active = activeProfile()
  const profiles = ref(loadProfiles())
  const selectedId = ref(active)
  const readOnlyBox = ref(false)

  const selected = () => profiles.value.find((p) => p.id == selectedId.value)
  const numberOf = (id) => profiles.value.findIndex((p) => p.id == id) + 1

  function refresh() {
    profiles.value = loadProfiles()
    if (!selected())
      selectedId.value = active
    setToolbar()
  }

  // ---- the toolbar: at most 5
  const T_SWITCH = 0, T_ADD = 1, T_RENAME = 2, T_DELETE = 3, T_EXPLAIN = 4
  const toolbarElements = ref([])
  const toolbarTrigger = ref(0)
  const nameToolbar = [{ index : 0, label : translateEnglishWords("Done"), disabled : false }]

  function setToolbar() {
    const p = selected()
    toolbarElements.value = [
      { index : T_SWITCH, label : translateEnglishWords("Switch"), disabled : !p },
      { index : T_ADD, label : translateEnglishWords("Add"), disabled : isReadOnly() },
      { index : T_RENAME, label : translateEnglishWords("Rename"), disabled : !p || isReadOnly() },
      { index : T_DELETE, label : translateEnglishWords("Delete"), disabled : !p || isReadOnly() || !!cantDelete(p.id) },
      { index : T_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false },
    ]
    toolbarTrigger.value++
  }

  function toolbarClick(i) {
    status.value = ""
    if (i == T_SWITCH) switchProfile()
    else if (i == T_ADD) add()
    else if (i == T_RENAME) rename()
    else if (i == T_DELETE) confirmDelete()
    else if (i == T_EXPLAIN) explainTourInitialize("player_profiles")
  }

  function tell(text) {
    status.value = text
    say(text)
  }

  function pick(id) {
    selectedId.value = id
    setToolbar()
    const p = selected()
    if (p)
      say(numberOf(p.id) + ", " + p.name + (p.id == active ? ", " + inUseText : ""))
  }

  // profiles are changed only when not read-only (the list is the device's)
  function readOnlyRefusal() {
    if (!isReadOnly())
      return false
    tell(translatePhrase("Read-Only: switch back to change the profiles."))
    return true
  }

  function switchProfile() {
    const p = selected()
    if (!p)
      return
    if (p.id == active && readOnlyBox.value == isReadOnly()) {
      tell(translatePhrase("Playing as") + " " + p.name)
      return
    }
    switchToProfile(p.id, readOnlyBox.value)
  }

  function add() {
    if (readOnlyRefusal())
      return
    const p = addProfile("")
    refresh()
    selectedId.value = p.id
    setToolbar()
    openName(p)
  }

  function rename() {
    if (readOnlyRefusal())
      return
    const p = selected()
    if (p)
      openName(p)
  }

  // ---- the name
  const nameText = ref("")
  const nameInput = ref(null)
  var naming = null

  function openName(p) {
    naming = p
    nameText.value = p.name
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
    if (naming)
      renameProfile(naming.id, nameText.value)
    naming = null
    backToList()
  }

  function nameTopline(what) {
    if (what == "done") nameDone()
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }

  // ---- delete, asked first
  const confirmArray = ref([])
  const confirmHeading = ref("")
  const optionsWordsSpoken = ref("")
  const optionsWordsSpokenTrigger = ref(0)

  function confirmDelete() {
    if (readOnlyRefusal())
      return
    const p = selected()
    if (!p)
      return
    const why = cantDelete(p.id)
    if (why) {
      tell(why)
      return
    }
    confirmHeading.value = translateEnglishWords("Delete") + " '" + p.name + "' ? " +
                           translatePhrase("Their puzzles, games, repertoires and settings on this device go too.")
    confirmArray.value = [{ index : 0, name : translateEnglishWords("Yes"), id : "yes", words : "yes", radio : "yes" },
                          { index : 1, name : translateEnglishWords("No"), id : "no", words : "no", radio : "no" }]
    showState.value = SHOW_CONFIRM
    emit("word-list", buildWordListFromChoiceList(["yes", "no"]))
    say(confirmHeading.value)
  }

  async function confirmClick(j) {
    const p = selected()
    if (confirmArray.value[j].radio == "yes" && p) {
      await deleteProfile(p.id)
      selectedId.value = active
      backToList()
      tell(translateEnglishWords("Deleted") + ": " + p.name)
      return
    }
    backToList()
  }

  function confirmToolbarClick(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "explain") explainTourInitialize("options_single")
    else if (what == "done") backToList()
  }

  function backToList() {
    showState.value = SHOW_LIST
    emit("word-list", WORDS)
    refresh()
  }

  // ---- read-only
  watch(readOnlyBox, (on) => say(readOnlyText + " " + translateEnglishWords(on ? "Yes" : "No")))

  // ---- top line, explain, voice
  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  function toplineClick(what) {
    if (what == "done") emit("where-next", "/accountmenu")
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
      if (explainFrom == SHOW_CONFIRM) confirmDelete()
      else backToList()
    }
  }

  function say(text) {
    emit("string-to-speak", true, text)
  }

  const WORDS = "command scroll up down switch add rename delete read only explain done mute listen " +
                "one two three four five six seven eight nine ten"
  emit("word-list", WORDS)

  watch(() => props.wordsSaidTrigger, () => processWords(props.wordsSaid))

  function processWords(text) {
    if (showState.value == SHOW_EXPLAINTOUR) {
      explainTourWordsSpoken.value = text
      explainTourWordsSpokenTrigger.value++
      return
    }
    if (showState.value == SHOW_NAME) {
      if (text.toLowerCase().split(" ").includes("done")) nameDone()
      return
    }
    if (showState.value == SHOW_CONFIRM) {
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
    status.value = ""
    if (n >= 1 && n <= profiles.value.length)
      pick(profiles.value[n - 1].id)
    if (has("switch")) switchProfile()
    else if (has("read") || has("only")) readOnlyBox.value = !readOnlyBox.value
    else if (has("add")) add()
    else if (has("rename")) rename()
    else if (has("delete")) confirmDelete()
    else if (has("scroll")) scrollElement("profiles-list", has("up") ? "up" : "down")
    else if (has("explain")) explainTourInitialize("player_profiles")
    else if (has("done")) emit("where-next", "/accountmenu")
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
  })

  refresh()
</script>

<style scoped>
.pf-pad { padding: 8px 12px; overflow-y: auto; }
.pf-status { min-height: 1.4em; font-size: 0.9em; }
.pf-list { list-style: none; padding: 0; margin: 4px 0 12px 0; }
.pf-row { display: block; width: 100%; max-width: 500px; text-align: left; font-size: 1.2em; padding: 10px 12px;
          margin: 4px 0; border: 1px solid #888; border-radius: 6px; background: transparent; color: inherit; cursor: pointer; }
.pf-picked { border: 3px solid #3880ff; font-weight: bold; }
.pf-active { font-weight: normal; opacity: 0.8; }
.pf-check { display: flex; align-items: center; gap: 10px; font-size: 1.2em; margin-top: 8px; cursor: pointer; }
.pf-check input { width: 24px; height: 24px; }
.pf-name-input { width: 100%; max-width: 500px; font-size: 1.3em; padding: 8px; }
.pf-note { opacity: 0.75; margin-top: 8px; }
</style>
