// The opening explorer, from static files (see the doc "Opening explorer as
// static files" and cli_build_explorer.php in the server repo): for a position,
// the moves played in Lichess rapid games between players in the same 50-point
// rating bucket, with wins and the Stockfish score at move 15.
//
// Files: index.json, openings.json, shards/ab/cd.json. A position's key is its
// FEN without the move counters (chess.js writes en passant only when a capture
// is possible, as the build does); the shard is FNV-1a of the key.

const PUBLISHED = "https://verbalchess.github.io/explorer/"
const BASE = import.meta.env.VITE_EXPLORER_URL || (import.meta.env.DEV ? "/explorer_sample/" : PUBLISHED)

// the 15 bins of the move-15 score, from Black having won to White having won,
// with ChessVis's weights for the one-number summary
// (labels as in ChessVis: # won, -- / ++ six points or more)
export const BIN_LABELS = ["B#", "B--", "-5", "-4", "-3", "-2", "-1", "=",
                           "+1", "+2", "+3", "+4", "+5", "W++", "W#"]
export const BIN_WEIGHTS = [-6, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 6]

// the rating bands (index.json has them too): both players were in the same
// 50-point bucket, and that bucket is in the band
export const BANDS = [
  { name : "Novice", from : null, to : 1199 },
  { name : "Beginner", from : 1200, to : 1399 },
  { name : "Intermediate", from : 1400, to : 1599 },
  { name : "Advanced", from : 1600, to : 1799 },
  { name : "Expert", from : 1800, to : 1999 },
  { name : "Master", from : 2000, to : null },
]

// the weighted score as ChessVis shows it
export function scoreSymbol(score) {
  if (score == null) return ""
  if (score >= 0.8) return "W++"
  if (score >= 0.4) return "W+"
  if (score > -0.4) return "="
  if (score > -0.8) return "B+"
  return "B++"
}

// 582K, 1.6M
export function gamesText(n) {
  if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + "M"
  if (n >= 1e3) return (n / 1e3).toFixed(n >= 1e4 ? 0 : 1) + "K"
  return "" + n
}

// How often a player of one colour reaches the end of a line, as ChessVis
// works it out: the player's own moves are their choice, so only the
// opponent's moves along the way count, each by its share of the games.
// shareAt(fen, uci) gives a move's percent of a position's games.
export async function linePercent(sans, playerIsWhite, shareAt, Chess) {
  const replay = new Chess()
  let percent = 100
  for (const san of sans) {
    const opponentMoves = (replay.turn() == "w") != playerIsWhite
    const fen = replay.fen()
    const move = replay.move(san)
    if (opponentMoves)
      percent = percent * (await shareAt(fen, move.from + move.to + (move.promotion || ""))) / 100
  }
  return percent
}

export function bandOf(rating) {
  const i = BANDS.findIndex((b) => (b.from == null || rating >= b.from) && (b.to == null || rating <= b.to))
  return i < 0 ? 2 : i
}

// the ratings of bands low..high (one band when high is left out)
export function bandRange(low, high = low) {
  const from = BANDS[low].from, to = BANDS[high].to
  if (from == null && to == null)
    return "any rating"                     // every band: Beginner to Master
  return from == null ? "under " + (to + 1) : to == null ? from + "+" : from + "-" + to
}

export function positionKey(fen) {
  return fen.split(" ").slice(0, 4).join(" ")
}

export function fnv1a32(text) {
  let hash = 0x811c9dc5
  for (const byte of new TextEncoder().encode(text))
    hash = Math.imul(hash ^ byte, 16777619) >>> 0
  return hash
}

export function shardPath(key) {
  const shard = fnv1a32(key) & 0xffff
  const hex = (n) => n.toString(16).padStart(2, "0")
  return "shards/" + hex(shard >> 8) + "/" + hex(shard & 0xff) + ".json"
}

// "The two step" (Henry, Jan 1, 2027): how a move came out of the opening, and how that then
// ended. A row of the newer files has a sixth item, White's wins in three groups of the
// move-15 bins: Black ahead, level, White ahead (build_explorer.py). Level is bins 6 to 8,
// within a pawn and a half, unless index.json's groups.level says otherwise.
let levelBins = [6, 8]
// the three groups from the side of the player to move: how often (share, of the move's
// games) and how often then won (won), both in percent; null when the files don't have it
export function twoStep(move, whiteToMove) {
  if (!move.groupWhite || !move.games)
    return null
  const games = [0, 0, 0]
  move.bins.forEach((count, bin) => { games[bin < levelBins[0] ? 0 : bin <= levelBins[1] ? 1 : 2] += count })
  const total = games[0] + games[1] + games[2]
  if (!total)
    return null
  const step = (group) => {
    const won = whiteToMove ? move.groupWhite[group] : games[group] - move.groupWhite[group]
    return { share : 100 * games[group] / total, won : games[group] ? 100 * won / games[group] : 0, games : games[group] }
  }
  return whiteToMove ? { behind : step(0), level : step(1), ahead : step(2) }
                     : { behind : step(2), level : step(1), ahead : step(0) }
}
// whether the published files have the groups (the explorer offers "Combined" only then)
export async function explorerHasGroups() {
  try {
    const index = await loadExplorerIndex()
    return !!(index && index.groups && Array.isArray(index.groups.level))
  } catch (e) { return false }
}

let indexPromise = null
let openingsPromise = null
const shards = new Map()               // path -> promise of { key: rows }

async function getJson(path, version) {
  const response = await fetch(BASE + path + (version ? "?v=" + encodeURIComponent(version) : ""))
  if (response.status == 404)
    return null
  if (!response.ok)
    throw new Error("explorer " + response.status)
  return response.json()
}

export function loadExplorerIndex() {
  if (!indexPromise)
    indexPromise = getJson("index.json").then((index) => {
      const level = index && index.groups && index.groups.level
      if (Array.isArray(level) && level.length == 2)
        levelBins = level
      return index
    }).catch((e) => { indexPromise = null; throw e })
  return indexPromise
}

// key -> opening name
export async function loadOpenings() {
  if (!openingsPromise)
    openingsPromise = loadExplorerIndex().then((index) => getJson("openings.json", index && index.built))
      .then((names) => names || {}).catch((e) => { openingsPromise = null; throw e })
  return openingsPromise
}

// the rows for a position: [ [uci, bucket, whiteWins, blackWins, [bin, count, ...]], ... ]
// (an empty list when the set has no moves for it)
export async function positionRows(fen) {
  const key = positionKey(fen)
  const path = shardPath(key)
  if (!shards.has(path)) {
    const index = await loadExplorerIndex()
    shards.set(path, getJson(path, index && index.built)
      .then((shard) => (shard && shard.positions) || {})
      .catch((e) => { shards.delete(path); throw e }))
  }
  return (await shards.get(path))[key] || []
}

// The moves in rating bands low..high (neighbouring bands added together), as the
// explorer shows them. Per move:
//   { uci, games, white, black, percent (of the position's games), whitePercent,
//     bins : [15 counts], binTotal, binPercents : [15], score (weighted, -6..6),
//     groupWhite : [3] or null (twoStep, above) }
// sorted by games.
export function summarizeMoves(rows, low, high = low) {
  const byMove = new Map()
  for (const [uci, rowBand, white, black, pairs, groups] of rows) {
    if (rowBand < low || rowBand > high)
      continue
    let move = byMove.get(uci)
    if (!move) {
      move = { uci, white : 0, black : 0, bins : new Array(15).fill(0), groupWhite : [0, 0, 0] }
      byMove.set(uci, move)
    }
    // (files from before the groups: none for the whole move, not a part of them)
    if (!Array.isArray(groups) || groups.length != 3)
      move.groupWhite = null
    else if (move.groupWhite)
      groups.forEach((wins, i) => { move.groupWhite[i] += wins })
    move.white += white
    move.black += black
    for (let i = 0; i + 1 < pairs.length; i += 2)
      move.bins[pairs[i]] += pairs[i + 1]
  }
  const moves = [...byMove.values()]
  const total = moves.reduce((sum, m) => sum + m.white + m.black, 0)
  for (const m of moves) {
    m.games = m.white + m.black
    m.percent = total ? 100 * m.games / total : 0
    m.whitePercent = m.games ? 100 * m.white / m.games : 0
    // as ChessVis (chessvis_opening_move.php and ExplorerView): each bin as a
    // percent of the move's games, and the score their weighted sum / 100
    m.binTotal = m.bins.reduce((a, b) => a + b, 0)
    m.binPercents = m.bins.map((count) => m.games ? 100 * count / m.games : 0)
    m.score = m.binTotal ? m.binPercents.reduce((sum, p, i) => sum + p * BIN_WEIGHTS[i], 0) / 100 : null
  }
  moves.sort((a, b) => b.games - a.games || (a.uci < b.uci ? -1 : 1))
  return { moves, total }
}

// which bands have games here (so the level list can say so)
export function bandsWithGames(rows) {
  return new Set(rows.map((r) => r[1]))
}
