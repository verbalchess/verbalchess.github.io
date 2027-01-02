<template>
  <!-- A menu as big tiles, as Chessvis AI's: for tapping (voice off). With voice
       on, the menus stay plain numbered lists, which are easier to say. -->
  <div ref="grid" class="mt-grid" :class="['mt-' + tone, { 'mt-fit' : fitHeight > 0 }]" :style="gridStyle"
       role="list">
    <div v-for="(item, i) in shown" :key="i" role="listitem" class="mt-cell">
      <button type="button" class="mt-tile" :style="tileStyle" :class="{ 'mt-highlight' : item.highlight }" :disabled="item.disabled"
              :aria-pressed="item.highlight === undefined ? undefined : (item.highlight ? 'true' : 'false')"
              :aria-label="[item.label, item.sub, item.external].filter(Boolean).join('. ')" @click="picked(i)">
        <span class="mt-label" :class="{ 'mt-external' : item.external }" aria-hidden="true">{{ item.label }}<span v-if="item.external">&nbsp;&#x2197;</span></span>
        <span v-if="item.sub" class="mt-sub" :class="{ 'mt-sub-bold' : item.subBold }" aria-hidden="true">{{ item.sub }}</span>
        <!-- external: it opens somewhere else (another site), said under the tile -->
        <span v-if="item.external" class="mt-external-note" aria-hidden="true">{{ item.external }}</span>
        <!-- something more in the tile (a choice's preview picture) -->
        <span v-if="$slots.extra" class="mt-extra" aria-hidden="true"><slot name="extra" :index="i" /></span>
      </button>
    </div>
  </div>
</template>

<script setup>
  // items: [{ label, sub (optional, a line under it), disabled, highlight,
  //           external (optional: it opens somewhere else; this note goes under it) }]
  // tone: "red" (the main menu, as Chessvis AI's) or "navy" (the menus under it)
  // split: a label's part after " - " or ": " goes on the line under (menus; not options)
  // remember: a name for the menu; the tile picked last is scrolled into view
  //   when the menu opens again (coming back to it, or on the next run)
  // fit: every tile on screen, no scrolling (the main menu and the menus under it, Henry
  //   Dec 21): as many across as gives the best-shaped tiles (8 tiles: 2x4 upright, 4x2
  //   sideways), the tiles as tall as the space allows
  // Emits pick(index).
  import { computed, ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
import { storage } from '@/composables/profileStorage.js'

  const props = defineProps({
    items : { type : Array, default : () => [] },
    tone : { type : String, default : "navy" },      // red: the main menu; navy: a menu under it; teal: a menu under that
    split : { type : Boolean, default : true },
    remember : { type : String, default : "" },
    fit : { type : Boolean, default : false }
  })
  const emit = defineEmits(['pick'])
  const windowSizeStore = useWindowSizeStore()
  const grid = ref(null)

  // fit: the space the tiles have (the menu's middle area), measured as it changes
  const space = ref({ width : 0, height : 0 })
  let observer = null
  onMounted(() => {
    if (!props.fit || !grid.value?.parentElement || typeof ResizeObserver == "undefined")
      return
    // the tiles' own box when the menu sizes it (its style gives a height), else the area they're in
    const own = !!grid.value.style.height
    const area = own ? grid.value : grid.value.parentElement
    // the area's inside, less its padding and anything else in it (a message line)
    const measure = () => {
      const cs = getComputedStyle(area)
      const others = own ? 0 : [...area.children].filter((c) => c != grid.value)
                                                 .reduce((sum, c) => sum + c.getBoundingClientRect().height, 0)
      space.value = { width : area.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
                      height : area.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - others }
    }
    observer = new ResizeObserver(measure)
    observer.observe(area)
    measure()
  })
  onBeforeUnmount(() => observer?.disconnect())

  const PADDING = 10, GAP = 12
  // a tile's size with this many across: as tall as the rows allow but never taller than
  // wide, and (for the choice) never wider than 1.6 times its height
  function tileSize(columns) {
    const rows = Math.ceil(props.items.length / columns)
    const width = (space.value.width - 2 * PADDING - GAP * (columns - 1)) / columns
    const height = Math.min((space.value.height - 2 * PADDING - GAP * (rows - 1)) / rows, width)
    return { width, height }
  }
  // how many across: the one that gives the biggest tiles (8 tiles: 2x4 upright, 4x2 sideways)
  const fitColumns = computed(() => {
    const n = Math.max(1, props.items.length)
    let best = 1, bestArea = 0
    for (let c = 1; c <= n; c++) {
      const { width, height } = tileSize(c)
      const area = height > 0 ? Math.min(width, height * 1.6) * height : 0
      if (area > bestArea * 1.02) {
        best = c
        bestArea = area
      }
    }
    return best
  })
  // the tile height that fills the space; 0 until measured (or not fit)
  const fitHeight = computed(() => {
    if (!props.fit || !space.value.height)
      return 0
    return Math.max(60, Math.floor(tileSize(fitColumns.value).height))
  })
  const gridStyle = computed(() => ({
    'grid-template-columns' : 'repeat(' + (fitHeight.value ? fitColumns.value : columns.value) + ', 1fr)',
    '--tile-h' : fitHeight.value + 'px'
  }))
  const tileStyle = computed(() => fitHeight.value ?
    { height : fitHeight.value + 'px', 'aspect-ratio' : 'auto', 'min-height' : '0', 'max-height' : 'none' } : {})

  // { menu name : { label, index } } of the tile picked last in each menu (this device)
  const LAST_PICKED_KEY = "menuTilesLastPicked"
  function lastPicked() {
    try { return JSON.parse(storage.getItem(LAST_PICKED_KEY)) || {} } catch (e) { return {} }
  }

  function picked(i) {
    if (props.remember) {
      const all = lastPicked()
      all[props.remember] = { label : props.items[i]?.label, index : i }
      try { storage.setItem(LAST_PICKED_KEY, JSON.stringify(all)) } catch (e) {}
    }
    emit('pick', i)
  }

  // by its label (a menu's tiles can change: preview, signed in), else where it was
  // (a label with a count in it, as "Daily Drill (3)")
  onMounted(async () => {
    const last = props.remember ? lastPicked()[props.remember] : null
    if (!last)
      return
    let i = props.items.findIndex((item) => item.label == last.label)
    if (i < 0)
      i = Math.min(last.index, props.items.length - 1)
    await nextTick()
    // after the page is laid out
    requestAnimationFrame(() => grid.value?.querySelectorAll(".mt-cell")[i]?.scrollIntoView({ block : "nearest" }))
  })

  // "Build Repertoire - pick one in Repertoires", "Practice: Scotch": the part
  // after the dash or colon goes on the line under (when there's no line given)
  const shown = computed(() => props.items.map((item) => {
    if (item.sub || !props.split) return item
    const m = String(item.label).match(/^(.+?)(?: - |: )(.+)$/)
    return m ? { ...item, label : m[1], sub : m[2] } : item
  }))

  // 4 across on a wide screen, 3 on a tablet, 2 on a phone
  const columns = computed(() => {
    windowSizeStore.getWindowSize
    const width = window.innerWidth
    return width >= 900 ? 4 : width >= 600 ? 3 : 2
  })
</script>

<style scoped>
.mt-grid { display: grid; gap: 12px; padding: 10px; overflow-y: auto; align-content: start; box-sizing: border-box; }
.mt-cell { display: flex; }
.mt-tile { flex: 1; aspect-ratio: 1 / 1; min-height: 110px; max-height: 42vh; border: none; border-radius: 12px;
           color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center;
           padding: 12px; text-align: center; cursor: pointer; transition: filter 0.15s, transform 0.1s; }
.mt-red .mt-tile { background: #74140e; }
.mt-navy .mt-tile { background: #1b1b6b; }
/* a menu under a menu (Henry, Jan 2: the main menu is red, the second level blue, and the third
   should be told apart): a deep teal, a different hue from the navy and as dark, so the white
   words read the same */
.mt-teal .mt-tile { background: #0d5560; }
.mt-tile:hover:not(:disabled), .mt-tile:focus-visible { filter: brightness(1.35); outline: none; }
.mt-tile:active:not(:disabled) { transform: scale(0.98); }
.mt-tile:disabled { opacity: 0.45; cursor: default; }
.mt-highlight { box-shadow: inset 0 0 0 4px #f5c542; filter: brightness(1.25); }
.mt-extra { margin-top: 10px; }
.mt-label { font-size: clamp(1.35em, 2.6vw, 2.1em); line-height: 1.2; letter-spacing: 0.02em; }
.mt-external { font-style: italic; }
.mt-external-note { margin-top: 6px; font-size: 0.8em; opacity: 0.85; }
.mt-sub { margin-top: 8px; font-size: clamp(0.95em, 1.5vw, 1.15em); font-style: italic; letter-spacing: 0.04em; opacity: 0.95; }
/* something to notice (subBold), as What's New's unread headline */
.mt-sub-bold { font-weight: 700; font-style: normal; opacity: 1; }
/* fit: the words shrink with short tiles (a phone on its side) */
.mt-fit { overflow-y: hidden; }
.mt-fit .mt-tile { padding: 6px 10px; overflow: hidden; }
.mt-fit .mt-label { font-size: min(clamp(1.35em, 2.6vw, 2.1em), calc(var(--tile-h) * 0.2)); }
.mt-fit .mt-sub { margin-top: min(8px, calc(var(--tile-h) * 0.04));
                  font-size: min(clamp(0.95em, 1.5vw, 1.15em), calc(var(--tile-h) * 0.12)); }
</style>
