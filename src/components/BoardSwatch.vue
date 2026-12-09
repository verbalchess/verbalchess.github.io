<template>
  <!-- A light and a dark square side by side, in the given colors. The colors
       come from the same CSS classes the real board uses (src/css/chessboard.css).
       Hidden from screen readers: the option's label says which colors. -->
  <svg :class="['cm-chessboard', cssClass, 'board-swatch']" viewBox="0 0 2 1" aria-hidden="true" focusable="false">
    <g class="board">
      <rect class="square white" x="0" y="0" width="1" height="1" />
      <rect class="square black" x="1" y="0" width="1" height="1" />
    </g>
    <rect class="swatch-frame" x="0" y="0" width="2" height="1" />
  </svg>
</template>

<script setup>
  import { computed } from 'vue'
  import { boardColorCSS } from '@/composables/boardColors.js'

  const props = defineProps({
    // a board color preference value: "light", "chessvis", "lichess", ...
    colors : { type : String, default : "light" }
  })

  const cssClass = computed(() => boardColorCSS(props.colors))
</script>

<style scoped>
.board-swatch {
  width: 5em;
  height: 2.5em;
  flex: none;
}
.swatch-frame {
  fill: none;
  stroke: rgba(128, 128, 128, 0.8);
  stroke-width: 2px;
  vector-effect: non-scaling-stroke;
}
</style>
