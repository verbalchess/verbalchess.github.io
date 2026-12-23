// Endgame Trainer (Learn & My Games): real endgames from Lichess rapid and classical games,
// from scripts/endgame_positions.py, packed by scripts/build_endgames.py (index.json, then
// <family>/<band>/<n>.json) and published with the puzzles, at
// verbalchess.github.io/puzzles/endgames/ (the verbalchess/puzzles repo's workflow, from
// its "endgames" release). The device downloads one chunk at a time of the family and
// level being played, picks a position that hasn't been seen, and keeps, per family and
// level, how many were tried and how many managed.
//
// The design: "Endgame Trainer: harvesting positions from Lichess games" (Dec 17, 2026).

import { storage } from '@/composables/profileStorage.js'
import { logSet, thisDevice } from '@/composables/userData.js'
import { loadRating } from '@/composables/puzzleData.js'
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
const BAND_PLAY = { novice : 1000, beginner : 1300, intermediate : 1500, advanced : 1700, expert : 1900, master : 2100 }
export const bandOfRating = (rating) => BANDS.slice().reverse().find((b) => rating >= BAND_LOW[b]) || "novice"
export const maiaRatingOfBand = (band) => BAND_PLAY[band] || 1500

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
// a position of this material: at the level, or when none are left there, the nearest one
export async function nextOfCombo(key, band, seen) {
  const index = await loadEndgameIndex()
  const combo = (index.combos || {})[key]
  if (!combo) return null
  const away = (b) => Math.abs(BANDS.indexOf(b) - BANDS.indexOf(band))
  for (const b of BANDS.filter((x) => combo.bands[x]).sort((x, y) => away(x) - away(y))) {
    const fresh = (await loadChunk(index, "combos/" + key + "/" + b + ".json")).filter((r) => !seen.has(r.id))
    if (fresh.length)
      return { ...fresh[Math.floor(Math.random() * fresh.length)], family : combo.family, band : b }
  }
  return null
}

const cursors = {}               // family/band -> { loaded, pool }
async function pickFromBand(index, family, band, seen) {
  const chunks = ((((index.families[family] || {}).bands || {})[band]) || {}).chunks || 0
  const key = family + "/" + band
  const state = cursors[key] || (cursors[key] = { loaded : 0, pool : [] })
  for (;;) {
    const fresh = state.pool.filter((r) => !seen.has(r.id))
    if (fresh.length)
      return { ...fresh[Math.floor(Math.random() * fresh.length)], family, band }
    if (state.loaded >= chunks)
      return null
    const records = await loadChunk(index, key + "/" + state.loaded + ".json")
    state.loaded++
    state.pool.push(...records)
  }
}

// the next position: of the family ("any": one picked at random each time) at the level.
// null when none are left.
export async function nextEndgame(family, band, seen) {
  const index = await loadEndgameIndex()
  const families = family == "any" ? FAMILIES.filter((f) => index.families[f]).sort(() => Math.random() - 0.5) : [family]
  for (const f of families) {
    const found = await pickFromBand(index, f, band, seen)
    if (found) return found
  }
  return null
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
// the level to play: the one chosen, else the puzzle rating's, else My Games' rating, else 1200's
export async function startingBand() {
  const chosen = loadEndgameSettings().band
  if (chosen) return chosen
  const puzzles = loadRating("puzzles")
  return bandOfRating(puzzles ? puzzles.r : await startingRating())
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
