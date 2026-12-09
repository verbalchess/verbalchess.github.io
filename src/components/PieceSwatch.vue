<template>
  <!-- A white and a black knight in the given piece style, on a light and a
       dark square in the player's board colors. Drawn as an image, so each
       preview is separate from the board's sprite and from the others.
       Hidden from screen readers: the option's label names the style. -->
  <img v-if="src" class="piece-swatch" :src="src" alt="" aria-hidden="true" />
  <span v-else class="piece-swatch" aria-hidden="true"></span>
</template>

<script setup>
  import { ref, watchEffect } from 'vue'
  import { pieceStyle, loadSpriteFile } from '@/composables/pieceSprites.js'
  import { boardColorScheme } from '@/composables/boardColors.js'
  import { useConnectionStore } from '@/stores/connectionStore'

  const props = defineProps({
    // a piece style preference value: "standard", "fantasy", ...
    pieceStyle : { type : String, default : "standard" }
  })

  const connectionStore = useConnectionStore()
  const ASSETS_URL = import.meta.env.BASE_URL + "assets/"
  const src = ref("")

  // the piece with this id from the sprite, as markup to place in the preview
  function pieceMarkup(sprite, id) {
    const piece = sprite.querySelector(`[id="${id}"]`)
    return piece ? new XMLSerializer().serializeToString(piece) : ""
  }

  watchEffect(() => {
    const file = pieceStyle(props.pieceStyle).file
    const colors = boardColorScheme(connectionStore.getBoardColors)
    loadSpriteFile(ASSETS_URL, file).then((text) => {
      const sprite = new DOMParser().parseFromString(text, "image/svg+xml")
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="80" height="40" viewBox="0 0 80 40">`
        + `<rect width="40" height="40" fill="${colors.light}"/><rect x="40" width="40" height="40" fill="${colors.dark}"/>`
        + `<g>${pieceMarkup(sprite, "wn")}</g><g transform="translate(40,0)">${pieceMarkup(sprite, "bn")}</g></svg>`
      src.value = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg)
    }).catch(() => { src.value = "" })
  })
</script>

<style scoped>
.piece-swatch {
  display: inline-block;
  width: 5em;
  height: 2.5em;
  flex: none;
  outline: 2px solid rgba(128, 128, 128, 0.7);
  outline-offset: -1px;
}
</style>
