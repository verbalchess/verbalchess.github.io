// The player's own games, from Lichess and Chess.com, for Slice & Dice (as
// ChessVis's chessvis_download_process_user_games.php and user_slice_dice):
// downloaded straight from the sites' public APIs, kept on this device only
// (IndexedDB), all of them the first time and then just the newer ones. The
// usernames are kept with the explorer settings, so they follow the user.
//
// A game keeps only what Slice & Dice needs: its first 42 half moves (to the
// end of move 21), who played which colour, the result, the speed, and the
// Stockfish score (White's view) after moves 9, 12, 15, 18 and 21, worked out
// on the device in the background (scoreGames).
//
//   { id : "l:abcd1234" | "c:123456", site : "lichess" | "chesscom", url,
//     white, black, whiteRating, blackRating, mine : "w" | "b",
//     result : "w" | "b" | "d", speed, rated, time (ms), sans : [...],
//     scores : [null | { type : "cp" | "mate", value }, x5] }

import { Chess } from 'chess.js'
import { evaluatePosition } from '@/composables/stockfishEngine.js'
import { loadExplorerSettings, saveExplorerSettings } from '@/composables/explorerSettings.js'

export const SITES = ["lichess", "chesscom"]
export const SCORE_PLIES = [18, 24, 30, 36, 42]        // after moves 9, 12, 15, 18, 21
export const SCORE_MOVES = [9, 12, 15, 18, 21]
const KEEP_PLIES = 42
export const SPEEDS = ["bullet", "blitz", "rapid", "classical", "daily"]

// ---- usernames (with the explorer settings, so they sync)

export function loadUsernames() {
  const s = loadExplorerSettings()
  return { lichess : s.lichessName || localStorage.getItem("lichessUserid") || "", chesscom : s.chesscomName || "" }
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
      const request = indexedDB.open(DB_NAME, 1)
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

async function putAll(store, items) {
  if (items.length == 0)
    return
  try {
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

async function clearSite(site) {
  const games = (await getAll(GAMES)).filter((g) => g.site == site)
  try {
    const db = await openDb()
    await new Promise((resolve, reject) => {
      const tx = db.transaction([GAMES, META], "readwrite")
      for (const g of games)
        tx.objectStore(GAMES).delete(g.id)
      tx.objectStore(META).delete(site)
      tx.oncomplete = resolve
      tx.onerror = () => reject(tx.error)
    })
  } catch (e) {
    for (const g of games)
      memory.games.delete(g.id)
    memory.meta.delete(site)
  }
}

let cache = null                   // the games, once read
export async function loadGames() {
  if (!cache)
    cache = await getAll(GAMES)
  return cache
}

async function addGames(games) {
  await putAll(GAMES, games)
  const all = await loadGames()
  const have = new Set(all.map((g) => g.id))
  for (const g of games)
    if (!have.has(g.id))
      all.push(g)
}

export async function siteMeta(site) {
  return (await getAll(META)).find((m) => m.site == site) || null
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
  if (j.variant != "standard" || j.initialFen || !j.moves)
    return null
  const white = j.players && j.players.white, black = j.players && j.players.black
  const whiteName = white && white.user ? white.user.name : (white && white.aiLevel ? "Stockfish " + white.aiLevel : "?")
  const blackName = black && black.user ? black.user.name : (black && black.aiLevel ? "Stockfish " + black.aiLevel : "?")
  const mine = same(whiteName, name) ? "w" : same(blackName, name) ? "b" : null
  const sans = mine && firstSans(j.moves.split(" "))
  if (!sans)
    return null
  const speed = j.speed == "ultraBullet" ? "bullet" : j.speed == "correspondence" ? "daily" : j.speed
  return { id : "l:" + j.id, site : "lichess", url : "https://lichess.org/" + j.id,
           white : whiteName, black : blackName,
           whiteRating : (white && white.rating) || 0, blackRating : (black && black.rating) || 0,
           mine, result : j.winner == "white" ? "w" : j.winner == "black" ? "b" : "d",
           speed, rated : !!j.rated, time : j.createdAt || j.lastMoveAt || 0,
           sans, scores : [null, null, null, null, null] }
}

// one Chess.com game (the monthly archive's JSON) for the player, or null to skip it
const CHESSCOM_DRAWS = ["agreed", "repetition", "stalemate", "insufficient", "50move", "timevsinsufficient"]
export function fromChesscom(j, name) {
  if (j.rules != "chess" || !j.pgn || (j.initial_setup && !j.initial_setup.startsWith("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w")))
    return null
  const mine = same(j.white && j.white.username, name) ? "w" : same(j.black && j.black.username, name) ? "b" : null
  const sans = mine && firstSans(pgnSans(j.pgn))
  if (!sans)
    return null
  let speed = j.time_class
  if (speed != "daily") {
    const [base, inc] = (j.time_control || "").split("+").map((x) => parseInt(x) || 0)
    speed = base ? speedOf(base, inc || 0) : (j.time_class || "rapid")
  }
  const result = j.white.result == "win" ? "w" : j.black.result == "win" ? "b"
               : CHESSCOM_DRAWS.includes(j.white.result) ? "d" : (pgnTag(j.pgn, "Result") == "1-0" ? "w" : pgnTag(j.pgn, "Result") == "0-1" ? "b" : "d")
  const id = (j.url || "").split("/").pop() || j.uuid
  return { id : "c:" + id, site : "chesscom", url : j.url,
           white : j.white.username, black : j.black.username,
           whiteRating : j.white.rating || 0, blackRating : j.black.rating || 0,
           mine, result, speed, rated : !!j.rated, time : (j.end_time || 0) * 1000,
           sans, scores : [null, null, null, null, null] }
}

// ---- downloading. progress({ site, games, note }) as it goes. Resolves to
// { added } or { error : "message" }.

async function downloadLichess(name, since, progress) {
  const params = "?moves=true&pgnInJson=false&tags=false&clocks=false&evals=false&opening=false&sort=dateAsc" +
                 (since ? "&since=" + (since + 1) : "")
  const headers = { Accept : "application/x-ndjson" }
  const token = localStorage.getItem("lichessAccessToken")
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
    await addGames(batch)
    added += batch.length
    batch = []
    await putAll(META, [{ site : "lichess", name, since : latest }])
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
    const batch = games.map((j) => fromChesscom(j, name)).filter((g) => g)
    const have = new Set((await loadGames()).map((g) => g.id))
    added += batch.filter((g) => !have.has(g.id)).length
    await addGames(batch)
    seen += games.length
    await putAll(META, [{ site : "chesscom", name, since : months[i].slice(-7) }])
    progress({ site : "chesscom", games : seen, note : months[i].slice(-7) })
  }
  return { added }
}

// Downloads the site's new games for name. A different name than last time
// starts over (the other player's games are dropped).
export async function downloadGames(site, name, progress = () => {}) {
  name = (name || "").trim()
  if (!name)
    return { error : "No username." }
  let meta = await siteMeta(site)
  if (meta && !same(meta.name, name)) {
    await clearSite(site)
    cache = null
    meta = null
  }
  const since = meta ? meta.since : null
  return site == "lichess" ? downloadLichess(name, since, progress)
                           : downloadChesscom(name, since, progress)
}

export async function forgetSite(site) {
  await clearSite(site)
  cache = null
}

// ---- scoring: Stockfish on the device, after moves 9, 12, 15, 18 and 21.
// Draws aren't counted in Slice & Dice (as ChessVis), so they aren't scored.
// A position met before (a transposition, or the same opening) is scored once.

const needsScore = (g) => g.result != "d" && SCORE_PLIES.some((p, i) => g.sans.length >= p && !g.scores[i])

export async function unscoredCount() {
  return (await loadGames()).filter(needsScore).length
}

let scoring = null
// Scores the games not yet scored, newest first; progress({ done, left }) after
// each game. stop() ends it after the position under way. One run at a time.
export function scoreGames(progress = () => {}) {
  if (scoring)
    return scoring
  let stopped = false
  const run = (async () => {
    const games = (await loadGames()).filter(needsScore).sort((a, b) => b.time - a.time)
    const known = new Map()
    for (const g of await loadGames())
      SCORE_PLIES.forEach((p, i) => { if (g.scores[i]) known.set(fenAfter(g.sans, p), g.scores[i]) })
    let done = 0
    for (const g of games) {
      if (stopped) break
      const chess = new Chess()
      for (let ply = 1; ply <= g.sans.length && !stopped; ply++) {
        chess.move(g.sans[ply - 1])
        const i = SCORE_PLIES.indexOf(ply)
        if (i < 0 || g.scores[i]) continue
        const key = chess.fen().split(" ").slice(0, 4).join(" ")
        let score = known.get(key)
        if (!score) {
          const s = await evaluatePosition(chess.fen())
          if (!s) continue
          // White to move after Black's move: the engine's view is White's
          score = { type : s.type, value : chess.turn() == "w" ? s.value : -s.value }
          known.set(key, score)
        }
        g.scores = g.scores.slice()
        g.scores[i] = score
      }
      if (!stopped || g.scores.some((s) => s)) await putAll(GAMES, [g])
      done++
      progress({ done, left : games.length - done })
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

function fenAfter(sans, plies) {
  const chess = new Chess()
  for (const san of sans.slice(0, plies)) chess.move(san)
  return chess.fen().split(" ").slice(0, 4).join(" ")
}

// ---- Slice & Dice (as ChessVis's user_slice_dice): from the position after
// the moves `line`, the player's games as `color` that went on from there,
// draws left out, by the next move. For each move: games, White's wins and
// Black's, and for each of the five scored moves the share of games (%) in
// each of the 15 bins, from Black having won to White having won.
// Bins: 0 Black won before then, 1 -5.5 or less (or Black mates), 2..6 -5..-1,
// 7 within half a pawn, 8..12 +1..+5, 13 +5.5 or more (or White mates),
// 14 White won before then. Games not scored yet are left out (as ChessVis).

export function scoreBin(score, whiteWon) {
  if (score.type == "mate")
    return whiteWon ? 13 : 1
  const v = score.value
  if (v >= -50 && v <= 50) return 7
  if (v <= -550) return 1
  if (v >= 550) return 13
  return v > 50 ? Math.floor((v - 50) / 100) + 8 : 6 - Math.floor((-v - 50) / 100)
}

export function sliceDice(games, line, color, filter = {}) {
  const n = line.length
  const byMove = new Map()
  let unscored = 0
  for (const g of games) {
    if (g.mine != color || g.result == "d" || g.sans.length <= n) continue
    if (filter.site && g.site != filter.site) continue
    if (filter.speeds && filter.speeds.length && !filter.speeds.includes(g.speed)) continue
    if (filter.rated && !g.rated) continue
    let same = true
    for (let i = 0; i < n && same; i++)
      same = g.sans[i] == line[i]
    if (!same) continue
    const whiteWon = g.result == "w"
    const san = g.sans[n]
    let m = byMove.get(san)
    if (!m) byMove.set(san, m = { san, games : 0, whiteWins : 0, blackWins : 0, unscored : 0,
                                  counts : SCORE_PLIES.map(() => new Array(15).fill(0)) })
    // a game counts once every move it reached is scored
    const reached = SCORE_PLIES.map((p) => g.sans.length >= p)
    if (reached.some((r, i) => r && !g.scores[i])) { m.unscored++; unscored++; continue }
    m.games++
    if (whiteWon) m.whiteWins++; else m.blackWins++
    SCORE_PLIES.forEach((p, i) => {
      const bin = reached[i] ? scoreBin(g.scores[i], whiteWon) : (whiteWon ? 14 : 0)
      m.counts[i][bin]++
    })
  }
  const moves = [...byMove.values()].sort((a, b) => (b.games + b.unscored) - (a.games + a.unscored))
  for (const m of moves)
    m.percents = m.counts.map((bins) => bins.map((c) => m.games ? Math.round(c / m.games * 10000) / 100 : 0))
  return { moves, unscored }
}
