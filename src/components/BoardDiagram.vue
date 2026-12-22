<template>
  <!-- A small board with a position, to look at only: in the player's board colors and
       pieces, which it borrows from the page (boardColors.js's CSS, and the piece sprite of
       the screen's CMChessboard, so the screen needs one). Drawn when it's scrolled into
       view, for long lists. Hidden from screen readers: the text beside it says what it is. -->
  <span ref="place" class="board-diagram" :style="{ width : size + 'px', height : size + 'px' }" aria-hidden="true">
    <svg v-if="seen" :class="['cm-chessboard', cssClass]" viewBox="0 0 320 320" focusable="false">
      <g class="board">
        <rect v-for="s in squares" :key="s.i" :class="['square', s.light ? 'white' : 'black']" :x="s.x" :y="s.y" width="40" height="40" />
      </g>
      <use v-for="p in pieces" :key="p.i" :href="'#' + p.id" :transform="`translate(${p.x},${p.y})`" />
    </svg>
  </span>
</template>

<script setup>
  import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
  import { boardColorCSS } from '@/composables/boardColors.js'
  import { useConnectionStore } from '@/stores/connectionStore'

  const props = defineProps({
    fen : { type : String, required : true },
    side : { type : String, default : "w" },       // whose side is at the bottom
    size : { type : Number, default : 104 }
  })
  const cssClass = boardColorCSS(useConnectionStore().getBoardColors)

  const at = (i) => ({ i, x : 40 * (i % 8), y : 40 * Math.floor(i / 8) })
  const squares = Array.from({ length : 64 }, (_, i) => ({ ...at(i), light : (i % 8 + Math.floor(i / 8)) % 2 == 0 }))
  const pieces = computed(() => {
    const letters = props.fen.split(" ")[0].replace(/\//g, "").replace(/\d/g, (n) => " ".repeat(Number(n))).split("")
    if (props.side == "b") letters.reverse()
    return letters.map((c, i) => c == " " ? null : { ...at(i), id : (c == c.toUpperCase() ? "w" : "b") + c.toLowerCase() }).filter(Boolean)
  })

  const place = ref(null)
  const seen = ref(false)
  let observer = null
  onMounted(() => {
    if (typeof IntersectionObserver == "undefined") { seen.value = true; return }
    observer = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      seen.value = true
      observer.disconnect()
    }, { rootMargin : "300px" })
    observer.observe(place.value)
  })
  onBeforeUnmount(() => { if (observer) observer.disconnect() })
</script>

<style scoped>
.board-diagram { display: block; flex: none; outline: 1px solid rgba(128, 128, 128, 0.7); }
.board-diagram svg { display: block; width: 100%; height: 100%; }
</style>
