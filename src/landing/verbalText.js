// Words of the Verbal Chess landing page, in English (the keys of the translation table).
// Plain data, with nothing imported, because two things read it:
//   - src/views/NewLandingPageView.vue, the landing page in the program
//   - scripts/landingPages.mjs, which writes them into the published page as plain text
//     when the program is built, for search engines and link previews, which may read a
//     page without running it (Henry, Dec 28)
// A phrase changed here must be changed in translationText.js too:
// npm run check:translations reads this file.

export const HERO_HEADING = "The World's Only Fully Voice-Controlled Chess App"

export const HERO_SUBHEADING = "Experience chess like never before - with your voice!"

export const PLAY_WHILE_HEADING = "Play While You Do Other Things!"

export const PLAY_WHILE_ITEM_1 = "Why stop life to play chess? With Verbal Chess, your moves flow naturally through voice commands. Cook dinner, go for a walk, or relax on the beach -- all while staying fully engaged in your match. Chess becomes part of your lifestyle, not a disruption."

export const PLAY_WHILE_LI_1 = "Cook dinner and call your moves hand-free"

export const PLAY_WHILE_LI_2 = "Stay active while keeping your mind sharp"

export const PLAY_WHILE_LI_3 = "Relax anywhere -- no screen tapping required"

export const PLAY_WHILE_LI_4 = "Sneak in a match during a break at work"

export const CHESS_FOR_ALL_HEADING = "Chess for Everyone, Hands-Free!"

export const CHESS_FOR_ALL_SUBHEADING = "Verbal Chess was built with inclusivity in mind. Whether you live with limited mobility, visual impairments, or simply prefer a hands-free experience, this app makes the timeless game of chess accessible to all. Every move, every option, and every feature is voice-enabled -- so no one is left behind."

export const CHESS_FOR_ALL_DETAIL_1 = "Designed with accessibility first"

export const CHESS_FOR_ALL_DETAIL_2 = "Voice commands work across every game function"

export const CHESS_FOR_ALL_DETAIL_3 = "Bring chess to players who previously couldn't enjoy it"

export const CHESS_FOR_ALL_DETAIL_4 = "Play chess anywhere your hands are busy"

export const WHAT_YOU_CAN_DO_HEADING = "And It Has All of This"

export const WHAT_YOU_CAN_DO_SUB_HEADING = "Verbal Chess isn't just voice-controlled. It's a complete chess program: play, learn and train, by voice, by touch, or both."

export const WHY_UNIQUE_HEADING = "Why Verbal Chess is Unique"

export const WHY_UNIQUE_SUBHEADING = "Voice control allows you to focus on your game without being distracted by touching the screen. Perfect for multitaskers, users with disabilities, and anyone looking for a more immersive chess experience."

export const FACTS_HEADING = "Free. No Ads. No Registration. Open Source."

export const WHY_FREE_HEADING = "Why Is It Free?"

export const HERO_FREE = "Free. No ads. No registration. Open source (MIT license)."

export const WHAT_YOU_CAN_DO = [
  ["Play Against the Computer", "Play Stockfish at the strength you choose, or Maia, which plays the way people do at your level."],
  ["Play Online with the World", "Integrated with Lichess.org for 24/7 games. Find opponents worldwide, play fast or slow games, join tournaments or challenge friends."],
  ["Play Blindfold Chess", "The original idea behind Verbal Chess. Close your eyes, say your move, and hear your opponent's response. Step-by-step training makes it achievable for everyone."],
  ["Learn from the Very Beginning", "First Steps shows you the board, how each piece moves and how moves are written. Then come short lessons, your first whole game and five first openings."],
  ["Books You Play Through", "Two classics by World Champions: Capablanca's Chess Fundamentals and Lasker's Common Sense in Chess. You find the moves on the board, and you see why they work."],
  ["Over 5 Million Puzzles", "From Lichess, matched to your rating and never repeated. Solve them at your own pace, against the clock, visualized or blindfold."],
  ["Train Your Board Vision", "Visualization training to see the board without looking at it, exercises on real positions, and endgames from real games to win or hold."],
  ["Build Your Openings", "See what players at your level really play, build your own repertoire, and keep it fresh with a daily drill. Then check your real games against it and see where you left it."],
  ["Learn from Your Own Games", "Bring in your games from Lichess and Chess.com and see where each one turned. Or share a board with your coach and talk as you play."],
]

export const FACTS = [
  ["Free", "All of it. Nothing to buy, no subscription, and no daily limit on puzzles, endgames or openings."],
  ["No Ads", "None, anywhere. Nothing between you and the board."],
  ["No Registration", "No account, no email and no password. Open it and play."],
  ["Open Source", "The code is public under the MIT license. Anyone can read it, check it or build on it."],
  ["Private", "What you say to play is understood on your device. It isn't recorded or sent to us. Your games and progress stay on your device too."],
  ["Six Languages", "Verbal Chess listens and speaks in English, Spanish, French, German, Italian and Portuguese."],
]

export const WHY_FREE = [
  "I got tired of trying to work out how to make money writing chess programs. I enjoy writing them far more than designing a freemium plan that makes sense.",
  "For some people, Verbal Chess is the only way they can play chess. I don't want them cut off from the game if the day comes when I can no longer work on it. That is why the code is public, under the MIT license.",
  "And frankly, if being free and open gets these programs the community of players they deserve, I will be very happy.",
]

export const BLINDFOLD = {
  heading : "Learn to Play Without Seeing the Board",
  intro : "Blindfold chess isn't a trick for masters. It's a skill you build a step at a time, and it helps you see further in every game you play.",
  stepsTitle : "Five steps, at your own pace",
  steps : [
    ["Regular Pieces", "The board as usual."],
    ["One Color Pieces", "Every piece the same color. You remember whose is whose."],
    ["Two Color Discs", "A disc for each piece. You remember what each one is."],
    ["One Color Disc", "You see which squares are taken, and nothing more."],
    ["Empty Board", "Only the squares."],
  ],
  waysTitle : "Four ways to train",
  ways : [
    "Puzzles, with a blindfold rating of their own",
    "Endgames from real games, played all the way out",
    "Your openings, drilled from memory",
    "Whole games against Stockfish, Maia or a friend",
  ],
  lost : "Lost the position? The pieces' squares are listed beside the board.",
  voice : "Say your moves and hear the replies. At the last step you don't need the screen at all.",
}
