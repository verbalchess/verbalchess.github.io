<template>
  <!-- Play: the Pawn Game or the Big Game, and against whom -->
  <div class="kd-screen">
    <KidsWater />
    <div class="kd-top"><h1 class="kd-big">Play</h1></div>
    <div class="kd-story kd-race">
      <svg :viewBox="scene.box" preserveAspectRatio="xMidYMid slice" aria-hidden="true" :style="{ background : scene.sky }" v-html="scene.svg"></svg>
      <div class="kd-games" role="group" aria-label="Which game">
        <button v-for="(g, id) in GAMES" :key="id" :data-game="id" :class="{ 'kd-on' : game == id }" :aria-pressed="game == id" @click="emit('game', id)">{{ g.name }}</button>
      </div>
      <div class="kd-tale">
        <p>{{ GAMES[game].tale }}</p>
        <button v-if="canReadAloud()" class="kd-speaker" aria-label="Read to me" @click="readAloud(GAMES[game].tale)"><KidsIcon name="speaker" :size="32" /></button>
      </div>
      <div class="kd-rivals">
        <button v-for="(v, i) in RIVALS" :key="v.kind" :data-rival="v.kind" :style="{ background : ['#e3f6d5', '#fff3c4', '#ffd9c2'][i] }" @click="emit('against', i)">
          <KidsFigure :name="v.kind" :width="70" /><span><b>{{ v.name }}</b><small>{{ v.about }}</small></span>
          <KidsIcon v-if="done[GAMES[game].star + v.kind]" name="star" :size="30" class="kd-beaten" />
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
  import { readAloud, canReadAloud } from '@/kids/readAloud.js'
  defineProps({ game : { type : String, required : true } })       // pawns or big
  const emit = defineEmits(['game', 'against'])
  const scene = sceneOf("race"), done = doneSteps()
  const GAMES = {
    pawns : { name : "Pawn Game", star : "", tale : "It's a race! The first pawn all the way across wins. Who do you want to race?" },
    big : { name : "Big Game", star : "big_", tale : "Everybody plays! Catch the black king and you win. Who do you want to play?" }
  }
</script>
