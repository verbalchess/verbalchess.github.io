// Puzzles on the device: Lichess's puzzle database (CC0), built into rating-band
// chunks by cli_build_puzzles.php (server_side_programs) and published as the
// verbalchess/puzzles repo. The device downloads only the chunks it uses (the
// service worker keeps them, so puzzles work offline), picks puzzles by
// category and rating, never repeats one it has a record of, keeps the
// player's rating per exercise (Glicko-2, as Lichess rates puzzles), and keeps
// the history in IndexedDB.
//
// Files (see cli_build_puzzles.php):
//   index.json                             lists, counts, chunks per band
//   bands/<band>/<n>.json                  every puzzle rated band .. band+99, shuffled
//   categories/<category>/<band>/<n>.json  the same, for each rare category
// A puzzle: [id, fen, moves, rating, [themes], [openings], pieces]

// where the puzzle files are: VITE_PUZZLES_URL, or (until the puzzles repo is
// published) the small sample in public/puzzles_sample
const BASE = import.meta.env.VITE_PUZZLES_URL || (import.meta.env.BASE_URL + "puzzles_sample/")

export const EXERCISES = ["puzzles", "visualized", "timed", "timedvisualized", "blindfold"]
export const LOWEST_RATING = 400
export const HIGHEST_RATING = 3000

let indexPromise = null
export function loadIndex() {
  if (!indexPromise)
    indexPromise = fetch(BASE + "index.json").then((r) => {
      if (!r.ok) throw new Error("puzzle index: " + r.status)
      return r.json()
    }).catch((error) => { indexPromise = null; throw error })
  return indexPromise
}

// ---- categories
// "all", a Lichess theme (mateIn2), an opening (Sicilian_Defense), or pieces<n>
function matches(puzzle, category) {
  if (category == "all")
    return true
  if (category.startsWith("pieces") && /^pieces\d+$/.test(category))
    return puzzle.pieces == Number(category.slice(6))
  return puzzle.themes.includes(category) || puzzle.openings.includes(category)
}

// how many puzzles a category has in a band
function countIn(index, category, band) {
  if (category == "all")
    return index.band_counts[band] || 0
  return (index.category_band_counts[category] || {})[band] || 0
}

const bandsBetween = (index, low, high) =>
  Object.keys(index.band_counts).map(Number).filter((b) => b + 100 > low && b < high)

// about how many puzzles fit (categories can overlap, so "about")
export function countPuzzles(index, categories, low, high) {
  let n = 0
  for (const category of categories)
    for (const band of bandsBetween(index, low, high))
      n += countIn(index, category, band)
  return n
}

// ---- chunks
const chunkCache = {}            // path -> Promise of puzzles
function loadChunk(index, path) {
  if (!chunkCache[path])
    chunkCache[path] = fetch(BASE + path).then((r) => {
      if (!r.ok) throw new Error(path + ": " + r.status)
      return r.json()
    }).then((file) => file.puzzles.map((p) => ({
      id : p[0], fen : p[1], moves : p[2].split(" "), rating : p[3],
      themes : p[4].map((i) => index.themes[i]), openings : p[5].map((i) => index.openings[i]), pieces : p[6] })))
      .catch((error) => { delete chunkCache[path]; throw error })
  return chunkCache[path]
}

// where a category's puzzles in a band are: its own chunks if it's rare,
// otherwise the band's chunks (filtered)
function sourceFor(index, category, band) {
  const own = index.categories[category]
  if (own && own[band])
    return { folder : "categories/" + category + "/" + band, chunks : own[band] }
  return { folder : "bands/" + band, chunks : index.bands[band] || 0 }
}

const cursors = {}               // folder -> { loaded : chunks read, pool : puzzles }

// a puzzle of this category in this band that isn't done, reading more
// chunks as needed; null if the band has none left
async function pickFrom(index, category, band, done) {
  const source = sourceFor(index, category, band)
  const state = cursors[source.folder] || (cursors[source.folder] = { loaded : 0, pool : [] })
  for (;;) {
    const fresh = state.pool.filter((p) => !done.has(p.id) && matches(p, category))
    if (fresh.length)
      return fresh[Math.floor(Math.random() * fresh.length)]
    if (state.loaded >= source.chunks)
      return null
    state.loaded++
    state.pool.push(...await loadChunk(index, source.folder + "/" + state.loaded + ".json"))
  }
}

// the next puzzle: a band and category chosen at random, weighted by how many
// puzzles they have, between low and high; null when none are left
export async function nextPuzzle(categories, low, high, done) {
  const index = await loadIndex()
  const options = []
  for (const category of (categories.length ? categories : ["all"]))
    for (const band of bandsBetween(index, low, high)) {
      const n = countIn(index, category, band)
      if (n > 0)
        options.push({ category, band, n })
    }
  while (options.length) {
    const total = options.reduce((sum, o) => sum + o.n, 0)
    let r = Math.random() * total, i = 0
    while (r >= options[i].n) { r -= options[i].n; i++ }
    const { category, band } = options[i]
    const puzzle = await pickFrom(index, category, band, done)
    if (puzzle && puzzle.rating >= low && puzzle.rating < high)
      return puzzle
    if (!puzzle)
      options.splice(i, 1)            // this band has nothing left for this category
  }
  return null
}

// ---- the player's rating: Glicko-2 (Glickman), one puzzle at a time
const SCALE = 173.7178
const TAU = 0.75
const PUZZLE_RD = 80                  // the puzzle's rating deviation (the files don't carry it)
const MIN_RD = 60                     // so the rating keeps moving
export const NEW_RATING = (start = 1500) => ({ r : start, rd : 150, vol : 0.06 })   // settled enough that the first puzzles don't swing it by 200

export function ratePuzzle(player, puzzleRating, solved) {
  const mu = (player.r - 1500) / SCALE, phi = player.rd / SCALE
  const muJ = (puzzleRating - 1500) / SCALE, phiJ = PUZZLE_RD / SCALE
  const g = 1 / Math.sqrt(1 + 3 * phiJ * phiJ / (Math.PI * Math.PI))
  const E = 1 / (1 + Math.exp(-g * (mu - muJ)))
  const v = 1 / (g * g * E * (1 - E))
  const score = solved ? 1 : 0
  const delta = v * g * (score - E)
  // the new volatility (Illinois algorithm)
  const a = Math.log(player.vol * player.vol)
  const f = (x) => Math.exp(x) * (delta * delta - phi * phi - v - Math.exp(x)) /
                   (2 * Math.pow(phi * phi + v + Math.exp(x), 2)) - (x - a) / (TAU * TAU)
  let A = a, B
  if (delta * delta > phi * phi + v)
    B = Math.log(delta * delta - phi * phi - v)
  else {
    let k = 1
    while (f(a - k * TAU) < 0) k++
    B = a - k * TAU
  }
  let fA = f(A), fB = f(B)
  for (let i = 0; i < 100 && Math.abs(B - A) > 0.000001; i++) {
    const C = A + (A - B) * fA / (fB - fA), fC = f(C)
    if (fC * fB <= 0) { A = B; fA = fB } else fA = fA / 2
    B = C; fB = fC
  }
  const vol = Math.exp(A / 2)
  const phiStar = Math.sqrt(phi * phi + vol * vol)
  const phiNew = 1 / Math.sqrt(1 / (phiStar * phiStar) + 1 / v)
  const muNew = mu + phiNew * phiNew * g * (score - E)
  return { r : Math.round(muNew * SCALE + 1500), rd : Math.max(MIN_RD, phiNew * SCALE), vol }
}

// ---- settings and ratings, per exercise (localStorage)
const SETTINGS_KEY = "puzzleSettings"
const DEFAULT_SETTINGS = { categories : ["all"], ratingMode : "range", low : 600, high : 1100, start : 1200,
                           timeControl : 500, timerStarts : 1 }    // (timed) 5 seconds, after the first move

// the time controls for timed puzzles, as in ChessVis: base*100 + increment (seconds)
export const TIME_CONTROLS = [500, 1000, 1500, 2000, 3000, 6000, 505, 1005, 1505, 2005, 3010, 6010, 12000, 18000, 24000]
export const timeBase = (control) => Math.floor(control / 100)
export const timeIncrement = (control) => control % 100
export const timeText = (control) => timeBase(control) + (timeIncrement(control) ? " + " + timeIncrement(control) : "")

function readAll() {
  try { return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {} } catch (error) { return {} }
}
export function loadPuzzleSettings(exercise) {
  const all = readAll()
  return { ...DEFAULT_SETTINGS, ...((all.settings || {})[exercise] || {}) }
}
export function savePuzzleSettings(exercise, settings) {
  const all = readAll()
  all.settings = { ...(all.settings || {}), [exercise] : settings }
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(all)) } catch (error) {}
}
// Do over: puzzles from the history to be served again, first, in whichever
// exercise comes next (each is the puzzle itself, as the history keeps it)
export function loadDoOver() {
  return readAll().doOver || []
}
export function saveDoOver(list) {
  const all = readAll()
  all.doOver = list
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(all)) } catch (error) {}
}

// favorite categories: one list for every exercise
export function loadFavorites() {
  return readAll().favorites || []
}
export function saveFavorites(favorites) {
  const all = readAll()
  all.favorites = favorites
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(all)) } catch (error) {}
}
export function loadRating(exercise) {
  return ((readAll().ratings || {})[exercise]) || null
}
export function saveRating(exercise, rating) {
  const all = readAll()
  all.ratings = { ...(all.ratings || {}), [exercise] : rating }
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(all)) } catch (error) {}
}

// ---- history (IndexedDB): every puzzle tried, in every exercise. One list,
// as in ChessVis, so a puzzle done anywhere isn't served again.
//   { id, when, exercise, category, solved, rating (the player's, after),
//     change, puzzleRating, visualize, time, doOver,
//     puzzle : { fen, moves, themes, openings, pieces }   (so it can be done over) }
const DB_NAME = "verbalchess", STORE = "puzzleHistory"
let dbPromise = null
let memoryHistory = []             // if IndexedDB isn't there
function openDb() {
  if (!dbPromise)
    dbPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error("no IndexedDB")); return }
      const request = indexedDB.open(DB_NAME, 1)
      request.onupgradeneeded = () => request.result.createObjectStore(STORE, { autoIncrement : true })
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  return dbPromise
}

export async function addHistory(entry) {
  try {
    const db = await openDb()
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite")
      tx.objectStore(STORE).add(entry)
      tx.oncomplete = resolve
      tx.onerror = () => reject(tx.error)
    })
  } catch (error) {
    memoryHistory.push(entry)
  }
}

export async function allHistory() {
  try {
    const db = await openDb()
    return await new Promise((resolve, reject) => {
      const request = db.transaction(STORE).objectStore(STORE).getAll()
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  } catch (error) {
    return memoryHistory.slice()
  }
}

// the ids of every puzzle in the history
export async function doneIds() {
  return new Set((await allHistory()).map((entry) => entry.id))
}
