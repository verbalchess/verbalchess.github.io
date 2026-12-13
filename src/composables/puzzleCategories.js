// The puzzle categories, grouped as ChessVis groups them (and Lichess on its
// themes page): Lichess's themes, the opening categories in the puzzle files,
// and piece counts. Names and descriptions are our own wording (translated in
// translationText.js); opening names are proper names and stay as they are.
// A theme in the puzzle files that isn't listed here goes under Other.

import { translateEnglishWords, translatePhrase } from '@/composables/translation'

// id -> [name, description]
const THEMES = {
  // phases
  opening : ["Opening", "A tactic in the first phase of the game."],
  middlegame : ["Middlegame", "A tactic in the middle of the game."],
  endgame : ["Endgame", "A tactic in the last phase of the game."],
  rookEndgame : ["Rook endgame", "Only rooks and pawns are left."],
  bishopEndgame : ["Bishop endgame", "Only bishops and pawns are left."],
  pawnEndgame : ["Pawn endgame", "Only kings and pawns are left."],
  knightEndgame : ["Knight endgame", "Only knights and pawns are left."],
  queenEndgame : ["Queen endgame", "Only queens and pawns are left."],
  queenRookEndgame : ["Queen and rook endgame", "Only queens, rooks and pawns are left."],
  // motifs
  advancedPawn : ["Advanced pawn", "A pawn far up the board, often close to promoting."],
  attackingF2F7 : ["Attacking f2 or f7", "An attack on the weak pawn beside the king."],
  capturingDefender : ["Capture the defender", "Take the piece that guards another, then win that one."],
  discoveredAttack : ["Discovered attack", "Moving one piece uncovers an attack by another."],
  discoveredCheck : ["Discovered check", "Moving one piece uncovers a check by another."],
  doubleCheck : ["Double check", "Check from two pieces at once."],
  exposedKing : ["Exposed king", "A king with few defenders, often heading for mate."],
  fork : ["Fork", "One piece attacks two at once."],
  hangingPiece : ["Hanging piece", "A piece left unguarded, free to take."],
  hangingPieces : ["1 move hanging piece", "One move: take the piece left free (no mates)."],
  kingsideAttack : ["Kingside attack", "An attack on a king that castled short."],
  pin : ["Pin", "A piece can't move without exposing a more valuable one behind it."],
  queensideAttack : ["Queenside attack", "An attack on a king that castled long."],
  sacrifice : ["Sacrifice", "Give up material to win more a few moves later."],
  skewer : ["Skewer", "A valuable piece is attacked and moves, exposing the one behind it."],
  trappedPiece : ["Trapped piece", "A piece with nowhere safe to go."],
  // advanced
  attraction : ["Attraction", "Lure an enemy piece onto a square where a tactic works."],
  clearance : ["Clearance", "Move a piece out of the way to open a line or a square."],
  defensiveMove : ["Defensive move", "The one move that holds the position."],
  deflection : ["Deflection", "Pull a defender away from what it guards."],
  interference : ["Interference", "Put a piece between two enemy pieces to cut them off."],
  intermezzo : ["Intermezzo", "An in-between move with a threat, before the expected one."],
  quietMove : ["Quiet move", "No check or capture, but a threat that can't be stopped."],
  xRayAttack : ["X-ray attack", "A piece attacks or defends through an enemy piece."],
  zugzwang : ["Zugzwang", "Every move the opponent has makes things worse."],
  // mates
  mate : ["Mate", "Every checkmate puzzle."],
  mateIn1 : ["Mate in 1", "Checkmate in one move."],
  mateIn2 : ["Mate in 2", "Checkmate in two moves."],
  mateIn3 : ["Mate in 3", "Checkmate in three moves."],
  mateIn4 : ["Mate in 4", "Checkmate in four moves."],
  mateIn5 : ["Mate in 5 or more", "Checkmate in five moves or more."],
  anastasiaMate : ["Anastasia's mate", "Knight and rook or queen trap the king on the edge."],
  arabianMate : ["Arabian mate", "Knight and rook mate the king in a corner."],
  backRankMate : ["Back rank mate", "Mate on the back rank, the king boxed in by its own pieces."],
  balestraMate : ["Balestra mate", "A bishop mates while the queen covers the escape squares."],
  blindSwineMate : ["Blind swine mate", "Two rooks on the seventh rank mate together."],
  bodenMate : ["Boden's mate", "Two bishops on crossing diagonals mate."],
  cornerMate : ["Corner mate", "A rook or queen and a knight mate a cornered king."],
  doubleBishopMate : ["Double bishop mate", "Two bishops on neighbouring diagonals mate."],
  dovetailMate : ["Dovetail mate", "A queen beside the king mates; its own pieces block the way out."],
  epauletteMate : ["Epaulette mate", "A king hemmed in on both sides by its own pieces."],
  hookMate : ["Hook mate", "Rook, knight and pawn work together to mate."],
  killBoxMate : ["Kill box mate", "Rook and queen box the king into three by three squares."],
  morphysMate : ["Morphy's mate", "A bishop mates a cornered king, helped by a rook."],
  operaMate : ["Opera mate", "A rook mates on the back rank, guarded by a bishop."],
  pillsburysMate : ["Pillsbury's mate", "Rook and bishop mate a castled king."],
  smotheredMate : ["Smothered mate", "A knight mates a king surrounded by its own pieces."],
  swallowstailMate : ["Swallow's tail mate", "A queen mates, the king's retreat blocked on both sides."],
  triangleMate : ["Triangle mate", "Queen and rook form a triangle around the king."],
  vukovicMate : ["Vukovic mate", "Rook and knight mate, the knight guarding the rook."],
  // special moves
  castling : ["Castling", "Castle to safety, or to bring a rook into play."],
  enPassant : ["En passant", "Capture a pawn that just moved two squares."],
  promotion : ["Promotion", "Promote a pawn."],
  underPromotion : ["Underpromotion", "Promote to a knight, bishop or rook."],
  // goals
  equality : ["Equality", "Save a lost position: hold the draw or the balance."],
  advantage : ["Advantage", "Win a clear advantage."],
  crushing : ["Crushing", "Punish a blunder for a crushing advantage."],
  // lengths
  oneMove : ["1 move puzzle", "Just one move to find."],
  short : ["2 move puzzle", "Two moves to find."],
  long : ["3 move puzzle", "Three moves to find."],
  veryLong : ["4+ move puzzle", "Four or more moves to find."],
  // origin
  master : ["Master games", "From games played by titled players."],
  masterVsMaster : ["Master vs master", "From games between two titled players."],
  superGM : ["Super GM games", "From games by the world's best players."],
}

export const GROUPS = [
  { key : "all", label : "All", categories : ["all"] },
  { key : "phases", label : "Phases", categories : ["opening", "middlegame", "endgame", "rookEndgame", "bishopEndgame",
      "pawnEndgame", "knightEndgame", "queenEndgame", "queenRookEndgame"] },
  { key : "motifs", label : "Motifs", categories : ["advancedPawn", "attackingF2F7", "capturingDefender", "discoveredAttack",
      "discoveredCheck", "doubleCheck", "exposedKing", "fork", "hangingPiece", "hangingPieces", "kingsideAttack", "pin", "queensideAttack",
      "sacrifice", "skewer", "trappedPiece"] },
  { key : "advanced", label : "Advanced", categories : ["attraction", "clearance", "defensiveMove", "deflection",
      "interference", "intermezzo", "quietMove", "xRayAttack", "zugzwang"] },
  { key : "mates", label : "Mates", categories : ["mate", "mateIn1", "mateIn2", "mateIn3", "mateIn4", "mateIn5",
      "anastasiaMate", "arabianMate", "backRankMate", "balestraMate", "blindSwineMate", "bodenMate", "cornerMate",
      "doubleBishopMate", "dovetailMate", "epauletteMate", "hookMate", "killBoxMate", "morphysMate", "operaMate",
      "pillsburysMate", "smotheredMate", "swallowstailMate", "triangleMate", "vukovicMate"] },
  { key : "special", label : "Special Moves", categories : ["castling", "enPassant", "promotion", "underPromotion"] },
  { key : "goals", label : "Goals", categories : ["equality", "advantage", "crushing", "mate"] },
  { key : "lengths", label : "Lengths", categories : ["oneMove", "short", "long", "veryLong"] },
  { key : "origin", label : "Origin", categories : ["master", "masterVsMaster", "superGM"] },
  { key : "pieces", label : "Piece Count", categories : [] },          // filled from the puzzle files
  { key : "openings", label : "Openings", categories : [] },          // filled from the puzzle files
  { key : "other", label : "Other", categories : [] },                // themes not listed above
]

const isPieces = (id) => /^pieces\d+$/.test(id)

// the groups for this set of puzzle files: piece counts and openings that have
// puzzles, any unlisted theme under Other, and categories without puzzles left out
export function groupsFor(index) {
  const listed = new Set(GROUPS.flatMap((g) => g.categories))
  const has = (id) => id == "all" || (index.counts[id] || 0) > 0
  return GROUPS.map((group) => {
    let categories = group.categories
    if (group.key == "pieces")
      categories = Object.keys(index.counts).filter(isPieces).sort((a, b) => Number(a.slice(6)) - Number(b.slice(6)))
    else if (group.key == "openings")
      categories = index.openings.slice()
    else if (group.key == "other")
      categories = index.themes.filter((t) => !listed.has(t))
    return { ...group, categories : categories.filter(has) }
  }).filter((group) => group.categories.length)
}

export function categoryName(id) {
  if (id == "all")
    return translatePhrase("All puzzles")
  if (isPieces(id))
    return id.slice(6) + " " + translateEnglishWords("pieces")
  if (THEMES[id])
    return translatePhrase(THEMES[id][0])
  if (/_/.test(id))
    return id.replace(/_/g, " ")                       // an opening
  return id.replace(/([a-z])([A-Z0-9])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase())   // an unlisted theme
}

export function categoryDescription(id) {
  if (id == "all")
    return translatePhrase("Every puzzle.")
  if (isPieces(id))
    return translatePhrase("Positions with this many pieces on the board.")
  if (THEMES[id])
    return translatePhrase(THEMES[id][1])
  return ""
}

// for the translation check: every name and description
export const CATEGORY_TEXT = Object.values(THEMES).flat()
