// ChessVis's showConfetti (party-js 2): the whole app sparkles.
//   doAllDone true   white and black kings and queens: the day's drill done,
//                    or a game won (Lichess, Play Computer, Blindfold)
//   doAllDone false  stars: a repertoire's drill lines done (not the last)

import party from 'party-js'

const PIECES = import.meta.env.BASE_URL + "img/chesspieces/wikipedia/"

export function showConfetti(doAllDone) {
  const element = document.getElementById("app")
  if (!element)
    return
  party.resolvableShapes["whiteKing"] = "<img src='" + PIECES + "wK.svg'/>"
  party.resolvableShapes["whiteQueen"] = "<img src='" + PIECES + "wQ.svg'/>"
  party.resolvableShapes["blackKing"] = "<img src='" + PIECES + "bK.svg'/>"
  party.resolvableShapes["blackQueen"] = "<img src='" + PIECES + "bQ.svg'/>"
  try {
    if (doAllDone)
      party.sparkles(element, {
        count : party.variation.range(100, 200),
        speed : party.variation.range(5, 20),
        shapes : ["whiteKing", "whiteQueen", "blackKing", "blackQueen"]
      })
    else
      party.sparkles(element, {
        count : party.variation.range(100, 200),
        speed : party.variation.range(5, 20),
      })
  } catch (e) {}
}
