// The words of the ChessVis landing page, in English (the keys of the translation table).
// Plain data, with nothing imported, because two things read it:
//   - src/views/ChessVisLandingView.vue, the landing page inside the ChessVis apps
//   - scripts/landingPages.mjs, which writes verbalchess.github.io/chessvis/ when the
//     program is built: a page of plain text that search engines and link previews can
//     read without running the program (Henry, Dec 28)
// A phrase changed here must be changed in translationText.js too. The single lines below
// (TAGLINE to START) are also written out in the view's template, where
// npm run check:translations looks for them: keep the two the same.

export const TAGLINE = "Train smarter. Prepare deeper. Play better."
export const PITCH = "Visualization training, 5 million puzzles, and opening preparation built on games at your rating. Free, with no account."
export const FREE_LINE = "Free. No ads. No registration. Open source (MIT license)."
export const FACTS_TITLE = "Free. No Ads. No Registration. Open Source."
export const WHY_FREE_TITLE = "Why Is It Free?"
export const JOURNEY_TITLE = "One app. A complete training loop."
export const WHYS_TITLE = "Why ChessVis?"
export const FINAL_TITLE = "Start where you are."
export const FINAL_TEXT = "Everything is free. No account, no commitment: just better chess training, right now."
export const START = "Start Training"

export const ORIGIN = "ChessVis started as a visualization app. It's in the name. While other apps were adding more puzzles, we were asking a harder question: <em>what does it actually take to see the board better?</em> That question never went away. It just grew into something bigger."
export const CARDS = [
  { colour : "teal", icon : "barbellOutline", label : "Step 1 · Puzzles & Visualization", title : "Train your board vision",
    body : "Come for the puzzles and visualization: 5 million rated puzzles from Lichess, sorted by theme, with visualized and blindfold ways to solve them, and board tools no other app has built. The kind of training that makes patterns click.",
    features : ["5 million puzzles, sorted by theme", "Visualized puzzles, unique to ChessVis",
                "Who's Guarding Whom, unique to ChessVis", "Board memory and move-following drills"] },
  { colour : "purple", icon : "libraryOutline", label : "Step 2 · Openings & Repertoires", title : "Prepare the openings you'll actually meet",
    body : "Most players study openings wrong: memorizing long lines they'll rarely see, against players who don't play like them. The ChessVis explorer shows what players at your rating really play, and where each move leaves you by move 15. Build a repertoire, drill it, and practice it into the middlegame.",
    features : ["Openings at your rating, not the masters'", "Where each move leaves you at move 15",
                "Repertoire builder with a daily drill", "Practice your repertoire into the middlegame"] },
  { colour : "ai", icon : "trophyOutline", label : "Step 3 · Play & Review", title : "Play, then look back",
    body : "Play Stockfish or Maia on your device, or anyone on Lichess. Then bring in your Lichess and Chess.com games, see where each one turned, and check them against your repertoire.",
    features : ["Stockfish and Maia on your device", "Lichess games and challenges",
                "Your games' turning points, explained", "Your games checked against your repertoire"] },
  { colour : "teal", icon : "schoolOutline", label : "And more · Learn & Endgames", title : "Learn from the first move, or from the classics",
    body : "New to chess? First Steps shows you the board, the pieces and how moves are written. Further on, play through two classic books by World Champions, and win or hold endgames taken from real games.",
    features : ["First Steps, short lessons and five first openings", "Capablanca and Lasker, as 128 lessons you play",
                "Endgames from real games, blindfold if you like", "Exercises on real positions"] },
]
export const FACTS = [
  ["Free", "All of it. Nothing to buy, no subscription, and no daily limit on puzzles, endgames or openings."],
  ["No Ads", "None, anywhere. Nothing between you and the board."],
  ["No Registration", "No account, no email and no password. Open it and play."],
  ["Open Source", "The code is public under the MIT license. Anyone can read it, check it or build on it."],
  ["Private", "Your puzzles, repertoires and games stay on your device, not on our servers. Nothing about you is collected to sell or to show you ads."],
  ["Six Languages", "ChessVis is in English, Spanish, French, German, Italian and Portuguese."],
]
// Henry's own words, Dec 27. The second line is only here: the next one speaks of Verbal Chess
// (shown with T(para, true), so that name isn't turned into ChessVis)
export const WHY_FREE = [
  "I got tired of trying to work out how to make money writing chess programs. I enjoy writing them far more than designing a freemium plan that makes sense.",
  "ChessVis is the same program as Verbal Chess, which is played by voice. ChessVis is the part you use by touch.",
  "For some people, Verbal Chess is the only way they can play chess. I don't want them cut off from the game if the day comes when I can no longer work on it. That is why the code is public, under the MIT license.",
  "And frankly, if being free and open gets these programs the community of players they deserve, I will be very happy.",
]
export const WHYS = [
  ["Built different from the start", "ChessVis didn't start by copying other chess apps. It started by asking what visualization training should actually look like, and built the tools to answer that question. No other app has Visualized Puzzles or Who's Guarding Whom, because no other app started from the same place."],
  ["Real games, at your rating", "Studying the masters is a nice theory. In reality, they don't play like us. The ChessVis explorer is built from 200 million real games, sorted by rating, so you prepare for the moves your opponents will actually play."],
  // (Henry, Dec 27: talk up the blindfold stepping stones. The wording is in outreach/blindfold-wording.md)
  ["Blindfold training in five steps", "Blindfold chess is a skill you build a step at a time: every piece the same color, then plain discs, then an empty board. Use the same steps for puzzles, endgames, your openings and whole games."],
]
