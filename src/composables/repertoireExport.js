// Repertoires to a PGN file, as ChessVis's chessvis_repertoire_opening_export.php:
// one game per repertoire, its name (with the rating and the filter) as the
// White or Black player, the first move in each position as the main line
// and the others as variations, comments in braces. The file is
// repertoire_YYYY_MM_DD.pgn. A repertoire with no moves is left out.

import { Chess } from 'chess.js'
import { loadMoves } from '@/composables/repertoireData.js'
import { positionKey, bandRange } from '@/composables/explorerData.js'

const two = (n) => String(n).padStart(2, "0")

export function exportFileName(date = new Date()) {
  return "repertoire_" + date.getFullYear() + "_" + two(date.getMonth() + 1) + "_" + two(date.getDate()) + ".pgn"
}

// "Scotch, Rating: 1400-1799 with 1% Filter" (ChessVis's wording)
export function exportName(r) {
  return r.name + ", Rating: " + bandRange(r.band, r.bandTo) + " with " + r.percent + "% Filter"
}

const tagValue = (text) => String(text).replace(/\\/g, "\\\\").replace(/"/g, '\\"')
// a comment can't hold a closing brace
const commentText = (text) => String(text).replace(/[{}]/g, "")

function numberFor(chess) {
  return chess.moveNumber() + (chess.turn() == "w" ? "." : "...")
}

// The moves from this position: the first in the main line, the rest in
// brackets before it goes on. needNumber: a Black move after a variation or
// a comment is numbered again ("5... d6"). seen: the positions on the way,
// so a repertoire that comes back to a position doesn't go round forever.
function writeMoves(all, chess, needNumber, seen, out) {
  const key = positionKey(chess.fen())
  const list = (all[key] || [])
  if (list.length == 0 || seen.has(key))
    return
  const here = new Set(seen).add(key)
  const play = (c, m) => c.move({ from : m.uci.slice(0, 2), to : m.uci.slice(2, 4), promotion : m.uci[4] })

  const first = list[0]
  const main = new Chess(chess.fen())
  let move
  try { move = play(main, first) } catch (e) { return }
  if (needNumber || chess.turn() == "w")
    out.push(numberFor(chess))
  out.push(move.san)
  let afterComment = false
  if (first.comment) {
    out.push("{ " + commentText(first.comment) + " }")
    afterComment = true
  }

  for (const m of list.slice(1)) {
    const side = new Chess(chess.fen())
    let alt
    try { alt = play(side, m) } catch (e) { continue }
    out.push("(")
    out.push(numberFor(chess))
    out.push(alt.san)
    if (m.comment)
      out.push("{ " + commentText(m.comment) + " }")
    writeMoves(all, side, !!m.comment, here, out)
    out.push(")")
  }

  writeMoves(all, main, list.length > 1 || afterComment, here, out)
}

// one repertoire as a PGN game ("" when it has no moves)
export function repertoirePgn(r, date = new Date()) {
  const all = loadMoves(r.id)
  const out = []
  writeMoves(all, new Chess(), true, new Set(), out)
  if (out.length == 0)
    return ""
  const name = tagValue(exportName(r))
  const tags = [
    ["Event", "Verbal Chess"],
    ["Site", "Repertoire Download"],
    ["Date", date.getFullYear() + "." + two(date.getMonth() + 1) + "." + two(date.getDate())],
    ["Round", "1"],
    ["White", r.color == "w" ? name : ""],
    ["Black", r.color == "b" ? name : ""],
    ["Result", "*"],
  ]
  // the moves wrapped at about 80 characters, as PGN files are
  const lines = []
  let line = ""
  for (const token of [...out, "*"]) {
    if (line && line.length + 1 + token.length > 79) {
      lines.push(line)
      line = token
    }
    else
      line = line ? line + " " + token : token
  }
  lines.push(line)
  return tags.map(([k, v]) => "[" + k + " \"" + v + "\"]").join("\n") + "\n\n" + lines.join("\n") + "\n"
}

export function repertoiresPgn(repertoires, date = new Date()) {
  return repertoires.map((r) => repertoirePgn(r, date)).filter((text) => text != "").join("\n")
}

// the file, downloaded by the browser
export function downloadPgn(text, fileName = exportFileName()) {
  const blob = new Blob([text], { type : "application/x-chess-pgn" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
