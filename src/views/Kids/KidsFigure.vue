<template>
  <svg :width="width" :height="height" :viewBox="figure.box" class="kd-figure" :role="label ? 'img' : null" :aria-label="label || null"
       :aria-hidden="label ? null : 'true'" v-html="drawing"></svg>
</template>

<script setup>
  // One of the characters (kids/cast.js), at any size
  import { computed } from 'vue'
  import { FIGURES, HATS } from '@/kids/cast.js'
  const props = defineProps({
    name : { type : String, required : true },
    width : { type : Number, default : 48 },
    hat : { type : String, default : "" },            // (Hop)
    label : { type : String, default : "" }           // for a screen reader; without one it's only decoration
  })
  const figure = computed(() => FIGURES[props.name])
  const height = computed(() => { const [, , w, h] = figure.value.box.split(" ").map(Number); return Math.round(props.width * h / w) })
  const drawing = computed(() => figure.value.svg + (HATS[props.hat] ? `<g transform="${HATS[props.hat].on}">${HATS[props.hat].svg}</g>` : ""))
</script>
