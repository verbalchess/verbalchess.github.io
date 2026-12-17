// The opening explorer's settings: the rating bands shown, band..bandTo (one
// band, or several next to each other: RatingBandPicker.vue), and persona, who
// answers the AI prompt (explorerPrompt.js PERSONAS; Helpful Coach until chosen). Kept on the device and
// logged, so they follow the user to their other devices (see dataRules.js).
// Until the user picks one, the band is the one their puzzle rating is in
// (Intermediate if they have none).

import { logSet } from '@/composables/userData.js'
import { loadRating } from '@/composables/puzzleData.js'
import { bandOf } from '@/composables/explorerData.js'
import { storage } from '@/composables/profileStorage.js'

const KEY = "explorerSettings"

export function loadExplorerSettings() {
  let saved = {}
  try { saved = JSON.parse(storage.getItem(KEY)) || {} } catch (e) {}
  if (!Number.isInteger(saved.band)) {
    const rating = loadRating("puzzles")
    saved = { ...saved, band : rating && rating.r ? bandOf(rating.r) : 2 }
  }
  if (!Number.isInteger(saved.bandTo) || saved.bandTo < saved.band)
    saved = { ...saved, bandTo : saved.band }
  return saved
}

export function saveExplorerSettings(settings, log = true) {
  try { storage.setItem(KEY, JSON.stringify(settings)) } catch (e) {}
  if (log)
    logSet("explorer.settings", settings)
}
