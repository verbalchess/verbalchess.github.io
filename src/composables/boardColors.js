// The board color preference (connectionStore.getBoardColors) and the
// cm-chessboard CSS class that draws it (src/css/chessboard.css). The board
// (CMChessboard.vue) and the color previews (BoardSwatch.vue) both use this,
// so a preview always matches the board.
//
// To add a color scheme: its CSS class in chessboard.css, a case here, and an
// entry in setupBoardColors (BoardPreferencesView.vue).
export function boardColorCSS(boardColors) {
  switch (boardColors) {
    case "chessvis" :
      return "chessvis-dark"
    case "lichess" :
      return "lichess-dark"
  }
  return "chessvis-light"    // "light", and anything unknown
}
