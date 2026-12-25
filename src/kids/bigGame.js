// The Big Game of the kids' version (Fun Screen): a whole game of chess, by the usual rules, against
// Snooze, Waddle or Gulp. They think with Your First Game's opponent (composables/firstGame.js), but
// they're weaker: its Easy is still too good for a child of six.
//   dozes   how often he makes just any move
//   sees    how often he notices what can be taken
//   guess   how rough his idea of a good move is
//   misses  how often he doesn't see that he could give checkmate
import { Chess } from 'chess.js'
import { byLook, best } from '@/composables/firstGame.js'
import { RIVALS } from '@/kids/pawnRace.js'

export { START } from '@/composables/firstGame.js'
const LEVELS = [
  { dozes : 0.5, sees : 0.1, guess : 300, misses : 0.7 },       // Snooze
  { dozes : 0.12, sees : 0.35, guess : 150, misses : 0.3 },     // Waddle
  { dozes : 0, sees : 0.8, guess : 70, misses : 0 }             // Gulp
]
const mates = (move) => move.san.endsWith("#")

export function choose(from, rival) {
  const chess = new Chess(from.fen()), level = LEVELS[rival]
  const all = chess.moves({ verbose : true }).filter((m) => !m.promotion || m.promotion == "q")
  const list = Math.random() < level.misses && all.some((m) => !mates(m)) ? all.filter((m) => !mates(m)) : all
  if (Math.random() < level.dozes)
    return list[Math.floor(Math.random() * list.length)]
  return byLook(chess, level.sees, level.guess).find(({ move }) => list.some((m) => m.san == move.san)).move
}
// for Show me
export const goodMove = (chess) => best(chess, 500)

// what they say: as in the Pawn Game, but for a king caught
const SAYINGS = {
  turtle : { ouch : "Hey! I was using that!", lose : "You caught my king? I was asleep!", win : "I caught your king? In my sleep?" },
  duck : { ouch : "Quack! That was mine!", lose : "Quack! You caught my king!", win : "Quack, quack! Got your king!" },
  fish : { lose : "You beat Gulp? Nobody beats Gulp!", win : "Glub! Got your king. Try me again!" }
}
export const PLAYERS = RIVALS.map((r) => ({ ...r, ...SAYINGS[r.kind] }))

// why a piece can't go there
export const NO_WAY = { p : "Pawns go forward, and munch on the slant.", r : "Rooks only drive straight!", b : "Bishops only sneak on the slant!",
                        n : "Knights jump two, then one!", q : "Queens go straight or on the slant!", k : "Kings take tiny steps!" }
