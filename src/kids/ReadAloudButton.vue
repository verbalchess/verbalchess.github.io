<template>
  <button v-if="kidsWordsOn() && canReadAloud()" class="read-aloud" type="button" aria-label="Read to me" @click="read">
    <svg width="26" height="26" viewBox="0 0 46 46" aria-hidden="true"><path d="M5 17h8l11-9v30l-11-9H5z" fill="#0b3440" stroke="#0b3440" stroke-width="3" stroke-linejoin="round"/><path d="M31 16q5 7 0 14M37 10q10 13 0 26" fill="none" stroke="#0b3440" stroke-width="4" stroke-linecap="round"/></svg>
  </button>
</template>

<script setup>
  // In Fun Text, a speaker beside the words: it reads them when it's tapped
  import { onBeforeUnmount, watch } from 'vue'
  import { kidsWordsOn } from '@/kids/kidsText.js'
  import { readAloud, stopReading, canReadAloud } from '@/kids/readAloud.js'
  const props = defineProps({ text : { type : String, default : "" } })
  let reading = false                  // (only what this button started is stopped, not the program's own voice)
  function read() { readAloud(props.text); reading = true }
  function stop() { if (reading) { reading = false; stopReading() } }
  watch(() => props.text, stop)        // other words on the screen, or none: the lesson was left
  onBeforeUnmount(stop)
</script>

<style scoped>
.read-aloud { float: right; width: 46px; height: 46px; margin: 6px 6px 4px 8px; padding: 0; display: flex; align-items: center; justify-content: center; border: 2.5px solid #0b3440; border-radius: 23px; background: #ffd23f; cursor: pointer; }
.read-aloud:focus-visible { outline: 3px solid #1f5fd6; outline-offset: 2px; }
</style>
