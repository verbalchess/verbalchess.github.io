// The player's own games, from Lichess and Chess.com, for the analysis of
// them (as ChessVis's "Analyzing Your Downloaded Games"): downloaded straight
// from the sites' public APIs, all of them the first time and then just the
// newer ones. The usernames are kept with the explorer settings.
//
// A game keeps only what the analysis needs: its first 15 moves (30 half
// moves), the site's game id, the user name it was pulled for, the player's
// colour, the result, the speed, rated, when, and the Stockfish score (White's
// view) after move 15, worked out on the device that pulled it, in the
// background (scoreGames; ChessVis does that on a server).
//
// Kept in IndexedDB, and synced (logAdd "myGames") once it's final: scored,
// or over before move 15. So the other devices get the games with their
// scores and don't score them again. How far each site has been pulled is
// synced too ("mygames.pulled.<site>"), so another device pulls only newer
// games. A game is the site's game id, so one pulled twice is kept once.
//
//   { id : "l:abcd1234" | "c:123456", site : "lichess" | "chesscom",
//     name (lower case), mine : "w" | "b", result : "w" | "b" | "d", speed,
//     rated, time (ms), sans : [...], score : null | { type : "cp" | "mate", value } }

import { Chess } from 'chess.js'
import { evaluatePosition } from '@/composables/stockfishEngine.js'
import { loadExplorerSettings, saveExplorerSettings } from '@/composables/explorerSettings.js'
import { BIN_WEIGHTS } from '@/composables/explorerData.js'
import { logAdd, logSet } from '@/composables/userData.js'
import { storage, dbName, isReadOnly } from '@/composables/profileStorage.js'

export const SITES = ["lichess", "chesscom"]
export const SCORE_PLY = 30          // after move 15, as the explorer
const KEEP_PLIES = SCORE_PLY
// bullet and ultra-bullet games are skipped: too fast to say much about an opening
export const SPEEDS = ["blitz", "rapid", "classical", "daily"]
// games over before move 5 (resigned, aborted, lost on time) say nothing either
export const MIN_PLIES = 10

// ---- usernames (with the explorer settings, so they sync)

export function loadUsernames() {
  const s = loadExplorerSettings()
  return { lichess : s.lichessName || storage.getItem("lichessUserid") || "", chesscom : s.chesscomName || "" }
}

export function saveUsername(site, name) {
  const s = loadExplorerSettings()
  const key = site == "lichess" ? "lichessName" : "chesscomName"
  if ((s[key] || "") == name)
    return
  saveExplorerSettings({ ...s, [key] : name })
}

// ---- IndexedDB: games, and per site { site, name, since } (what's been fetched)

const DB_NAME = "verbalchess-games", GAMES = "games", META = "meta"
let dbPromise = null
let memory = { games : new Map(), meta : new Map() }      // if IndexedDB isn't there

function openDb() {
  if (!dbPromise)
    dbPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error("no IndexedDB")); return }
      const request = indexedDB.open(dbName(DB_NAME), 1)
      request.onupgradeneeded = () => {
        request.result.createObjectStore(GAMES, { keyPath : "id" })
        request.result.createObjectStore(META, { keyPath : "site" })
      }
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  return dbPromise
}

async function getAll(store) {
  try {
    const db = await openDb()
    return await new Promise((resolve, reject) => {
      const request = db.transaction(store).objectStore(store).getAll()
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  } catch (e) {
    return [...memory[store].values()]
  }
}

// saveAnyway: the profile's own data from Dropbox, saved even when read-only
// (asReceived in profileStorage.js; the caller notes it before its first await)
async function putAll(store, items, saveAnyway = false) {
  if (items.length == 0)
    return
  try {
    if (isReadOnly() && !saveAnyway)
      throw new Error("read-only")      // kept in memory only
    const db = await openDb()
    await new Promise((resolve, reject) => {
      const tx = db.transaction(store, "readwrite")
      for (const item of items)
        tx.objectStore(store).put(item)
      tx.oncomplete = resolve
      tx.onerror = () => reject(tx.error)
    })
  } catch (e) {
    for (const item of items)
      memory[store].set(store == GAMES ? item.id : item.site, item)
  }
}

// drops the site's games pulled for another name than keep, here (not logged:
// each device does it when it learns of the new name)
async function dropOtherNames(site, keep, saveAnyway = false) {
  keep = (keep || "").toLowerCase()
  const all = await loadGames()
  const gone = all.filter((g) => g.site == site && g.name != keep)
  if (gone.length == 0)
    return 0
  try {
    if (isReadOnly() && !saveAnyway)
      throw new Error("read-only")      // dropped in memory only
    const db = await openDb()
    await new Promise((resolve, reject) => {
      const tx = db.transaction(GAMES, "readwrite")
      for (const g of gone)
        tx.objectStore(GAMES).delete(g.id)
      tx.oncomplete = resolve
      tx.onerror = () => reject(tx.error)
    })
  } catch (e) {
    for (const g of gone)
      memory.games.delete(g.id)
  }
  const ids = new Set(gone.map((g) => g.id))
  cache = all.filter((g) => !ids.has(g.id))
  return gone.length
}

// A new user name for the site: the old name's games are removed, here and
// (through the synced "pulled" record, now for the new name and not pulled
// yet) on the other devices. Resolves to how many games were removed.
export async function changeUsername(site, name) {
  name = (name || "").trim()
  if ((loadUsernames()[site] || "").toLowerCase() == name.toLowerCase())
    return 0
  saveUsername(site, name)
  const removed = await dropOtherNames(site, name)
  const meta = await siteMeta(site)
  if (meta || removed)
    await setMeta(site, name, null)
  return removed
}

let cache = null                   // the games, once read
export async function loadGames() {
  if (!cache)
    cache = await getAll(GAMES)
  return cache
}

// the games pulled for the user names in use (another name's are kept, unused)
export async function currentGames() {
  const names = loadUsernames()
  return (await loadGames()).filter((g) => g.name == (names[g.site] || "").toLowerCase() && SPEEDS.includes(g.speed) && g.sans.length >= MIN_PLIES)
}

const isFinal = (g) => !!g.score || g.sans.length < SCORE_PLY

// what's synced: the game, its moves as one string
function syncGame(g) {
  logAdd("myGames", g.id, { site : g.site, name : g.name, mine : g.mine, result : g.result, speed : g.speed,
                            rated : g.rated, time : g.time, rating : g.rating || null, moves : g.sans.join(" "), score : g.score })
}

// adds the games not here yet; resolves to how many were new
async function addGames(games) {
  const all = await loadGames()
  const have = new Map(all.map((g) => [g.id, g]))
  const fresh = games.filter((g) => !have.has(g.id))
  await putAll(GAMES, fresh)
  for (const g of fresh) {
    all.push(g)
    if (isFinal(g)) syncGame(g)
  }
  return fresh.length
}

// a game from another device (dataRules.js): added, or its score if this one has none
export async function mergeSyncedGame(id, v) {
  if (!v || !v.moves)
    return
  const saveAnyway = !isReadOnly()            // (from Dropbox: asReceived)
  const g = { id, site : v.site, name : v.name, mine : v.mine, result : v.result, speed : v.speed,
              rated : !!v.rated, time : v.time || 0, rating : v.rating || null, sans : v.moves.split(" "), score : v.score || null }
  const meta = await siteMeta(v.site)
  if (meta && meta.name != v.name)
    return                                    // pulled for a name no longer used
  const all = await loadGames()
  const here = all.find((x) => x.id == id)
  if (here && (here.score || !g.score))
    return
  await putAll(GAMES, [g], saveAnyway)
  if (here) here.score = g.score
  else all.push(g)
}

export async function siteMeta(site) {
  return (await getAll(META)).find((m) => m.site == site) || null
}

async function setMeta(site, name, since, log = true, saveAnyway = false) {
  await putAll(META, [{ site, name : name.toLowerCase(), since }], saveAnyway)
  if (log) logSet("mygames.pulled." + site, { name : name.toLowerCase(), since })
}

// how far another device pulled (dataRules.js): taken when it's further, or another name
export async function mergePulled(site, v) {
  if (!v || !SITES.includes(site))
    return
  const saveAnyway = !isReadOnly()            // (from Dropbox: asReceived)
  const meta = await siteMeta(site)
  if (meta && meta.name == v.name && !((v.since || "") > (meta.since || "")))
    return
  if (!meta || meta.name != v.name)
    await dropOtherNames(site, v.name, saveAnyway)   // another name: its games go
  await setMeta(site, v.name, v.since, false, saveAnyway)
}

// the first time the log is kept: what's here goes into it
export async function seedMyGames() {
  for (const g of await loadGames())
    if (isFinal(g)) syncGame(g)
  for (const site of SITES) {
    const meta = await siteMeta(site)
    if (meta) logSet("mygames.pulled." + site, { name : meta.name, since : meta.since })
  }
}

// ---- reading the sites' games

// the speed from the clock, as ChessVis: base + 40 increments
function speedOf(base, increment) {
  const total = base + 40 * increment
  if (total <= 179) return "bullet"
  if (total <= 479) return "blitz"
  if (total <= 1499) return "rapid"
  return "classical"
}

const same = (a, b) => (a || "").toLowerCase() == (b || "").toLowerCase()

// the game's first moves as SAN (checked by chess.js), or null when they don't play
function firstSans(sans) {
  const chess = new Chess()
  const out = []
  for (const san of sans.slice(0, KEEP_PLIES)) {
    try { out.push(chess.move(san).san) } catch (e) { return out.length ? out : null }
  }
  return out
}

// the moves of a PGN's move text, without comments, variations, numbers and result
export function pgnSans(pgn) {
  const body = pgn.replace(/^\s*\[[^\]]*\]\s*$/gm, "")
  let text = body.replace(/\{[^}]*\}/g, " ").replace(/;[^\n]*/g, " ")
  while (/\([^()]*\)/.test(text))
    text = text.replace(/\([^()]*\)/g, " ")
  return text.split(/\s+/)
             .map((t) => t.replace(/^\d+\.(\.\.)?/, ""))
             .filter((t) => t && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(t) && !/^\$\d+$/.test(t))
}

function pgnTag(pgn, name) {
  const m = pgn.match(new RegExp('\\[' + name + ' "([^"]*)"\\]'))
  return m ? m[1] : ""
}

// one Lichess game (the export API's ndjson) for the player, or null to skip it
export function fromLichess(j, name) {
  if (j.variant != "standard" || j.initialFen || !j.moves || j.speed == "bullet" || j.speed == "ultraBullet")
    return null
  const white = j.players && j.players.white, black = j.players && j.players.black
  const whiteName = white && white.user ? white.user.name : (white && white.aiLevel ? "Stockfish " + white.aiLevel : "?")
  const blackName = black && black.user ? black.user.name : (black && black.aiLevel ? "Stockfish " + black.aiLevel : "?")
  const mine = same(whiteName, name) ? "w" : same(blackName, name) ? "b" : null
  const sans = mine && firstSans(j.moves.split(" "))
  if (!sans || sans.length < MIN_PLIES)
    return null
  const speed = j.speed == "correspondence" ? "daily" : j.speed
  return { id : "l:" + j.id, site : "lichess", name : name.toLowerCase(), mine, result : j.winner == "white" ? "w" : j.winner == "black" ? "b" : "d",
           speed, rated : !!j.rated, time : j.createdAt || j.lastMoveAt || 0,
           rating : ((mine == "w" ? white : black) || {}).rating || null,     // the player's, for Exercises' first rating
           sans, score : null }
}

// one Chess.com game (the monthly archive's JSON) for the player, or null to skip it
const CHESSCOM_DRAWS = ["agreed", "repetition", "stalemate", "insufficient", "50move", "timevsinsufficient"]
export function fromChesscom(j, name) {
  if (j.rules != "chess" || !j.pgn || (j.initial_setup && !j.initial_setup.startsWith("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w")))
    return null
  const mine = same(j.white && j.white.username, name) ? "w" : same(j.black && j.black.username, name) ? "b" : null
  const sans = mine && firstSans(pgnSans(j.pgn))
  if (!sans || sans.length < MIN_PLIES)
    return null
  let speed = j.time_class
  if (speed != "daily") {
    const [base, inc] = (j.time_control || "").split("+").map((x) => parseInt(x) || 0)
    speed = base ? speedOf(base, inc || 0) : (j.time_class || "rapid")
  }
  if (speed == "bullet")
    return null
  const result = j.white.result == "win" ? "w" : j.black.result == "win" ? "b"
               : CHESSCOM_DRAWS.includes(j.white.result) ? "d" : (pgnTag(j.pgn, "Result") == "1-0" ? "w" : pgnTag(j.pgn, "Result") == "0-1" ? "b" : "d")
  const id = (j.url || "").split("/").pop() || j.uuid
  return { id : "c:" + id, site : "chesscom", name : name.toLowerCase(), mine, result, speed, rated : !!j.rated, time : (j.end_time || 0) * 1000,
           rating : ((mine == "w" ? j.white : j.black) || {}).rating || null,
           sans, score : null }
}

// ---- downloading. progress({ site, games, note }) as it goes. Resolves to
// { added } or { error : "message" }.

async function downloadLichess(name, since, progress) {
  const params = "?moves=true&pgnInJson=false&tags=false&clocks=false&evals=false&opening=false&sort=dateAsc" +
                 "&perfType=blitz,rapid,classical,correspondence" +
                 (since ? "&since=" + (since + 1) : "")
  const headers = { Accept : "application/x-ndjson" }
  const token = storage.getItem("lichessAccessToken")
  if (token) headers.Authorization = "Bearer " + token
  let response
  try {
    response = await fetch("https://lichess.org/api/games/user/" + encodeURIComponent(name) + params, { headers })
  } catch (e) {
    return { error : "Lichess can't be reached." }
  }
  if (response.status == 404) return { error : "Lichess has no player " + name + "." }
  if (response.status == 429) return { error : "Lichess asks us to wait a minute; try again then." }
  if (!response.ok) return { error : "Lichess: " + response.status }
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = "", batch = [], added = 0, latest = since || 0, seen = 0
  const flush = async () => {
    added += await addGames(batch)
    batch = []
    await setMeta("lichess", name, latest)
  }
  for (;;) {
    const { value, done } = await reader.read()
    if (value) buffer += decoder.decode(value, { stream : true })
    const lines = buffer.split("\n")
    buffer = done ? "" : lines.pop()
    for (const line of lines) {
      if (!line.trim()) continue
      let j
      try { j = JSON.parse(line) } catch (e) { continue }
      seen++
      latest = Math.max(latest, j.createdAt || 0)
      const game = fromLichess(j, name)
      if (game) batch.push(game)
    }
    if (batch.length >= 200 || done)
      await flush()
    progress({ site : "lichess", games : seen })
    if (done) break
  }
  return { added }
}

async function downloadChesscom(name, since, progress) {
  const base = "https://api.chess.com/pub/player/" + encodeURIComponent(name.toLowerCase())
  let archives
  try {
    const response = await fetch(base + "/games/archives")
    if (response.status == 404) return { error : "Chess.com has no player " + name + "." }
    if (!response.ok) return { error : "Chess.com: " + response.status }
    archives = (await response.json()).archives || []
  } catch (e) {
    return { error : "Chess.com can't be reached." }
  }
  // since: the last month read ("2026/11"); it's read again, for its later games
  const months = archives.filter((url) => !since || url.slice(-7) >= since)
  let added = 0, seen = 0
  for (let i = 0; i < months.length; i++) {
    let games
    try {
      const response = await fetch(months[i])
      if (!response.ok) return { error : "Chess.com: " + response.status, added }
      games = (await response.json()).games || []
    } catch (e) {
      return { error : "Chess.com can't be reached.", added }
    }
    added += await addGames(games.map((j) => fromChesscom(j, name)).filter((g) => g))
    seen += games.length
    await setMeta("chesscom", name, months[i].slice(-7))
    progress({ site : "chesscom", games : seen, note : months[i].slice(-7) })
  }
  return { added }
}

// Downloads the site's new games for name. A different name than last time
// starts from the beginning (the other player's games stay, unused).
export async function downloadGames(site, name, progress = () => {}) {
  name = (name || "").trim()
  if (!name)
    return { error : "No username." }
  const meta = await siteMeta(site)
  const since = meta && same(meta.name, name) ? meta.since : null
  return site == "lichess" ? downloadLichess(name, since, progress)
                           : downloadChesscom(name, since, progress)
}

// ---- scoring: Stockfish on the device, after move 15

const needsScore = (g) => g.sans.length >= SCORE_PLY && !g.score

export async function unscoredCount() {
  return (await currentGames()).filter(needsScore).length
}

let scoring = null
// Scores the games not yet scored, newest first; progress({ done, left }) after
// each game. stopScoring() ends it after the position under way. One run at a time.
export function scoreGames(progress = () => {}) {
  if (scoring)
    return scoring
  let stopped = false
  const run = (async () => {
    const games = (await currentGames()).filter(needsScore).sort((a, b) => b.time - a.time)
    let done = 0
    const started = Date.now()
    for (const g of games) {
      if (stopped) break
      if (g.score) continue                   // from another device meanwhile
      const chess = new Chess()
      for (const san of g.sans.slice(0, SCORE_PLY)) chess.move(san)
      const s = await evaluatePosition(chess.fen())
      if (!s) continue
      // the engine's view is the side to move's (White, after Black's 15th)
      g.score = { type : s.type, value : chess.turn() == "w" ? s.value : -s.value }
      await putAll(GAMES, [g])
      syncGame(g)
      done++
      // msEach: the time a game has taken so far, for the estimate
      progress({ done, left : games.length - done, msEach : (Date.now() - started) / done })
    }
    scoring = null
    return done
  })()
  scoring = run
  run.stop = () => { stopped = true }
  return run
}
export function stopScoring() {
  if (scoring) scoring.stop()
}


// ---- the analysis: as the opening explorer, but over all the player's games
// (no rating bands; won, lost and drawn alike). From the position after the
// moves `line`, the player's games as `color` that went on from there, by the
// next move, each with the share of its games in each of the explorer's 15
// bins of the move-15 score (explorerData.js BIN_LABELS). A game over before
// move 15 goes in B# or W# for a win, = for a draw; a mate on the board at
// move 15 in B-- or W++. Games not scored yet are left out of the bins.
// Returns { moves : [{ uci, san, games, percent, bins, binTotal,
// binPercents, score }], total, unscored }, as summarizeMoves.

export function scoreBin(score) {
  if (score.type == "mate")
    return score.value > 0 ? 13 : 1
  const v = score.value
  if (v >= -50 && v <= 50) return 7
  if (v <= -550) return 1
  if (v >= 550) return 13
  return v > 50 ? Math.floor((v - 50) / 100) + 8 : 6 - Math.floor((-v - 50) / 100)
}

export function gameBin(g) {
  if (g.sans.length < SCORE_PLY)
    return g.result == "w" ? 14 : g.result == "b" ? 0 : 7
  return g.score ? scoreBin(g.score) : null
}

export function myGamesMoves(games, line, color) {
  const n = line.length
  const byMove = new Map()
  let unscored = 0
  for (const g of games) {
    if (g.mine != color || g.sans.length <= n) continue
    let same = true
    for (let i = 0; i < n && same; i++)
      same = g.sans[i] == line[i]
    if (!same) continue
    const san = g.sans[n]
    let m = byMove.get(san)
    if (!m) byMove.set(san, m = { san, games : 0, bins : new Array(15).fill(0) })
    m.games++
    const bin = gameBin(g)
    if (bin == null) unscored++
    else m.bins[bin]++
  }
  const moves = [...byMove.values()]
  const total = moves.reduce((sum, m) => sum + m.games, 0)
  const chess = new Chess()
  for (const san of line) chess.move(san)
  for (const m of moves) {
    const test = new Chess(chess.fen())
    const played = test.move(m.san)
    m.uci = played.from + played.to + (played.promotion || "")
    m.percent = total ? 100 * m.games / total : 0
    m.binTotal = m.bins.reduce((a, b) => a + b, 0)
    m.binPercents = m.bins.map((count) => m.binTotal ? 100 * count / m.binTotal : 0)
    m.score = m.binTotal ? m.binPercents.reduce((sum, p, i) => sum + p * BIN_WEIGHTS[i], 0) / 100 : null
  }
  moves.sort((a, b) => b.games - a.games || (a.san < b.san ? -1 : 1))
  return { moves, total, unscored }
}
