<template>
  <svg :width="size" :height="size" :viewBox="ICONS[name][0]" aria-hidden="true" class="kd-figure" v-html="ICONS[name][1]"></svg>
</template>

<script setup>
  // The small drawings on the buttons
  defineProps({ name : { type : String, required : true }, size : { type : Number, default : 34 } })
  const LINE = 'stroke="#0b3440" stroke-linejoin="round" stroke-linecap="round"'
  const ICONS = {
    back : ["0 0 34 34", `<path d="M21 7L11 17l10 10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`],
    next : ["0 0 34 34", `<path d="M8 5l19 12L8 29z" fill="#0b3440" ${LINE} stroke-width="4"/>`],
    speaker : ["0 0 46 46", `<path d="M5 17h8l11-9v30l-11-9H5z" fill="#0b3440" ${LINE} stroke-width="3"/><path d="M31 16q5 7 0 14M37 10q10 13 0 26" fill="none" ${LINE} stroke-width="4"/>`],
    bulb : ["0 0 46 46", `<path d="M23 4a14 14 0 0 1 8 25v5H15v-5a14 14 0 0 1 8-25z" fill="#ffd23f" ${LINE} stroke-width="3.500"/><path d="M17 41h12" ${LINE} stroke-width="4"/>`],
    undo : ["0 0 34 34", `<path d="M12 6L5 13l7 7M6 13h14a8 8 0 0 1 0 16h-6" fill="none" ${LINE} stroke-width="4.500"/>`],
    star : ["0 0 24 24", `<path d="M12 2l3 6.600 7.200.8-5.400 4.900 1.500 7.100L12 17.800 5.700 21.400l1.500-7.100L1.800 9.400 9 8.600z" fill="#ffb400" ${LINE} stroke-width="1.500"/>`],
    lock : ["0 0 26 28", `<path d="M7 13V9a6 6 0 0 1 12 0v4" fill="none" ${LINE} stroke-width="3.500"/><rect x="3" y="12" width="20" height="14" rx="4" fill="#ffd23f" ${LINE} stroke-width="3"/>`],
    pond : ["0 0 36 36", `<path d="M18 19L33 11A16 13 0 1 1 26 7z" fill="#3f9c50" ${LINE} stroke-width="2.500"/>`],
    play : ["0 0 36 36", `<path d="M18 4a6 6 0 0 1 4 10.500l3.500 11.500h-15L14 14.500A6 6 0 0 1 18 4zM7 27h22v5H7z" fill="#fff" ${LINE} stroke-width="2.500"/>`],
    hop : ["0 0 36 36", `<path d="M18 3L29 27H7z" fill="#ff7a8a" ${LINE} stroke-width="2.500"/><path d="M13 16l9 4M11 22l9 3" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/><path d="M4 30q14 4 28 0" fill="none" ${LINE} stroke-width="3"/>`],
    pad : ["0 0 88 80", `<path d="M44 38L80 22A42 34 0 1 1 66 11z" fill="#2f8f4a" ${LINE} stroke-width="5"/>`]
  }
</script>
