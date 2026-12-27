// Playing on Lichess: what the Lichess screens need besides Lichess itself.
//
// The screens talk to Lichess directly from the browser. These functions do the rest on
// the device, each answering through a callback with a JSON object. The field names are
// the ones the old server version ("Classic", gone in 4.2.0) used; comments below that
// say "as the server" explain where a format comes from.
//
//   localLichessProcessMoves  the moves that can be made, and how they're said
//   localLichessOptions       the challenge options
//   localSetLichessOption     changes one option
//   localLichessDisconnect    forgets the Lichess token on this device

import { Chess } from 'chess.js'
import { useConnectionStore } from '@/stores/connectionStore'
import { buildVerbalSan } from '@/composables/blindfoldSupport.js'

// a square as the server numbers them: 0 = a8 ... 7 = h8 ... 63 = h1
function squareIndex(square) {
  const file = square.charCodeAt(0) - "a".charCodeAt(0)
  const rank = parseInt(square[1])
  return (8 - rank) * 8 + file
}

function playKeywordSetting() {
  const keyword = useConnectionStore().getEngineOptions.play_keyword
  return (keyword == "piece" || keyword == "no") ? keyword : "play"
}

// Lists moves the way the server does: fens, froms, tos, sans, verbal_sans
// (tab-separated), check, castle, passant, promotion, count, under a prefix.
function moveFields(prefix, moves, sayWords) {
  const fields = {}
  fields[prefix + "fens"] = moves.map((m) => m.after).join(",")
  fields[prefix + "froms"] = moves.map((m) => squareIndex(m.from)).join(",")
  fields[prefix + "tos"] = moves.map((m) => squareIndex(m.to)).join(",")
  fields[prefix + "sans"] = moves.map((m) => m.san).join(",")
  fields[prefix + "verbal_sans"] = moves.map((m) => buildVerbalSan(m, sayWords)).join("\t")
  fields[prefix + "check"] = moves.map((m) => m.san.includes("#") ? 2 : (m.san.includes("+") ? 1 : 0)).join(",")
  fields[prefix + "castle"] = moves.map((m) => m.san.startsWith("O-O") ? 1 : 0).join(",")
  fields[prefix + "passant"] = moves.map((m) => m.flags.includes("e") ? 1 : 0).join(",")
  fields[prefix + "promotion"] = moves.map((m) => m.promotion || " ").join(",")
  fields[prefix + "count"] = moves.length
  return fields
}

// formData: moves (the game's moves in UCI, space-separated, as Lichess sends
// them), color ("w" or "b", the player's), words (how to say files), keyword
// (the play keyword, "" on the first call).
export function localLichessProcessMoves(formData, callback) {
  const uciMoves = (formData.moves || "").trim().split(" ").filter((m) => m != "")
  const playerColor = formData.color
  const chess = new Chess()

  let pgn = ""
  let pgnLast10 = ""
  let moveNumber = 1
  const totalMoveCount = Math.floor(uciMoves.length / 2)
  let lastMove = null

  for (let uci of uciMoves) {
    // Lichess may send castling as the king taking its rook (e1h1); standard chess is e1g1
    const piece = chess.get(uci.substring(0, 2))
    if (piece && piece.type == "k" && (uci.startsWith("e1") || uci.startsWith("e8"))) {
      if (uci[2] == "h") uci = uci.substring(0, 2) + "g" + uci.substring(3)
      else
      if (uci[2] == "a") uci = uci.substring(0, 2) + "c" + uci.substring(3)
    }

    let move = null
    try {
      move = chess.move({ from : uci.substring(0, 2), to : uci.substring(2, 4),
                          promotion : (uci.length > 4) ? uci[4] : undefined })
    } catch (e) {
      move = null
    }
    if (move == null) {
      callback({ error : "A move from Lichess isn't legal here: " + uci })
      return
    }

    // the PGN and the last 10 moves of it, numbered as the server numbers them
    if (move.color == "w") {
      pgn += moveNumber + "."
      if (totalMoveCount - 10 <= moveNumber)
        pgnLast10 += moveNumber + "."
    }
    else
      moveNumber++
    pgn += move.san + " "
    if (totalMoveCount - 10 <= moveNumber)
      pgnLast10 += move.san + " "

    lastMove = move
  }

  const colorMovedLast = (uciMoves.length % 2) ? "w" : "b"
  const playerMovedLast = (playerColor == colorMovedLast)

  // The player's turn: the opponent's last move and every move the player can make.
  // Waiting on the opponent: no moves at all.
  const opponentMoves = (!playerMovedLast && lastMove != null) ? [ lastMove ] : []
  const playerMoves = playerMovedLast ? [] : chess.moves({ verbose : true })

  const reply = {
    ...moveFields("eng_", opponentMoves, formData.words),
    ...moveFields("play_", playerMoves, formData.words),
    display_fen : chess.fen(),
    pgn : pgn,
    pgn_last10 : pgnLast10,
    move_number : moveNumber,
    play_keyword : (formData.keyword != null && formData.keyword != "") ? formData.keyword : playKeywordSetting()
  }
  callback(reply)
}

export function localLichessOptions(formData, callback) {
  const options = useConnectionStore().getLichessOptions
  callback({
    color : options.color,
    rated : options.rated,
    time_control : options.time_control,       // minutes * 100 + increment seconds
    correspondence : options.correspondence,
    play_keyword : playKeywordSetting()
  })
}

export function localSetLichessOption(formData, callback) {
  const connectionStore = useConnectionStore()
  const options = { ...connectionStore.getLichessOptions }
  const value = formData.value
  switch (formData.name) {
    case "color" :          options.color = value; break
    case "time_control" :   options.time_control = parseInt(value); break
    case "rated" :          options.rated = parseInt(value); break
    case "correspondence" : options.correspondence = parseInt(value); break
    case "bot" :            options.bot = value; break
    case "coordinate" :     options.coordinate = value; break
    case "play_keyword" :
      // shared with the computer game, as on the server (one play_keyword per user)
      connectionStore.setEngineOptions({ ...connectionStore.getEngineOptions, play_keyword : value })
      break
  }
  connectionStore.setLichessOptions(options)
  callback({ done : 1 })
}

// Forgets the token on this device, and asks Lichess to cancel it.
export function localLichessDisconnect(formData, callback) {
  const connectionStore = useConnectionStore()
  const token = connectionStore.getLichessAccessToken
  if (token)
    fetch("https://lichess.org/api/token", { method : "DELETE", headers : { "Authorization" : "Bearer " + token } })
      .catch(() => {})       // already gone, or offline: forgetting it here is what matters
  connectionStore.setLichessAccessToken("")
  connectionStore.setLichessUserid("")
  callback({ done : 1 })
}
