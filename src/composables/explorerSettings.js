// The opening explorer's settings: the rating range. Kept on the device and
// logged, so they follow the user to their other devices (see dataRules.js).

import { logSet } from '@/composables/userData.js'

const KEY = "explorerSettings"
export const DEFAULT_EXPLORER_SETTINGS = { low : 800, high : 2400 }

export function loadExplorerSettings() {
  try {
    return { ...DEFAULT_EXPLORER_SETTINGS, ...(JSON.parse(localStorage.getItem(KEY)) || {}) }
  } catch (e) {
    return { ...DEFAULT_EXPLORER_SETTINGS }
  }
}

export function saveExplorerSettings(settings, log = true) {
  try { localStorage.setItem(KEY, JSON.stringify(settings)) } catch (e) {}
  if (log)
    logSet("explorer.settings", settings)
}
