// The ratings of bands low..high in the player's language: "1200-1399", "under 1200"
// (explorerData.js bandRange is the English, for the files exported and the AI's question)
import { BANDS, bandRange } from '@/composables/explorerData.js'
import { translatePhrase } from '@/composables/translation'

export function bandText(low, high = low) {
  if (BANDS[low].from != null) return bandRange(low, high)
  return BANDS[high].to == null ? translatePhrase("any rating") : translatePhrase("under X").replace("X", BANDS[high].to + 1)
}
