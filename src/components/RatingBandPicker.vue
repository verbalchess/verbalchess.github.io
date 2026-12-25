<template>
  <TopLine :style="styleTopline" :title="topLineTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
  <div id="rating-bands" :style="styleMiddle" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
    <div class="rb-summary" aria-live="polite">{{ summaryLabel }}: {{ summary }}</div>
    <div v-for="(b, i) in bands" :key="i" class="rb-row">
      <!-- no numbers: the names are distinct words, said to choose a band -->
      <ion-checkbox :checked="isTicked(i)" @ionChange="toggle(i, $event)" label-placement="end" justify="start"
                    :aria-label="bandLabel(i)">
        <span class="rb-text"><b>{{ bandLabel(i) }}</b></span>
      </ion-checkbox>
    </div>
    <div class="rb-note" aria-live="polite">{{ note }}</div>
  </div>
  <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="emit('toolbar-click', 'explain')" />
</template>

<script setup>
  // Choosing rating bands with checkboxes, as puzzle categories are chosen
  // (PuzzleCategoryPicker.vue), but the bands ticked are always next to each
  // other, from low to high: ticking a band further away ticks the ones in
  // between too, only an end band can be unticked, and one always stays.
  //
  // Voice: "command advanced" ticks or unticks a band by name ("command three"
  // by its place still works); "command beginner and expert" picks those and
  // the ones between. "command done" goes back.

  import { IonCheckbox } from '@ionic/vue'
  import { computed } from "@vue/reactivity"
  import { ref, watch } from 'vue'
  import TopLine from '@/components/TopLine.vue'
  import ToolBar from '@/components/ToolBar.vue'
  import { buildStyleToolbar, buildStyleTopline, buildStyleMiddle, availableWidthHeight, scrollElement } from '@/composables/screenSize'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { numbersFromWords } from '@/composables/numberWords.js'
  import { BANDS } from '@/composables/explorerData.js'
  import { bandText } from '@/composables/bandText.js'

  const props = defineProps({
    band : Number,                     // the lowest band ticked
    bandTo : Number,                   // the highest
    wordsSpoken : String,
    wordsSpokenTrigger : Number
  })
  const emit = defineEmits(['change', 'toolbar-click', 'word-list', 'string-to-speak'])

  const connectionStore = useConnectionStore()
  const windowSizeStore = useWindowSizeStore()
  const isDark = ref(connectionStore.getDarkmode != "light")
  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  const topLineTitle = ref(translatePhrase("Rating Band"))
  const summaryLabel = translateEnglishWords("Selected")
  const middleNote = translatePhrase("Only the lowest or highest band can be unticked, so the bands stay next to each other.")

  const bands = BANDS
  const BAND_WORDS = ["novice", "beginner", "intermediate", "advanced", "expert", "master"]
  const low = ref(props.band)
  const high = ref(props.bandTo)
  const note = ref("")

  const bandLabel = (i) => translatePhrase(BANDS[i].name) + " (" + bandText(i) + ")"
  const isTicked = (i) => i >= low.value && i <= high.value
  const summary = computed(() => {
    const names = BANDS.slice(low.value, high.value + 1).map((b) => translatePhrase(b.name))
    return (names.length > 1 ? names[0] + " - " + names[names.length - 1] : names[0]) + " (" + bandText(low.value, high.value) + ")"
  })

  function set(from, to) {
    low.value = from
    high.value = to
    emit("change", from, to)
  }

  // returns false when the band can't be unticked (a middle one, or the only one)
  function toggle(i, event) {
    note.value = ""
    if (!isTicked(i))
      set(Math.min(low.value, i), Math.max(high.value, i))
    else if (low.value == high.value)
      ;                                            // the only band: stays
    else if (i == low.value)
      set(low.value + 1, high.value)
    else if (i == high.value)
      set(low.value, high.value - 1)
    else
      note.value = middleNote
    // the checkbox shows what's ticked, not what was tapped
    if (event && event.target)
      event.target.checked = isTicked(i)
  }

  function toplineClick(whatClicked) {
    if (whatClicked == "done") emit("toolbar-click", "done")
    else if (whatClicked == "microphone") {
      microphoneIsMuted.value = !microphoneIsMuted.value
      connectionStore.setMicrophoneIsMuted(microphoneIsMuted.value)
      emit("toolbar-click", microphoneIsMuted.value ? "mute" : "listen")
    }
  }

  const toolbarElements = ref([{ index : 0, label : translateEnglishWords("Explain"), disabled : false }])
  const toolbarTrigger = ref(0)

  // ---- voice
  emit("word-list", "command done explain mute listen scroll up down and to one two three four five six " + BAND_WORDS.join(" "))

  function say(text) {
    emit("string-to-speak", true, text)
  }

  function readBands() {
    say(topLineTitle.value + ". " + summaryLabel + ": " + summary.value + ". " +
        BANDS.map((b, i) => (i + 1) + ", " + translatePhrase(b.name) + (isTicked(i) ? ", " + translateEnglishWords("ticked") : "")).join(". ") + ".")
  }

  function processWords(text) {
    const words = text.toLowerCase().split(" ").filter((w) => w != "")
    const at = words.indexOf("command")
    if (at < 0)
      return
    const said = words.slice(at + 1)
    const has = (w) => said.includes(w)
    if (has("done")) { emit("toolbar-click", "done"); return }
    if (has("explain")) { emit("toolbar-click", "explain"); return }
    if (has("mute")) { emit("toolbar-click", "mute"); return }
    if (has("listen")) { emit("toolbar-click", "listen"); return }
    if (has("scroll")) { scrollElement("rating-bands", has("up") ? "up" : "down"); return }
    // bands by name (or by number, as before)
    let picked = numbersFromWords(said).map((n) => n - 1)
    said.forEach((word) => {
      const k = BAND_WORDS.indexOf(word)
      if (k >= 0) picked.push(k)
    })
    picked = picked.filter((i) => i >= 0 && i < BANDS.length)
    if (picked.length == 0)
      return
    if (picked.length > 1)
      set(Math.min(...picked), Math.max(...picked))
    else
      toggle(picked[0])
    say((note.value ? note.value + " " : "") + summaryLabel + ": " + summary.value + ".")
  }
  watch(() => props.wordsSpokenTrigger, () => processWords(props.wordsSpoken))

  // ---- layout
  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref({ ...buildStyleMiddle(availableWidthHeight()), "overflow-y" : "auto" })
  watch(() => windowSizeStore.getWindowSize, () => {
    styleToolbar.value = buildStyleToolbar(availableWidthHeight())
    styleTopline.value = buildStyleTopline(availableWidthHeight())
    styleMiddle.value = { ...buildStyleMiddle(availableWidthHeight()), "overflow-y" : "auto" }
  })
  readBands()
</script>

<style scoped>
.rb-summary { padding: 8px 12px; font-size: 15px; opacity: 0.85; }
.rb-row { display: flex; align-items: center; padding: 6px 12px; border-bottom: 1px solid rgba(128, 128, 128, 0.25); }
.rb-row ion-checkbox { flex: 1; --size: 22px; }
.rb-text { white-space: normal; line-height: 1.3; font-size: 15px; }
.rb-note { padding: 8px 12px; font-size: 14px; opacity: 0.85; }
</style>
