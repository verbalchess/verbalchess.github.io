<template>
  <!-- 64 buttons, a8 to h1, and what moves over them. The usual board: the pieces and colors of
       Preferences, so that what a child learns here looks the same everywhere else -->
  <div class="kd-board" :style="{ transform : shake }">
    <div class="kd-squares">
      <button v-for="c in cells" :key="c.square" :aria-label="c.label" :data-square="c.square" :style="{ background : c.bg, boxShadow : c.ring ? 'inset 0 0 0 5px ' + c.ring : 'none' }"
              @click="emit('tap', c.square)">
        <i v-if="c.square[0] == 'a'" class="kd-rank" :style="{ color : ink(c.square) }">{{ c.square[1] }}</i>
        <i v-if="c.square[1] == '1'" class="kd-file" :style="{ color : ink(c.square) }">{{ c.square[0] }}</i>
        <span v-if="c.dot" class="kd-dot"></span>
        <KidsPiece v-if="c.piece" :id="c.piece" />
        <KidsIcon v-if="c.star" name="star" :size="32" class="kd-star" />
        <span v-if="c.foot" class="kd-foot" :style="{ background : c.footFill }">{{ c.foot }}</span>
      </button>
    </div>
    <div v-if="mover" class="kd-mover" :style="{ left : mover.x - SQUARE / 2 + 'px', top : mover.y - SQUARE / 2 + 'px', transform : mover.squash || 'none' }">
      <KidsPiece :id="mover.piece" />
    </div>
    <div v-if="shout" class="kd-shout" aria-hidden="true" :style="{ top : shoutLow ? '265px' : '76px' }">{{ shout }}</div>
  </div>
</template>

<script setup>
  import KidsPiece from './KidsPiece.vue'
  import KidsIcon from './KidsIcon.vue'
  import { SQUARE, isDark } from '@/kids/board.js'
  import { boardColorScheme } from '@/composables/boardColors.js'
  import { useConnectionStore } from '@/stores/connectionStore'
  const scheme = boardColorScheme(useConnectionStore().getBoardColors)
  const ink = (s) => isDark(s) ? scheme.light : scheme.dark
  defineProps({
    cells : { type : Array, required : true },      // { square, label, bg, ring, star, dot, piece, foot, footFill }
    mover : { type : Object, default : null },       // { piece, x, y (the middle of its square), squash }
    shake : { type : String, default : "none" },
    shout : { type : String, default : "" },
    shoutLow : { type : Boolean, default : false }
  })
  const emit = defineEmits(['tap'])
</script>
