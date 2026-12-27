<template>
  <!-- Eye gaze move buttons (see composables/eyegazeButtons.js): at most 8 big
       buttons; green plays its move, red opens its group. -->
  <div class="eg-panel" :style="{ height : height + 'px' }" role="group" :aria-label="panelLabel">
    <div v-for="(row, r) in rows" :key="trigger + '-' + level + '-' + r" class="eg-row">
      <template v-for="(item, c) in row" :key="c">
        <button v-if="item" type="button" class="eg-button" :class="item.single ? 'eg-move' : 'eg-group'"
                :style="{ height : buttonHeight + 'px' }" @click="choose(item)"
                @pointerenter="pointerOn(item)" @pointermove="pointerOn(item)" @pointerleave="pointerOff">
          <span class="eg-inside">
          <svg class="eg-piece" viewBox="0 0 40 40" aria-hidden="true">
            <use :href="'#' + item.color + item.piece" />
          </svg>
          <!-- the move or squares, with the piece's own square small under it: "Na3" over "(b1a3)" -->
          <span class="eg-label">
            <span class="eg-main">{{ parts(item.label).main }}</span>
            <span v-if="parts(item.label).sub" class="eg-sub">{{ parts(item.label).sub }}</span>
          </span>
          </span>
        </button>
        <span v-else class="eg-button eg-empty" :style="{ height : buttonHeight + 'px' }"></span>
      </template>
    </div>
  </div>
</template>

<script setup>
  // moves: chess.js verbose moves of the position, each with arrayIndex (its
  // index in the screen's availableMoves). Emits "move" with that index, and
  // "choosing" (true while a group is open, so the screen can offer Undo).
  // trigger: change it to show the full list again (a new position, or Undo).
  // Also emits "hover" (Henry, Dec 27) with the move of the green button being looked at, so
  // the screen can show it as an arrow on the board, and with null when the buttons change.
  // The arrow isn't taken away when the pointer leaves the button: with an eye tracker the
  // pointer is where the eyes are, and they go to the board to look at the arrow.
  import { ref, computed, watch, onBeforeUnmount } from 'vue'
  import { buildEyegazeButtons } from '@/composables/eyegazeButtons.js'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'

  const props = defineProps({
    moves : { type : Array, default : () => [] },
    blind : { type : Boolean, default : false },       // blindfold pieces: group by file, no move names
    height : { type : Number, default : 400 },         // the panel's height in px
    trigger : { type : Number, default : 0 }
  })
  const emit = defineEmits(['move', 'choosing', 'hover'])

  // How long the pointer rests on a green button before its move is shown: long enough that
  // sweeping across the buttons shows nothing. Longer just after the buttons change: opening
  // a red group puts a green button under the pointer at once, before it has been chosen,
  // and the eyes need time to go back to the board without an arrow flashing up.
  const HOVER_REST_MS = 250
  const HOVER_AFTER_CHANGE_MS = 1000
  let hoverTimer = null
  let restingOn = null                     // the button the pointer is on
  let changedAt = 0
  // (pointermove too: when the buttons change under a pointer that is already there, the
  // browser reports it entering the new button only once it moves)
  function pointerOn(item) {
    if (item === restingOn)
      return
    clearTimeout(hoverTimer)
    restingOn = item
    if (!item.single || props.blind)       // (blindfold: nothing on the board gives the move away)
      return
    const wait = Math.max(HOVER_REST_MS, changedAt + HOVER_AFTER_CHANGE_MS - Date.now())
    hoverTimer = setTimeout(() => emit('hover', item.moves[0]), wait)
  }
  function pointerOff() {
    clearTimeout(hoverTimer)
    restingOn = null
  }
  function buttonsChanged() {
    clearTimeout(hoverTimer)
    restingOn = null
    changedAt = Date.now()
    emit('hover', null)
  }
  onBeforeUnmount(() => clearTimeout(hoverTimer))

  const shown = ref(props.moves)         // the moves the buttons are made from (all, or an open group)
  const level = ref(0)                   // 0 = all the moves; 1, 2 = inside a group
  const panelLabel = translatePhrase("Move buttons")

  const rows = computed(() => shown.value.length ? buildEyegazeButtons(shown.value, props.blind, translateEnglishWords) : [])
  // as in ChessVis: a quarter of 85% of the space, bigger when there are fewer rows
  const buttonHeight = computed(() => {
    const base = props.height * 0.85 / 4
    return rows.value.length == 3 ? base * 1.33 : rows.value.length <= 2 ? base * 2 : base
  })

  function reset() {
    buttonsChanged()
    shown.value = props.moves
    if (level.value != 0) {
      level.value = 0
      emit('choosing', false)
    }
  }
  watch(() => [props.moves, props.trigger], reset)
  // "Na3 (b1a3)" -> Na3 and (b1a3); "e3 & e4  (e2)" -> e3 & e4 and (e2); "Knights" -> Knights
  function parts(label) {
    const m = String(label).match(/^(.*?)\s*(\(.*\))$/)
    return m && m[1] ? { main : m[1], sub : m[2] } : { main : label, sub : "" }
  }

  function choose(item) {
    if (item.single) {
      emit('move', item.moves[0].arrayIndex)
      return
    }
    buttonsChanged()
    shown.value = item.moves
    level.value++
    emit('choosing', true)
  }
</script>

<style scoped>
.eg-panel {
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  gap: 1.5%;
  padding-top: 4px;
}
.eg-row {
  display: flex;
  justify-content: center;
  gap: 2%;
}
.eg-button {
  width: 47%;
  border: none;
  border-radius: 6px;
  color: black;
  font-weight: 600;
  cursor: pointer;
  padding: 0;
  /* the words and the piece are sized from the button (cqw, cqh), so they always fit */
  container-type: size;
}
.eg-inside {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.25em;
  font-size: clamp(14px, min(12cqw, 30cqh), 44px);
}
.eg-move { background: #66b266; }
.eg-move:hover { background: #84c184; }
.eg-group { background: #ff4c4c; }
.eg-group:hover { background: #ff6f6f; }
.eg-empty { visibility: hidden; }
.eg-piece { width: 1.9em; height: 1.9em; flex: none; }
.eg-label { display: flex; flex-direction: column; align-items: center; line-height: 1.15; white-space: nowrap; }
.eg-sub { font-size: 0.6em; font-weight: 500; }
</style>
