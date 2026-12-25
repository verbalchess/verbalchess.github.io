// The interactive books (Learn & My Games), in the menu's order. A new book is an entry here
// and its files, all named after its id:
//   src/lessons/<id>.source.json             the lessons, written by hand
//   src/lessons/<id>.json                    made from it by scripts/build_lessons.py
//   src/lessons/<language>/<id>.json         a translation: only then is it offered in that language
//   public/assets/doc_html/<help>.html and <help>_touch.html (translated: deepl/<help>_es.html ...)
// plus its menu name in translationText.js, and a line in the menu's help (learn_menu.html).
//
//   menu     its name in the menu, in English
//   words    what to say for it: the first after "command", none used by another item there
//            (LearnMenuView.vue), all known to the speech recognizers (scripts/check_voice_words.py)
//   where    its address in the app
//   help     its help page's name
//   beginner for new players: side lines are "Extra" and play by themselves. It's in the First
//            Steps menu, not in Interactive Books
//   own      it has a button of its own in Learn
//   repertoire  its lessons are openings: each can be added to the repertoires (toRepertoire.js)
//   openKey  where the chapters left open are kept
// Only the book that's opened is loaded.

export const BOOKS = [
  { id : "chess_fundamentals", menu : "Chess Fundamentals by Capablanca", words : ["fundamentals", "chess"],
    where : "/fundamentals", help : "fundamentals", openKey : "lessonsOpen",
    load : () => import('./chess_fundamentals.json') },
  { id : "common_sense", menu : "Common Sense in Chess by Lasker", words : ["common", "sense"],
    where : "/commonsense", help : "common_sense", openKey : "lessonsOpen.common_sense",
    load : () => import('./common_sense.json') },
  { id : "first_steps", menu : "First Lessons", words : ["lessons", "first"], beginner : true,
    where : "/firststeps", help : "first_steps", openKey : "lessonsOpen.first_steps",
    load : () => import('./first_steps.json') },
  { id : "first_openings", menu : "First Openings", words : ["openings"], beginner : true, own : true, repertoire : true,
    where : "/firstopenings", help : "first_openings", openKey : "lessonsOpen.first_openings",
    load : () => import('./first_openings.json') },
]

export const bookAt = (where) => BOOKS.find((b) => b.where == where)
export const bookOf = (id) => BOOKS.find((b) => b.id == id) || BOOKS[0]
