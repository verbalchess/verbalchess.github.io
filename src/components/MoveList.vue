<template>
  <!-- The moves of a game, to go back or forward to (the Endgame Trainer, Exercises).
       rows: [{ number : "24.", moves : [{ ply, san, spoken }] }]; now: how many are on the board -->
  <div v-if="rows.length" class="moves" role="list">
    <span v-for="(row, i) in rows" :key="i" class="round" role="listitem">
      <span class="number">{{ row.number }}</span>
      <button type="button" v-for="m in row.moves" :key="m.ply" class="move" :aria-label="m.spoken"
              :aria-current="m.ply == now ? 'step' : undefined"
              :class="{ 'move-now' : m.ply == now, 'move-later' : m.ply > now }" @click="emit('go', m.ply)">{{ m.san }}</button>
    </span>
  </div>
</template>

<script setup>
  defineProps({ rows : { type : Array, required : true }, now : { type : Number, default : 0 } })
  const emit = defineEmits(['go'])
</script>

<style scoped>
.moves { display: flex; flex-wrap: wrap; justify-content: flex-start; gap: 2px 10px; margin: 10px 4px; text-align: left; }
.round { display: inline-flex; align-items: baseline; gap: 2px; }
.number { opacity: 0.65; }
.move { background: none; color: inherit; font: inherit; border: none; border-radius: 5px; padding: 5px 6px; cursor: pointer; }
.move-now { background: var(--ion-color-primary); color: var(--ion-color-primary-contrast); }
.move-later { opacity: 0.45; }
</style>
