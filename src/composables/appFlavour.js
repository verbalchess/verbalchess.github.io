// Which app this build is: Verbal Chess, or the same app as ChessVis (npm run build:chessvis,
// for chessvis.com; Henry, Dec 20). The ChessVis build is the free app under another name
// and icon, touch only: no voice, and no way to turn it on. Everything else is shared.

export const IS_CHESSVIS = import.meta.env.VITE_FLAVOUR == "chessvis"
export const APP_NAME = IS_CHESSVIS ? "ChessVis" : "Verbal Chess"

// The app's name in text shown to the person (phrases, help pages). Left alone: "Verbal Chess
// Classic" (the old server app, still its own thing) and "Apps/Verbal Chess" (the Dropbox
// folder, whose name doesn't change with the build). Only for display: data, file names
// and storage keys keep "Verbal Chess".
const NAME = /(Apps\/)?Verbal ?Chess(?! Classic)/g          // ("VerbalChess" too, in a few help pages)
export function brand(text) {
  return (IS_CHESSVIS && typeof text == "string") ? text.replace(NAME, (found, folder) => folder ? found : APP_NAME) : text
}
