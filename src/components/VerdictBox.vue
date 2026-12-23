<!-- An exercise or endgame is answered: solved or not, big and solid so it can't be missed, with
     why and what to do next. small: only the first line, while the player plays on. -->
<template>
  <div class="vb-all" :class="[verdict.right ? 'vb-solved' : 'vb-missed', { 'vb-small' : small }]" aria-live="polite">
    <div class="vb-word">{{ verdict.right ? "✓" : "✗" }} {{ verdict.word }}</div>
    <template v-if="!small">
      <div v-if="verdict.text">{{ verdict.text }}</div>
      <div v-if="next" class="vb-next">{{ next }}</div>
    </template>
  </div>
</template>

<script setup>
  defineProps({
    verdict : { type : Object, required : true },     // { right, word, text }
    next : { type : String, default : "" },           // what to do now
    small : { type : Boolean, default : false }
  })
</script>

<style scoped>
.vb-all { margin: 8px 6px; padding: 12px 14px; border-radius: 10px; color: #fff; font-size: 17px; font-weight: 600; line-height: 1.4; }
.vb-word { font-size: 30px; font-weight: 800; line-height: 1.2; }
.vb-solved { background: #1f7a38; }
.vb-missed { background: #b23434; }
.vb-small { padding: 5px 14px; }
.vb-small .vb-word { font-size: 18px; }
.vb-next { margin-top: 4px; font-size: 15px; font-weight: 400; opacity: 0.95; }
</style>
