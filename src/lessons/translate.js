// A book in the player's language. The books (books.js) are
// in English; src/lessons/<language>/<book>.json gives each text its translation:
//   { "English text" : "la traducción" }
// scripts/book_texts.py lists the texts and checks a translation. A book is offered in a
// language when its file is there. Only that one file is downloaded.

// Fun Text (Preferences > Kids' Version) is one more translation, from English to kids' words:
// src/lessons/kids/<book>.json. A book without one stays as it is, and a book with only some of
// its chapters there shows only those (Chess Fundamentals: the first one).
// A short answer such as "Mate." comes many times in a book. "queen 8: Mate." is the text for the
// eighth step of the lesson "queen" only.
import { kidsWordsOn } from '@/kids/kidsText.js'

const FILES = import.meta.glob("./*/*.json")
const FIELDS = ["title", "name", "label", "intro", "ask", "hint", "say", "leadSay", "end", "by"]      // (as book_texts.py)

export const bookIsIn = (bookId, language) => language == "en" || `./${language}/${bookId}.json` in FILES

// the book with its texts translated (a text without a translation stays in English)
export async function translatedBook(book, bookId, language) {
  const load = FILES[`./${language != "en" ? language : kidsWordsOn() ? "kids" : ""}/${bookId}.json`]
  if (!load) return book
  const texts = (await load()).default
  if (language == "en") {                       // kids' words
    const chapters = book.chapters.filter((c) => texts[c.name])
    const shown = new Set(chapters.flatMap((c) => c.sections.flatMap((x) => x.lessons)))
    book = { ...book, chapters, lessons : book.lessons.filter((l) => shown.has(l.id)) }
  }
  const t = (text, at) => (at && texts[at + ": " + text]) || texts[text] || text
  const walk = (o, at) => {
    if (Array.isArray(o)) return o.map((x) => walk(x, at))
    if (!o || typeof o != "object") return o
    return Object.fromEntries(Object.entries(o).map(([key, v]) =>
      [key, FIELDS.includes(key) && typeof v == "string" ? t(v, at)
            : key == "others" ? Object.fromEntries(Object.entries(v).map(([move, text]) => [move, t(text, at)]))
            : key == "choices" ? v.map((text) => t(text, at))
            : key == "steps" && o.id ? v.map((step, i) => walk(step, o.id + " " + (i + 1)))
            : key == "judged" ? v : walk(v, at)]))
  }
  return walk(book)
}
