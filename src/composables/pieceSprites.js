// Piece sprites for cm-chessboard, built on the fly.
//
// cm-chessboard draws each piece as <use href="#wk"> (and so on) pointing into
// one hidden sprite, <div id="cm-chessboard-sprite">. Instead of keeping a
// file for every variant of every set, the app takes the set's one sprite file
// and builds the variant it needs into that div:
//
//   one color  (the blindfold "stepping stone"): the black ids (bk, bq, ...)
//              get the white drawings, so both sides show white pieces
//   rotated    (playing a friend across the table): each piece is turned
//              180 degrees in its 40x40 tile
//
// A sprite file is any cm-chessboard sprite in public/assets/pieces/: 12
// elements with the ids wk wq wr wb wn wp bk bq br bb bn bp, each drawn in a
// 40x40 tile.

const PIECE_IDS = ["wk", "wq", "wr", "wb", "wn", "wp", "bk", "bq", "br", "bb", "bn", "bp"]
export const PIECE_SPRITE_DIV = "cm-chessboard-sprite"

// Piece styles: the player's choice in Board Preferences (connectionStore
// pieceStyle, kept on the device). Each is one sprite file in
// public/assets/pieces/, made from a Lichess set by scripts/make-piece-sprite.mjs
// (credits and licenses in each file and in the README). Its number in the
// Piece Style list is its position here. Keep "pref" the same once released.
export const PIECE_STYLES = [
  { pref : "standard",   name : "Standard",   file : "standard.svg" },
  { pref : "fantasy",    name : "Fantasy",    file : "fantasy.svg" },
  { pref : "spatial",    name : "Spatial",    file : "spatial.svg" },
  { pref : "celtic",     name : "Celtic",     file : "celtic.svg" },
  { pref : "chessnut",   name : "Chessnut",   file : "chessnut.svg" },
  { pref : "kiwen-suwi", name : "Kiwen-suwi", file : "kiwen-suwi.svg" },
  { pref : "totoy",      name : "Totoy",      file : "totoy.svg" },
  { pref : "papercut",   name : "Papercut",   file : "papercut.svg" },
]

// the style for a saved preference; anything unknown gets Standard
export function pieceStyle(pref) {
  return PIECE_STYLES.find((style) => style.pref == pref) || PIECE_STYLES[0]
}

// What each pieceSet value (the board's pieceSet prop) shows: the sprite file
// and the changes made to it. Pieces are drawn in the chosen style; disks and
// the empty board are the same for every style.
export function pieceSpriteSpec(pieceSet, stylePref = "standard") {
  const file = pieceStyle(stylePref).file
  switch (pieceSet) {
    case "regular_rotated" :
      return { file, rotated : true }
    case "one_color" :
      return { file, oneColor : true }
    case "one_color_rotated" :
      return { file, oneColor : true, rotated : true }
    case "two_disks" :
      return { file : "twodisks.svg" }
    case "one_disk" :
      return { file : "onedisk.svg" }
    case "invisible" :
      return { file : "invisible.svg" }
  }
  return { file }    // "regular", and anything unknown
}

// The sprite's SVG text with the changes made. Works on the parsed document,
// so any sprite laid out as above works, whatever its markup style.
export function buildPieceSprite(svgText, { oneColor = false, rotated = false } = {}) {
  if (!oneColor && !rotated)
    return svgText
  const doc = new DOMParser().parseFromString(svgText, "image/svg+xml")
  const byId = (id) => doc.querySelector(`[id="${id}"]`)

  if (oneColor)
    for (const id of PIECE_IDS.filter((id) => id[0] == "b")) {
      const black = byId(id), white = byId("w" + id[1])
      if (!black || !white)
        continue
      const copy = white.cloneNode(true)
      copy.setAttribute("id", id)
      black.replaceWith(copy)
    }

  if (rotated)
    for (const id of PIECE_IDS) {
      const piece = byId(id)
      if (!piece)
        continue
      const transform = piece.getAttribute("transform")
      // rotate first (outermost), around the middle of the 40x40 tile
      piece.setAttribute("transform", "rotate(180,20,20)" + (transform ? " " + transform : ""))
    }

  return new XMLSerializer().serializeToString(doc.documentElement)
}

const spriteFiles = new Map()    // file name -> Promise of its text
export function loadSpriteFile(assetsUrl, file) {
  if (!spriteFiles.has(file))
    spriteFiles.set(file, fetch(assetsUrl + "pieces/" + file).then((response) => {
      if (!response.ok)
        throw new Error("piece sprite " + file + ": " + response.status)
      return response.text()
    }).catch((error) => {
      spriteFiles.delete(file)    // let the next board try again
      throw error
    }))
  return spriteFiles.get(file)
}

// Put the sprite for pieceSet into cm-chessboard's hidden div. Call it before
// making a board with assetsCache: true: the div exists right away (so
// cm-chessboard doesn't fetch a file itself), and the pieces appear as soon as
// the sprite is in, without remaking the board. If boards are made quickly one
// after another, the last call wins.
let latestRequest = 0
export function installPieceSprite(pieceSet, assetsUrl = "./assets/", stylePref = "standard") {
  let wrapper = document.getElementById(PIECE_SPRITE_DIV)
  if (!wrapper) {
    wrapper = document.createElement("div")
    wrapper.id = PIECE_SPRITE_DIV
    wrapper.setAttribute("aria-hidden", "true")
    document.body.appendChild(wrapper)
  }
  // Hidden by size, not display:none: browsers don't draw gradients and
  // filters defined inside a display:none element, and several styles use them.
  wrapper.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none"
  const spec = pieceSpriteSpec(pieceSet, stylePref)
  const request = ++latestRequest
  return loadSpriteFile(assetsUrl, spec.file).then((text) => {
    if (request != latestRequest)
      return
    wrapper.innerHTML = buildPieceSprite(text, spec)
  }).catch((error) => console.log("Could not load the pieces:", error))
}
