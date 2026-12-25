<template>
  <!-- Play: the Pawn Game, and who to race -->
  <div class="kd-screen">
    <KidsWater />
    <div class="kd-top"><h1 class="kd-big">Play</h1></div>
    <div class="kd-story kd-race">
      <svg :viewBox="scene.box" preserveAspectRatio="xMidYMid slice" aria-hidden="true" :style="{ background : scene.sky }" v-html="scene.svg"></svg>
      <div class="kd-tale">
        <div><h2>The Pawn Game</h2><p>{{ TALE }}</p></div>
        <button class="kd-speaker" aria-label="Read to me" @click="readAloud(TALE)"><KidsIcon name="speaker" :size="32" /></button>
      </div>
      <div class="kd-rivals">
        <button v-for="(v, i) in RIVALS" :key="v.kind" :data-rival="v.kind" :style="{ background : ['#e3f6d5', '#fff3c4', '#ffd9c2'][i] }" @click="emit('race', i)">
          <KidsFigure :name="v.kind" :width="70" /><span><b>{{ v.name }}</b><small>{{ v.about }}</small></span>
          <KidsIcon v-if="done[v.kind]" name="star" :size="30" class="kd-beaten" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
  import KidsFigure from './KidsFigure.vue'
  import KidsIcon from './KidsIcon.vue'
  import KidsWater from './KidsWater.vue'
  import { sceneOf } from '@/kids/cast.js'
  import { RIVALS } from '@/kids/pawnRace.js'
  import { doneSteps } from '@/kids/progress.js'
  import { readAloud } from '@/kids/readAloud.js'
  const emit = defineEmits(['race'])
  const scene = sceneOf("race"), done = doneSteps()
  const TALE = "It's a race! The first pawn all the way across wins. Who do you want to race?"
</script>
