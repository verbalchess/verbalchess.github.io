// Progress in the Visualization exercises, kept on the device (localStorage),
// in both versions. ChessVis keeps the same counts on the server (guarding:
// try_count, error_count); here each finished run is one entry.

import { logSet, logAdd } from '@/composables/userData.js'
import { storage } from '@/composables/profileStorage.js'

const KEY = "visualizationProgress"
const KEEP = 1000           // most recent runs per exercise (ChessVis's history comes in too)

function load() {
  try {
    const saved = JSON.parse(storage.getItem(KEY))
    return (saved && typeof saved == "object") ? saved : {}
  } catch (e) {
    return {}
  }
}

function save(progress) {
  try {
    storage.setItem(KEY, JSON.stringify(progress))
  } catch (e) {}
}

// a finished Who's Guarding Whom run:
// { started, ended (ms), positions (checked), errors, moves }
export function saveGuardingSession(run) {
  const progress = load()
  const runs = Array.isArray(progress.guarding) ? progress.guarding : []
  runs.push(run)
  progress.guarding = runs.slice(-KEEP)
  save(progress)
  logAdd("vis.guarding", run.started, run)
}

export function guardingSessions() {
  const runs = load().guarding
  return Array.isArray(runs) ? runs : []
}

// any exercise's runs: saveRun("static", { when, pieces, area, total, correct })
export function saveRun(exercise, run) {
  const progress = load()
  const runs = Array.isArray(progress[exercise]) ? progress[exercise] : []
  runs.push(run)
  progress[exercise] = runs.slice(-KEEP)
  save(progress)
  logAdd("vis." + exercise, runTime(run), run)
}

const runTime = (run) => run.when || run.started || 0

// a run from another device: into its place by time, once (false: it was there)
export function insertRun(exercise, run) {
  const progress = load()
  const runs = Array.isArray(progress[exercise]) ? progress[exercise] : []
  if (runs.some((r) => runTime(r) == runTime(run) && JSON.stringify(r) == JSON.stringify(run)))
    return false
  runs.push(run)
  runs.sort((a, b) => runTime(a) - runTime(b))
  progress[exercise] = runs.slice(-KEEP)
  save(progress)
  return true
}

// a run from ChessVis (chessvisImport.js): into its place, once, and to the other devices
export function importRun(exercise, run) {
  if (!insertRun(exercise, run))
    return false
  logAdd("vis." + exercise, runTime(run), run)
  return true
}

// everything as saved (for the change log's first entries)
export function savedProgress() {
  return load()
}

export function runsOf(exercise) {
  const runs = load()[exercise]
  return Array.isArray(runs) ? runs : []
}

// an exercise's own settings, e.g. { pieces : 5, area : 16 }
export function loadSettings(exercise, defaults) {
  const settings = load().settings || {}
  return { ...defaults, ...(settings[exercise] || {}) }
}

export function saveSettings(exercise, values) {
  const progress = load()
  progress.settings = { ...(progress.settings || {}), [exercise] : values }
  save(progress)
  logSet("vis.settings." + exercise, values)
}
