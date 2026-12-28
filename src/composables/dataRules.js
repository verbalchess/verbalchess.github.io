// What follows the user between devices, and how a change from another device
// is applied here. The change log itself is in userData.js.
//
// Follows the user: puzzle settings, ratings, favorites, do-overs and history;
// Visualization runs and settings; opening explorer settings, repertoires and
// their drill schedules, drill and practice attempts; the lessons done; the
// ratings, totals, settings and attempts of Exercises and the Endgame Trainer;
// played games; over-the-board games; what was pulled from ChessVis; board, play and language
// options; the Lichess sign-in. Stays on each device: the ChessVis sign-in; voices (each device has
// its own), the server sign-in, screen layout, open games and tours.

import { mergeSyncedGame, mergePulled, seedMyGames } from '@/composables/userGames.js'
import { mergeOtbGame, setOtbName, seedOtbGames } from '@/composables/otbGames.js'
import { onSet, onAdd, onBeforeMerge, onSeed, logSet, logAdd, seedOnce, applyLogged, allChanges, removeKeptSignIns } from '@/composables/userData.js'
import { savePuzzleSettings, saveRating, saveFavorites, loadDoOver, savedPuzzleData,
         addHistory, allHistory, historyKey, readHistoryKeys, isInHistory } from '@/composables/puzzleData.js'
import { saveSettings, insertRun, savedProgress } from '@/composables/visualizationProgress.js'
import { mergeGame, savedGames } from '@/composables/localGame.js'
import { putGames } from '@/composables/engineGames.js'
import { saveExplorerSettings } from '@/composables/explorerSettings.js'
import { loadRepertoires, storeRepertoire, loadMoves, storePosition, setCurrent, currentId } from '@/composables/repertoireData.js'
import { loadSchedule, storeLine } from '@/composables/drillData.js'
import { loadAttempts, mergeAttempt } from '@/composables/attemptsData.js'
import { storePulled, storeThrough } from '@/composables/chessvisImport.js'
import { setSeenThrough } from '@/composables/repertoireCheck.js'
import { saveExerciseSettings, storeExerciseRating, savedExerciseData, addSeenList } from '@/composables/exerciseData.js'
import { saveEndgameSettings, savedEndgameSettings, saveEndgameRating, savedEndgameRating, storeEndgameTally, moveOldResults, addEndgameSeenList } from '@/composables/endgameData.js'
import { LESSON_PATH, lessonsDone, storeLessonDone } from '@/composables/lessonsData.js'
import { storage, isReadOnly } from '@/composables/profileStorage.js'

// localStorage keys logged as "option.<key>" / "secret.<key>" (connectionStore.js)
export const SYNCED_OPTIONS = ["engineOptions", "lichessOptions", "friendOptions", "languageInUse",
  "languageIncludingSystem", "dark", "pieceStyle", "boardColors", "coordinateLocation", "fileWords", "kidsLook"]
// (The Lichess sign-in was synced too, as "secret.<key>", until 4.1.66. It stays on the
// device now: userData.js, NOT_KEPT.)

function storeItem(key, value) {
  try {
    if (value == null)
      storage.removeItem(key)
    else
      storage.setItem(key, value)
  } catch (e) {}
}

// ---- applying

onSet("option.", (key, value) => { if (SYNCED_OPTIONS.includes(key)) storeItem(key, value) })

onSet("puzzle.settings.", (exercise, settings) => { if (settings) savePuzzleSettings(exercise, settings) })
onSet("puzzle.rating.", (exercise, rating) => { if (rating) saveRating(exercise, rating) })
onSet("puzzle.favorites", (rest, favorites) => saveFavorites(Array.isArray(favorites) ? favorites : []))
onSet("puzzle.doover.", (id, puzzle) => {
  // written straight to the list: saveDoOver would log it again
  const list = loadDoOver().filter((p) => p.id != id)
  if (puzzle)
    list.push(puzzle)
  const all = savedPuzzleData()
  all.doOver = list
  storeItem("puzzleSettings", JSON.stringify(all))
})
// (an attempt already here isn't added again: puzzleData.js isInHistory)
onBeforeMerge(readHistoryKeys)
onAdd("puzzles", (id, entry) => { if (entry && !isInHistory(entry)) addHistory(entry) })

onSet("vis.settings.", (exercise, values) => { if (values) saveSettings(exercise, values) })
for (const exercise of ["guarding", "static", "moves"])
  onAdd("vis." + exercise, (id, run) => { if (run) insertRun(exercise, run) })

onAdd("games", (id, game) => mergeGame(game))

onSet("explorer.settings", (rest, settings) => { if (settings) saveExplorerSettings(settings, false) })

// "repertoire.<id>.info": a repertoire's name, colour, band, ... (null: deleted)
// "repertoire.<id>.pos.<position>": the repertoire's moves in a position (null: none)
onSet("repertoire.", (rest, value) => {
  if (rest == "current") {            // the manager's highlighted repertoire
    setCurrent(value, false)
    return
  }
  const [id, part] = rest.split(".", 2)
  if (id && part == "info")
    storeRepertoire(id, value, false)
  else if (id && part == "pos")
    storePosition(id, rest.slice(id.length + ".pos.".length), value, false)
})

// "chessvis.pulled.<key>": the version of a ChessVis repertoire last pulled (chessvisImport.js)
onSet("chessvis.pulled.", (key, version) => storePulled(key, version, false))
// "chessvis.through.<part>": how far puzzles, games and Visualization have been pulled
onSet("chessvis.through.", (part, time) => storeThrough(part, time, false))

// each drill line, practice game and endgame played (attemptsData.js)
onAdd("drillAttempts", (id, entry) => mergeAttempt("drillAttempts", entry))
onAdd("practiceAttempts", (id, entry) => mergeAttempt("practiceAttempts", entry))
// (a position met on another device doesn't come again here: the seen lists)
onAdd("endgameAttempts", (id, entry) => { mergeAttempt("endgameAttempts", entry); seenIn([entry], []) })
onAdd("exerciseAttempts", (id, entry) => { mergeAttempt("exerciseAttempts", entry); seenIn([], [entry]) })
function seenIn(endgames, exercises) {
  const played = endgames.filter((a) => a && a.position && a.managed != null).map((a) => a.position)
  if (played.length) addEndgameSeenList(played)
  const by = {}
  for (const a of exercises)
    if (a && a.position && a.exercise) (by[a.exercise] = by[a.exercise] || []).push(a.position)
  for (const [exercise, ids] of Object.entries(by)) addSeenList(exercise, ids)
}

// Exercises and the Endgame Trainer: the newest rating and settings win; the endgame totals
// are one count per device, added up ("endgame.tally.<device>.<family>.<level>", endgameData.js)
onSet("exercise.settings", (rest, settings) => { if (settings) saveExerciseSettings(settings, false) })
onSet("exercise.rating.", (key, rating) => { if (rating) storeExerciseRating(key, rating) })
onSet("endgame.settings", (rest, settings) => { if (settings) saveEndgameSettings(settings, false) })
onSet("endgame.rating", (rest, rating) => { if (rating) saveEndgameRating(rating, false) })
onSet("endgame.tally.", (rest, count) => storeEndgameTally(rest, count))

// Once on each device: until 4.0.155 (the endgame rating: 4.0.157) these had no rules above, so
// what other devices sent is in the log and wasn't applied
const CAUGHT_UP = "trainersCaughtUp", RULES = "2"
async function catchUpTrainers() {
  if (isReadOnly() || storage.getItem(CAUGHT_UP) == RULES) return
  moveOldResults()
  for (const prefix of ["exercise.settings", "exercise.rating.", "endgame.settings", "endgame.rating", "endgame.tally."])
    await applyLogged(prefix)
  seenIn(loadAttempts("endgameAttempts"), loadAttempts("exerciseAttempts"))
  storage.setItem(CAUGHT_UP, RULES)
}

// "lesson.done.fundamentals.<lesson>": when a lesson was first done (lessonsData.js)
onSet(LESSON_PATH, (id, time) => storeLessonDone(id, time))

// "drill.<id>.<line>": when a repertoire's line is next due in the daily drill
onSet("drill.", (rest, value) => {
  const at = rest.indexOf(".")
  if (at > 0)
    storeLine(rest.slice(0, at), rest.slice(at + 1), value, false)
})

// "myGames": the player's own games, once scored (userGames.js);
// "mygames.pulled.<site>": how far each site has been pulled
onAdd("myGames", (id, game) => { mergeSyncedGame(id, game) })
onSet("mygames.pulled.", (site, value) => { mergePulled(site, value) })
// "otb.game.<id>": an over-the-board game, or null once removed; "otb.name": the
// player's name on them (otbGames.js)
onSet("otb.game.", (id, game) => { mergeOtbGame(id, game) })
onSet("otb.name", (rest, name) => { setOtbName(name || "", false) })

// "repcheck.seen": the newest game Check Repertoire has shown (repertoireCheck.js)
onSet("repcheck.seen", (rest, value) => { if (typeof value == "number") setSeenThrough(value, false) })

// ---- the first time: what's already on this device goes into the log

onSeed(async () => {
  await seedMyGames()
  seedOtbGames()
  for (const key of SYNCED_OPTIONS)
    if (storage.getItem(key) != null)
      logSet("option." + key, storage.getItem(key))

  const puzzle = savedPuzzleData()
  for (const [exercise, settings] of Object.entries(puzzle.settings || {}))
    logSet("puzzle.settings." + exercise, settings)
  for (const [exercise, rating] of Object.entries(puzzle.ratings || {}))
    logSet("puzzle.rating." + exercise, rating)
  if (puzzle.favorites)
    logSet("puzzle.favorites", puzzle.favorites)
  for (const p of puzzle.doOver || [])
    logSet("puzzle.doover." + p.id, p)
  for (const entry of await allHistory())
    logAdd("puzzles", historyKey(entry), entry)

  const progress = savedProgress()
  for (const [exercise, values] of Object.entries(progress.settings || {}))
    logSet("vis.settings." + exercise, values)
  for (const [exercise, runs] of Object.entries(progress))
    if (exercise != "settings" && Array.isArray(runs))
      for (const run of runs)
        logAdd("vis." + exercise, run.when || run.started || 0, run)

  if (storage.getItem("explorerSettings"))
    logSet("explorer.settings", JSON.parse(storage.getItem("explorerSettings")))

  if (currentId())
    logSet("repertoire.current", currentId())
  for (const r of loadRepertoires()) {
    logSet("repertoire." + r.id + ".info", r)
    for (const [key, moves] of Object.entries(loadMoves(r.id)))
      logSet("repertoire." + r.id + ".pos." + key, moves)
    for (const [line, entry] of Object.entries(loadSchedule(r.id)))
      logSet("drill." + r.id + "." + line, entry)
  }

  for (const collection of ["drillAttempts", "practiceAttempts", "endgameAttempts", "exerciseAttempts"])
    for (const entry of loadAttempts(collection).slice().reverse())
      logAdd(collection, entry.id, entry)

  const exercises = savedExerciseData()
  if (exercises.settings)
    logSet("exercise.settings", exercises.settings)
  for (const [key, rating] of Object.entries(exercises.ratings || {}))
    logSet("exercise.rating." + key, rating)
  if (savedEndgameSettings())
    logSet("endgame.settings", savedEndgameSettings())
  if (savedEndgameRating())
    logSet("endgame.rating", savedEndgameRating())

  for (const [id, time] of Object.entries(lessonsDone()))
    logSet(LESSON_PATH + id, time)

  for (const game of (await savedGames()).reverse())
    logAdd("games", game.gameid, game)
})

// Once on each device: until 4.1.4 only the newest 200 games against the computer were kept.
// The older ones are still in the log: back in they go.
const ALL_GAMES = "allGamesKept"
async function bringBackGames() {
  if (isReadOnly() || storage.getItem(ALL_GAMES) == "yes") return
  const here = new Set((await savedGames()).map((g) => String(g.gameid)))
  await putGames((await allChanges()).filter((c) => c.op == "add" && c.p == "games" && c.v && !here.has(String(c.v.gameid)))
                                     .map((c) => c.v))
  storage.setItem(ALL_GAMES, "yes")
}

// call once at startup
export function startUserData() {
  return seedOnce().then(removeKeptSignIns).then(catchUpTrainers).then(bringBackGames).catch(() => {})
}
