// Exercises (Learn & My Games): real positions from Lichess games, from
// scripts/forcing_positions.py, packed by scripts/build_exercises.py (index.json,
// then <bucket>/<band>/<n>.json) and published with the puzzles, at
// verbalchess.github.io/puzzles/exercises/ (the verbalchess/puzzles repo's
// workflow, from its "exercises" release). The device
// downloads only the chunks near the player's rating (the service worker keeps
// them), picks a position that hasn't been seen, mixes in "none" positions at the
// chosen share, and keeps a rating per exercise and mode (Glicko-2, as Puzzles).
//
// The design: "Learn screens: checks, captures and threats" (Dec 2026).

import { Chess } from 'chess.js'
import { storage } from '@/composables/profileStorage.js'
import { logSet } from '@/composables/userData.js'
import { ratePuzzle, NEW_RATING } from '@/composables/puzzleData.js'
import { currentGames } from '@/composables/userGames.js'

// where the files are: the published ones; while developing, or until they're
// published, the small sample in public/exercises_sample. VITE_EXERCISES_URL
// overrides both.
const PUBLISHED = "https://verbalchess.github.io/puzzles/exercises/"
const SAMPLE = import.meta.env.BASE_URL + "exercises_sample/"
const BASES = import.meta.env.VITE_EXERCISES_URL ? [import.meta.env.VITE_EXERCISES_URL]
            : import.meta.env.DEV ? [SAMPLE] : [PUBLISHED, SAMPLE]
let BASE = BASES[0]

// each exercise: the buckets with something to find, and the "none" buckets.
// A bucket named twice is picked twice as often: Free Pieces' decoys are mostly
// look-alikes (defended, poisoned), fewer plainly safe moves.
// (Henry, Dec 19: separate exercises, one question at a time, in the order of the
// path: Free Pieces first.)
export const EXERCISE_BUCKETS = {
  free : { some : ["free_moved", "free_left", "free_bigger"],
           none : ["free_none_defended", "free_none_defended", "free_none_poisoned", "free_none_poisoned", "free_none_safe"] },
  threats : { some : ["threat_mate_in_one", "threat_mate", "threat_capture", "threat_fork", "threat_double", "threat_other"],
              none : ["threat_none"] },
  captures : { some : ["count_captures"], none : [] },
  checks : { some : ["count_checks"], none : [] },
  works : { some : ["works_check"], none : ["works_none"] },      // Checks That Work (Henry, Dec 23)
  attacked : { some : ["count_attacked"], none : ["count_attacked_none"] },
}
export const EXERCISE_LIST = ["free", "threats", "captures", "checks", "works", "attacked"]     // in the list's order

// Hidden until the exercises are ready (Henry, Dec 20): Learn & My Games shows them only
// on a device where they've been switched on, by opening the app once with
// ?exercises=on (?exercises=off hides them again), and always on a development server.
const VISIBLE_KEY = "exercisesVisible"
export function exercisesVisible() {
  if (import.meta.env.DEV) return true
  try { return localStorage.getItem(VISIBLE_KEY) == "yes" } catch (e) { return false }
}
export function exercisesSwitchFromUrl() {
  const asked = new URLSearchParams(location.search).get("exercises")
  if (asked != "on" && asked != "off") return
  try { localStorage.setItem(VISIBLE_KEY, asked == "on" ? "yes" : "no") } catch (e) {}
}
export const NONE_SHARES = [0, 25, 50, 75]
export const NEAR = 150                                      // a position within this of the player's rating

let indexPromise = null
export function loadExerciseIndex() {
  if (!indexPromise)
    indexPromise = (async () => {
      let error = null
      for (const base of BASES) {
        try {
          const r = await fetch(base + "index.json")
          if (!r.ok) throw new Error("exercise index: " + r.status)
          const index = await r.json()
          BASE = base
          return index
        }
        catch (e) { error = e }
      }
      throw error
    })().catch((error) => { indexPromise = null; throw error })
  return indexPromise
}

const chunkCache = {}
function loadChunk(index, path) {
  if (!chunkCache[path])
    chunkCache[path] = fetch(BASE + path + "?v=" + encodeURIComponent(index.built)).then((r) => {
      if (!r.ok) throw new Error(path + ": " + r.status)
      return r.json()
    }).then((file) => file.records).catch((error) => { delete chunkCache[path]; throw error })
  return chunkCache[path]
}

// "threat_other" is any position where passing would cost the player something. In a third of
// them their "threat" only defends (what the player loses by passing is a chance of his own):
// not a threat, and left out (Henry, Dec 23). A threat gives check, takes, promotes, or newly
// attacks something it could win. The squares it attacks:
const WORTH = { p : 1, n : 3, b : 3, r : 5, q : 9, k : 100 }
export function threatTargets(record) {
  const after = new Chess(record.fen)
  const move = (uci) => ({ from : uci.slice(0, 2), to : uci.slice(2, 4), promotion : uci[4] || undefined })
  after.move(move(record.setup))
  const parts = after.fen().split(" ")             // (as if the player passed)
  parts[1] = parts[1] == "w" ? "b" : "w"
  parts[3] = "-"
  const before = new Chess(parts.join(" "))
  after.load(before.fen())
  const m = after.move(move(record.threat)), them = m.color, us = them == "w" ? "b" : "w"
  const targets = []
  for (const row of after.board())
    for (const p of row) {
      if (!p || p.color != us || p.type == "k") continue
      const now = after.attackers(p.square, them), was = before.attackers(p.square, them)
      const added = now.filter((q) => !was.includes(q))
      if (!added.length) continue
      const least = Math.min(...added.map((q) => WORTH[after.get(q).type])), guards = after.attackers(p.square, us).length
      if (least < WORTH[p.type] || now.length > guards) targets.push({ square : p.square, type : p.type })
    }
  return { targets, real : targets.length > 0 || !!m.captured || !!m.promotion || /[+#]/.test(m.san) }
}
const realThreat = (record) => { try { return threatTargets(record).real } catch (error) { return false } }

const cursors = {}               // bucket/band -> { loaded, pool }
async function pickFromBand(index, bucket, band, seen) {
  const chunks = ((index.buckets[bucket] || {}).bands || {})[band] || 0
  const key = bucket + "/" + band
  const state = cursors[key] || (cursors[key] = { loaded : 0, pool : [] })
  for (;;) {
    const fresh = state.pool.filter((r) => !seen.has(r.id))
    if (fresh.length)
      return fresh[Math.floor(Math.random() * fresh.length)]
    if (state.loaded >= chunks)
      return null
    const records = await loadChunk(index, key + "/" + (state.loaded + 1) + ".json")
    state.loaded++
    state.pool.push(...(bucket == "threat_other" ? records.filter(realThreat) : records))
  }
}

// a position from a bucket: the bands near the rating first, then further out
async function pickFromBucket(index, bucket, rating, seen) {
  const bands = Object.keys((index.buckets[bucket] || {}).bands || {}).map(Number)
  const distance = (b) => Math.max(0, b - rating, rating - (b + 99))
  const order = bands.sort((a, b) => distance(a) - distance(b))
  const near = order.filter((b) => distance(b) <= NEAR)
  // among the near bands, any; past them, the nearest first
  for (const b of near.sort(() => Math.random() - 0.5)) {
    const found = await pickFromBand(index, bucket, b, seen)
    if (found) return found
  }
  for (const b of order.filter((b) => distance(b) > NEAR)) {
    const found = await pickFromBand(index, bucket, b, seen)
    if (found) return found
  }
  return null
}

// the next position: "none" at the chosen share, otherwise a bucket with something to
// find (each as likely as the others, so the kinds stay mixed). null when none are left.
export async function nextExercise(exercise, rating, noneShare, seen) {
  const index = await loadExerciseIndex()
  const groups = EXERCISE_BUCKETS[exercise]
  const has = (b) => index.buckets[b] && index.buckets[b].total
  const some = groups.some.filter(has), none = groups.none.filter(has)
  const wantNone = none.length && Math.random() * 100 < noneShare
  const first = wantNone ? none : some, second = wantNone ? some : none
  for (const list of [first, second]) {
    for (const bucket of [...list].sort(() => Math.random() - 0.5)) {
      const record = await pickFromBucket(index, bucket, rating, seen)
      if (record)
        return { ...record, bucket }
    }
  }
  return null
}

// ---- one colour per session (Henry, Dec 19): a board from the other side's game is
// mirrored, top to bottom with the colours swapped: the same position and the same
// answer from the other side, so every board serves both colours.
export const flipRank = (text) => text.replace(/[1-8]/g, (d) => String(9 - Number(d)))
const swapCase = (c) => c == c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()
export function mirrorFen(fen) {
  const [placement, turn, castling, ep, half, full] = fen.split(" ")
  const rows = placement.split("/").reverse().map((row) => row.replace(/[a-zA-Z]/g, swapCase))
  const castle = castling == "-" ? "-" : ["K", "Q", "k", "q"].filter((c) => castling.includes(swapCase(c))).join("")
  return [rows.join("/"), turn == "w" ? "b" : "w", castle || "-", ep == "-" ? "-" : flipRank(ep), half, full].join(" ")
}
// every field that holds a square or a move: uci ("e2e4"), SAN ("Qxh2+", "R1e2") and
// pieces ("Nc6") all name ranks by digits only, so flipping each digit mirrors them
const MOVE_FIELDS = ["setup", "threat", "threatSan", "accept", "answer", "target", "good", "bad"]
export function mirrorRecord(record) {
  const out = { ...record, fen : mirrorFen(record.fen), mirrored : !record.mirrored }
  for (const field of MOVE_FIELDS) {
    if (Array.isArray(record[field])) out[field] = record[field].map(flipRank)
    else if (typeof record[field] == "string") out[field] = flipRank(record[field])
  }
  return out
}
// the colour that answers: the side to move after the setup move
export const answeringColour = (record) => record.fen.split(" ")[1] == "w" ? "b" : "w"
// Pawns always become queens here (Henry, Dec 22), so an answer that takes another piece
// couldn't be played: those are left out
export function queensOnly(record) {
  const out = { ...record }
  if (record.answer) {
    out.answer = record.answer.filter((san) => !/=[RBN]/.test(san))
    out.count = record.count - (record.answer.length - out.answer.length)
  }
  if (record.accept) out.accept = record.accept.filter((uci) => !uci[4] || uci[4] == "q")
  return out
}
export function asColour(record, colour) {
  return answeringColour(record) == colour ? record : mirrorRecord(record)
}

// ---- settings, ratings and the positions seen, per profile
const KEY = "exercises"
// (engine, skill: the opponent when the player plays on after an answer, as in the Endgame Trainer)
const DEFAULTS = { noneShare : 25, engine : "stockfish", skill : 20 }
function readAll() {
  try { return JSON.parse(storage.getItem(KEY)) || {} } catch (error) { return {} }
}
function writeAll(all) {
  try { storage.setItem(KEY, JSON.stringify(all)) } catch (error) {}
}
export function loadExerciseSettings() {
  const { mode, colour, ...saved } = readAll().settings || {}     // (blindfold and the colour were options: until Dec 23)
  return { ...DEFAULTS, ...saved }
}
// (log = false: it came from another device, dataRules.js)
export function saveExerciseSettings(settings, log = true) {
  const all = readAll()
  all.settings = settings
  writeAll(all)
  if (log) logSet("exercise.settings", settings)
}
// (".board": there was a blindfold rating beside it)
const ratingKey = (exercise) => exercise + ".board"
export const LOWEST_EXERCISE = 400, HIGHEST_EXERCISE = 2400
export function loadExerciseRating(exercise) {
  return (readAll().ratings || {})[ratingKey(exercise)] || null
}
export function saveExerciseRating(exercise, rating) {
  storeExerciseRating(ratingKey(exercise), rating)
  logSet("exercise.rating." + ratingKey(exercise), rating)
}
// how far an exercise's slider goes: to the top of its last 100 points with more than one file
// of positions to find (Attacked Pieces has none above 800; Henry, Dec 23)
export async function highestRating(exercise) {
  const index = await loadExerciseIndex()
  const bands = EXERCISE_BUCKETS[exercise].some.flatMap((b) => Object.entries((index.buckets[b] || { bands : {} }).bands))
  const top = (list) => Math.max(...list.map(([band]) => Number(band) + 100))
  const plenty = bands.filter(([, files]) => files > 1)
  return bands.length ? Math.min(HIGHEST_EXERCISE, top(plenty.length ? plenty : bands)) : HIGHEST_EXERCISE
}
// the player sets it (the slider, or said)
export function setExerciseRating(exercise, r, highest = HIGHEST_EXERCISE) {
  const rating = NEW_RATING(Math.max(LOWEST_EXERCISE, Math.min(highest, Math.round(r))))
  saveExerciseRating(exercise, rating)
  return rating
}
// (key: "checks.board"; from another device, the newest rating wins, as in Puzzles)
export function storeExerciseRating(key, rating) {
  const all = readAll()
  all.ratings = { ...(all.ratings || {}), [key] : rating }
  writeAll(all)
}
// what's saved, for the change log (dataRules.js)
export const savedExerciseData = readAll
// a first rating: from the player's Lichess rating if My Games has one, else
// Chess.com's, else 1200 (the decision in the design). The newest game's.
export async function startingRating() {
  try {
    const games = (await currentGames()).filter((g) => g.rating)
    for (const site of ["lichess", "chesscom"]) {
      const mine = games.filter((g) => g.site == site).sort((a, b) => b.time - a.time)
      if (mine.length)
        return mine[0].rating
    }
  } catch (error) {}
  return 1200
}
// Exercises whose boards are rated by the board itself (how many checks, which pieces),
// not by a player: their ratings aren't on the players' scale, so everyone starts at
// the simple end and climbs (Glicko moves fast at first). Henry, Dec 20.
const BOARD_RATED = ["checks", "captures", "attacked"]
const BOARD_RATED_START = 500
export async function playerRating(exercise) {
  return loadExerciseRating(exercise) ||
         NEW_RATING(BOARD_RATED.includes(exercise) ? BOARD_RATED_START : await startingRating())
}
export function rateAnswer(player, positionRating, right) {
  return ratePuzzle(player, positionRating, right)
}

// the positions seen, so none comes twice (the newest SEEN_KEPT of each exercise)
const SEEN_KEPT = 20000
export function loadSeen(exercise) {
  return new Set((readAll().seen || {})[exercise] || [])
}
export const addSeen = (exercise, id) => addSeenList(exercise, [id])
export function addSeenList(exercise, ids) {
  const all = readAll(), added = new Set(ids)
  const list = ((all.seen || {})[exercise] || []).filter((x) => !added.has(x))
  list.push(...added)
  all.seen = { ...(all.seen || {}), [exercise] : list.slice(-SEEN_KEPT) }
  writeAll(all)
}
