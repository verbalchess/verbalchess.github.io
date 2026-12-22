// Endgame Trainer: rate each position by how hard it is, and sort the positions into the
// six levels by that. (endgame_positions.py's levels are only the players' ratings: an easy
// position from a game between two 1900s was "Expert". Henry, Dec 21.)
//
// Two questions at each checked turn:
//   - is it obvious? (Henry's idea) Every move that spoils the result drops material at once,
//     and a move that keeps it doesn't: nobody needs to calculate. Such a turn counts as
//     found. So does a turn where every move keeps the result.
//   - if not, how likely are players to find a move that keeps it? Maia says, as players
//     rated 1000, 1500 and 2000, averaged. A winning sacrifice comes out hard by itself.
// The position's chance is that of finding all its checked turns. In a sample of 3,000, Maia
// found the obvious ones 98% of the time and the ones that give up material 46%.
//
// Reads endgame_positions.py's --out folder (run it with --rejudge first: complete lists and
// lines that make progress), writes <family>_<level>.jsonl for build_endgames.py, with
//   find          the chance, 0 to 1
//   turn_kinds    each turn: "any" (every move keeps it), "obvious", "sacrifice" (every
//                 keeping move gives up material) or "quiet"
//   players_band  the players' level, which band used to be
// and the ones that are too easy to dropped.jsonl. It can be stopped and started again.
//
//   npm install --no-save onnxruntime-node
//   node scripts/rate_endgames.mjs ~/endgames2 --out ~/endgames_rated --threads 8
//   python3 scripts/build_endgames.py ~/endgames_rated --out ~/endgames_site

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { Chess } from 'chess.js'
import { Maia3 } from 'maia3-js'

const RATINGS = [1000, 1500, 2000]
// a level takes the positions whose chance is above its mark; above TOO_EASY they're dropped
const TOO_EASY = 0.95
const LEVELS = [["novice", 0.8], ["beginner", 0.6], ["intermediate", 0.4], ["advanced", 0.2], ["expert", 0.08], ["master", -1]]
const GROUP = 300                       // positions rated at a time

// ---- what a move gives up
const VALUE = { p : 1, n : 3, b : 3, r : 5, q : 9, k : 100 }
const worth = (m) => (m.captured ? VALUE[m.captured] : 0) + (m.promotion ? VALUE[m.promotion] - 1 : 0)

// chess.js's own move list, without the notation and the positions that moves({ verbose })
// adds: some 30 times faster, which matters here (squares are numbers in it)
const legal = (chess) => chess._moves({ legal : true })
const play = (chess, m) => chess._makeMove(m)
const back = (chess) => chess._undoMove()

// what the side to move wins by capturing on the square, both sides taking back while it pays
function exchange(chess, square, moves = legal(chess)) {
  const captures = moves.filter((m) => m.to == square && m.captured)
  if (!captures.length) return 0
  const least = captures.sort((a, b) => VALUE[a.piece] - VALUE[b.piece] || worth(b) - worth(a))[0]
  play(chess, least)
  const gain = worth(least) - exchange(chess, square)
  back(chess)
  return Math.max(0, gain)
}
// the opponent can queen and isn't taken
function queens(chess, moves) {
  return moves.some((m) => {
    if (m.promotion != "q") return false
    play(chess, m)
    const taken = legal(chess).some((r) => r.to == m.to)
    back(chess)
    return !taken
  })
}
// material won less material lost at once, for each legal move { uci : net }
const name = (n) => "abcdefgh"[n & 15] + (8 - (n >> 4))
function netOfMoves(fen) {
  const chess = new Chess(fen)
  const net = {}
  for (const m of legal(chess)) {
    play(chess, m)
    const replies = legal(chess)
    let lost = 0
    for (const square of new Set(replies.filter((r) => r.captured).map((r) => r.to)))
      lost = Math.max(lost, exchange(chess, square, replies))
    if (queens(chess, replies)) lost = Math.max(lost, VALUE.q - 1)
    back(chess)
    net[name(m.from) + name(m.to) + (m.promotion || "")] = worth(m) - lost
  }
  return net
}
function turnKind(fen, keep) {
  const net = netOfMoves(fen)
  const keeping = new Set(keep)
  const kept = Object.keys(net).filter((u) => keeping.has(u)).map((u) => net[u])
  const spoiling = Object.keys(net).filter((u) => !keeping.has(u)).map((u) => net[u])
  if (!spoiling.length) return "any"
  if (Math.max(...kept) < 0) return "sacrifice"
  return Math.max(...spoiling) < 0 ? "obvious" : "quiet"
}

// ---- the files
const args = process.argv.slice(2)
const option = (name, otherwise) => args.includes(name) ? args[args.indexOf(name) + 1] : otherwise
const input = args[0], out = option("--out"), threads = parseInt(option("--threads", String(os.cpus().length)))
if (!input || input.startsWith("--") || !out) {
  console.error("node scripts/rate_endgames.mjs <endgame_positions.py's --out> --out <folder> [--threads 8]")
  process.exit(1)
}
const lines = (file) => fs.readFileSync(file, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l))
const jsonl = (folder) => fs.readdirSync(folder).filter((f) => f.endsWith(".jsonl")).sort()
if (path.resolve(input) == path.resolve(out)) {
  console.error("--out must be another folder")
  process.exit(1)
}
fs.mkdirSync(out, { recursive : true })
const done = new Set(jsonl(out).flatMap((f) => lines(path.join(out, f)).map((r) => r.fen)))
const todo = jsonl(input).filter((f) => f != "dropped.jsonl")
                         .flatMap((f) => lines(path.join(input, f)).map((r) => ({ ...r, family : f.split("_")[0], from : f.split("_")[1].slice(0, -6) })))
                         .filter((r) => !done.has(r.fen))
const cut = todo.filter((r) => r.judge == "sf" && r.keep.some((k) => k.length == 5)).length
console.log(done.size + " rated already, " + todo.length + " to do; " + cut + " have a list of exactly five" +
            (cut > todo.length / 10 ? " (probably cut short: run endgame_positions.py --rejudge first)" : ""))

const maia = new Maia3({ variant : "5m", intraOpNumThreads : threads })
await maia.load()
const counts = {}
const started = Date.now()
for (let at = 0; at < todo.length; at += GROUP) {
  const group = todo.slice(at, at + GROUP)
  const asked = [], turns = []
  for (const r of group) {
    const chess = new Chess(r.fen)
    r.turn_kinds = []
    r.find = 1
    r.keep.forEach((keep, t) => {
      const fen = chess.fen()
      const kind = turnKind(fen, keep)
      r.turn_kinds.push(kind)
      if (kind == "quiet" || kind == "sacrifice") {
        turns.push({ r, keep })
        for (const rating of RATINGS) asked.push({ fen, selfElo : rating, oppoElo : rating })
      }
      if (t + 1 < r.keep.length)
        for (const u of r.line.slice(2 * t, 2 * t + 2))
          chess.move({ from : u.slice(0, 2), to : u.slice(2, 4), promotion : u[4] })
    })
  }
  const answers = asked.length ? await maia.predictBatch(asked) : []
  turns.forEach(({ r, keep }, i) => {
    let chance = 0
    for (let j = 0; j < RATINGS.length; j++)
      for (const u of keep) chance += (answers[i * RATINGS.length + j].moves.get(u) || 0) / RATINGS.length
    r.find *= Math.min(1, chance)
  })
  const files = {}
  for (const { from, ...r } of group) {
    const level = r.find > TOO_EASY ? null : LEVELS.find(([, mark]) => r.find > mark)[0]
    r.find = Math.round(1000 * r.find) / 1000
    r.players_band = from
    r.band = level || "too easy"
    const name = level ? r.family + "_" + level : "dropped"
    files[name] = (files[name] || "") + JSON.stringify(r) + "\n"
    counts[r.band] = (counts[r.band] || 0) + 1
  }
  for (const name of Object.keys(files)) fs.appendFileSync(path.join(out, name + ".jsonl"), files[name])
  const n = at + group.length, seconds = (Date.now() - started) / 1000
  console.log(n + " of " + todo.length + ", about " + Math.round(seconds / n * (todo.length - n) / 60) + " minutes left")
}
console.log(counts)
process.exit(0)
