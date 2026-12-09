#!/usr/bin/env node
// Makes a cm-chessboard piece sprite from a folder of 12 piece SVGs, the way
// Lichess keeps its sets (wK.svg wQ.svg wR.svg wB.svg wN.svg wP.svg, bK.svg
// ...; lower-case names work too).
//
//   node scripts/make-piece-sprite.mjs <folder> public/assets/pieces/<name>.svg "<credit and license>"
//
// The sprite has one element per piece, id wk wq wr wb wn wp bk bq br bb bn
// bp, each drawn in a 40x40 tile, which is what cm-chessboard and
// src/composables/pieceSprites.js expect. All 12 pieces end up in one page,
// so each piece is made self-contained:
//   - <style> rules are copied onto the elements they apply to, then removed
//     (a set's black and white files often use the same class names with
//     different colors, which would clash);
//   - ids are renamed per piece, with url(#...) and href="#..." to match;
//   - the drawing keeps its own viewBox inside a 40x40 <svg>.
// Then add the set to PIECE_STYLES in pieceSprites.js and its credit to the
// README.

import { readFileSync, writeFileSync, readdirSync } from "fs"
import { join, basename } from "path"
import { DOMParser } from "linkedom"

const PIECES = ["wk", "wq", "wr", "wb", "wn", "wp", "bk", "bq", "br", "bb", "bn", "bp"]
const SVG_NS = "http://www.w3.org/2000/svg"

function inlineStyles(svg) {
  const rules = []
  for (const style of [...svg.querySelectorAll("style")]) {
    const css = style.textContent.replace(/\/\*[\s\S]*?\*\//g, "")
    for (const match of css.matchAll(/([^{}@]+)\{([^{}]*)\}/g))
      rules.push({ selector : match[1].trim(), declarations : match[2].trim().replace(/;?$/, ";") })
    style.remove()
  }
  // rules in order, then whatever style the element already had (it wins)
  const added = new Map()
  for (const rule of rules)
    for (const element of svg.querySelectorAll(rule.selector))
      added.set(element, (added.get(element) || "") + rule.declarations)
  for (const [element, declarations] of added)
    element.setAttribute("style", declarations + (element.getAttribute("style") || ""))
}

function renameIds(svg, prefix) {
  const ids = [...svg.querySelectorAll("[id]")].map((element) => element.getAttribute("id"))
  if (ids.length == 0)
    return
  for (const element of svg.querySelectorAll("[id]"))
    element.setAttribute("id", prefix + element.getAttribute("id"))
  const known = new Set(ids)
  for (const element of [svg, ...svg.querySelectorAll("*")])
    for (const attribute of [...element.attributes]) {
      let value = attribute.value
      value = value.replace(/url\(\s*['"]?#([^'")\s]+)['"]?\s*\)/g, (whole, id) => known.has(id) ? `url(#${prefix}${id})` : whole)
      if ((attribute.name == "href" || attribute.name == "xlink:href") && value.startsWith("#") && known.has(value.slice(1)))
        value = "#" + prefix + value.slice(1)
      if (value != attribute.value)
        element.setAttribute(attribute.name, value)
    }
}

function viewBoxOf(svg) {
  const viewBox = svg.getAttribute("viewBox")
  if (viewBox)
    return viewBox
  const width = parseFloat(svg.getAttribute("width")), height = parseFloat(svg.getAttribute("height"))
  if (!width || !height)
    throw new Error("piece has neither a viewBox nor a width and height")
  return `0 0 ${width} ${height}`
}

function pieceElement(text, id, setName) {
  const svg = new DOMParser().parseFromString(text, "image/svg+xml").documentElement
  inlineStyles(svg)
  renameIds(svg, `${setName}-${id}-`)
  const viewBox = viewBoxOf(svg)
  const style = svg.getAttribute("style")    // e.g. color-scheme: kept on the inner svg
  return `<g id="${id}"><svg x="0" y="0" width="40" height="40" viewBox="${viewBox}"`
    + (style ? ` style="${style.replace(/"/g, "&quot;")}"` : "") + ` overflow="visible">`
    + svg.innerHTML + `</svg></g>`
}

const [folder, outFile, credit] = process.argv.slice(2)
if (!folder || !outFile) {
  console.log('usage: node scripts/make-piece-sprite.mjs <folder> <out.svg> "<credit and license>"')
  process.exit(1)
}
const files = readdirSync(folder)
const setName = basename(outFile, ".svg")
const pieces = PIECES.map((id) => {
  const file = files.find((name) => name.toLowerCase() == id + ".svg")
  if (!file)
    throw new Error(`${folder}: no ${id}.svg`)
  return pieceElement(readFileSync(join(folder, file), "utf8"), id, setName)
})
writeFileSync(outFile, `<?xml version="1.0" encoding="UTF-8"?>
<!-- ${(credit || "").replace(/--/g, "- -")}
     Made for cm-chessboard by scripts/make-piece-sprite.mjs. -->
<svg xmlns="${SVG_NS}" xmlns:xlink="http://www.w3.org/1999/xlink" width="40" height="40" viewBox="0 0 40 40">
<defs>
${pieces.join("\n")}
</defs>
</svg>
`)
console.log(`${outFile}: ${PIECES.length} pieces`)
