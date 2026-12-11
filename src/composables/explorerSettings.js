// The opening explorer's settings: the rating band. Kept on the device and
// logged, so they follow the user to their other devices (see dataRules.js).
// Until the user picks one, the band is the one their puzzle rating is in
// (Intermediate if they have none).

import { logSet } from '@/composables/userData.js'
import { loadRating } from '@/composables/puzzleData.js'
import { bandOf } from '@/composables/explorerData.js'

const KEY = "explorerSettings"

export function loadExplorerSettings() {
  let saved = {}
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) {}
  if (!Number.isInteger(saved.band)) {
    const rating = loadRating("puzzles")
    saved = { ...saved, band : rating && rating.r ? bandOf(rating.r) : 2 }
  }
  return saved
}

export function saveExplorerSettings(settings, log = true) {
  try { localStorage.setItem(KEY, JSON.stringify(settings)) } catch (e) {}
  if (log)
    logSet("explorer.settings", settings)
}
