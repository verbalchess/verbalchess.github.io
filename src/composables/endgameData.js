// Endgame Trainer (Learn & My Games): real endgames from Lichess rapid and classical games,
// from scripts/endgame_positions.py, packed by scripts/build_endgames.py (index.json, then
// <family>/<band>/<n>.json) and published with the puzzles, at
// verbalchess.github.io/puzzles/endgames/ (the verbalchess/puzzles repo's workflow, from
// its "endgames" release). The device downloads one chunk at a time of the family and
// level being played, picks a position near the player's endgame rating that hasn't been seen,
// and keeps the rating (it moves with each one, as in Puzzles: Henry, Dec 23) and, per family
// and level, how many were tried and how many managed.
//
// The design: "Endgame Trainer: harvesting positions from Lichess games" (Dec 17, 2026).

import { storage } from '@/composables/profileStorage.js'
import { logSet, thisDevice } from '@/composables/userData.js'
import { loadRating, ratePuzzle, NEW_RATING } from '@/composables/puzzleData.js'
import { startingRating, mirrorFen, flipRank } from '@/composables/exerciseData.js'

// where the files are: the published ones; while developing, or if they can't be reached,
// the small sample in public/endgames_sample. VITE_ENDGAMES_URL overrides both.
const PUBLISHED = "https://verbalchess.github.io/puzzles/endgames/"
const SAMPLE = import.meta.env.BASE_URL + "endgames_sample/"
const BASES = import.meta.env.VITE_ENDGAMES_URL ? [import.meta.env.VITE_ENDGAMES_URL]
            : import.meta.env.DEV ? [SAMPLE] : [PUBLISHED, SAMPLE]
let BASE = BASES[0]

export const FAMILIES = ["pawn", "rook", "minor", "queen", "mixed", "complex"]
export const BANDS = ["novice", "beginner", "intermediate", "advanced", "expert", "master"]
// the ratings of each level (endgame_positions.py's BANDS), and the rating Maia plays at
const BAND_LOW = { novice : 0, beginner : 1200, intermediate : 1400, advanced : 1600, expert : 1800, master : 2000 }
// (the middle of each: where a level said by its name puts the rating)
export const BAND_MIDDLE = { novice : 1000, beginner : 1300, intermediate : 1500, advanced : 1700, expert : 1900, master : 2100 }
export const bandOfRating = (rating) => BANDS.slice().reverse().find((b) => rating >= BAND_LOW[b]) || "novice"

let indexPromise = null
export function loadEndgameIndex() {
  if (!indexPromise)
    indexPromise = (async () => {
      let error = null
      for (const base of BASES) {
        try {
          const r = await fetch(base + "index.json")
          if (!r.ok) throw new Error("endgame index: " + r.status)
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

// ---- by the exact material (Choose the Pieces): "KRP-KR", the stronger side first, whichever
// side the player has. build_endgames.py packs the ones with enough positions (index.combos)
const PIECE_VALUE = { Q : 9, R : 5, B : 3, N : 3 }
export function materialOf(fen) {
  const board = fen.split(" ")[0]
  const side = (letters) => [...letters].map((l) => l.toUpperCase().repeat((board.match(new RegExp(l, "g")) || []).length)).join("")
  const value = (s) => [...s].reduce((sum, l) => sum + (PIECE_VALUE[l] || 0), 0)
  const pawns = (s) => s.split("P").length
  return [side("KQRBNP"), side("kqrbnp")].sort((a, b) => value(b) - value(a) || pawns(b) - pawns(a) || (a < b ? -1 : a > b ? 1 : 0)).join("-")
}
// a lesson (LessonsView.vue) asks the Endgame Trainer to open with this material
export const askedCombo = { key : "" }
// the choices, by kind (families: in the menu's order), then the fewest men, then the fewest pawns
export async function endgameCombos(families) {
  const combos = (await loadEndgameIndex()).combos || {}
  const men = (key) => key.length - 1
  const pawns = (key) => key.split("P").length
  return Object.keys(combos).map((key) => ({ key, family : combos[key].family }))
    .sort((a, b) => families.indexOf(a.family) - families.indexOf(b.family) || men(a.key) - men(b.key) ||
                    pawns(a.key) - pawns(b.key) || (a.key < b.key ? -1 : 1))
}
// ---- how hard a position is, as a rating. find (rate_endgames.mjs) is how likely players are to
// find its checked moves; the levels' marks there (0.8, 0.6, ...) are the levels' ratings here,
// so the level's name and the position always agree
const FIND_RATING = [[1, 1000], [0.95, 1000], [0.8, 1200], [0.6, 1400], [0.4, 1600], [0.2, 1800], [0.08, 2000], [0, 2400]]
export const LOWEST_ENDGAME = 800, HIGHEST_ENDGAME = 2400
export function endgameRating(record) {
  if (typeof record.find != "number") return BAND_MIDDLE[record.band] || 1500
  const find = Math.max(0, Math.min(1, record.find))
  const i = FIND_RATING.findIndex(([f]) => find >= f)
  const [low, lowRating] = FIND_RATING[i], [high, highRating] = FIND_RATING[Math.max(0, i - 1)]
  return Math.round(high == low ? lowRating : lowRating + (highRating - lowRating) * (find - low) / (high - low))
}
const bandHigh = (band) => { const next = BANDS[BANDS.indexOf(band) + 1]; return next ? BAND_LOW[next] : 9999 }

// Near the rating: within 100 points of it, then further and further out. pools gives what
// can be drawn from: [{ family, band, more }], more() loading another file of records (null
// when there are none left)
const NEAR_RATING = [100, 200, 400, 800, 9999]
async function pickNear(pools, rating, seen) {
  let problem = null
  for (const away of NEAR_RATING) {
    const reach = pools.filter((p) => BAND_LOW[p.band] <= rating + away && bandHigh(p.band) >= rating - away)
    for (const pool of reach.sort(() => Math.random() - 0.5)) {
      for (;;) {
        const fresh = pool.records.filter((r) => !seen.has(r.id) && Math.abs(endgameRating({ ...r, band : pool.band }) - rating) <= away)
        if (fresh.length) {
          const found = { ...fresh[Math.floor(Math.random() * fresh.length)], family : pool.family, band : pool.band }
          return { ...found, rating : endgameRating(found) }
        }
        try { if (!await pool.more()) break }
        catch (error) { problem = error; break }      // (no connection: what's here already may do)
      }
    }
  }
  if (problem) throw problem
  return null
}
const pools = {}                 // the files loaded so far, by where they are
function poolOf(index, key, family, band, files) {
  if (!pools[key]) {
    const pool = { family, band, records : [], loaded : 0 }
    pool.more = async () => {
      if (pool.loaded >= files.length) return false
      const at = pool.loaded
      const records = await loadChunk(index, files[at])
      if (pool.loaded == at) { pool.loaded++; pool.records.push(...records) }
      return true
    }
    pools[key] = pool
  }
  return pools[key]
}
// a position of this material. null when none are left
export async function nextOfCombo(key, rating, seen) {
  const index = await loadEndgameIndex()
  const combo = (index.combos || {})[key]
  if (!combo) return null
  return pickNear(BANDS.filter((b) => combo.bands[b]).map((b) =>
    poolOf(index, key + "/" + b, combo.family, b, ["combos/" + key + "/" + b + ".json"])), rating, seen)
}
// the next position of the family ("any": of them all). null when none are left
export async function nextEndgame(family, rating, seen) {
  const index = await loadEndgameIndex()
  const families = (family == "any" ? FAMILIES : [family]).filter((f) => index.families[f])
  return pickNear(families.flatMap((f) => BANDS.filter((b) => index.families[f].bands[b]).map((b) =>
    poolOf(index, f + "/" + b, f, b, Array.from({ length : index.families[f].bands[b].chunks }, (_, n) => f + "/" + b + "/" + n + ".json")))), rating, seen)
}

// One colour per session, as Exercises (Henry, Dec 21): a position for the other side is
// mirrored, top to bottom with the colours swapped, so every position serves both colours.
export function endgameAsColour(record, colour) {
  if (record.fen.split(" ")[1] == colour) return record
  return { ...record, fen : mirrorFen(record.fen), line : (record.line || []).map(flipRank),
           keep : record.keep.map((moves) => moves.map(flipRank)), mirrored : !record.mirrored }
}

// how often the real players at a level managed a family's positions (0 - 1), from the index
export async function realSuccess(family, band) {
  try {
    const index = await loadEndgameIndex()
    const entry = (((index.families[family] || {}).bands || {})[band])
    return entry ? entry.success : null
  } catch (error) { return null }
}

// ---- settings, results and the positions seen, per profile
const KEY = "endgames"
function readAll() {
  try { return JSON.parse(storage.getItem(KEY)) || {} } catch (error) { return {} }
}
function writeAll(all) {
  try { storage.setItem(KEY, JSON.stringify(all)) } catch (error) {}
}
// { family : "any", band : null } (band null: from the player's puzzle rating)
// engine and skill: who the opponent is ("stockfish" or "maia") and how strong, 0 to 20 as in
// Play the Engine (Maia: 600 to 2600). Options changes them; Stockfish at full strength until
// then. opponent is the default they were saved under: a new default reaches everybody
const OPPONENT = { opponent : 2, engine : "stockfish", skill : 20 }
export function loadEndgameSettings() {
  const saved = readAll().settings || {}
  const settings = { family : "any", band : null, ...saved, ...(saved.opponent == OPPONENT.opponent ? {} : OPPONENT) }
  // (Maia's skill was a rating for a day)
  if (settings.skill > 20) settings.skill = Math.max(0, Math.min(20, Math.round((settings.skill - 600) / 100)))
  return settings
}
// (log = false: it came from another device, dataRules.js)
export function saveEndgameSettings(settings, log = true) {
  const all = readAll()
  all.settings = settings
  writeAll(all)
  if (log) logSet("endgame.settings", settings)
}
export const savedEndgameSettings = () => readAll().settings || null
// ---- the player's endgame rating, one for all the endings: { r, rd, vol } (puzzleData.js).
// The first one: the middle of the level chosen before there were ratings, else the puzzle
// rating, else My Games', else 1200. It's kept once it's set or a position has been answered
const within = (r) => Math.max(LOWEST_ENDGAME, Math.min(HIGHEST_ENDGAME, Math.round(r)))
export const savedEndgameRating = () => readAll().rating || null
export async function endgamePlayer() {
  const saved = savedEndgameRating()
  if (saved) return saved
  const chosen = BAND_MIDDLE[loadEndgameSettings().band], puzzles = loadRating("puzzles")
  return NEW_RATING(within(chosen || (puzzles ? puzzles.r : await startingRating())))
}
// (log = false: it came from another device, dataRules.js)
export function saveEndgameRating(rating, log = true) {
  const all = readAll()
  all.rating = rating
  writeAll(all)
  if (log) logSet("endgame.rating", rating)
}
export function setEndgameRating(r) {
  const player = NEW_RATING(within(r))
  saveEndgameRating(player)
  return player
}
export function rateEndgame(player, positionRating, managed) {
  const rated = ratePuzzle(player, positionRating, managed)
  const now = { ...rated, r : within(rated.r) }
  saveEndgameRating(now)
  return now
}

// tried and managed, per family and level: { "rook.novice" : { tried, managed } }. Each device
// keeps its own count and the total is their sum, so playing on two devices loses nothing:
//   tallies : { <device id> : { "rook.novice" : { tried, managed } } }
// logged as "endgame.tally.<device id>.rook.novice" (dataRules.js). results: this device's
// count from before that, moved into its tally by moveOldResults
const plus = (a, b) => ({ tried : (a ? a.tried : 0) + b.tried, managed : (a ? a.managed : 0) + b.managed })
export function loadEndgameResults() {
  const all = readAll(), total = {}
  for (const counts of [all.results || {}, ...Object.values(all.tallies || {})])
    for (const [key, count] of Object.entries(counts)) total[key] = plus(total[key], count)
  return total
}
const logTally = (key, count) => logSet("endgame.tally." + thisDevice().id + "." + key, count)
export function addEndgameResult(family, band, managed) {
  moveOldResults()
  const all = readAll(), me = thisDevice().id, key = family + "." + band
  const mine = { ...((all.tallies || {})[me] || {}) }
  mine[key] = plus(mine[key], { tried : 1, managed : managed ? 1 : 0 })
  all.tallies = { ...(all.tallies || {}), [me] : mine }
  writeAll(all)
  logTally(key, mine[key])
}
export function moveOldResults() {
  const all = readAll()
  if (!all.results) return
  const me = thisDevice().id, mine = { ...((all.tallies || {})[me] || {}) }
  for (const [key, count] of Object.entries(all.results)) mine[key] = plus(mine[key], count)
  all.tallies = { ...(all.tallies || {}), [me] : mine }
  delete all.results
  writeAll(all)
  for (const key of Object.keys(mine)) logTally(key, mine[key])
}
// another device's count: rest is "<device id>.rook.novice"
export function storeEndgameTally(rest, count) {
  const at = rest.indexOf(".")
  if (at < 1 || !count) return
  const all = readAll(), device = rest.slice(0, at)
  all.tallies = { ...(all.tallies || {}), [device] : { ...((all.tallies || {})[device] || {}), [rest.slice(at + 1)] : count } }
  writeAll(all)
}

// the positions seen, so none comes twice (the newest SEEN_KEPT)
const SEEN_KEPT = 20000
export function loadEndgameSeen() {
  return new Set(readAll().seen || [])
}
export const addEndgameSeen = (id) => addEndgameSeenList([id])
export function addEndgameSeenList(ids) {
  const all = readAll(), added = new Set(ids)
  const list = (all.seen || []).filter((x) => !added.has(x))
  list.push(...added)
  all.seen = list.slice(-SEEN_KEPT)
  writeAll(all)
}
