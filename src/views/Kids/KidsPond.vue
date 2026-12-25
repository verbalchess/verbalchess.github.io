<template>
  <div class="kd-screen">
    <svg class="kd-water" viewBox="0 0 390 844" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 0h70c-8 60 30 90 6 150s-60 60-50 130-10 80-26 90z" fill="#58b368"/><path d="M-2000 0H1v370H-2000z" fill="#58b368"/>
      <path d="M390 330c-40 20-24 80-44 120s-10 90 14 120 4 110 30 130z" fill="#58b368"/><path d="M389 330h2000v350H389z" fill="#58b368"/>
      <path d="M0 668c80-30 130 6 200-6s130-24 190 0v190H0z" fill="#58b368"/><path d="M-2000 668H1v600H-2000zM389 662h2000v600H389z" fill="#58b368"/>
      <g stroke="#3f9c50" stroke-width="7" stroke-linecap="round" fill="none"><path d="M18 210V140M34 220v-52"/></g>
      <g fill="#8a4b22"><rect x="11" y="112" width="14" height="36" rx="7"/><rect x="27" y="142" width="14" height="32" rx="7"/></g>
      <g fill="none" stroke="#a8e6ed" stroke-width="4" stroke-linecap="round"><path d="M300 200q12-8 24 0t24 0M180 410q10-8 20 0t20 0M40 560q12-8 24 0t24 0M290 480q10-8 20 0"/></g>
    </svg>
    <svg class="kd-water" :width="390" :height="height" :viewBox="'0 0 390 ' + height" aria-hidden="true">
      <polyline :points="pads.map(([x, y]) => x + 44 + ',' + (y + 42)).join(' ')" fill="none" stroke="#c9f1f5" stroke-width="10" stroke-linecap="round" stroke-dasharray="2 22"/>
    </svg>
    <div class="kd-top kd-pond-top">
      <div class="kd-count"><KidsIcon name="star" :size="28" />{{ stars }}</div>
      <button class="kd-grownups" @click="emit('grownups')">Grown-ups</button>
    </div>

    <template v-for="(s, i) in PATH" :key="s">
      <button class="kd-pad" :style="{ left : pads[i][0] + 'px', top : pads[i][1] + 'px' }" :data-step="s"
              :aria-label="NAMES[i] + (done[s] ? ', done' : i == here ? ', next' : '')" @click="emit('open', s)">
        <svg width="88" height="80" viewBox="0 0 88 80" aria-hidden="true">
          <ellipse cx="44" cy="46" rx="43" ry="33" fill="#2f8a9a" opacity=".35"/>
          <path d="M44 38L80 22A42 34 0 1 1 66 11z" :fill="look(i).pad" :stroke="look(i).edge" stroke-width="3" stroke-linejoin="round"/>
          <path :d="SHAPES[s]" :fill="look(i).ink" transform="translate(18 18) scale(.96)"/>
        </svg>
        <span :class="pads[i][0] > 200 ? 'kd-left' : 'kd-right'">{{ NAMES[i] }}</span>
      </button>
      <KidsIcon v-if="done[s]" name="star" :size="34" class="kd-earned" :style="{ left : pads[i][0] + 64 + 'px', top : pads[i][1] - 14 + 'px' }" />
    </template>

    <svg v-if="ring < 1" class="kd-ring" width="120" height="60" viewBox="0 0 120 60" aria-hidden="true" :style="{ left : pads[here][0] - 16 + 'px', top : pads[here][1] + 16 + 'px', opacity : 1 - ring }">
      <ellipse cx="60" cy="30" :rx="40 + 18 * ring" :ry="18 + 9 * ring" fill="none" stroke="#fff" stroke-width="5"/>
    </svg>
    <div class="kd-mover" :style="{ left : frog.x + 'px', top : frog.y + 'px', transform : frog.squash }">
      <KidsFigure :name="frog.air ? 'hopLeap' : 'hop'" :width="104" :hat="hatWorn()" label="Hop the frog" />
    </div>

    <button class="kd-go kd-above-tabs" @click="next === PATH.length ? emit('play') : emit('open', PATH[next])">
      {{ next === PATH.length ? "Play!" : "Next" }}<KidsIcon name="next" />
    </button>
  </div>
</template>

<script setup>
  // The path of Fun Screen: a lily pad for each lesson, and Hop on the next one. After a lesson he
  // jumps on. Every pad can be tapped, so nobody is stuck, and a lesson can be played again.
  import { ref, computed, onMounted } from 'vue'
  import KidsFigure from './KidsFigure.vue'
  import KidsIcon from './KidsIcon.vue'
  import { PATH, doneSteps, nextStep, starCount, hatWorn } from '@/kids/progress.js'
  import { useMotion } from '@/kids/board.js'

  const props = defineProps({
    height : { type : Number, required : true },
    from : { type : Number, default : -1 }                // the pad Hop comes from (-1: he's there already)
  })
  const emit = defineEmits(['open', 'play', 'grownups'])
  const NAMES = ["Penny", "Rook", "Bishop", "Queen", "King", "Knight", "Crown"]
  const BASE = "M10 37h28v6H10z"
  const SHAPES = {
    penny : "M24 8a8 8 0 0 1 5 14l4 15H15l4-15a8 8 0 0 1 5-14z" + BASE, rook : "M11 7h7v5h4V7h4v5h4V7h7v12l-4 4v12H15V23l-4-4z" + BASE,
    bishop : "M24 4c8 6 11 12 11 18 0 6-4 11-8 13h-6c-4-2-8-7-8-13 0-6 3-12 11-18z" + BASE, queen : "M6 13l9 8 3-14 6 12 6-12 3 14 9-8-6 22H12z" + BASE,
    king : "M22 2h4v4h4v4h-4v5c4-2 10-1 12 4 2 6-3 11-5 16H15c-2-5-7-10-5-16 2-5 8-6 12-4v-5h-4V6h4z" + BASE,
    knight : "M14 35c0-9 8-11 8-17l-7 4-5-5 8-9 1-5 5 4c9 1 13 9 13 18v10z" + BASE, crown : "M7 38V13l9 9 8-15 8 15 9-9v25z"
  }
  const done = doneSteps(), stars = starCount(done), next = nextStep(done), here = Math.min(next, PATH.length - 1)
  // the pads, between the top row and the big button
  const pads = computed(() => {
    const top = 88, gap = Math.min(82.5, (props.height - 262 - top) / 6)
    return [40, 222, 60, 236, 66, 230, 122].map((x, i) => [x, Math.round(top + gap * (6 - i))])
  })
  const look = (i) => i == here && !(next == PATH.length) ? { pad : "#ffd23f", edge : "#0b3440", ink : "#0b3440" } :
                      done[PATH[i]] ? { pad : "#fff", edge : "#0b3440", ink : "#0b3440" } : { pad : "#4aa65a", edge : "#2e7d3a", ink : "#17572a" }

  const start = props.from >= 0 && props.from != here ? props.from : here
  const t = ref(start == here ? 1 : 0), ring = ref(1)
  const { run, later } = useMotion()
  onMounted(() => {
    if (start != here)
      later(600, () => run(950, (x) => t.value = x, () => { t.value = 1; run(550, (x) => ring.value = x, () => ring.value = 1) }))
  })
  const frog = computed(() => {
    const crouch = 0.18, up = t.value < 1 ? Math.max(0, (t.value - crouch) / (1 - crouch)) : 1, [ax, ay] = pads.value[start], [bx, by] = pads.value[here]
    let wide = 1, tall = 1
    if (t.value < crouch) { tall = 1 - 0.28 * Math.sin(Math.PI / 2 * t.value / crouch); wide = 2 - tall }
    else if (t.value < 1) { tall = 1 + 0.12 * Math.sin(Math.PI * up); wide = 1 / tall }
    else if (ring.value < 1) { tall = 1 - 0.25 * Math.sin(Math.PI * Math.min(1, ring.value * 2.2)); wide = 2 - tall }
    return { x : ax + (bx - ax) * up - 8, y : ay + (by - ay) * up - 520 * up * (1 - up) - 40, air : up > 0 && up < 1, squash : `scale(${wide.toFixed(3)},${tall.toFixed(3)})` }
  })
</script>
