// "Get my ChessVis data": the user's repertoires, puzzle history, games and
// Visualization history from ChessVis (the same account as Verbal Chess Classic),
// brought onto this device. One direction only, and it can be done again at any
// time (chessvis_export_user_data.php). Settings stay as they are here.
//
// Puzzles, games and Visualization: how far each has been pulled (the newest time)
// is kept as "chessvis.through.<part>" (synced), and pulling again asks only for
// what came after; anything already here is skipped anyway. A ChessVis puzzle
// rating comes in only for an exercise never played here.
//
// Each ChessVis repertoire comes in as "Name (ChessVis)". Done again:
//   - a repertoire that hasn't changed on ChessVis since it was pulled: nothing happens,
//     whatever was done with the copy here (kept, edited, deleted)
//   - one that has changed: its copy is brought up to date, if it hasn't been edited
//     here; if it has (or was deleted), a new "(ChessVis)" copy comes in beside it
//   - one deleted on ChessVis: its copy goes, if it hasn't been edited here
// A copy edited here (its moves, comments or name) becomes the user's own: "(ChessVis)"
// comes off its name and pulling no longer changes it (repertoireData.js detachPulled).
//
// The version last pulled of each ChessVis repertoire is kept as "chessvis.pulled.<key>"
// (synced, so another device doesn't bring in the same copy again).
//
// A new copy's id comes from the ChessVis repertoire and its version ("cvn123-1a2b3c4d5e"),
// not a random one: two devices that pull before Dropbox has carried the "pulled" marker
// across make the same copy, and syncing merges them into one. A later version gets a
// new id, so it never lands on a copy edited here (which keeps its own).

import { Chess } from 'chess.js'
import { logSet, flushLog } from '@/composables/userData.js'
import { positionKey, bandOf } from '@/composables/explorerData.js'
import { loadRepertoires, storeRepertoire, loadMoves, storePosition, deleteRepertoire, newId,
         PERCENT_TARGETS, PULLED_SUFFIX } from '@/composables/repertoireData.js'
import { addHistory, allHistory, loadRating, saveRating } from '@/composables/puzzleData.js'
import { addImportedGames } from '@/composables/localGame.js'
import { importRun } from '@/composables/visualizationProgress.js'
import { storage } from '@/composables/profileStorage.js'
import { IS_CHESSVIS } from '@/composables/appFlavour.js'
import { inNativeApp } from '@/composables/nativeBridge.js'
import { reportCaughtError } from '@/composables/errorReports.js'

const SERVER = "https://www.chessvis.com/"
const COOKIE_KEY = "chessvisCookie"          // this device only (not synced)
const EMAIL_KEY = "chessvisEmail"
const PULLED_KEY = "chessvisPulled"          // { key : version }
const THROUGH_KEY = "chessvisThrough"        // { puzzles | games | visualization : unix time }
const INITIAL_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
const ROOT = "0~147869767"                   // ChessVis's start: index 0 ~ the start's fenid4

// ---- signing in

export function chessvisEmail() {
  try { return storage.getItem(COOKIE_KEY) ? (storage.getItem(EMAIL_KEY) || "") : "" } catch (e) { return "" }
}

export function isChessvisSignedIn() {
  try { return !!storage.getItem(COOKIE_KEY) } catch (e) { return false }
}

export function chessvisSignOut() {
  try {
    storage.removeItem(COOKIE_KEY)
    storage.removeItem(EMAIL_KEY)
  } catch (e) {}
}

const PATIENCE = 180000         // (years of history can take the server and a slow connection a while)
async function post(program, fields) {
  const stop = new AbortController()
  const timer = setTimeout(() => stop.abort(), PATIENCE)
  try {
    return await postUntil(program, fields, stop.signal)
  } finally {
    clearTimeout(timer)
  }
}
async function postUntil(program, fields, signal) {
  const response = await fetch(SERVER + program, { method : "POST", body : new URLSearchParams(fields), signal })
  if (!response.ok)
    throw new Error("server")
  return await response.json()
}

// "" when signed in, else the reason: "email", "password" or "server"
export async function chessvisSignIn(email, password) {
  let json
  try {
    json = await post("chessvis_login.php", { e : email.trim(), p : password })
  } catch (e) {
    return "server"
  }
  if (json.stat == "e") return "email"
  if (json.stat != "g" || !json.cookie) return "password"
  try {
    storage.setItem(COOKIE_KEY, json.cookie)
    storage.setItem(EMAIL_KEY, email.trim())
    storage.setItem("chessvisGuest", "no")
  } catch (e) {}
  return ""
}

// ---- a forgotten password, with a code by email (chessvis_password_reset_*.php, as
// ChessVis's own): a code rather than a link, so it works in the apps too (a link in the
// email would open the browser, not the app)

// "" when the code was sent, else "email" (no such account) or "server"
export async function chessvisSendResetCode(email) {
  try {
    const json = await post("chessvis_password_reset_code.php", { e : email.trim() })
    return json.stat == "g" ? "" : json.stat == "e" ? "email" : "server"
  } catch (e) {
    return "server"
  }
}

// "" when the code is right, else "bad", "expire" or "server"
export async function chessvisCheckResetCode(email, code) {
  try {
    const json = await post("chessvis_password_reset_verify_check.php", { e : email.trim(), code : code.trim() })
    return json.stat == "good" ? "" : json.stat == "expire" ? "expire" : json.stat == "bad" ? "bad" : "server"
  } catch (e) {
    return "server"
  }
}

// "" when the new password is set, else "server". Other devices stay signed in
// (reset_cookie "n"), so old ChessVis apps people still have keep working.
export async function chessvisSetPassword(email, code, password) {
  try {
    const json = await post("chessvis_password_reset_with_code.php",
                            { e : email.trim(), v : code.trim(), p : password, reset_cookie : "n" })
    return json.stat == "g" ? "" : "server"
  } catch (e) {
    return "server"
  }
}

// ---- the ChessVis build at chessvis.com (Henry, Dec 20): someone who used the old ChessVis
// in this browser still has its sign-in, kept as "cookie" (with "dummy": "0" an account,
// "1" a guest; the old app gave guests a sign-in too, and their history is on the server).
// The first time, that sign-in becomes this import's, and their data is brought in once,
// by itself. Later pulls are the usual Get my ChessVis data (nothing comes in twice).
const ADOPTED_KEY = "chessvisAdopted"         // "yes" once the old sign-in has been looked at
const AUTO_KEY = "chessvisAutoPulled"         // "yes" once the automatic pull has worked

// { email, guest } when the old ChessVis's sign-in is (now) this import's, else null
//
// Verbal Chess (Henry, Dec 21) the same, where the old sign-in can be: the new Android and
// iPhone apps, which hand over the old apps' sign-in (?c=&d=), and verbalchess.fun, if the
// program is ever served there (Classic's sign-in is in that browser).
//
// On the web at verbalchess.github.io (Henry, Dec 28): www.verbalchess.fun and
// www.chessvis.com no longer hold a copy of the program. A small page at each (handover/
// in this repository) reads the sign-in the old program kept in that browser and sends the
// person here with it, as ?c=&d=, the same way the apps do. So a sign-in that came in the
// address counts here too. App.vue keeps the address's parameters as "url_c" and "url_d"
// and clears the address line.
function handedOver() {
  try { return !!localStorage.getItem("url_c") } catch (e) { return false }
}
function oldSignInPossible() {
  if (IS_CHESSVIS)
    return true
  return inNativeApp() || /(^|\.)verbalchess\.fun$/.test(location.hostname) || handedOver()
}

// the old sign-in: as kept ("cookie", "dummy"), or as the app or the hand-over page
// passed it this time
function oldSignIn() {
  let cookie = localStorage.getItem("cookie") || "", dummy = localStorage.getItem("dummy")
  if (!cookie && (inNativeApp() || handedOver())) {
    try {
      cookie = decodeURIComponent(localStorage.getItem("url_c") || "")
      dummy = decodeURIComponent(localStorage.getItem("url_d") || "1")
    } catch (e) { cookie = "" }
  }
  return { cookie, guest : dummy != "0" }
}

export function oldChessvisUser() {
  if (!oldSignInPossible())
    return null
  try {
    if (storage.getItem(ADOPTED_KEY) != "yes") {
      storage.setItem(ADOPTED_KEY, "yes")
      const { cookie, guest } = oldSignIn()
      if (cookie && !storage.getItem(COOKIE_KEY)) {
        storage.setItem(COOKIE_KEY, cookie)
        storage.setItem(EMAIL_KEY, guest ? "" : (localStorage.getItem("email") || ""))
        storage.setItem("chessvisGuest", guest ? "yes" : "no")
        // sent on from www.chessvis.com (its hand-over page adds ?a=chessvis for someone
        // who used ChessVis there): the notice says where ChessVis went
        if (handedOver() && !inNativeApp() && localStorage.getItem("url_a") == "chessvis")
          storage.setItem(FROM_CHESSVIS_KEY, "yes")
      }
    }
    if (!storage.getItem(COOKIE_KEY))
      return null
    return { email : storage.getItem(EMAIL_KEY) || "", guest : storage.getItem("chessvisGuest") == "yes" }
  } catch (e) {
    return null
  }
}

// Whether this person was sent here from www.chessvis.com, where the old ChessVis was
// (Henry, Dec 28: "ChessVis has been merged into Verbal Chess", on the moved notice)
const FROM_CHESSVIS_KEY = "chessvisMerged"
export function cameFromChessvisSite() {
  try { return storage.getItem(FROM_CHESSVIS_KEY) == "yes" } catch (e) { return false }
}

// The automatic first pull: a promise of pullChessvisData's result, or null when there's
// nothing to do (no old sign-in, or already done). One at a time.
let autoPull = null
export function autoPullOldChessvis() {
  if (!oldChessvisUser())
    return null
  try { if (storage.getItem(AUTO_KEY) == "yes") return null } catch (e) { return null }
  if (!autoPull) {
    autoPull = pullChessvisData(true).then((result) => {
      if (!result.error)
        try {
          storage.setItem(AUTO_KEY, "yes")
          storage.setItem(AUTO_RESULT_KEY, JSON.stringify(result))     // for the notice (ChessvisMovedNotice)
        } catch (e) {}
      autoPull = null                         // (after an error, the next start tries again)
      for (const resolve of autoPullWaiters.splice(0))
        resolve(result)
      return result
    })
  }
  return autoPull
}

// Whether it's running now (appUpdate.js doesn't reload the page meanwhile)
export const autoPullRunning = () => autoPull != null

// The automatic pull's result, for the notice: at once if it has already worked (what
// it brought, or {} from before results were kept), else when the pull App.vue starts
// ends ({ error } if it didn't work: "signin" when the server doesn't know the sign-in,
// "server" or "app"), or { error : "slow" } after a while.
const AUTO_RESULT_KEY = "chessvisAutoResult"
const autoPullWaiters = []
export function whenAutoPulled() {
  try {
    if (storage.getItem(AUTO_KEY) == "yes")
      return Promise.resolve(JSON.parse(storage.getItem(AUTO_RESULT_KEY) || "{}"))
  } catch (e) {}
  return new Promise((resolve) => {
    autoPullWaiters.push(resolve)
    setTimeout(() => resolve({ error : "slow" }), 2 * PATIENCE)
  })
}

// ---- the notice that the data has moved (ChessvisMovedNotice in ChessVis, DataMovedView in
// Verbal Chess): until it's been seen, at each start, for someone with an old sign-in
const SEEN_KEY = "chessvisMovedNotice"        // "ok" once OK (or Set Up Dropbox) is tapped
export function movedNoticeDue() {
  try { if (storage.getItem(SEEN_KEY) == "ok") return false } catch (e) { return false }
  return !!oldChessvisUser()
}
export function movedNoticeSeen() {
  try { storage.setItem(SEEN_KEY, "ok") } catch (e) {}
}

// ---- ChessVis's moves -> this app's, position by position

// moves: [index_of_parent, from_fenid4, index_this_move, to_fenid4, san, comment];
// a move's position is the one its parent row leads to (ROOT: the start)
export function positionsFromRows(rows) {
  const children = {}
  for (const row of rows) {
    const from = row[0] + "~" + row[1]
    ;(children[from] = children[from] || []).push(row)
  }
  const positions = {}
  const seen = new Set()
  const stack = [[ROOT, new Chess().fen()]]
  while (stack.length) {
    const [combined, fen] = stack.pop()
    if (seen.has(combined))
      continue
    seen.add(combined)
    const key = positionKey(fen)
    for (const row of children[combined] || []) {
      const chess = new Chess(fen)
      let move
      try { move = chess.move(row[4]) } catch (e) { continue }      // not legal there: left out with what follows it
      const uci = move.from + move.to + (move.promotion || "")
      const list = positions[key] = positions[key] || []
      if (!list.some((m) => m.uci == uci))
        list.push({ uci, san : move.san, comment : row[5] || "" })
      stack.push([row[2] + "~" + row[3], chess.fen()])
    }
  }
  return positions
}

// ChessVis keeps the target as percent * 10000; the nearest of this app's
export function percentFrom(percentage) {
  const percent = (percentage || 0) / 10000
  return PERCENT_TARGETS.reduce((best, p) => Math.abs(p - percent) < Math.abs(best - percent) ? p : best)
}

// ---- pulling

function pulledVersions() {
  try { return JSON.parse(storage.getItem(PULLED_KEY)) || {} } catch (e) { return {} }
}

// log false when the change came from another device (dataRules.js)
export function storePulled(key, version, log = true) {
  const all = pulledVersions()
  if (version == null)
    delete all[key]
  else
    all[key] = version
  try { storage.setItem(PULLED_KEY, JSON.stringify(all)) } catch (e) {}
  if (log)
    logSet("chessvis.pulled." + key, version == null ? null : version)
}

// the copy here of a ChessVis repertoire that hasn't been edited here
function linkedCopy(key) {
  return loadRepertoires().find((r) => r.chessvis && r.chessvis.key == key) || null
}

function writeMoves(id, positions) {
  const old = loadMoves(id)
  for (const key of Object.keys(old))
    if (!positions[key])
      storePosition(id, key, null)
  for (const [key, list] of Object.entries(positions))
    if (JSON.stringify(old[key]) != JSON.stringify(list))
      storePosition(id, key, list)
}

// the same on every device for the same ChessVis repertoire and version
export function copyId(rep) {
  const clean = (text) => String(text || "").replace(/[^A-Za-z0-9]/g, "")
  const id = "cv" + clean(rep.key) + "-" + clean(rep.version).slice(0, 10)
  // (should a repertoire here already have it, one that isn't this copy: a random one)
  return loadRepertoires().some((r) => r.id == id) ? newId() : id
}

function bringIn(rep, copy) {
  const now = Date.now()
  const info = copy ? { ...copy } :
               { id : copyId(rep), drill : !!rep.drill, locked : !!rep.locked,
                 band : bandOf(rep.rating_min), bandTo : bandOf(rep.rating_max),
                 percent : percentFrom(rep.percentage), created : (rep.created || 0) * 1000 || now }
  info.name = rep.name + PULLED_SUFFIX
  info.color = rep.white ? "w" : "b"
  info.chessvis = { key : rep.key, version : rep.version }
  info.updated = now
  storeRepertoire(info.id, info)
  writeMoves(info.id, positionsFromRows(rep.moves || []))
}

// ---- how far puzzles, games and Visualization have been pulled

function throughTimes() {
  try { return JSON.parse(storage.getItem(THROUGH_KEY)) || {} } catch (e) { return {} }
}

// log false when the change came from another device (dataRules.js)
export function storeThrough(part, time, log = true) {
  const all = throughTimes()
  if (time <= (all[part] || 0))
    return
  all[part] = time
  try { storage.setItem(THROUGH_KEY, JSON.stringify(all)) } catch (e) {}
  if (log)
    logSet("chessvis.through." + part, time)
}

// ---- puzzles

// ChessVis's exercise for an attempt, as this app names them
function exerciseOf(a) {
  const [, , , , , , quickSeconds, , , blindfold, visualized] = a
  if (blindfold > 0) return "blindfold"
  if (quickSeconds > 0) return visualized ? "timedvisualized" : "timed"
  return visualized ? "visualized" : "puzzles"
}

// The puzzle as this app keeps it ({ fen, moves }: the position before the opponent's
// first move, then all the moves, as Lichess has it), so it can be done over. ChessVis
// keeps the position after that first move: the one before it is the game's position
// from which the first move leads there. null when that can't be found.
export function puzzleSnapshot(p) {
  if (!p || !p.fen || !p.moves)
    return null
  const moves = p.moves.trim().split(/\s+/)
  const placeAndTurn = (fen) => fen.split(" ").slice(0, 2).join(" ")
  const legal = (fen, list) => {
    try {
      const chess = new Chess(fen)
      for (const uci of list)
        chess.move({ from : uci.slice(0, 2), to : uci.slice(2, 4), promotion : uci[4] })
      return chess
    } catch (e) {
      return null
    }
  }
  // the game's positions first (one must lead to ChessVis's), then ChessVis's own
  for (const before of [...(p.before || []), p.fen]) {
    const fixed = before.split(" ").slice(0, 4).join(" ") + " 0 1"
    const after = legal(fixed, moves.slice(0, 1))
    const leads = before == p.fen || (after && placeAndTurn(after.fen()) == placeAndTurn(p.fen))
    if (after && leads && legal(fixed, moves)) {
      const pieces = fixed.split(" ")[0].replace(/[^a-zA-Z]/g, "").length
      return { fen : fixed, moves, themes : [], openings : [], pieces }
    }
  }
  return null
}

async function importPuzzles(part, result) {
  const history = await allHistory()
  const seen = new Set(history.map((e) => e.id + "|" + e.when))
  const playedHere = new Set(history.filter((e) => e.from != "chessvis").map((e) => e.exercise))
  let newest = 0
  for (const a of part.attempts || []) {
    const [puzzleid, category, playerRating, puzzleRating, whenDone, outcome, quickSeconds, quickIncrement, backup, , visualized] = a
    newest = Math.max(newest, whenDone)
    const entry = { id : "chessvis-" + puzzleid, when : whenDone * 1000, from : "chessvis",
                    exercise : exerciseOf(a), category : category || "all", solved : outcome == 20,
                    rating : playerRating, change : 0, puzzleRating,
                    time : quickSeconds > 0 ? quickSeconds + (quickIncrement ? " + " + quickIncrement : "") : undefined,
                    visualize : visualized ? backup : undefined,
                    doOver : category == "" }
    if (seen.has(entry.id + "|" + entry.when))
      continue
    const snapshot = puzzleSnapshot((part.puzzles || {})[puzzleid])
    if (snapshot)
      entry.puzzle = snapshot
    await addHistory(entry)
    seen.add(entry.id + "|" + entry.when)
    result.puzzles++
  }
  // the ratings, only for an exercise never played here
  const ratings = part.ratings || {}
  for (const exercise of ["puzzles", "visualized", "timed"]) {
    const r = ratings[exercise]
    if (r && r[0] > 0 && !playedHere.has(exercise) && loadRating(exercise) == null)
      saveRating(exercise, { r : r[0], rd : Math.max(50, Math.min(350, r[1] || 150)), vol : 0.06 })
  }
  if (newest > 0)
    storeThrough("puzzles", newest)
}

// ---- games

// a move as ChessVis stores it: from (0 = a8 .. 63 = h1) + to * 64 + promotion * 4096
function squareName(n) {
  return "abcdefgh"[n % 8] + (8 - Math.floor(n / 8))
}
export function decodeUci(binary) {
  const promotion = ["", "q", "r", "b", "n"][binary >> 12] || ""
  return { from : squareName(binary & 63), to : squareName((binary >> 6) & 63), promotion : promotion || undefined }
}

// a score as Game Review shows it (get39_blind_game.php's build_score_string)
export function scoreText(type, value) {
  if (type == 1) return "#" + value
  if (type == 2) {
    if (value >= 990) return "+9.9"
    if (value <= -990) return "-9.9"
    return (value > 0 ? "+" : "") + (value / 100).toFixed(1)
  }
  if (type == 3) return "#1"
  if (type == 4) return "#-1"
  if ([5, 6, 7, 8, 20].includes(type)) return "##"
  if ([10, 11, 12, 100, 102].includes(type)) return "draw"
  return ""
}

export function gameFromChessvis(g) {
  const startFen = g.start_fen || INITIAL_FEN
  const chess = new Chess(startFen)
  const sans = [], fens = [], scores = []
  const play = (binary, type, value) => {
    if (!binary)
      return false
    try {
      const move = chess.move(decodeUci(binary))
      sans.push(move.san)
      fens.push(chess.fen())
      scores.push(scoreText(type, value))
      return true
    } catch (e) {
      return false
    }
  }
  if (g.first)
    play(...g.first)
  for (const [p, pt, pv, e, et, ev] of g.moves || []) {
    if (!play(p, pt, pv))
      break
    if (e && !play(e, et, ev))
      break
  }
  const result = chess.isCheckmate() ? (chess.turn() == "w" ? "0-1" : "1-0") :
                 (chess.isDraw() || chess.isStalemate()) ? "1/2-1/2" : "*"
  return { gameid : g.started * 1000, cvid : g.id, from : "chessvis", level : g.level, white : g.white,
           play_keyword : "no", skill : g.skill, engine : ({ 2 : "komodo", 3 : "maia" })[g.engine] || "stockfish",
           odds : "none", start_fen : startFen, fen : chess.fen(), sans, fens, scores,
           ended : g.ended * 1000, result }
}

async function importGames(games, result) {
  let newest = 0
  const converted = []
  for (const g of games) {
    newest = Math.max(newest, g.ended)
    const game = gameFromChessvis(g)
    if (game.sans.length > 0)
      converted.push(game)
    if (converted.length % 20 == 0)
      await new Promise((resolve) => setTimeout(resolve, 0))       // the screen stays alive meanwhile
  }
  result.games += await addImportedGames(converted)
  if (newest > 0)
    storeThrough("games", newest)
}

// ---- Visualization

function importVisualization(part, result) {
  let newest = 0
  for (const [guardid, started, ended, tries, errors] of part.guarding || []) {
    newest = Math.max(newest, ended)
    if (importRun("guarding", { started : started * 1000, ended : ended * 1000, positions : tries, errors, moves : 0,
                            from : "chessvis", cvid : guardid }))
      result.visualization++
  }
  for (const [when, pieces, area, errors, memorizing, building] of part.static || []) {
    newest = Math.max(newest, when)
    if (importRun("static", { when : when * 1000, pieces, area, total : pieces, correct : Math.max(0, pieces - errors), errors,
                          memorizing, building, from : "chessvis" }))
      result.visualization++
  }
  for (const [when, moves, pieces, errors, seeing, updating] of part.moves || []) {
    newest = Math.max(newest, when)
    if (importRun("moves", { when : when * 1000, source : "chessvis", moves, halfMoves : moves, pieces, errors,
                         seeing, updating, from : "chessvis" }))
      result.visualization++
  }
  if (newest > 0)
    storeThrough("visualization", newest)
}

// { added, updated, removed, unchanged, puzzles, games, visualization } or { error : "signin" |
// "server" | "app" }: "app" when something went wrong here, storing it (what did come in
// stays, and doing it again brings the rest).
// automatic: the old sign-in stays when the server doesn't know it, so it can be tried again
// (a guest has no other; someone with an account is asked to sign in, OldDataProblem.vue)
export async function pullChessvisData(automatic = false) {
  try {
    return await pullData(automatic)
  } catch (e) {
    console.warn("ChessVis data:", e)
    reportCaughtError(e, "ChessvisImportError")     // an ordinary error report: there is no other word of it
    return { error : "app" }
  }
}

async function pullData(automatic) {
  let cookie = ""
  try { cookie = storage.getItem(COOKIE_KEY) || "" } catch (e) {}
  if (!cookie)
    return { error : "signin" }
  let json
  try {
    const through = throughTimes()
    json = await post("chessvis_export_user_data.php", { cook : "7", cookie, parts : "repertoires,puzzles,games,visualization",
                      since_puzzles : through.puzzles || 0, since_games : through.games || 0,
                      since_visualization : through.visualization || 0 })
  } catch (e) {
    return { error : "server" }
  }
  if (json.error == "signin") {
    if (!automatic && storage.getItem("chessvisGuest") != "yes")
      chessvisSignOut()
    return { error : "signin" }
  }
  if (json.error || !Array.isArray(json.repertoires))
    return { error : "server" }

  const result = { added : 0, updated : 0, removed : 0, unchanged : 0, puzzles : 0, games : 0, visualization : 0 }
  const pulled = pulledVersions()
  for (const rep of json.repertoires) {
    if (!rep || !rep.key)
      continue
    const copy = linkedCopy(rep.key)
    if (rep.deleted) {
      if (copy) {
        deleteRepertoire(copy.id)
        result.removed++
      }
      if (pulled[rep.key] != null)
        storePulled(rep.key, null)
      continue
    }
    if (pulled[rep.key] == rep.version) {
      result.unchanged++
      continue
    }
    bringIn(rep, copy)
    storePulled(rep.key, rep.version)
    copy ? result.updated++ : result.added++
  }
  // an older server (repertoires only) sends none of these
  if (json.puzzles)
    await importPuzzles(json.puzzles, result)
  if (Array.isArray(json.games))
    await importGames(json.games, result)
  if (json.visualization)
    importVisualization(json.visualization, result)
  await flushLog()             // (all of it written, for Dropbox too, before the notice says it's done)
  return result
}
