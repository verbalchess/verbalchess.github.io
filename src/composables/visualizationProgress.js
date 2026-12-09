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
