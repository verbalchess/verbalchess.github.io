// The player's over-the-board games (My Over-the-Board Games, MyOtbGamesView.vue):
// brought in from PGN files, as another program writes them. Kept apart from the
// online games of My Online Games (userGames.js), which they aren't counted with:
// they are few and slow (Henry, Dec 28: "You might get 5 for an entire weekend").
//
// Only the moves played are kept: a file's variations, comments and marks are
// dropped. The whole game is kept (the online games keep 15 moves and fetch the
// rest from their site; these have no site), so Review and Check Repertoire work
// on all of it.
//
//   { id : "o:<hash>", site : "otb", mine : "w" | "b" | "" (not known yet),
//     result : "w" | "b" | "d" | "" (not given), time (ms; 0 if the date isn't given),
//     date : "2015.11.16", white, black, whiteElo, blackElo, event, place, round,
//     sans : [...] }
//
// Whose colour: the file names two players and doesn't say which is the user. The
// user's name is asked once (otbName). A game is theirs as White if the White tag
// is that name, a part of it or a longer form of it ("Henry", "Henry Feldman"),
// and likewise Black. When both fit or neither does, mine is "" and the player
// sets it on the game.
//
// Kept with the profile's own data (profileStorage.js) and followed between devices:
// "otb.game.<id>" (the game, or null once removed) and "otb.name".

import { Chess } from 'chess.js'
import { pgnSans } from '@/composables/userGames.js'
import { logSet } from '@/composables/userData.js'
import { storage } from '@/composables/profileStorage.js'

const GAMES_KEY = "otbGames"
const NAME_KEY = "otbName"
const SOURCE_KEY = "gamesSource"      // device-wide in effect: which games Review and Check show

// ---- the games

// kept as one list; a game's moves as one string
function read() {
  try {
    const list = JSON.parse(storage.getItem(GAMES_KEY) || "[]")
    return Array.isArray(list) ? list.map((g) => ({ ...g, site : "otb", sans : (g.moves || "").split(" ").filter((s) => s) })) : []
  } catch (e) {
    return []
  }
}

function write(games) {
  const kept = games.map((g) => { const { sans, site, ...rest } = g; return { ...rest, moves : sans.join(" ") } })
  try { storage.setItem(GAMES_KEY, JSON.stringify(kept)) } catch (e) { return false }
  return true
}

const forSync = (g) => { const { sans, site, id, ...rest } = g; return { ...rest, moves : sans.join(" ") } }

// newest first; games without a date last, in the order they came
export function otbGames() {
  return read().sort((a, b) => (b.time || 0) - (a.time || 0))
}

export function removeOtbGame(id) {
  write(read().filter((g) => g.id != id))
  logSet("otb.game." + id, null)
}

// colour: "w" or "b"
export function setOtbColour(id, colour) {
  const games = read()
  const game = games.find((g) => g.id == id)
  if (!game)
    return
  game.mine = colour
  write(games)
  logSet("otb.game." + id, forSync(game))
}

// a game from another device (dataRules.js): added, changed, or removed (null)
export function mergeOtbGame(id, v) {
  const games = read().filter((g) => g.id != id)
  if (v && v.moves)
    games.push({ ...v, id, site : "otb", sans : v.moves.split(" ").filter((s) => s) })
  write(games)
}

// the first time the log is kept: what's here goes into it
export function seedOtbGames() {
  for (const g of read())
    logSet("otb.game." + g.id, forSync(g))
  if (otbName())
    logSet("otb.name", otbName())
}

// ---- the player's name, as it is written on their games

export function otbName() {
  return storage.getItem(NAME_KEY) || ""
}

// log false when it came from another device
export function setOtbName(name, log = true) {
  name = (name || "").trim()
  try { storage.setItem(NAME_KEY, name) } catch (e) {}
  if (log)
    logSet("otb.name", name)
}

const wordsOf = (name) => (name || "").toLowerCase().replace(/[.,]/g, " ").split(/\s+/).filter((w) => w)

// Is a player's name on a game the user's? The same words, or one a part of the
// other: "Henry" and "Henry Feldman", "Feldman, Henry" and "Henry Feldman".
export function sameOtbPlayer(tagName, userName) {
  const tag = wordsOf(tagName), user = wordsOf(userName)
  if (tag.length == 0 || user.length == 0)
    return false
  return tag.every((w) => user.includes(w)) || user.every((w) => tag.includes(w))
}

// "w", "b", or "" when both names fit or neither does
export function colourFor(white, black, userName) {
  const w = sameOtbPlayer(white, userName), b = sameOtbPlayer(black, userName)
  return w && !b ? "w" : b && !w ? "b" : ""
}

// the unknown colours settled by the name (after the name is typed or changed);
// resolves to how many were
export function applyOtbName() {
  const name = otbName(), games = read()
  let settled = 0
  for (const game of games) {
    if (game.mine)
      continue
    const colour = colourFor(game.white, game.black, name)
    if (colour) {
      game.mine = colour
      settled++
      logSet("otb.game." + game.id, forSync(game))
    }
  }
  if (settled)
    write(games)
  return settled
}

// ---- reading a PGN file

const tag = (pgn, name) => { const m = pgn.match(new RegExp('\\[' + name + '\\s+"([^"]*)"\\]')); return m ? m[1].trim() : "" }
const given = (value) => value && !/^[?\-\s]*$/.test(value) ? value : ""

// a file's games, one text each
export function splitPgn(text) {
  const games = []
  let current = []
  let inMoves = false
  for (const line of text.replace(/\r/g, "").replace(/^\uFEFF/, "").split("\n")) {
    const isTag = /^\s*\[\w+\s+"/.test(line)
    if (isTag && inMoves) {
      games.push(current.join("\n"))
      current = []
      inMoves = false
    }
    if (!isTag && line.trim())
      inMoves = true
    current.push(line)
  }
  if (current.join("").trim())
    games.push(current.join("\n"))
  return games
}

// small and steady: the same game gets the same id on every device
function hash(text) {
  let a = 0x811c9dc5, b = 0x1b873593
  for (let i = 0; i < text.length; i++) {
    a = Math.imul(a ^ text.charCodeAt(i), 0x01000193)
    b = Math.imul(b ^ text.charCodeAt(i), 0x85ebca6b) + a
  }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36)
}

// Two files' games are the same game when their moves are the same, whatever the
// names, the event or the date say: the same game exported twice often has a name
// spelled another way or a date filled in since. A very short game (under ten moves
// each) could really have been played twice, so there the date must be the same too.
const SHORT_GAME = 20
function sameGameId(date, sans) {
  return "o:" + hash((sans.length < SHORT_GAME ? date + "|" : "") + sans.join(" "))
}

function timeOf(date) {
  const m = (date || "").match(/^(\d{4})[.\-/](\d{1,2}|\?\?)[.\-/](\d{1,2}|\?\?)$/)
  if (!m)
    return 0
  // noon, so the day is the same day in every time zone
  return Date.UTC(parseInt(m[1]), (parseInt(m[2]) || 1) - 1, parseInt(m[3]) || 1, 12)
}

// One game's text into a game, or null: it starts from another position, has
// no moves, or a move that can't be played.
export function gameFromPgn(pgn, userName = otbName()) {
  if (tag(pgn, "FEN") || tag(pgn, "SetUp") == "1")
    return null
  const chess = new Chess()
  const sans = []
  for (const san of pgnSans(pgn)) {
    try { sans.push(chess.move(san).san) } catch (e) { return null }
  }
  if (sans.length == 0)
    return null
  const white = given(tag(pgn, "White")), black = given(tag(pgn, "Black"))
  const date = given(tag(pgn, "Date")) || given(tag(pgn, "EventDate"))
  const result = { "1-0" : "w", "0-1" : "b", "1/2-1/2" : "d" }[tag(pgn, "Result")] || ""
  return { id : sameGameId(date, sans), site : "otb",
           mine : colourFor(white, black, userName), result, time : timeOf(date), date,
           white, black, whiteElo : parseInt(tag(pgn, "WhiteElo")) || null, blackElo : parseInt(tag(pgn, "BlackElo")) || null,
           event : given(tag(pgn, "Event")), place : given(tag(pgn, "Site")), round : given(tag(pgn, "Round")), sans }
}

// Adds a file's games. A game already here (sameGameId) is left as it is, with its
// colour as the player set it. Resolves to { added, already (here before), skipped (not
// read: another starting position, or a move that can't be played), unknown (added
// with the colour still to set) }.
export function addOtbPgn(text) {
  const games = read()
  const have = new Set(games.map((g) => g.id))
  const out = { added : 0, already : 0, skipped : 0, unknown : 0 }
  for (const pgn of splitPgn(text)) {
    const game = gameFromPgn(pgn)
    if (!game)
      out.skipped++
    else if (have.has(game.id))
      out.already++
    else {
      have.add(game.id)
      games.push(game)
      out.added++
      if (!game.mine)
        out.unknown++
      logSet("otb.game." + game.id, forSync(game))
    }
  }
  if (out.added && !write(games))
    return { ...out, full : true }
  return out
}

// ---- writing PGN: the tags and the moves played (nothing else was kept)

function pgnOf(game) {
  const result = { w : "1-0", b : "0-1", d : "1/2-1/2" }[game.result] || "*"
  const tags = [["Event", game.event || "?"], ["Site", game.place || "?"], ["Date", game.date || "????.??.??"],
                ["Round", game.round || "?"], ["White", game.white || "?"], ["Black", game.black || "?"], ["Result", result],
                ...(game.whiteElo ? [["WhiteElo", game.whiteElo]] : []), ...(game.blackElo ? [["BlackElo", game.blackElo]] : [])]
  // (a move number stays on the line of its move)
  const words = game.sans.map((san, i) => i % 2 == 0 ? (i / 2 + 1) + ". " + san : san)
  const lines = []
  let line = ""
  for (const word of [...words, result]) {
    if (line && (line + " " + word).length > 79) {
      lines.push(line)
      line = word
    }
    else
      line = line ? line + " " + word : word
  }
  lines.push(line)
  return tags.map(([name, value]) => '[' + name + ' "' + String(value).replace(/["\\]/g, "") + '"]').join("\n") + "\n\n" + lines.join("\n") + "\n"
}

// oldest first, as a scorebook
export function otbPgn(games = otbGames()) {
  return games.slice().reverse().map(pgnOf).join("\n")
}

// ---- which games Review Games and Check Repertoire show: the online ones
// ("online", from My Online Games) or these ("otb"), and the game to open at once

export function setGamesSource(source, gameId = "") {
  try { sessionStorage.setItem(SOURCE_KEY, JSON.stringify({ source, gameId })) } catch (e) {}
}

export function gamesSource() {
  try { return JSON.parse(sessionStorage.getItem(SOURCE_KEY)) || { source : "online", gameId : "" } } catch (e) { return { source : "online", gameId : "" } }
}

// "Nov 16, 2015" in the player's language; "" when the date isn't given
export function otbDateText(game, language) {
  if (!game.time)
    return ""
  return new Date(game.time).toLocaleDateString(language || undefined, { year : "numeric", month : "short", day : "numeric", timeZone : "UTC" })
}

export const otbOpponent = (game) => game.mine == "w" ? game.black : game.mine == "b" ? game.white : ""
export const otbOpponentElo = (game) => game.mine == "w" ? game.blackElo : game.mine == "b" ? game.whiteElo : null
