// The Beginner's Guide to Chess (GuideView.vue): the beginner's parts of the program in the
// order of a book. Nothing here is new to learn from: each part is a screen that was already
// there, a step of First Steps (firstSteps.js) or a lesson of First Lessons
// (lessons/first_steps.json). The Guide gives them chapters, a contents page and a bookmark.
// Still behind ?preview=on (Henry, Dec 30: to be turned on after the January 18 rollout).

import { stepsDone, addressOf } from '@/composables/firstSteps.js'
import { lessonsDone } from '@/composables/lessonsData.js'

const step = (what, label) => ({ step : what, label })
const lesson = (id) => ({ lesson : id })
// (PIECES in firstSteps.js has Piece Values too: here that's a chapter of its own)
const PIECE_NAMES = { rook : "The Rook", bishop : "The Bishop", queen : "The Queen", king : "The King", knight : "The Knight", pawn : "The Pawn" }

// the chapters, in order (Henry, Dec 30: it starts with the board, then the pieces and how
// they move; not with a game). name: in English, translated where it's shown
export const GUIDE = [
  { name : "The Board", parts : [step("setup", "Set Up the Board"), step("squares", "Find the Square")] },
  { name : "The Pieces", parts : [...Object.keys(PIECE_NAMES).map((p) => step(p, PIECE_NAMES[p])), lesson("fs-castle"), lesson("fs-castle2"), lesson("fs-passing"),
                                    step("game", "The Pawn Game")] },      // (the chapter's practice: a game with pawns only)
  { name : "Check and Checkmate", parts : [lesson("fs-mate"), lesson("fs-stalemate"), step("ends", "How Games End")] },
  { name : "Move Notation", parts : [step("notation", "Move Notation")] },
  { name : "First Checkmates", parts : [lesson("fs-backrank"), lesson("fs-rooks"), lesson("fs-queen"), lesson("fs-helper"), lesson("fs-knight"), lesson("fs-smother")] },
  { name : "Piece Values", parts : [step("values", "Piece Values")] },
  // (flat out, underdefended, the surprise: handoffs/beginner-book.md)
  { name : "Loose Pieces", parts : [lesson("fs-free"), lesson("fs-loose"), lesson("fs-count"), lesson("fs-discover"), lesson("fs-guard"), lesson("fs-between")] },
  { name : "Starting a Game", parts : [lesson("fs-start"), lesson("fs-scholar"), lesson("fs-early"), lesson("fs-fool")] },
  { name : "Pins, Skewers and Forks", parts : [lesson("fs-pin"), lesson("fs-skewer"), lesson("fs-fork")] },
  { name : "Whole Games", parts : [lesson("fs-trap"), lesson("fs-opera"), step("firstgame", "Your First Game")] }
]

export const GUIDE_HOME = "/guide"
export const chapterAddress = (no) => GUIDE_HOME + "_" + no             // (chapters count from 1)
export const partAddress = (part) => part.step ? addressOf(part.step) : "/firststeps"

// The Guide as it is for this player: lessonNames { id : name } are the lessons there in
// the player's language (none: the book isn't in it; Fun Text has only some). A chapter
// left with no parts isn't shown. Each part: done; each chapter: done, count, of.
export function guideNow(lessonNames) {
  const steps = stepsDone(), lessons = lessonsDone()
  return GUIDE.map((chapter, i) => {
    const parts = chapter.parts.filter((p) => p.step || lessonNames[p.lesson])
                               .map((p) => ({ ...p, done : !!(p.step ? steps[p.step] : lessons[p.lesson]) }))
    const count = parts.filter((p) => p.done).length
    return { no : i + 1, name : chapter.name, parts, count, of : parts.length, done : parts.length > 0 && count == parts.length }
  }).filter((chapter) => chapter.of > 0)
}
// the bookmark: the first part not done yet, { chapter, part } (null: the whole Guide is done)
export function bookmark(chapters) {
  for (const chapter of chapters) {
    const part = chapter.parts.find((p) => !p.done)
    if (part) return { chapter, part }
  }
  return null
}

// ---- kept for this visit only (as menuReturn.js)
// The Guide page a screen was opened from: its Done and its Go On come back to that page.
// The other menus (LearnMenuView.vue) clear it.
let page = ""
export function readingFrom(guidePage) { page = guidePage }
export const guideReturn = () => page
// a lesson asked for by the Guide: the book (LessonsView.vue) opens on it, not on its list
let asked = ""
export function askForLesson(id) { asked = id }
export function takeLessonAsked() { const id = asked; asked = ""; return id }
