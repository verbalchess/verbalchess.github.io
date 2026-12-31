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

// ---- the coach (Henry, Dec 30): Hop beside the child, as an older brother or sister would be.
// "No, that piece can't go there. The bishop can't jump over pieces." "You don't want to move
// there, I can take your piece for free." And: "I left you one to take."
const WORTH = { p : 1, n : 3, b : 3, r : 5, q : 9, k : 100 }
// What the side to move can take for nothing, the most valuable first: a piece (not a pawn,
// for now) that nothing guards, or one worth more than what takes it. [{ from, to, captured, piece }]
export function freeToTake(chess) {
  const theirs = chess.turn() == "w" ? "b" : "w"
  return chess.moves({ verbose : true })
    .filter((m) => m.captured && m.captured != "p" && (!chess.isAttacked(m.to, theirs) || WORTH[m.captured] > WORTH[m.piece]))
    .sort((a, b) => WORTH[b.captured] - WORTH[a.captured] || WORTH[a.piece] - WORTH[b.piece])
}
// After the child's move (it's the other side's turn): the piece of his that can now be taken
// for nothing, or null. Not when his move took something worth as much: that's a trade, and his to make.
export function leftLoose(chess, hisMove) {
  const take = freeToTake(chess)[0]
  if (!take || (hisMove.captured && WORTH[hisMove.captured] >= WORTH[take.captured])) return null
  return take
}
// why that square isn't one the piece can go to, by the rule broken: something in the way, or
// not how it moves. men: { e2 : "wp" }; emptyReach: where it could go on an empty board
const NAMES = { p : "pawn", r : "rook", b : "bishop", q : "queen", k : "king", n : "knight" }
export function whyNot(piece, from, to, men, emptyReach) {
  const file = (s) => s.charCodeAt(0), rank = (s) => Number(s[1])
  if (piece == "p") {
    const ahead = file(to) == file(from) && rank(to) > rank(from) && rank(to) - rank(from) <= (rank(from) == 2 ? 2 : 1)
    if (ahead) return "Blocked! A pawn can't push through. It only munches on the slant."
    if (Math.abs(file(to) - file(from)) == 1 && rank(to) == rank(from) + 1) return "Nothing to munch there! A pawn goes on the slant only to take."
    if (rank(to) < rank(from)) return "Pawns never go back!"
    return NO_WAY.p
  }
  if (men[to]?.[0] == "w") return "That's your own piece there!"
  if ("rbq".includes(piece) && emptyReach.includes(to)) return "Something is in the way! A " + NAMES[piece] + " can't jump over pieces."
  return NO_WAY[piece]
}

// why a piece can't go there
export const NO_WAY = { p : "Pawns go forward, and munch on the slant.", r : "Rooks only drive straight!", b : "Bishops only sneak on the slant!",
                        n : "Knights jump two, then one!", q : "Queens go straight or on the slant!", k : "Kings take tiny steps!" }
