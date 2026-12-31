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

// words: what opens the chapter by voice, "command loose" (Henry, Dec 30: by its words, not
// by a number). In English; each is a word of the chapter's name in every language, and one
// the six speech models know (checked Dec 30). Where two chapters share a word ("pieces" is in
// three names), the ones further down in VOICE_ORDER are tried first.
// practice: a chapter's last word on its page (Henry, Dec 31): the Guide is for discovering
// an idea, and More Learning is where it's practiced; the two aren't merged. text and label
// in English; where: the screen the button opens.
// the chapters, in order (Henry, Dec 30: it starts with the board, then the pieces and how
// they move; not with a game). name: in English, translated where it's shown
export const GUIDE = [
  { name : "The Board", words : ["board"], parts : [step("setup", "Set Up the Board"), step("squares", "Find the Square")] },
  { name : "The Pieces", words : ["pieces"], parts : [...Object.keys(PIECE_NAMES).map((p) => step(p, PIECE_NAMES[p])), lesson("fs-castle"), lesson("fs-castle2"), lesson("fs-passing"),
                                    step("game", "Pawn Wars")] },      // (the chapter's practice: a game with pawns only)
  { name : "Check & Checkmate", words : ["check"], parts : [lesson("fs-mate"), lesson("fs-stalemate"), step("ends", "How Games End")] },
  { name : "Move Notation", words : ["notation", "player"], parts : [step("notation", "Move Notation")] },
  { name : "First Checkmates", words : ["first", "mate"], parts : [lesson("fs-backrank"), lesson("fs-rooks"), lesson("fs-queen"), lesson("fs-helper"), lesson("fs-knight"), lesson("fs-smother")] },
  { name : "Piece Values", words : ["values"], parts : [step("values", "Piece Values")] },
  // (flat out, underdefended, the surprise: handoffs/beginner-book.md)
  { name : "Loose Pieces", words : ["loose"],
    practice : { text : "This chapter is for discovering the idea. To practice it on positions from real games, More Learning has Free Pieces, under Exercises.", label : "Go to Free Pieces", where : "/freepieces" },
    parts : [lesson("fs-free"), lesson("fs-loose"), lesson("fs-count"), lesson("fs-discover"), lesson("fs-guard"), lesson("fs-between")] },
  { name : "Starting a Game", words : ["start", "starting"], parts : [lesson("fs-start"), lesson("fs-scholar"), lesson("fs-early"), lesson("fs-fool")] },
  { name : "Pins, Skewers & Forks", words : ["forks"], parts : [lesson("fs-pin"), lesson("fs-skewer"), lesson("fs-fork")] },
  { name : "Whole Games", words : ["whole", "games"],
    practice : { text : "That is the end of the guide. More Learning is the place to practice: exercises, endgames, books and your own games.", label : "Go to More Learning", where : "/learnmenu" },
    parts : [lesson("fs-trap"), lesson("fs-opera"), step("firstgame", "Your First Game")] }
]

// tried in this order: a chapter's own word before a word it shares with another
const VOICE_ORDER = ["Loose Pieces", "Piece Values", "First Checkmates", "Starting a Game", "Pins, Skewers & Forks", "Move Notation", "Whole Games",
                     "Check & Checkmate", "The Pieces", "The Board"]
export const CHAPTER_WORDS = [...new Set(GUIDE.flatMap((c) => c.words))].join(" ")
// the chapter these words ask for: its name (null: none)
export function chapterSaid(said) {
  for (const name of VOICE_ORDER) {
    const chapter = GUIDE.find((c) => c.name == name)
    if (chapter && chapter.words.some((w) => said.includes(w))) return name
  }
  return null
}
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
    return { no : i + 1, name : chapter.name, practice : chapter.practice || null, parts, count, of : parts.length, done : parts.length > 0 && count == parts.length }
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
export function readingFrom(guidePage) { page = guidePage; if (!guidePage) reading = null }
export const guideReturn = () => page
// Like a book: you keep reading (Henry, Dec 30). The part open now, and the one after it in
// the Guide's order, in this chapter or the first of the next one: a part's Go On opens it,
// with no trip back to the contents. reading: { chapters (guideNow), names, chapterNo, index }
let reading = null
export function nowReading(chapters, lessonNames, chapterNo, index) { reading = { chapters, names : lessonNames, chapterNo, index } }
// what comes after the part open now: { address, name, chapter } (name: the part's, in English
// for a step and in the player's language for a lesson; chapter: the chapter's name, in
// English, only when it's the first part of a new chapter). null: nothing after it, or not
// opened from the Guide
export function whatsNext() {
  if (!page || !reading) return null
  const at = reading.chapters.findIndex((c) => c.no == reading.chapterNo)
  if (at < 0) return null
  let chapter = reading.chapters[at], index = reading.index + 1, isNew = false
  if (index >= chapter.parts.length) { chapter = reading.chapters[at + 1]; index = 0; isNew = true }
  if (!chapter) return null
  const part = chapter.parts[index]
  return { chapter, index, part, address : partAddress(part), isStep : !!part.step,
           name : part.step ? part.label : reading.names[part.lesson], newChapter : isNew ? chapter.name : "" }
}
// go on to it: the address to open (null: nothing after this part)
export function openNext() {
  const next = whatsNext()
  if (!next) return null
  openPartOf(reading.chapters, reading.names, next.chapter, next.index)
  return next.address
}
// a part is opened: Done there comes back to its chapter's page (a chapter of one part has no
// page: the contents page)
export function openPartOf(chapters, lessonNames, chapter, index) {
  const part = chapter.parts[index]
  readingFrom(chapter.of == 1 ? GUIDE_HOME : chapterAddress(chapter.no))
  nowReading(chapters, lessonNames, chapter.no, index)
  if (part.lesson) askForLesson(part.lesson)
  return partAddress(part)
}
// a lesson asked for by the Guide: the book (LessonsView.vue) opens on it, not on its list
let asked = ""
export function askForLesson(id) { asked = id }
export function takeLessonAsked() { const id = asked; asked = ""; return id }
