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
export const BOARD_COLOR_SCHEMES = [
  { pref : "light",    css : "chessvis-light", name : "Chessvis Light", light : "#f0d9b5", dark : "#b58863" },
  { pref : "chessvis", css : "chessvis-dark",  name : "Chessvis Night", light : "#9C92AD", dark : "#784F8B", coordinates : "white" },
  { pref : "lichess",  css : "lichess-dark",   name : "Lichess Night",  light : "#8e836f", dark : "#69533e", coordinates : "white" },
  { pref : "blue",     css : "blue",           name : "Blue",           light : "#C5CDD6", dark : "#5175A8" },
]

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
`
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

  if (import.meta.env.DEV)
    for (const scheme of BOARD_COLOR_SCHEMES) {
      const ratio = contrastRatio(scheme.light, scheme.dark)
      if (ratio < MIN_SQUARE_CONTRAST)
        console.warn(`Board colors "${scheme.name}": the squares are hard to tell apart (contrast ${ratio.toFixed(2)}, want ${MIN_SQUARE_CONTRAST} or more)`)
    }
}
