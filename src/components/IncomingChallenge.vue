<template>
  <!-- a challenge from a Lichess friend, over whatever screen is showing -->
  <div class="ic-backdrop" role="alertdialog" aria-modal="true" aria-labelledby="ic-title" aria-describedby="ic-details">
    <div class="ic-card" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
      <div id="ic-title" class="ic-title">{{ title }}</div>
      <div id="ic-details" class="ic-details">{{ details }}</div>
      <div class="ic-buttons">
        <ion-button shape="round" :disabled="busy" @click="emit('answer', 'accept')">{{ acceptLabel }}</ion-button>
        <ion-button shape="round" fill="outline" :disabled="busy" @click="emit('answer', 'decline')">{{ declineLabel }}</ion-button>
      </div>
      <div class="ic-voice" v-if="useVoice">{{ voiceHint }}</div>
      <div class="ic-status" aria-live="polite">{{ status }}</div>
    </div>
  </div>
</template>

<script setup>
  // Shown by App.vue when a friend challenges the user on Lichess
  // (see composables/lichessEvents.js). Accept starts the game; Decline tells
  // the friend. By voice: "command accept", "command decline".

  import { IonButton } from '@ionic/vue'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'

  const props = defineProps({
    title : { type : String, default : "" },
    details : { type : String, default : "" },
    status : { type : String, default : "" },
    busy : { type : Boolean, default : false },
    useVoice : { type : Boolean, default : false },
    isDark : { type : Boolean, default : true },
  })
  const emit = defineEmits(['answer'])

  const acceptLabel = translateEnglishWords("Accept")
  const declineLabel = translateEnglishWords("Decline")
  const voiceHint = translatePhrase("Say: command accept, or command decline.")
</script>

<style scoped>
.ic-backdrop {
  position: fixed;
  inset: 0;
  z-index: 10000;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}
.ic-card {
  max-width: 420px;
  width: 100%;
  border-radius: 14px;
  padding: 20px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.4);
  text-align: center;
}
.ic-title { font-size: 1.25em; font-weight: bold; margin-bottom: 8px; }
.ic-details { font-size: 1em; margin-bottom: 14px; }
.ic-buttons { display: flex; justify-content: center; gap: 12px; }
.ic-voice { font-size: 0.85em; opacity: 0.75; margin-top: 10px; }
.ic-status { font-size: 0.9em; margin-top: 8px; min-height: 1.2em; }
</style>
