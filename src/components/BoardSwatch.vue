<template>
  <!-- A small 4x4 corner of the board in the given colors. The colors come
       from the same CSS classes the real board uses (src/css/chessboard.css).
       Hidden from screen readers: the option's label says which colors. -->
  <svg :class="['cm-chessboard', cssClass, 'board-swatch']" viewBox="0 0 4 4" aria-hidden="true" focusable="false">
    <g class="board">
      <rect v-for="square in squares" :key="square.x + '-' + square.y"
            :class="['square', square.color]" :x="square.x" :y="square.y" width="1" height="1" />
    </g>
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

  // a1 is dark, so the top-left square of this corner (a4) is light
  const squares = []
  for (let y = 0; y < 4; y++)
    for (let x = 0; x < 4; x++)
      squares.push({ x, y, color : ((x + y) % 2 == 0) ? "white" : "black" })
</script>

<style scoped>
.board-swatch {
  width: 2.4em;
  height: 2.4em;
  flex: none;
  border-radius: 3px;
  outline: 1px solid rgba(128, 128, 128, 0.6);
}
</style>
