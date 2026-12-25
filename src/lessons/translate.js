// A book in the player's language. The books (books.js) are
// in English; src/lessons/<language>/<book>.json gives each text its translation:
//   { "English text" : "la traducción" }
// scripts/book_texts.py lists the texts and checks a translation. A book is offered in a
// language when its file is there. Only that one file is downloaded.

// Fun Text (Preferences > Kids' Version) is one more translation, from English to kids' words:
// src/lessons/kids/<book>.json. A book without one stays as it is.
import { kidsWordsOn } from '@/kids/kidsText.js'

const FILES = import.meta.glob("./*/*.json")
const FIELDS = ["title", "name", "label", "intro", "ask", "hint", "say", "leadSay", "end", "by"]      // (as book_texts.py)

export const bookIsIn = (bookId, language) => language == "en" || `./${language}/${bookId}.json` in FILES

// the book with its texts translated (a text without a translation stays in English)
export async function translatedBook(book, bookId, language) {
  const load = FILES[`./${language != "en" ? language : kidsWordsOn() ? "kids" : ""}/${bookId}.json`]
  if (!load) return book
  const texts = (await load()).default
  const t = (text) => texts[text] || text
  const walk = (o) => {
    if (Array.isArray(o)) return o.map(walk)
    if (!o || typeof o != "object") return o
    return Object.fromEntries(Object.entries(o).map(([key, v]) =>
      [key, FIELDS.includes(key) && typeof v == "string" ? t(v)
            : key == "others" ? Object.fromEntries(Object.entries(v).map(([move, text]) => [move, t(text)]))
            : key == "choices" ? v.map(t)
            : key == "judged" ? v : walk(v)]))
  }
  return walk(book)
}
