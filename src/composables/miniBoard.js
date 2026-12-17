// A small board picture as an SVG string, for lists (Check Repertoire's
// games): no board component per row, so a long list stays light. The pieces
// come from the board's own sprite (public/assets/pieces/<file>, the player's
// piece style), so the picture matches the full board. As ChessVis AI's game
// list draws its boards.
//
// arrows: [{ from : "e2", to : "e4", color : "yellow" | "green" | "blue" }]

import { pieceSpriteSpec } from '@/composables/pieceSprites.js'

const LIGHT = "#f0d9b5", DARK = "#b58863"
const ARROW = { yellow : "#ffd400", green : "#808000", blue : "#2e6fd8" }
const SPRITE_TILE = 40                       // the sprite's pieces are drawn in 40 x 40

function spriteUrl(pieceStyle) {
  return import.meta.env.BASE_URL + "assets/pieces/" + pieceSpriteSpec("regular", pieceStyle || "standard").file
}

// square ("e4") -> its column and row on the picture
function cell(square, flipped) {
  const file = square.charCodeAt(0) - 97, rank = parseInt(square[1]) - 1
  return flipped ? { col : 7 - file, row : rank } : { col : file, row : 7 - rank }
}

function arrowSvg(arrow, sq, flipped) {
  const a = cell(arrow.from, flipped), b = cell(arrow.to, flipped)
  const x1 = (a.col + 0.5) * sq, y1 = (a.row + 0.5) * sq, x2 = (b.col + 0.5) * sq, y2 = (b.row + 0.5) * sq
  const len = Math.hypot(x2 - x1, y2 - y1) || 1
  const ux = (x2 - x1) / len, uy = (y2 - y1) / len
  const head = sq * 0.42, width = sq * 0.16
  const bx = x2 - ux * head, by = y2 - uy * head          // where the head starts
  const color = ARROW[arrow.color] || ARROW.blue
  const px = -uy * head * 0.55, py = ux * head * 0.55
  return `<g opacity="0.9"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="#000" stroke-opacity="0.45" stroke-width="${width + 2}" stroke-linecap="round"/>` +
         `<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>` +
         `<polygon points="${x2},${y2} ${bx + px},${by + py} ${bx - px},${by - py}" fill="${color}" stroke="#000" stroke-opacity="0.45" stroke-width="1"/></g>`
}

export function boardSvg(fen, { size = 120, flipped = false, arrows = [], pieceStyle = "standard" } = {}) {
  const sq = size / 8
  const url = spriteUrl(pieceStyle)
  const scale = sq / SPRITE_TILE
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true" focusable="false">`
  for (let row = 0; row < 8; row++)
    for (let col = 0; col < 8; col++)
      svg += `<rect x="${col * sq}" y="${row * sq}" width="${sq}" height="${sq}" fill="${(row + col) % 2 == 0 ? LIGHT : DARK}"/>`
  const rows = fen.split(" ")[0].split("/")
  rows.forEach((text, r) => {
    let f = 0
    for (const ch of text) {
      if (/\d/.test(ch)) { f += parseInt(ch); continue }
      const id = (ch == ch.toUpperCase() ? "w" : "b") + ch.toLowerCase()
      const square = String.fromCharCode(97 + f) + (8 - r)
      const c = cell(square, flipped)
      svg += `<use href="${url}#${id}" transform="translate(${c.col * sq} ${c.row * sq}) scale(${scale})"/>`
      f++
    }
  })
  for (const arrow of arrows)
    svg += arrowSvg(arrow, sq, flipped)
  svg += `<rect width="${size}" height="${size}" fill="none" stroke="#888" stroke-width="1"/></svg>`
  return svg
}
