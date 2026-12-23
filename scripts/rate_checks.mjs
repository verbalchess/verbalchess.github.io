// Checks That Work, step 2: sort the boards judge_checks.py looked at into the ones with a
// check that works and the ones without, and rate them by how likely players are to go wrong
// (the endgames' way: Henry, Dec 21).
//
//   works   a check that leaves the player winning, and is about as good as the best move
//   fails   a check that leaves the player no better than level, and well below the best move
// A board with a check between the two is left out: nobody could say what the answer is.
//
// Maia, as players rated 1000, 1500 and 2000: how likely is the check that works? Where none
// does: how likely is one of the checks that fail? Players seldom play a bad check, so those
// chances can't share a scale: the boards without one are put in order, the most tempting
// check last, and given the same ratings as the boards with one. The rating is on the screen,
// so it mustn't give the answer away. Nor should the number of checks: there are more
// one-check boards without an answer than with, so the least tempting are left out.
//
//   npm install --no-save onnxruntime-node
//   node scripts/rate_checks.mjs ~/works/judged.jsonl --out ~/works --threads 8
//   python3 scripts/build_exercises.py ... ~/works --buckets ...,works_

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { Chess } from 'chess.js'
import { Maia3 } from 'maia3-js'

const RATINGS = [1000, 1500, 2000]
const WORKS = 150                       // the player's score after a check that works, at least
const WORKS_CLOSE = 100                 // and at most this much below the best move
const FAILS = 50                        // after one that fails, at most
const FAILS_BELOW = 150                 // and at least this much below the best move
const MATE = 9000
const WON_ALREADY = 500                 // more than this before their move: nothing to find
const SHOWN = 5                         // moves of a line that are kept, at most
const GROUP = 200
// chance -> rating, as endgameData.js
const FIND_RATING = [[1, 1000], [0.95, 1000], [0.8, 1200], [0.6, 1400], [0.4, 1600], [0.2, 1800], [0.08, 2000], [0, 2400]]
function ratingOf(chance) {
  for (let i = 1; i < FIND_RATING.length; i++) {
    const [p1, r1] = FIND_RATING[i - 1], [p2, r2] = FIND_RATING[i]
    if (chance >= p2) return Math.round(r1 + (r2 - r1) * (p1 - chance) / (p1 - p2 || 1))
  }
  return 2400
}

const args = process.argv.slice(2)
const option = (name, or) => { const i = args.indexOf("--" + name); return i < 0 ? or : args[i + 1] }
const source = args[0], out = option("out"), threads = Number(option("threads", os.cpus().length))
if (!source || !out) { console.log("node rate_checks.mjs judged.jsonl --out folder [--threads n]"); process.exit(1) }

const works = (r, c) => c.score >= MATE || (r.best < MATE && c.score >= WORKS && c.score >= r.best - WORKS_CLOSE)
const fails = (r, c) => c.score <= FAILS && c.score <= r.best - FAILS_BELOW
const boards = { works_check : [], works_none : [] }
const dropped = { between : 0, won : 0 }
for (const text of fs.readFileSync(source, "utf8").split("\n").filter(Boolean)) {
  const r = JSON.parse(text)
  if (r.evalBefore > WON_ALREADY) { dropped.won++; continue }
  if (!r.checks.every((c) => works(r, c) || fails(r, c))) { dropped.between++; continue }
  boards[r.checks.some((c) => works(r, c)) ? "works_check" : "works_none"].push(r)
}
console.log("with one:", boards.works_check.length, " without:", boards.works_none.length, " left out:", dropped)

const maia = new Maia3({ variant : "5m", intraOpNumThreads : threads })
await maia.load()
const all = [...boards.works_check, ...boards.works_none]
for (let at = 0; at < all.length; at += GROUP) {
  const group = all.slice(at, at + GROUP)
  const asked = group.flatMap((r) => {
    const chess = new Chess(r.fen)
    chess.move({ from : r.setup.slice(0, 2), to : r.setup.slice(2, 4), promotion : r.setup[4] })
    return RATINGS.map((n) => ({ fen : chess.fen(), selfElo : n, oppoElo : n }))
  })
  const answers = await maia.predictBatch(asked)
  group.forEach((r, i) => {
    for (const c of r.checks)
      c.chance = RATINGS.reduce((sum, _, j) => sum + (answers[i * RATINGS.length + j].moves.get(c.uci) || 0), 0) / RATINGS.length
  })
  if (at % 2000 == 0) console.log(at)
}

const chanceOf = (r, test) => r.checks.filter((c) => test(r, c)).reduce((sum, c) => sum + c.chance, 0)
for (const r of boards.works_check) r.rating = ratingOf(r.find = chanceOf(r, works))
for (const r of boards.works_none) r.tempting = chanceOf(r, fails)

// no more one-check boards without an answer than with one, the most tempting kept
const oneCheck = boards.works_none.filter((r) => r.checks.length == 1).sort((a, b) => b.tempting - a.tempting)
const kept = new Set(oneCheck.slice(0, boards.works_check.filter((r) => r.checks.length == 1).length))
boards.works_none = boards.works_none.filter((r) => r.checks.length > 1 || kept.has(r))
const scale = boards.works_check.map((r) => r.rating).sort((a, b) => a - b)
boards.works_none.sort((a, b) => a.tempting - b.tempting)
  .forEach((r, i, list) => { r.rating = scale[Math.floor((i + 0.5) / list.length * scale.length)] })

fs.mkdirSync(out, { recursive : true })
for (const [bucket, list] of Object.entries(boards)) {
  // each check as "uci then its line": "c5f2 Bxf2+ Rxf2 Nxf2 Kxf2", the likeliest first
  // (up to the move that makes the point: the player's last capture or check after a check that
  // works, the opponent's last capture after one that fails; at least their reply)
  const point = (line, good) => {
    let end = good ? 1 : 2
    for (let i = end; i < Math.min(SHOWN, line.length); i++) {
      if (!good && !/[x+]/.test(line[i])) break        // (a trade that goes on, nothing later)
      if (i % 2 == (good ? 0 : 1) && (good ? /[x+#]/ : /x/).test(line[i])) end = i + 1
    }
    return line.slice(0, end)
  }
  const lines = (r, test) => r.checks.filter((c) => test(r, c)).sort((a, b) => b.chance - a.chance)
                                     .map((c) => [c.uci, ...point(c.line, test == works)].join(" "))
  const best = (r) => r.checks.filter((c) => works(r, c)).sort((a, b) => b.score - a.score).map((c) => c.uci)
  fs.writeFileSync(path.join(out, bucket + ".jsonl"), list.map((r) => JSON.stringify({
    bucket, fen : r.fen, setup : r.setup, rating : r.rating, accept : best(r), good : lines(r, works), bad : lines(r, fails),
    chance : Number((r.find ?? r.tempting).toFixed(4)) })).join("\n") + "\n")
  const bands = {}, checks = {}
  for (const r of list) { const b = Math.floor(r.rating / 100) * 100; bands[b] = (bands[b] || 0) + 1; checks[r.checks.length] = (checks[r.checks.length] || 0) + 1 }
  console.log(bucket, list.length, "ratings", bands, "checks on the board", checks)
}
