// A book in the player's language. The books (chess_fundamentals.json, common_sense.json) are
// in English; src/lessons/<language>/<book>.json gives each text its translation:
//   { "English text" : "la traducción" }
// scripts/book_texts.py lists the texts and checks a translation. A book is offered in a
// language when its file is there. Only that one file is downloaded.

const FILES = import.meta.glob("./*/*.json")
const FIELDS = ["title", "name", "label", "intro", "ask", "hint", "say", "leadSay", "end", "by"]      // (as book_texts.py)

export const bookIsIn = (bookId, language) => language == "en" || `./${language}/${bookId}.json` in FILES

// the book with its texts translated (a text without a translation stays in English)
export async function translatedBook(book, bookId, language) {
  const load = FILES[`./${language}/${bookId}.json`]
  if (language == "en" || !load) return book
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
