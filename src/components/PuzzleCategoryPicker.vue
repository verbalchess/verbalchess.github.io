<template>
  <TopLine :style="styleTopline" :title="topLineTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
  <div id="puzzle-categories" :style="styleMiddle" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
    <div class="pc-summary" aria-live="polite">{{ summaryLabel }}: {{ summary }}</div>

    <!-- level 1: the groups, as radio buttons like the other single-choice lists
         (tapping one opens it); the one marked is the group last opened -->
    <ion-list v-if="openGroup == null">
      <ion-radio-group :value="lastOpenKey">
        <div v-for="group in shownGroups" :key="group.key">
          <ion-radio :value="group.key" :aria-label="group.title" label-placement="end" justify="start"
                     class="pc-radio" @click="openAt(group.number)">
            <span class="ion-text-wrap">
              <span class="pc-group">{{ group.title }}</span>
              <span v-if="group.ticked" class="pc-ticked"><br>{{ group.ticked }}</span>
            </span>
          </ion-radio>
        </div>
      </ion-radio-group>
    </ion-list>

    <!-- level 2: one group's categories -->
    <div v-else>
      <h2 class="pc-group pc-open">{{ openGroup.title }}</h2>
      <div v-if="openGroup.categories.length == 0" class="pc-empty">{{ emptyText }}</div>
      <div v-for="(id, i) in openGroup.categories" :key="openGroup.key + id" class="pc-row">
        <ion-checkbox :checked="isTicked(id)" @ionChange="toggle(id)" label-placement="end" justify="start"
                      :aria-label="rowText(id)">
          <span class="pc-text"><b>{{ categoryName(id) }}</b> ({{ countOf(id) }})<span v-if="categoryDescription(id)"> — {{ categoryDescription(id) }}</span></span>
        </ion-checkbox>
        <button v-if="id != 'all'" type="button" class="pc-heart" :class="{ 'pc-fav' : favorites.includes(id) }"
                :aria-pressed="favorites.includes(id) ? 'true' : 'false'"
                :aria-label="favoriteLabel + ': ' + categoryName(id)" @click="toggleFavorite(id)">
          {{ favorites.includes(id) ? "♥" : "♡" }}
        </button>
      </div>
    </div>
  </div>
  <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
</template>

<script setup>
  // Choosing puzzle categories, in two levels like the other option lists: a
  // list of groups, chosen by name (as ChessVis and Lichess group them), then that
  // group's numbered categories, each with a checkbox, its count, a short
  // description, and a heart for Favorites. Several can be ticked; a puzzle
  // from any of them may come next. Selected (group 1) lists what's ticked,
  // wherever it is. Nothing ticked means all puzzles.
  //
  // Voice: "command mates" opens a group by its name (and reads it); there, "command three" ticks or unticks the third category and "command
  // favorite three" hearts it. "command selected" reads what's ticked,
  // "command clear" clears it, "command done" goes back a level.

  import { IonList, IonCheckbox, IonRadio, IonRadioGroup } from '@ionic/vue'
  import { computed } from "@vue/reactivity"
  import { ref, watch } from 'vue'
  import TopLine from '@/components/TopLine.vue'
  import ToolBar from '@/components/ToolBar.vue'
  import { buildStyleToolbar, buildStyleTopline, buildStyleMiddle, availableWidthHeight, scrollElement } from '@/composables/screenSize'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { groupsFor, categoryName, categoryDescription } from '@/composables/puzzleCategories.js'
  import { numbersFromWords, RATING_WORD_LIST } from '@/composables/numberWords.js'

  const props = defineProps({
    index : Object,                    // the puzzle files' index.json
    selected : Array,                  // ticked categories (["all"] = everything)
    favorites : Array,
    wordsSpoken : String,
    wordsSpokenTrigger : Number
  })
  const emit = defineEmits(['change', 'toolbar-click', 'word-list', 'string-to-speak'])

  const connectionStore = useConnectionStore()
  const windowSizeStore = useWindowSizeStore()
  const isDark = ref(connectionStore.getDarkmode != "light")
  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  const topLineTitle = ref(translatePhrase("Category Groups"))
  const clearLabel = translatePhrase("Clear selection")
  const favoriteLabel = translateEnglishWords("Favorite")
  const summaryLabel = translateEnglishWords("Selected")
  const emptyText = translatePhrase("Nothing here yet.")

  const selected = ref((props.selected && props.selected.length) ? props.selected.slice() : ["all"])
  const favorites = ref((props.favorites || []).slice())
  const isAll = computed(() => selected.value.includes("all"))
  const fileGroups = groupsFor(props.index)

  const countOf = (id) => ((id == "all") ? props.index.total : (props.index.counts[id] || 0)).toLocaleString()
  const rowText = (id) => categoryName(id) + " (" + countOf(id) + ")" + (categoryDescription(id) ? ". " + categoryDescription(id) : "")
  const isTicked = (id) => selected.value.includes(id)

  // Selected and Favorites first, then the groups, numbered
  const shownGroups = computed(() => {
    const groups = [{ key : "selected", label : "Selected", categories : isAll.value ? [] : selected.value },
                    { key : "favorites", label : "Favorites", categories : favorites.value },
                    ...fileGroups]
    return groups.map((g, i) => {
      const ticked = (g.key == "selected" || g.key == "favorites") ? [] : g.categories.filter((id) => id != "all" && isTicked(id))
      return { ...g, number : i + 1,
               title : translateEnglishWords(g.label) + (g.key == "selected" ? " (" + (isAll.value ? translatePhrase("All puzzles") : selected.value.length) + ")" : ""),
               ticked : ticked.map(categoryName).join(", ") }
    })
  })

  const summary = computed(() => isAll.value ? translatePhrase("All puzzles") : selected.value.map(categoryName).join(", "))

  // the group open (level 2), or null (level 1)
  const openKey = ref(null)
  // marked in the list of groups: the one last opened; at first, the first group with
  // something ticked (or Selected, when something is)
  const lastOpenKey = ref(fileGroups.find((g) => g.categories.some((id) => id != "all" && isTicked(id)))?.key ||
                          (isAll.value ? null : "selected"))
  const openGroup = computed(() => shownGroups.value.find((g) => g.key == openKey.value) || null)

  function openAt(number) {
    const group = shownGroups.value[number - 1]
    if (!group)
      return
    openKey.value = group.key
    lastOpenKey.value = group.key
    readGroup(group)
  }

  function back() {
    if (openKey.value != null) {
      openKey.value = null
      readGroups()
    }
    else
      emit("toolbar-click", "done")
  }

  function changed() {
    emit("change", selected.value.slice(), favorites.value.slice())
  }

  function toggle(id) {
    if (id == "all")
      selected.value = ["all"]
    else if (isTicked(id)) {
      selected.value = selected.value.filter((c) => c != id)
      if (selected.value.length == 0)
        selected.value = ["all"]              // nothing ticked: all puzzles
    }
    else
      selected.value = [...selected.value.filter((c) => c != "all"), id]
    changed()
  }

  function clearSelection() {
    selected.value = ["all"]
    changed()
    say(summaryLabel + ": " + translatePhrase("All puzzles"))
  }

  function toggleFavorite(id) {
    favorites.value = favorites.value.includes(id) ? favorites.value.filter((c) => c != id) : [...favorites.value, id]
    changed()
  }

  // ---- toolbar: Clear selection, Explain (Done is at the top)
  const T_CLEAR = 0, T_EXPLAIN = 1
  const toolbarElements = ref([])
  const toolbarTrigger = ref(0)
  function setToolbar() {
    toolbarElements.value = [{ index : T_CLEAR, label : clearLabel, disabled : isAll.value },
                             { index : T_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false }]
    toolbarTrigger.value++
  }
  watch(isAll, setToolbar)
  setToolbar()
  function toolbarClick(i) {
    if (i == T_CLEAR) clearSelection()
    else emit("toolbar-click", "explain")
  }
  function toplineClick(whatClicked) {
    if (whatClicked == "done") back()
    else if (whatClicked == "microphone") {
      microphoneIsMuted.value = !microphoneIsMuted.value
      connectionStore.setMicrophoneIsMuted(microphoneIsMuted.value)
      emit("toolbar-click", microphoneIsMuted.value ? "mute" : "listen")
    }
  }

  // ---- voice
  // the group names are in it too: groups are opened by name ("command mates"),
  // and the recognizer only hears the words on this list
  // and so are the categories' names: a category is chosen by its name ("command fork",
  // "command mate in two"), not a number (spoken lists have no numbers)
  const nameWords = (text) => String(text).toLowerCase().split(/[^\p{L}\p{N}']+/u)
        .filter((w) => w != "").flatMap((w) => w.endsWith("'s") ? [w, w.slice(0, -2)] : [w])
  const categoryWords = [...new Set(fileGroups.flatMap((g) => g.categories).flatMap((id) => nameWords(categoryName(id))))]
        .filter((w) => !/^\d+$/.test(w))
  const wordList = "command done clear selected explain mute listen favorite favorites scroll up down " +
        [...new Set(shownGroups.value.flatMap((g) => g.label.toLowerCase().split(" ")))].join(" ") + " " +
        categoryWords.join(" ") + " " +
        RATING_WORD_LIST.replace(/ hundred| thousand/g, "")
  emit("word-list", wordList)

  function say(text) {
    emit("string-to-speak", true, text)
  }

  function readGroups() {
    say(topLineTitle.value + ". " + summaryLabel + ": " + summary.value + ". " +
        shownGroups.value.map((g) => g.title).join(". ") + ".")
  }

  function readGroup(group) {
    if (group.categories.length == 0) {
      say(group.title + ". " + emptyText)
      return
    }
    say(group.title + ". " + group.categories.map((id) =>
        categoryName(id) + (isTicked(id) ? ", " + translateEnglishWords("ticked") : "")).join(". ") + ".")
  }

  function sayToggled(id) {
    say(categoryName(id) + ": " + translateEnglishWords(isTicked(id) ? "ticked" : "unticked") + ". " +
        summaryLabel + ": " + summary.value + ".")
  }

  function processWords(text) {
    const words = text.toLowerCase().split(" ").filter((w) => w != "")
    const has = (w) => words.includes(w)
    if (has("done")) { back(); return }
    if (has("explain")) { emit("toolbar-click", "explain"); return }
    if (has("mute")) { emit("toolbar-click", "mute"); return }
    if (has("listen")) { emit("toolbar-click", "listen"); return }
    if (has("clear")) { clearSelection(); return }
    if (has("scroll")) { scrollElement("puzzle-categories", has("up") ? "up" : "down"); return }
    if (has("selected")) { openAt(1); return }
    // level 1: a group, by its name (the most words matched; English or translated)
    if (openGroup.value == null) {
      let best = 0, bestHits = 0
      shownGroups.value.forEach((g, i) => {
        const names = new Set((g.label + " " + translateEnglishWords(g.label)).toLowerCase().split(/\s+/))
        const hits = words.filter((w) => names.has(w)).length
        if (hits > bestHits) { best = i + 1; bestHits = hits }
      })
      if (bestHits == 0) {
        const [n] = numbersFromWords(words)       // (a number still works)
        best = n
      }
      if (best >= 1)
        openAt(best)
      return
    }
    // level 2: a category in the open group, by its name: the one with the most of
    // its words said, and of those the one with the fewest other words ("command
    // mate" is Mate, not Mate in 1). Numbers said count as digits ("mate in two" is
    // Mate in 2). A number alone still picks by position, as before.
    const list = openGroup.value.categories
    const heard = new Set([...words.filter((w) => w != "command" && w != "favorite").flatMap(nameWords),
                           ...numbersFromWords(words).map(String)])
    let id = null, bestHits = 0, bestLength = 0
    for (const c of list) {
      const name = [...new Set(nameWords(categoryName(c)).map((w) => w.replace(/'s$/, "")))]
      const hits = name.filter((w) => heard.has(w)).length
      if (hits > bestHits || (hits == bestHits && hits > 0 && name.length < bestLength)) {
        id = c; bestHits = hits; bestLength = name.length
      }
    }
    if (id == null) {
      const [n] = numbersFromWords(words)
      if (!(n >= 1) || n > list.length)
        return
      id = list[n - 1]
    }
    if (has("favorite")) {
      if (id != "all") {
        toggleFavorite(id)
        say(categoryName(id) + ": " + translateEnglishWords(favorites.value.includes(id) ? "favorite" : "removed"))
      }
    }
    else {
      toggle(id)
      sayToggled(id)
    }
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
  readGroups()
</script>

<style scoped>
.pc-summary { padding: 8px 12px; font-size: 15px; opacity: 0.85; }
.pc-group { font-size: 18px; margin: 2px 0; }
.pc-open { padding: 8px 12px 4px; }
.pc-ticked { font-size: 13px; opacity: 0.85; }
.pc-radio { display: block; padding: 8px 12px; margin-bottom: 4px; --size: 22px; }
.pc-empty { padding: 8px 12px; opacity: 0.8; }
.pc-row { display: flex; align-items: center; gap: 8px; padding: 6px 12px; border-bottom: 1px solid rgba(128, 128, 128, 0.25); }
.pc-row ion-checkbox { flex: 1; --size: 22px; }
.pc-text { white-space: normal; line-height: 1.3; font-size: 15px; }
.pc-heart { background: none; border: none; font-size: 24px; color: inherit; padding: 4px 8px; cursor: pointer; }
.pc-heart.pc-fav { color: #e05252; }
</style>
