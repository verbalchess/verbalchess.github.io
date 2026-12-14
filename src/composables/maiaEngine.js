// Maia in the browser, for standalone mode: an engine that plays the move a
// person of a given rating would play, rather than the best one (Maia3, by the
// University of Toronto's Computational Social Science Lab; maia3-js runs it
// with ONNX Runtime Web). Preview only (?preview=on).
//
// The model (22.5 MB) and the runtime (12.4 MB) are downloaded the first time
// Maia is used, not with the app: vite.config.js (maiaFiles) serves the model from
// node_modules as /maia/, and bundles the runtime. maia3-js keeps the model in the
// browser's Cache Storage after that. One copy is loaded on first use and kept for
// the session.
//
// Licences: maia3-js and ONNX Runtime are MIT; the Maia3 weights are AGPL-3.0
// (public/maia/README.md).

const BASE = import.meta.env.BASE_URL + "maia/"
const MODEL_URL = BASE + "maia3_5m.onnx"

// The rating Maia plays at, for each skill level 0 - 20: as the server
// version's Maia ("Skill 0 - ... Maia (600)" ... "Skill 20 - Maximum, Maia (2600)")
export function maiaRating(skill) {
  return 600 + 100 * Math.max(0, Math.min(20, parseInt(skill) || 0))
}

let maia = null
let loading = null
const progressListeners = new Set()

// fraction (0 - 1) of the download, while it's downloading
export function onMaiaProgress(listener) {
  progressListeners.add(listener)
  return () => progressListeners.delete(listener)
}

function load() {
  if (loading)
    return loading
  loading = (async () => {
    const { Maia3 } = await import('maia3-js/web')
    const engine = new Maia3({
      variant : "5m",
      url : MODEL_URL,
      numThreads : 1,                 // GitHub Pages pages aren't cross-origin isolated
      // a human's move, not always the same one: the moves people play there,
      // in proportion, leaving out the rarest few percent
      temperature : 1,
      topP : 0.95,
      onProgress : (loaded, total) => {
        if (total > 0)
          progressListeners.forEach((listener) => listener(loaded / total))
      }
    })
    await engine.load()
    maia = engine
  })()
  loading.catch(() => { loading = null })     // a failed download can be tried again
  return loading
}

// Starts the download early (when Maia is chosen), so the first move doesn't wait for it.
export function warmUpMaia() {
  load().catch(() => {})
}

// Maia's move ("e2e4", "e7e8q") in the position `fen`, for a player rated
// `rating`, opponent too. priorFens: the positions before it, oldest first (up to
// 8 are used): Maia3 plays more like a person when it sees how the game went.
// "" when the side to move has no legal move.
export async function getMaiaMove(fen, rating, priorFens = []) {
  await load()
  const result = await maia.predict({ fen, selfElo : rating, oppoElo : rating, priorFens : priorFens.slice(-8) })
  return result.bestMove || ""
}
