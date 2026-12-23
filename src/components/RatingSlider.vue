<!-- A rating to set, as in Puzzles: the number, a level's name under it (if it has one),
     the slider, and how to say it. For Exercises and the Endgame Trainer. -->
<template>
  <div class="rs-all">
    <div aria-live="polite">
      <div class="rs-value">{{ shown }}</div>
      <div v-if="level" class="rs-level">{{ level(shown) }}</div>
    </div>
    <ion-range :min="lowest" :max="highest" :step="1" :value="shown" :pin="true" :aria-label="title"
               @ionInput="(e) => shown = e.detail.value" @ionChange="(e) => emit('change', e.detail.value)">
      <div slot="start">{{ lowest }}</div>
      <div slot="end">{{ highest }}</div>
    </ion-range>
    <p v-if="note" class="rs-note">{{ note }}</p>
  </div>
</template>

<script setup>
  import { ref, watch } from 'vue'
  import { IonRange } from '@ionic/vue'

  const props = defineProps({
    title : { type : String, default : "" },
    lowest : { type : Number, default : 400 },
    highest : { type : Number, default : 2400 },
    value : { type : Number, default : 1500 },
    level : { type : Function, default : null },      // a rating's name: 1500 -> "Intermediate"
    note : { type : String, default : "" }
  })
  const emit = defineEmits(['change'])               // the slider was let go: the rating
  const shown = ref(props.value)
  watch(() => props.value, (value) => shown.value = value)
</script>

<style scoped>
.rs-all { padding: 24px 20px; text-align: center; }
.rs-value { font-size: 44px; font-weight: 700; margin: 12px 0 0; }
.rs-level { font-size: 26px; font-weight: 600; margin: 4px 0 0; }
.rs-all ion-range { margin-top: 20px; }
.rs-note { margin-top: 24px; font-size: 16px; opacity: 0.85; }
</style>
