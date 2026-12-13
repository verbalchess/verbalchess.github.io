<template>
  <!-- A menu as big tiles, as Chessvis AI's: for tapping (voice off). With voice
       on, the menus stay plain numbered lists, which are easier to say. -->
  <div class="mt-grid" :class="'mt-' + tone" :style="{ 'grid-template-columns' : 'repeat(' + columns + ', 1fr)' }"
       role="list">
    <div v-for="(item, i) in shown" :key="i" role="listitem" class="mt-cell">
      <button type="button" class="mt-tile" :class="{ 'mt-highlight' : item.highlight }" :disabled="item.disabled"
              :aria-pressed="item.highlight === undefined ? undefined : (item.highlight ? 'true' : 'false')"
              :aria-label="item.sub ? item.label + '. ' + item.sub : item.label" @click="emit('pick', i)">
        <span class="mt-label" aria-hidden="true">{{ item.label }}</span>
        <span v-if="item.sub" class="mt-sub" aria-hidden="true">{{ item.sub }}</span>
        <!-- something more in the tile (a choice's preview picture) -->
        <span v-if="$slots.extra" class="mt-extra" aria-hidden="true"><slot name="extra" :index="i" /></span>
      </button>
    </div>
  </div>
</template>

<script setup>
  // items: [{ label, sub (optional, a line under it), disabled, highlight }]
  // tone: "red" (the main menu, as Chessvis AI's) or "navy" (the menus under it)
  // split: a label's part after " - " or ": " goes on the line under (menus; not options)
  // Emits pick(index).
  import { computed } from 'vue'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'

  const props = defineProps({
    items : { type : Array, default : () => [] },
    tone : { type : String, default : "navy" },
    split : { type : Boolean, default : true }
  })
  const emit = defineEmits(['pick'])
  const windowSizeStore = useWindowSizeStore()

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
.mt-tile:hover:not(:disabled), .mt-tile:focus-visible { filter: brightness(1.35); outline: none; }
.mt-tile:active:not(:disabled) { transform: scale(0.98); }
.mt-tile:disabled { opacity: 0.45; cursor: default; }
.mt-highlight { box-shadow: inset 0 0 0 4px #f5c542; filter: brightness(1.25); }
.mt-extra { margin-top: 10px; }
.mt-label { font-size: clamp(1.35em, 2.6vw, 2.1em); line-height: 1.2; letter-spacing: 0.02em; }
.mt-sub { margin-top: 8px; font-size: clamp(0.95em, 1.5vw, 1.15em); font-style: italic; letter-spacing: 0.04em; opacity: 0.95; }
</style>
