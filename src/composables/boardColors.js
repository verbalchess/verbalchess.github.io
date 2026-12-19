// Board color schemes: one list, used for everything. The board
// (CMChessboard.vue), the previews (BoardSwatch.vue) and the Board Colors
// list (BoardPreferencesView.vue) all come from it, and the CSS for each
// scheme is written from it when the app starts (installBoardColorCSS, called
// in main.js), so nothing in chessboard.css needs editing.
//
// To add a scheme: add one line here. Its number in the Board Colors list is
// its position in this list. Keep "pref" the same once released: it's what
// each device has saved (localStorage "boardColors").
//
//   pref     the saved value
//   css      the CSS class for the board
//   name     the label (translated word by word, like the other labels)
//   light    light squares (also the frame around the board)
//   dark     dark squares (also the border)
//   coordinates (optional) "black" or "white" for the a-h / 1-8 letters;
//            left out, whichever is easier to read on both squares is used
//   texture  (optional) images for the light and dark squares, in
//            public/assets/ (made by scripts/make-board-textures.py). Each
//            square shows one part of its image, so neighbours differ. The
//            light and dark colors are then the images' average colors: the
//            frame, the contrast check and the fallback use them.
export const BOARD_COLOR_SCHEMES = [
  { pref : "light",    css : "chessvis-light", name : "Chessvis Light", light : "#f0d9b5", dark : "#b58863" },
  { pref : "chessvis", css : "chessvis-dark",  name : "Chessvis Night", light : "#9C92AD", dark : "#784F8B", coordinates : "white" },
  { pref : "lichess",  css : "lichess-dark",   name : "Lichess Night",  light : "#8e836f", dark : "#69533e", coordinates : "white" },
  { pref : "blue",     css : "blue",           name : "Blue",           light : "#C5CDD6", dark : "#5175A8" },
  { pref : "marble",   css : "marble",         name : "Marble",         light : "#e3ded3", dark : "#808a9d",
    texture : { light : "boards/marble-light.jpg", dark : "boards/marble-dark.jpg" } },
  { pref : "wood",     css : "wood",           name : "Wood",           light : "#dec89b", dark : "#9a6959",
    texture : { light : "boards/wood-light.jpg", dark : "boards/wood-dark.jpg" } },
  // cream printed on navy book cloth, after the board Henry played on with his father
  { pref : "linen",    css : "linen",          name : "Linen",          light : "#e8decb", dark : "#51698e",
    texture : { light : "boards/linen-light.jpg", dark : "boards/linen-dark.jpg" } },
]

// The parts of a texture image the squares show: the left, top, and size of
// each, as fractions of the image. Square n of a color gets part n mod 5.
const TEXTURE_PARTS = [
  [0, 0], [0.5, 0], [0, 0.5], [0.5, 0.5], [0.25, 0.25],
]
const TEXTURE_PART_SIZE = 0.5

function texturePatternId(scheme, shade, part) {
  return `board-texture-${scheme.css}-${shade}-${part}`
}

const BORDER_LINE = "#404040"    // the same for every scheme

// the scheme for a saved preference; anything unknown gets the first one
export function boardColorScheme(pref) {
  return BOARD_COLOR_SCHEMES.find((scheme) => scheme.pref == pref) || BOARD_COLOR_SCHEMES[0]
}

// the cm-chessboard CSS class for a saved preference
export function boardColorCSS(pref) {
  return boardColorScheme(pref).css
}

// WCAG relative luminance and contrast ratio of "#rrggbb" colors
function luminance(hex) {
  const value = parseInt(hex.replace("#", ""), 16)
  const channel = (c) => { c /= 255; return (c <= 0.03928) ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4) }
  return 0.2126 * channel((value >> 16) & 255) + 0.7152 * channel((value >> 8) & 255) + 0.0722 * channel(value & 255)
}
export function contrastRatio(hex1, hex2) {
  const l1 = luminance(hex1), l2 = luminance(hex2)
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
}

// black or white letters: whichever reads better on the harder of the two squares
export function coordinatesColor(scheme) {
  if (scheme.coordinates)
    return scheme.coordinates
  const onBlack = Math.min(contrastRatio(scheme.light, "#000000"), contrastRatio(scheme.dark, "#000000"))
  const onWhite = Math.min(contrastRatio(scheme.light, "#ffffff"), contrastRatio(scheme.dark, "#ffffff"))
  return (onBlack >= onWhite) ? "black" : "white"
}

// the same rules each scheme had in chessboard.css
export function boardColorRules(scheme) {
  const c = ".cm-chessboard." + scheme.css
  const letters = coordinatesColor(scheme)
  return `
${c} .board .square.white { fill: ${scheme.light}; }
${c} .board .square.black { fill: ${scheme.dark}; }
${c}.border-type-thin .board .border { stroke: ${BORDER_LINE}; stroke-width: 0.7%; fill: ${scheme.dark}; }
${c}.border-type-none .board .border { stroke: ${BORDER_LINE}; stroke-width: 0; fill: ${scheme.dark}; }
${c}.border-type-frame .board .border { fill: ${scheme.light}; stroke: none; }
${c}.border-type-frame .board .border-inner { fill: ${scheme.dark}; stroke: ${BORDER_LINE}; stroke-width: 0.7%; }
${c} .coordinates { pointer-events: none; user-select: none; }
${c} .coordinates .coordinate { fill: ${letters}; font-size: 7px; font-family: Abel, sans-serif; cursor: default; }
${c} .coordinates .coordinate.black { fill: ${letters}; }
${c} .coordinates .coordinate.white { fill: ${letters}; }
` + textureRules(scheme)
}

// For a textured scheme, each square is filled with one part of its image
// (a pattern from installTexturePatterns). The plain color after url() is
// used if the pattern can't be drawn.
function textureRules(scheme) {
  if (!scheme.texture)
    return ""
  const c = ".cm-chessboard." + scheme.css
  const n = TEXTURE_PARTS.length
  var rules = ""
  for (const [shade, squareClass, color] of [["light", "white", scheme.light], ["dark", "black", scheme.dark]])
    TEXTURE_PARTS.forEach((part, i) => {
      rules += `${c} .board .square.${squareClass}:nth-child(${n}n+${i}) { fill: url(#${texturePatternId(scheme, shade, i)}) ${color}; }\n`
    })
  return rules
}

// One hidden SVG holding a pattern for each part of each texture. The board
// and the previews refer to them by id, so the images load once.
function installTexturePatterns() {
  const textured = BOARD_COLOR_SCHEMES.filter((scheme) => scheme.texture)
  if (textured.length == 0)
    return
  const SVG = "http://www.w3.org/2000/svg"
  const svg = document.createElementNS(SVG, "svg")
  svg.setAttribute("id", "board-texture-patterns")
  svg.setAttribute("aria-hidden", "true")
  svg.setAttribute("focusable", "false")
  // not display:none: some browsers then don't draw the patterns either
  svg.setAttribute("style", "position:absolute; width:0; height:0; overflow:hidden")
  const defs = document.createElementNS(SVG, "defs")
  svg.appendChild(defs)

  const scale = 1 / TEXTURE_PART_SIZE
  for (const scheme of textured)
    for (const shade of ["light", "dark"]) {
      const href = import.meta.env.BASE_URL + "assets/" + scheme.texture[shade]
      TEXTURE_PARTS.forEach(([left, top], i) => {
        // the pattern fills one square (its bounding box); the image inside
        // is drawn larger and shifted so the chosen part covers the square
        const pattern = document.createElementNS(SVG, "pattern")
        pattern.setAttribute("id", texturePatternId(scheme, shade, i))
        pattern.setAttribute("patternUnits", "objectBoundingBox")
        pattern.setAttribute("patternContentUnits", "objectBoundingBox")
        pattern.setAttribute("width", "1")
        pattern.setAttribute("height", "1")
        const image = document.createElementNS(SVG, "image")
        image.setAttribute("href", href)
        image.setAttribute("x", String(-left * scale))
        image.setAttribute("y", String(-top * scale))
        image.setAttribute("width", String(scale))
        image.setAttribute("height", String(scale))
        image.setAttribute("preserveAspectRatio", "none")
        pattern.appendChild(image)
        defs.appendChild(pattern)
      })
    }
  document.body.appendChild(svg)
}

// The light and dark squares need to be told apart at a glance, by low-vision
// players too. Below this, a warning shows while developing.
const MIN_SQUARE_CONTRAST = 1.5

export function installBoardColorCSS() {
  if (typeof document == "undefined" || document.getElementById("board-color-schemes"))
    return
  const style = document.createElement("style")
  style.id = "board-color-schemes"
  style.textContent = BOARD_COLOR_SCHEMES.map(boardColorRules).join("")
  document.head.appendChild(style)
  installTexturePatterns()

  if (import.meta.env.DEV)
    for (const scheme of BOARD_COLOR_SCHEMES) {
      const ratio = contrastRatio(scheme.light, scheme.dark)
      if (ratio < MIN_SQUARE_CONTRAST)
        console.warn(`Board colors "${scheme.name}": the squares are hard to tell apart (contrast ${ratio.toFixed(2)}, want ${MIN_SQUARE_CONTRAST} or more)`)
    }
}
