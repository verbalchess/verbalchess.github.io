<template>
  <!-- 64 buttons, a8 to h1, and what moves over them -->
  <div class="kd-board" :style="{ transform : shake }">
    <div class="kd-squares">
      <button v-for="c in cells" :key="c.square" :aria-label="c.label" :data-square="c.square" :style="{ background : c.bg, boxShadow : c.ring ? 'inset 0 0 0 5px ' + c.ring : 'none' }"
              @click="emit('tap', c.square)">
        <KidsIcon v-if="c.pad" name="pad" :size="37" class="kd-under" />
        <span v-if="c.dot" class="kd-dot"></span>
        <KidsFigure v-if="c.figure" :name="c.figure" :width="43" />
        <KidsIcon v-if="c.star" name="star" :size="32" class="kd-star" />
        <span v-if="c.foot" class="kd-foot" :style="{ background : c.footFill }">{{ c.foot }}</span>
      </button>
    </div>
    <div v-if="mover" class="kd-mover" :style="{ left : mover.x - mover.width / 2 + 'px', top : mover.y - mover.up + 'px', transform : mover.squash || 'none' }">
      <KidsFigure :name="mover.figure" :width="mover.width" :label="mover.label" />
    </div>
    <div v-if="shout" class="kd-shout" aria-hidden="true" :style="{ top : shoutLow ? '250px' : '70px' }">{{ shout }}</div>
  </div>
</template>

<script setup>
  import KidsFigure from './KidsFigure.vue'
  import KidsIcon from './KidsIcon.vue'
  defineProps({
    cells : { type : Array, required : true },      // { square, label, bg, ring, star, dot, pad, figure, foot, footFill }
    mover : { type : Object, default : null },       // { figure, label, x, y (the middle of its square), width, up, squash }
    shake : { type : String, default : "none" },
    shout : { type : String, default : "" },
    shoutLow : { type : Boolean, default : false }
  })
  const emit = defineEmits(['tap'])
</script>
