<template>
  <!-- somebody says something; the speaker reads it -->
  <div class="kd-says">
    <slot />
    <div class="kd-bubble">
      <div class="kd-line" :class="{ 'kd-long' : say.length > 28 }" aria-live="polite">{{ say }}</div>
      <button v-if="canReadAloud()" class="kd-speaker" aria-label="Read to me" @click="readAloud(say)"><KidsIcon name="speaker" :size="32" /></button>
    </div>
  </div>
</template>

<script setup>
  import KidsIcon from './KidsIcon.vue'
  import { readAloud, canReadAloud } from '@/kids/readAloud.js'
  defineProps({ say : { type : String, default : "" } })
</script>
