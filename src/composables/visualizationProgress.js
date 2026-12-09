// Progress in the Visualization exercises, kept on the device (localStorage),
// in both versions. ChessVis keeps the same counts on the server (guarding:
// try_count, error_count); here each finished run is one entry.

const KEY = "visualizationProgress"
const KEEP = 200            // most recent runs per exercise

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    return (saved && typeof saved == "object") ? saved : {}
  } catch (e) {
    return {}
  }
}

function save(progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress))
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
}
