// The words of the EyeGaze Chess landing page, in English (the keys of the translation
// table). Plain data, with nothing imported, because two things read it:
//   - src/views/EyeGazeLandingView.vue, the landing page in the program
//   - scripts/landingPages.mjs, which writes verbalchess.github.io/eyegaze/ when the
//     program is built: a page of plain text for search engines and link previews
//     (Henry, Dec 28)
// A phrase changed here must be changed in translationText.js too:
// npm run check:translations reads this file. The single lines below (TAGLINE to
// CONTACT_TEXT) are also written out in the view's template: keep the two the same.

export const IMAGE_ALT = "Two eyes on either side of a glowing chess king"
export const TAGLINE = "Chess doesn't stop. Neither do you."
export const PITCH = "Play chess against the computer or against people around the world, and solve puzzles, using only your eyes. Free, with no account."
export const START = "Start Playing"
export const TRACKER_NOTE = "Works with any eye tracker that clicks the mouse where you look."
export const MIND_TITLE = "Chess was made for the mind."
export const MIND = [
  "ALS and other conditions take so much. But they can't take the ability to think three moves ahead, to see a combination, to outplay an opponent. Chess belongs to the mind, and the mind doesn't stop.",
  "What stops is the ability to reach the board, to click the mouse, to tap the screen. That's the problem EyeGaze Chess solves.",
  "Henry Feldman has spent years making chess accessible, first with Verbal Chess, chess played by voice for blind players and players who can't use their hands. EyeGaze Chess is the next step.",
]
export const PART_OF = "EyeGaze Chess is part of Verbal Chess. It is free, with no account."
export const OPEN_SOURCE = "Verbal Chess is open source (MIT license):"
export const CONTACT_TITLE = "Tell Henry How It Works for You"
export const CONTACT_TEXT = "EyeGaze Chess is new here. If something is hard to do by eye, please write. It helps."

// the sections of cards: [ heading, text ]
export const PARTS = [
  { title : "Stay connected. Stay competitive.", cards : [
    [ "Play the Computer, Anytime", "At 3 in the morning, when sleep won't come but the mind is sharp. Play Stockfish at the level you choose, or Maia, which plays like a person. There is no clock, and nobody is waiting." ],
    [ "Play Anyone in the World", "EyeGaze Chess connects to Lichess.org: millions of players and real opponents around the clock. It is the same Lichess everyone else plays. You need a free Lichess account." ],
    // (Henry, Dec 27: Puzzles and Learn are on the EyeGaze menu now. Said as it is: Learn's boards take clicks)
    [ "Solve Puzzles, Learn the Game", "Over 5 million puzzles from Lichess, matched to your rating, with the same big move buttons. And under Learn: first steps, two classic books, exercises and endgames. In Learn you click on the board's squares." ],
    // (the Endgame Trainer's Blindfold Level, under Learn: the only blindfold training this mode has so far)
    [ "Train Without Seeing the Board", "Endgames from real games can be played with the pieces hidden, a step at a time: every piece the same color, then plain discs, then an empty board." ] ] },
  { title : "The board problem, solved.", highlight : true, cards : [
    [ "No Small Squares to Hit", "You don't click on the board. Your legal moves are big buttons beside it, easy to look at and hold." ],
    [ "Think Without Moving", "In other programs, staring at the board to think can play a move by accident. Here the board takes no clicks. Look at it as long as you want. When you're ready, look at the move buttons." ],
    [ "Never More Than 8 Buttons", "A green button plays its move. A red button opens a smaller set. A move takes 2 or 3 choices, and almost always 3 or fewer. Undo goes back to the first set." ] ] },
  { title : "Made for eye gaze.", cards : [
    [ "Big Tiles and Blocks", "Every menu is a few big tiles, and every list is big blocks." ],
    [ "Up and Down Buttons", "Scrolling by eye is very hard. A long list gets big Up and Down buttons on the toolbar." ],
    [ "Done, Always in the Same Corner", "The toolbar along the bottom is twice as high, and Done is always its last button." ],
    [ "Works With Your Eye Tracker", "It works with any eye tracker that clicks the mouse where you look, such as the Tobii PCEye. It is made for a monitor." ] ] }
]
