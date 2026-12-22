<template>
  <!-- Stockfish's best moves with their scores, to look at only (the Endgame Trainer,
       Exercises): exploreLines.js's lines. note: a line about the ones marked ✓ -->
  <div class="scores-panel">
    <div v-if="thinking" class="scores-thinking" role="status">{{ thinkingText }}</div>
    <div v-for="l in lines" :key="l.uci" class="scores-move">
      <span class="scores-san">{{ l.known ? "✓ " : "" }}{{ l.san }}</span>
      <span class="scores-score" :class="{ 'scores-plus' : l.white > 0, 'scores-minus' : l.white < 0 }">{{ l.text }}</span>
    </div>
    <div v-if="note" class="scores-note">{{ note }}</div>
    <div class="scores-note">{{ scoresNote }}</div>
  </div>
</template>

<script setup>
  import { translatePhrase } from '@/composables/translation'
  defineProps({ lines : { type : Array, required : true }, thinking : { type : Boolean, default : false },
                note : { type : String, default : "" } })
  const thinkingText = translatePhrase("Stockfish is thinking") + "..."
  const scoresNote = translatePhrase("Scores are for White: + White is better, - Black is better.")
</script>

<style scoped>
.scores-panel { padding: 8px 2px; text-align: left; }
.scores-thinking { font-style: italic; margin: 6px 0; }
.scores-move { display: flex; width: 100%; box-sizing: border-box; justify-content: space-between; padding: 8px 10px; margin: 4px 0;
               border-radius: 6px; font-size: 1em; background: rgba(var(--ion-color-primary-rgb), 0.12); }
.scores-san { font-weight: 600; }
.scores-score { font-variant-numeric: tabular-nums; }
.scores-plus { color: var(--ion-color-success); }
.scores-minus { color: var(--ion-color-danger); }
.scores-note { font-size: 0.8em; opacity: 0.7; margin-top: 8px; }
</style>
