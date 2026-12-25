<template>
  <svg :width="width" :height="width" viewBox="0 0 40 40" class="kd-figure" aria-hidden="true" v-html="drawings[id] || ''"></svg>
</template>

<script>
  // The usual pieces, in the style picked in Preferences: loaded once for all the squares
  import { ref } from 'vue'
  import { pieceStyle, loadSpriteFile } from '@/composables/pieceSprites.js'
  const drawings = ref({})
  let loaded = ""
  export function loadPieces(style) {
    const file = pieceStyle(style).file
    if (file == loaded) return
    loaded = file
    loadSpriteFile(import.meta.env.BASE_URL + "assets/", file).then((text) => {
      const sprite = new DOMParser().parseFromString(text, "image/svg+xml"), found = {}
      for (const color of "wb") for (const piece of "prnbqk") {
        const drawing = sprite.querySelector(`[id="${color + piece}"]`)
        if (!drawing) continue
        drawing.removeAttribute("id")                     // (it's on the page many times)
        found[color + piece] = new XMLSerializer().serializeToString(drawing)
      }
      drawings.value = found
    }).catch(() => { loaded = "" })
  }
</script>

<script setup>
  import { useConnectionStore } from '@/stores/connectionStore'
  defineProps({ id : { type : String, required : true }, width : { type : Number, default : 48 } })      // id: wp, bk ...
  loadPieces(useConnectionStore().getPieceStyle)
</script>
