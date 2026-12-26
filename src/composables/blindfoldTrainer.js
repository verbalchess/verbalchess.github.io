// Blindfold Trainer: a path through the blindfold exercises the program
// already has, from four pieces to a whole game on an empty board. It adds
// no exercise of its own and keeps nothing: where the player stands is
// worked out from what each exercise saved, so it's the same on every device
// the player's data reaches. Nothing is locked; the path only recommends.
//
// A step is passed when its mark was reached on `days` different days
// (one good run can be luck). The marks are first guesses, to be set from
// real results: change them here.

import { guardingSessions, runsOf } from '@/composables/visualizationProgress.js'
import { allHistory } from '@/composables/puzzleData.js'
import { savedGames } from '@/composables/localGame.js'

export const PUZZLES_A_DAY = 5
const EMPTY_BOARD = 5              // a blindfold game's level (VerbalPlayView setPieces)

// a day as a number, in the player's own time: 20261226
export function dayOf(ms) {
  const d = new Date(ms)
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()
}

// older runs have no error count: every piece right counts as none
const noErrors = (run) => run.errors === 0 || (run.errors == null && run.total > 0 && run.correct == run.total)
const following = (source, moves) => (data) =>
  data.moves.filter((r) => r.source == source && r.moves >= moves && noErrors(r)).map((r) => r.when)

// name: the exercise's own name (a phrase the program already translates)
// mark: what to reach, as a phrase; go: the screen that opens
// reached(data): the times (ms) the mark was reached
export const STEPS = [
  { key : "guarding", name : "Who's Guarding Whom", go : "/whoguardswhom", days : 2,
    mark : "10 positions with at most 1 error",
    reached : (data) => data.guarding.filter((r) => r.positions >= 10 && r.errors <= 1).map((r) => r.ended || r.started) },
  { key : "static", name : "Static Board", go : "/staticboard", days : 2,
    mark : "8 pieces or more, with no errors",
    reached : (data) => data.static.filter((r) => r.pieces >= 8 && noErrors(r)).map((r) => r.when) },
  { key : "specific", name : "Follow Specific Pieces", go : "/movefollowing/specific", days : 2,
    mark : "4 moves at a time or more, with no errors",
    reached : following("specific", 4) },
  { key : "beginning", name : "Game Beginning Moves", go : "/movefollowing/beginning", days : 2,
    mark : "6 moves at a time or more, with no errors",
    reached : following("beginning", 6) },
  { key : "random", name : "Random Location Moves", go : "/movefollowing/random", days : 2,
    mark : "6 moves at a time or more, with no errors",
    reached : following("random", 6) },
  // the days with enough puzzles solved, whichever blindfold board they were on
  { key : "puzzles", name : "Blindfold Puzzles", go : "/puzzles/blindfold", days : 2,
    mark : "5 puzzles solved in a day",
    reached : (data) => {
      const byDay = new Map()
      for (const p of data.puzzles)
        if (p.exercise == "blindfold" && p.solved && !p.doOver)
          byDay.set(dayOf(p.when), [...(byDay.get(dayOf(p.when)) || []), p.when])
      return [...byDay.values()].filter((times) => times.length >= PUZZLES_A_DAY).map((times) => times.at(-1))
    } },
  { key : "game", name : "Play Blindfold", go : "/enginemenu", days : 1,
    mark : "A whole game on Empty Board",
    reached : (data) => data.games.filter((g) => g.level == EMPTY_BOARD && g.result && g.result != "*")
                                  .map((g) => g.ended || g.gameid) },
]

// each step: { ...step, daysDone, passed, passedOn (ms, or 0) }, and which is
// the player's (the first not passed; -1 when all are)
export function trainerStatus(data) {
  const steps = STEPS.map((step) => {
    const firstOfDay = new Map()
    for (const when of step.reached(data).filter(Boolean).sort((a, b) => a - b))
      if (!firstOfDay.has(dayOf(when)))
        firstOfDay.set(dayOf(when), when)
    const times = [...firstOfDay.values()]
    const passed = times.length >= step.days
    return { ...step, daysDone : Math.min(times.length, step.days), passed, passedOn : passed ? times[step.days - 1] : 0 }
  })
  return { steps, current : steps.findIndex((s) => !s.passed) }
}

// what the exercises saved on this device
export async function trainerData() {
  const safely = async (read) => { try { return (await read()) || [] } catch (error) { return [] } }
  return {
    guarding : guardingSessions(),
    static : runsOf("static"),
    moves : runsOf("moves"),
    puzzles : await safely(allHistory),
    games : await safely(savedGames),
  }
}
