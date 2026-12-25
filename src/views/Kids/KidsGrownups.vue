<template>
  <div class="kd-screen kd-grown">
    <div class="kd-top"><h1>For grown-ups</h1><button class="kd-grownups" @click="emit('back')">Done</button></div>
    <div class="kd-grown-list">
      <section>
        <h2>Finished so far<span v-if="name">: {{ name }}</span></h2>
        <p v-for="(l, s) in LESSONS" :key="s"><span>{{ l.title }}</span><b>{{ done[s] ? "✓" : "–" }}</b></p>
        <p v-for="v in RIVALS" :key="v.kind"><span>The Pawn Game: beat {{ v.name }}</span><b>{{ done[v.kind] ? "✓" : "–" }}</b></p>
        <p v-for="v in RIVALS" :key="'big_' + v.kind"><span>The Big Game: beat {{ v.name }}</span><b>{{ done["big_" + v.kind] ? "✓" : "–" }}</b></p>
      </section>
      <section>
        <button @click="emit('version')">Change to the original or Fun Text</button>
        <button @click="emit('preferences')">Preferences and player profiles</button>
        <button @click="again">{{ sure ? "Tap again to erase the stars" : "Start over" }}</button>
      </section>
      <small>No account, no chat, no ads. The stars stay on this device, with the player's profile.</small>
    </div>
  </div>
</template>

<script setup>
  import { ref } from 'vue'
  import { LESSONS } from '@/kids/stories.js'
  import { RIVALS } from '@/kids/pawnRace.js'
  import { doneSteps, startOver } from '@/kids/progress.js'
  import { profileLabel } from '@/composables/profiles.js'
  const emit = defineEmits(['back', 'preferences', 'version'])
  const done = ref(doneSteps()), sure = ref(false), name = profileLabel()
  function again() {
    if (!sure.value) { sure.value = true; return }
    startOver()
    done.value = doneSteps()
    sure.value = false
  }
</script>
