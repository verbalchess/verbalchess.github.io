// Verbal Play against the computer without the server (connectionStore.useServer false).
//
// Each function stands in for one server program and calls back with the
// same JSON fields that program returns, so VerbalPlayView's processing
// functions work unchanged:
//
//   localUserInfo        get9_verbal_blind_user_info.php
//   localSetOption       set1_blind_options_ios.php
//   localCreateGame      get19_verbal_create_game.php
//   localEngineMove      getweb4_verbal_engine_move.php   (Stockfish in the browser)
//   localLoadOpenGame    getweb6_load_open_game.php
//   localTakeBack        get_verbal_do_takeback.php
//   localGameEnded       set18_game_ended.php
//   localGameInProgress  get18_game_in_progress.php
//   localGameHistory     chessvis_engine_history.php      (Game History)
//   localGetGame         get39_blind_game.php             (Game Review)
//
// Standalone adds one option the server doesn't have: piece odds
// (composables/pieceOdds.js). A game keeps its odds and its starting
// position (start_fen), and passes them to Game History and Game Review.
//
// The options and the one open game live in connectionStore (localStorage).
// Finished games are kept in localStorage too ("engineGameHistory"), newest
// first, up to MAX_HISTORY_GAMES; a game is about 5 KB, so that's ~1 MB at most.

import { Chess } from 'chess.js'
import { useConnectionStore } from '@/stores/connectionStore'
import { getStockfishMove, evaluatePosition } from '@/composables/stockfishEngine.js'
import { getMaiaMove, maiaRating } from '@/composables/maiaEngine.js'
import { ODDS_NONE, isValidOdds, oddsStartFen } from '@/composables/pieceOdds.js'
import { openingBookMove } from '@/composables/openingBook.js'
import { logAdd } from '@/composables/userData.js'
import { storage } from '@/composables/profileStorage.js'

// the book covers the first moves only (openings.json: 6 half-moves)
const OPENING_BOOK_HALF_MOVES = 6

const INITIAL_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
const HISTORY_KEY = "engineGameHistory"
const MAX_HISTORY_GAMES = 200

function loadHistory() {
  try {
    const games = JSON.parse(storage.getItem(HISTORY_KEY))
    return Array.isArray(games) ? games : []
  } catch (e) {
    return []
  }
}

function saveHistory(games) {
  storage.setItem(HISTORY_KEY, JSON.stringify(games.slice(0, MAX_HISTORY_GAMES)))
}

// The game's position has come up three times (a draw). chess.js can't tell from
// a FEN alone, which has no history: counted from the game's positions.
function repeatedThrice(game) {
  const key = (fen) => fen.split(" ").slice(0, 4).join(" ")
  const now = key(game.fen)
  return [startFenOf(game), ...game.fens].filter((fen) => key(fen) == now).length >= 3
}

// "1-0", "0-1", "1/2-1/2", or "*" when the game stopped before its end
function gameResult(game) {
  if (game.sans.length == 0)
    return "*"
  const chess = new Chess(game.fen)
  if (chess.isCheckmate())
    return (chess.turn() == "w") ? "0-1" : "1-0"
  if (chess.isDraw() || chess.isStalemate() || repeatedThrice(game))
    return "1/2-1/2"
  return "*"
}

// Moves a game into the history, as the server keeps every game it closes.
function archiveGame(game) {
  if (game == null || game.sans.length == 0)
    return
  const games = loadHistory().filter((g) => g.gameid != game.gameid)
  const archived = { ...game, ended : Date.now(), result : gameResult(game) }
  games.unshift(archived)
  saveHistory(games)
  logAdd("games", archived.gameid, archived)
}

// a game from ChessVis (chessvisImport.js; its cvid is ChessVis's game id): into its
// place, once, and to the other devices
export function addImportedGame(game) {
  if (loadHistory().some((g) => g.cvid != null && g.cvid == game.cvid))
    return false
  mergeGame(game)
  logAdd("games", game.gameid, game)
  return true
}

// a game from another device: into its place, newest first
export function mergeGame(game) {
  if (!game || game.gameid == null)
    return
  const games = loadHistory().filter((g) => g.gameid != game.gameid)
  games.push(game)
  games.sort((a, b) => (b.ended || b.gameid) - (a.ended || a.gameid))
  saveHistory(games)
}

// the games as saved (for the change log's first entries)
export function savedGames() {
  return loadHistory()
}

// A score as Game Review shows it, from White's point of view like the
// server's: "+0.3", "-1.2" (pawns, capped at 9.9), "#3" / "#-3" (mate in 3
// for White / for Black). `score` is from the side to move in `fen`.
function scoreString(score, fen) {
  if (score == null)
    return ""
  const blackToMove = fen.split(" ")[1] == "b"
  const value = blackToMove ? -score.value : score.value
  if (score.type == "mate")
    return "#" + value
  if (value >= 990)
    return "+9.9"
  if (value <= -990)
    return "-9.9"
  return ((value > 0) ? "+" : "") + (value / 100).toFixed(1)
}

function twoDigits(n) {
  return (n < 10) ? "0" + n : "" + n
}

// "2026-12-06 18:57:00", the server's date format, in this device's time
function dateString(milliseconds) {
  const d = new Date(milliseconds)
  return d.getFullYear() + "-" + twoDigits(d.getMonth() + 1) + "-" + twoDigits(d.getDate()) + " " +
         twoDigits(d.getHours()) + ":" + twoDigits(d.getMinutes()) + ":" + twoDigits(d.getSeconds())
}

// The engine options' engine: 1 Stockfish, 3 Maia (as the server numbers them).
// Maia is a preview (?preview=on); without it, Stockfish.
const ENGINE_STOCKFISH = 1
const ENGINE_MAIA = 3
function engineNumber(options) {
  return (options.engine == ENGINE_MAIA) ? ENGINE_MAIA : ENGINE_STOCKFISH
}

export function localUserInfo(formData, callback) {
  const options = useConnectionStore().getEngineOptions
  callback({
    blindness_number : options.blindness,
    color_number : options.color,
    engine_number : engineNumber(options),
    skill_number : options.skill,
    play_keyword : options.play_keyword,
    odds_value : isValidOdds(options.odds) ? options.odds : ODDS_NONE
  })
}

export function localSetOption(formData, callback) {
  const connectionStore = useConnectionStore()
  const options = { ...connectionStore.getEngineOptions }
  const name = formData.name
  if (name == "play_keyword")
    options.play_keyword = formData.value
  else
  if (name == "odds")
    options.odds = isValidOdds(formData.value) ? formData.value : ODDS_NONE
  else
  if (name == "engine")
    options.engine = (formData.value == ENGINE_MAIA) ? ENGINE_MAIA : ENGINE_STOCKFISH
  else
    options[name] = parseInt(formData.value)
  connectionStore.setEngineOptions(options)
  callback({ done : 1 })
}

export function localCreateGame(formData, callback) {
  const connectionStore = useConnectionStore()
  const options = connectionStore.getEngineOptions

  // a game left open goes to the history, as the server closes it
  archiveGame(connectionStore.getEngineOpenGame)

  // the engine gives the odds, so the piece comes off the engine's side
  const odds = isValidOdds(options.odds) ? options.odds : ODDS_NONE
  const startFen = oddsStartFen(odds, options.color != 1)

  const game = {
    gameid : Date.now(),
    // as the server: the blindfold level applies only to a blindfold game
    level : (formData.blindfold == 1) ? options.blindness : 0,
    white : options.color,
    play_keyword : options.play_keyword,
    skill : options.skill,
    engine : (engineNumber(options) == ENGINE_MAIA) ? "maia" : "stockfish",
    odds : odds,
    start_fen : startFen,              // the position before the first move
    fen : startFen,                    // the position now
    sans : [],                         // every half-move so far
    fens : [],                         // the position after each of them
    scores : []                        // Stockfish's score after each of them, for Game Review
  }
  connectionStore.setEngineOpenGame(game)

  callback({
    gameid : game.gameid,
    level : game.level,
    white : game.white,
    play_keyword : game.play_keyword,
    odds : game.odds,
    start_fen : game.start_fen
  })
}

// Games from before piece odds started from the usual position.
function startFenOf(game) {
  return game.start_fen || INITIAL_FEN
}

function openGameOrError(formData, callback) {
  const game = useConnectionStore().getEngineOpenGame
  if (game == null || (formData.gameid != null && formData.gameid != game.gameid)) {
    callback({ error : "This game isn't open on this device any more." })
    return null
  }
  return game
}

// formData: fen (the position after the player's move), from_square,
// to_square, promotion, san (the player's move; "" when the engine moves first).
export async function localEngineMove(formData, callback) {
  const connectionStore = useConnectionStore()
  const game = openGameOrError(formData, callback)
  if (game == null)
    return

  if (game.scores == null)             // a game started before scores were kept
    game.scores = game.sans.map(() => "")

  const playerMoved = (formData.san != "")
  if (playerMoved) {
    game.sans.push(formData.san)
    game.fens.push(formData.fen)
    game.scores.push("")
    game.fen = formData.fen
  }

  const chess = new Chess(formData.fen)
  if (chess.isGameOver() || (playerMoved && repeatedThrice(game))) {
    if (playerMoved)
      game.scores[game.scores.length - 1] = chess.isCheckmate() ? "##" : "draw"
    connectionStore.setEngineOpenGame(game)
    callback({ engine_fen : "" })      // the player's move ended the game
    return
  }

  let uci = ""
  try {
    // A short full-strength look scores the player's move. (The search for
    // the engine's own move can't: at the lower skill levels its reported
    // score isn't a real evaluation.)
    if (playerMoved)
      game.scores[game.scores.length - 1] = scoreString(await evaluatePosition(formData.fen), formData.fen)
    if (game.engine == "maia")
      // Maia plays a person's opening too (and doesn't play the same game twice:
      // maiaEngine.js chooses among the moves people play)
      uci = await getMaiaMove(formData.fen, maiaRating(game.skill), [startFenOf(game), ...game.fens].slice(0, -1))
    else {
      // the first moves from the opening book, so games don't all start alike
      if (game.sans.length < OPENING_BOOK_HALF_MOVES)
        uci = await openingBookMove(formData.fen, game.skill, game.odds, game.white != 1) || ""
      if (uci == "")
        uci = (await getStockfishMove(formData.fen, game.skill)).move
    }
  } catch (e) {
    connectionStore.setEngineOpenGame(game)
    callback({ error : "The chess engine on this device didn't start: " + e.message })
    return
  }

  let move = null
  try {
    move = chess.move({ from : uci.substring(0, 2), to : uci.substring(2, 4),
                        promotion : (uci.length > 4) ? uci.substring(4, 5) : undefined })
  } catch (e) {
    move = null
  }
  if (move == null) {
    connectionStore.setEngineOpenGame(game)
    callback({ error : "The engine gave a move that isn't legal here (" + uci + ")." })
    return
  }

  // a short full-strength look scores the engine's own move (the client shows
  // the move 2.5 seconds after the player's, so this costs nothing until then)
  let engineScore = ""
  if (chess.isCheckmate())
    engineScore = "##"
  else
  if (chess.isDraw() || chess.isStalemate() ||
      repeatedThrice({ ...game, fen : move.after, fens : [...game.fens, move.after] }))
    engineScore = "draw"
  else {
    try {
      engineScore = scoreString(await evaluatePosition(move.after), move.after)
    } catch (e) {
      engineScore = ""
    }
  }

  game.sans.push(move.san)
  game.fens.push(move.after)
  game.scores.push(engineScore)
  game.fen = move.after
  connectionStore.setEngineOpenGame(game)

  callback({ engine_fen : move.after })
}

export function localLoadOpenGame(formData, callback) {
  const game = openGameOrError(formData, callback)
  if (game == null)
    return
  callback({
    level : game.level,
    white : game.white,
    engine_fen : game.fen,
    start_fen : startFenOf(game),
    play_keyword : game.play_keyword,
    sans : game.sans.join(","),
    fens : game.fens.join(",")
  })
}

// As the server: takes back the player's last move and the engine's reply to it.
export function localTakeBack(formData, callback) {
  const connectionStore = useConnectionStore()
  const game = openGameOrError(formData, callback)
  if (game == null)
    return

  // the player's half-moves are the even ones when playing white, the odd ones as black
  const playerParity = (game.white == 1) ? 0 : 1
  let lastPlayerMove = game.sans.length - 1
  while (lastPlayerMove >= 0 && lastPlayerMove % 2 != playerParity)
    lastPlayerMove--

  if (lastPlayerMove >= 0) {
    game.sans = game.sans.slice(0, lastPlayerMove)
    game.fens = game.fens.slice(0, lastPlayerMove)
    if (game.scores != null)
      game.scores = game.scores.slice(0, lastPlayerMove)
    game.fen = (lastPlayerMove > 0) ? game.fens[lastPlayerMove - 1] : startFenOf(game)
    connectionStore.setEngineOpenGame(game)
  }
  callback({ done : 1 })
}

export function localGameEnded(formData, callback) {
  const connectionStore = useConnectionStore()
  archiveGame(connectionStore.getEngineOpenGame)
  connectionStore.setEngineOpenGame(null)
  callback({ done : 1 })
}

export function localGameInProgress(formData, callback) {
  const game = useConnectionStore().getEngineOpenGame
  callback({ gameid : (game == null) ? 0 : game.gameid })
}

// The open game first, then the finished ones, newest first. As the server,
// only games with more than two moves by each side are listed.
function listedGames() {
  const games = loadHistory()
  const open = useConnectionStore().getEngineOpenGame
  if (open != null)
    games.unshift({ ...open, result : "*" })
  return games.filter((g) => Math.ceil(g.sans.length / 2) > 2)
}

// The games Game History lists, whole, for exporting (composables/pgnExport.js)
export function localGamesForExport() {
  return listedGames()
}

export function localGameHistory(formData, callback) {
  const listed = listedGames()
  callback({
    game_count : listed.length,
    id : listed.map((g) => g.gameid).join("\t"),
    blindness : listed.map((g) => g.level).join("\t"),
    moves : listed.map((g) => Math.ceil(g.sans.length / 2)).join("\t"),
    skills : listed.map((g) => g.skill).join("\t"),
    engine : listed.map((g) => ({ maia : "Maia", komodo : "Komodo" })[g.engine] || "StockFish").join("\t"),
    date : listed.map((g) => dateString(g.gameid)).join("\t"),
    color : listed.map((g) => g.white).join("\t"),
    score : listed.map((g) => g.result).join("\t"),     // the result: no engine scores on the device
    reveal : listed.map(() => "0").join("\t"),
    odds : listed.map((g) => g.odds || ODDS_NONE).join("\t")
  })
}

// One game, the open one or a finished one, for Game Review.
export function localGetGame(formData, callback) {
  const open = useConnectionStore().getEngineOpenGame
  const game = (open != null && open.gameid == formData.id) ? open :
               loadHistory().find((g) => g.gameid == formData.id)
  if (game == null) {
    callback({ error : "This game isn't on this device." })
    return
  }
  const blanks = game.sans.map(() => "").join(",")
  callback({
    move_count : Math.ceil(game.sans.length / 2),
    white : game.white,
    odds : game.odds || ODDS_NONE,
    start_fen : startFenOf(game),
    sans : game.sans.join(","),
    fens : game.fens.join(","),
    froms : blanks,
    tos : blanks,
    promotes : blanks,
    scores : (game.scores != null) ? game.scores.join(",") : blanks
  })
}
