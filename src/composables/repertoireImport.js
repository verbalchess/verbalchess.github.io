// Repertoires from a PGN file (Import Repertoires, RepertoireImportView.vue).
//
// A file is read into entries, each a repertoire to be: the games that make it
// up, its colour (or unknown), and its moves by position, as repertoireData.js
// keeps them ({ "<position key>" : [{ uci, san, comment }] }).
//
// Which games make one entry:
//   - a ChessVis legacy download ([Site "Repertoire Download"]): one game per
//     repertoire, its name in the White tag (a White repertoire) or the Black
//     tag (a Black one)
//   - games with the same study or event name and colour: one entry, as
//     Chessable and some sites write every line as a game of its own
//   - games that look played (player ratings, a result, no variations, long):
//     all of them in one entry, "Played games", not ticked, as a game
//     collection is sometimes taken for a repertoire
//   - any other game: an entry of its own
//
// The colour, in order: [Orientation] (Lichess studies); the legacy download's
// tags; "White" / "Black" (or the app's languages' words) in the name; then the
// moves themselves: a repertoire branches on the opponent's moves, so
// branches only on Black's moves make a White repertoire. Otherwise unknown,
// for the user to set.
//
// Only one move of the player's own is kept in a position (as the builder
// does): the first met, which is the main line's. The others, and the moves
// after them that nothing else reaches, are counted (entry.dropped) and left
// out. Games that start from another position ([FEN]) are skipped, as
// repertoires start from the starting position.

import { Chess } from 'chess.js'
import { positionKey } from '@/composables/explorerData.js'
import { loadRepertoires, storeRepertoire, storeAllPositions, newId, DEFAULT_PERCENT,
         START_KEY } from '@/composables/repertoireData.js'

const PLAYED_PLIES = 24
const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"

// ---- reading PGN: games with their tags and a tree of moves
//
// node = { san, comment, children : [node] }, the main line first

export function parsePgn(text) {
  const games = []
  let tags = {}
  let root = null
  let stack = null              // the nodes a variation goes back to
  let current = null            // the last node of the line being read
  let sawMoves = false

  function finishGame() {
    if (sawMoves || Object.keys(tags).length)
      games.push({ tags, root : root || { children : [] } })
    tags = {}
    root = null
    stack = null
    current = null
    sawMoves = false
  }
  function startMoves() {
    if (!root) {
      root = { san : null, comment : "", children : [] }
      current = root
      stack = []
    }
  }

  const s = text.replace(/\r\n?/g, "\n").replace(/^﻿/, "")
  let i = 0
  while (i < s.length) {
    const c = s[i]
    if (c == "[") {
      // a tag (outside a comment): after a game's moves, it starts the next game
      if (sawMoves)
        finishGame()
      const end = s.indexOf("]", i)
      const m = s.slice(i, end + 1).match(/^\[(\w+)\s+"((?:[^"\\]|\\.)*)"\s*\]$/)
      if (m)
        tags[m[1]] = m[2].replace(/\\(.)/g, "$1")
      i = end < 0 ? s.length : end + 1
      continue
    }
    if (c == "{") {
      const end = s.indexOf("}", i)
      const comment = cleanComment(s.slice(i + 1, end < 0 ? s.length : end))
      startMoves()
      if (comment)
        current.comment = current.comment ? current.comment + " " + comment : comment
      i = end < 0 ? s.length : end + 1
      continue
    }
    if (c == ";") {
      const end = s.indexOf("\n", i)
      i = end < 0 ? s.length : end + 1
      continue
    }
    if (c == "%" && atLineStart(s, i)) {
      const end = s.indexOf("\n", i)
      i = end < 0 ? s.length : end + 1
      continue
    }
    if (c == "(") {
      startMoves()
      // a variation replaces the last move: it hangs from that move's parent
      stack.push(current)
      current = current.parent || current
      i++
      continue
    }
    if (c == ")") {
      if (stack && stack.length)
        current = stack.pop()
      i++
      continue
    }
    if (/\s/.test(c)) {
      i++
      continue
    }
    // a word: a move number, a result, a NAG, or a move
    let j = i
    while (j < s.length && !/[\s{}();\[]/.test(s[j]))
      j++
    let word = s.slice(i, j)
    i = j
    if (/^(1-0|0-1|1\/2-1\/2|\*)$/.test(word)) {
      if (!stack || stack.length == 0) {
        sawMoves = true
        finishGame()
      }
      continue
    }
    if (/^\$\d+$/.test(word))
      continue
    word = word.replace(/^\d+\.+/, "").replace(/[!?]+$/, "").replace(/^0-0-0/, "O-O-O").replace(/^0-0/, "O-O")
    if (word == "" || /^\d+$/.test(word))
      continue
    startMoves()
    sawMoves = true
    const node = { san : word, comment : "", children : [], parent : current }
    current.children.push(node)
    current = node
  }
  finishGame()
  return games.filter((g) => g.root.children.length || Object.keys(g.tags).length)
}

function atLineStart(s, i) {
  return i == 0 || s[i - 1] == "\n"
}

// Lichess's [%clk 0:01:00] and [%eval ...], [%csl ...] drawings: not for a repertoire
function cleanComment(text) {
  return text.replace(/\[%[^\]]*\]/g, "").replace(/\s+/g, " ").trim()
}

// ---- a game's moves, played out: the positions and their moves, in the
// order met (main line first), and the game's shape

function playGame(game, maxPlies = Infinity) {
  const positions = new Map()     // key -> [{ uci, san, comment }]
  const shape = { plies : 0, branches : { w : 0, b : 0 }, variations : 0, illegal : 0 }
  function walk(node, chess, ply) {
    const key = positionKey(chess.fen())
    if (node.children.length > 1) {
      shape.variations++
      shape.branches[chess.turn()]++
    }
    for (const child of node.children) {
      const next = new Chess(chess.fen())
      let played
      try {
        played = next.move(child.san, { strict : false })
      } catch (e) {
        shape.illegal++
        continue
      }
      const uci = played.from + played.to + (played.promotion || "")
      const list = positions.get(key) || []
      const found = list.find((m) => m.uci == uci)
      if (!found)
        list.push({ uci, san : played.san, comment : child.comment || "" })
      else if (!found.comment && child.comment)
        found.comment = child.comment
      positions.set(key, list)
      shape.plies = Math.max(shape.plies, ply + 1)
      if (ply + 1 < maxPlies)
        walk(child, next, ply + 1)
    }
  }
  walk(game.root, new Chess(), 0)
  return { positions, shape }
}

// ---- which games go together, and their colour

const GENERIC_EVENTS = /^(\?|-|casual|rated|unrated|live chess|online|let'?s play|chessvis\.com|)$|\b(game|partida|partie|partie amicale)\b$/i

function looksPlayed(game, shape) {
  const t = game.tags
  const rated = t.WhiteElo || t.BlackElo
  const result = t.Result && t.Result != "*"
  return shape.variations == 0 && shape.plies > 30 && (rated || result)
}

const WHITE_WORDS = /\b(white|blancas?|blancs?|weiß|weiss|bianco|bianchi|brancas?)\b/i
const BLACK_WORDS = /\b(black|negras?|noirs?|schwarz|nero|neri|pretas?)\b/i

function colorFromName(name) {
  const w = WHITE_WORDS.test(name), b = BLACK_WORDS.test(name)
  return w && !b ? "w" : b && !w ? "b" : null
}

function colorFromBranches(branches) {
  // branches where Black is to move are the opponent's in a White repertoire
  const { w, b } = branches
  if (b > 0 && w == 0) return "w"
  if (w > 0 && b == 0) return "b"
  if (b >= 3 * w && b >= 3) return "w"
  if (w >= 3 * b && w >= 3) return "b"
  return null
}

function isLegacy(tags) {
  return tags.Site == "Repertoire Download"
}

// The entries of a file (see the top). Each:
//   { id, name, color : "w" | "b" | null, colorFrom, games, played (a game
//     collection), plies (the deepest line), positions (Map), moves (count),
//     dropped (moves of the player's own left out), ticked }
// baseName: for a game with no name of its own (the file's name, "Pasted text")
export function readEntries(text, baseName = "Game") {
  const games = parsePgn(text)
  const groups = new Map()
  const played = []
  let skipped = 0, illegal = 0
  let n = 0
  for (const game of games) {
    n++
    const t = game.tags
    if (t.SetUp == "1" || (t.FEN && !t.FEN.startsWith(START_FEN.split(" ").slice(0, 2).join(" ")))) {
      skipped++
      continue
    }
    const { positions, shape } = playGame(game)
    illegal += shape.illegal
    if (positions.size == 0) {
      skipped++
      continue
    }
    if (looksPlayed(game, shape)) {
      // a played game: its opening only (the first 12 moves)
      played.push({ game, ...playGame(game, PLAYED_PLIES) })
      continue
    }
    let name, color = null, colorFrom = null
    const orientation = (t.Orientation || "").toLowerCase()
    if (orientation == "white" || orientation == "black") {
      color = orientation[0]
      colorFrom = "tag"
    }
    if (isLegacy(t)) {
      const white = (t.White || "").trim(), black = (t.Black || "").trim()
      name = white && black != "Unknown" ? white : black || white
      if (!color && white && !black) { color = "w"; colorFrom = "tag" }
      if (!color && black && !white) { color = "b"; colorFrom = "tag" }
    }
    else {
      const event = (t.Event || "").trim()
      const study = (t.StudyName || "").trim()
      const groupName = study || (GENERIC_EVENTS.test(event) ? "" : event)
      name = groupName || [t.White, t.Black].filter((x) => x && x != "?").join(" - ") || (games.length == 1 ? baseName : baseName + " " + n)
      if (!color) {
        color = colorFromName(name + " " + (t.ChapterName || ""))
        if (color) colorFrom = "name"
      }
      if (groupName) {
        // a study's or event's games go together (by colour, when it's known)
        const key = "g:" + groupName + ":" + (color || "")
        add(key, name, color, colorFrom, game, positions, shape)
        continue
      }
    }
    add("n:" + n, name, color, colorFrom, game, positions, shape)
  }

  function add(key, name, color, colorFrom, game, positions, shape) {
    let entry = groups.get(key)
    if (!entry) {
      entry = { name, color, colorFrom, games : [], shapes : [], positionLists : [] }
      groups.set(key, entry)
    }
    entry.games.push(game)
    entry.shapes.push(shape)
    entry.positionLists.push(positions)
  }

  const entries = []
  for (const g of groups.values())
    entries.push(finishEntry(g.name, g.color, g.colorFrom, g.games.length, g.shapes, g.positionLists, false))
  if (played.length)
    entries.push(finishEntry("Played games", null, null, played.length, played.map((p) => p.shape),
                             played.map((p) => p.positions), true))
  return { entries, games : games.length, skipped, illegal }
}

function finishEntry(name, color, colorFrom, games, shapes, positionLists, played) {
  // the games' positions together, first met first
  const merged = new Map()
  for (const positions of positionLists)
    for (const [key, list] of positions) {
      const here = merged.get(key) || []
      for (const m of list) {
        const found = here.find((x) => x.uci == m.uci)
        if (!found) here.push({ ...m })
        else if (!found.comment && m.comment) found.comment = m.comment
      }
      merged.set(key, here)
    }
  const branches = { w : 0, b : 0 }
  for (const [key, list] of merged)
    if (list.length > 1)
      branches[key.split(" ")[1]]++
  if (!color && !played) {
    color = colorFromBranches(branches)
    if (color) colorFrom = "moves"
  }
  const entry = { id : newId(), name, color, colorFrom, games, played, merged,
                  plies : Math.max(0, ...shapes.map((s) => s.plies)), ticked : !!color && !played }
  return withMoves(entry)
}

// The entry's repertoire for its colour: one move of the player's own per
// position, the positions the start reaches. Sets positions, moves, dropped.
export function withMoves(entry) {
  const kept = keptPositions(entry.merged, entry.color)
  entry.positions = kept
  entry.moves = countMoves(kept)
  // the player's other moves, and the moves after them that nothing else reaches
  entry.dropped = countMoves(keptPositions(entry.merged, null)) - entry.moves
  return entry
}

const countMoves = (positions) => Object.values(positions).reduce((sum, list) => sum + list.length, 0)

// the positions the start reaches, keeping the first of the player's moves
// in each (color null: every move)
function keptPositions(all, color) {
  const kept = {}
  const seen = new Set()
  const stack = [START_KEY]
  while (stack.length) {
    const key = stack.pop()
    if (seen.has(key))
      continue
    seen.add(key)
    let list = all.get(key)
    if (!list || !list.length)
      continue
    if (color && key.split(" ")[1] == color && list.length > 1)
      list = [list[0]]
    kept[key] = list.map((m) => ({ uci : m.uci, san : m.san, comment : m.comment || "" }))
    for (const m of list) {
      const chess = new Chess(key + " 0 1")
      try {
        chess.move({ from : m.uci.slice(0, 2), to : m.uci.slice(2, 4), promotion : m.uci[4] })
        stack.push(positionKey(chess.fen()))
      } catch (e) {}
    }
  }
  return kept
}

export function setColor(entry, color) {
  entry.color = color
  entry.colorFrom = "user"
  return withMoves(entry)
}

// ---- importing: each entry a new repertoire (a name already used gets " 2")

export function importEntry(entry, band, bandTo) {
  const used = new Set(loadRepertoires().map((r) => r.name))
  let name = entry.name.trim() || "Imported"
  if (used.has(name)) {
    let n = 2
    while (used.has(name + " " + n))
      n++
    name = name + " " + n
  }
  const now = Date.now()
  const info = { id : newId(), name, color : entry.color, drill : false, locked : false,
                 band, bandTo, percent : DEFAULT_PERCENT, created : now, updated : now }
  storeRepertoire(info.id, info)
  storeAllPositions(info.id, entry.positions)
  return info
}
