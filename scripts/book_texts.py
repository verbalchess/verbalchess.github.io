#!/usr/bin/env python3
"""
The books' texts (Learn > Chess Fundamentals, Common Sense in Chess), for translating them.

A translation is src/lessons/<language>/<book>.json: { "English text" : "the translation" }.
The app shows a book in a language when its file is there (LessonsView.vue, LearnMenuView.vue).
src/lessons/kids/<book>.json is the same for Fun Text: kids' words, in English (--check kids).
Moves and positions aren't in it: they stay with the English book, so correcting a move needs
no new translation, and correcting a sentence needs just that sentence.

  python3 scripts/book_texts.py common_sense            the texts, in the book's order, numbered
  python3 scripts/book_texts.py common_sense cs1 cs2    those of some lessons only
  python3 scripts/book_texts.py common_sense --check es what's missing, left over, or has other
                                                        squares or moves than the English
"""
import collections, json, os, re, sys

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "lessons")
FIELDS = ("title", "name", "label", "intro", "ask", "hint", "say", "leadSay", "end", "by")
MOVE = re.compile(r"\b[KQRBN][a-h]?[1-8]?x?[a-h][1-8]\b|\b[a-h][1-8]\b|\bO-O(?:-O)?\b")

def texts(o):
    """Every text in it, in order (the same rule as translated() in src/lessons/translate.js)."""
    if isinstance(o, list):
        for x in o: yield from texts(x)
    elif isinstance(o, dict):
        for k, v in o.items():
            if k in FIELDS and isinstance(v, str):
                if v.strip(): yield v
            elif k == "others" and isinstance(v, dict): yield from v.values()
            elif k == "choices": yield from v
            elif k != "judged": yield from texts(v)

def main():
    args = sys.argv[1:]
    book = json.load(open(os.path.join(HERE, args[0] + ".source.json"), encoding="utf-8"))
    if "--check" in args:
        lang = args[args.index("--check") + 1]
        have = json.load(open(os.path.join(HERE, lang, args[0] + ".json"), encoding="utf-8"))
        if lang == "kids":              # only the chapters it has (translate.js)
            book["chapters"] = [c for c in book["chapters"] if c["name"] in have]
            shown = {i for c in book["chapters"] for s in c["sections"] for i in s["lessons"]}
            book["lessons"] = [l for l in book["lessons"] if l["id"] in shown]
            for l in book["lessons"]:   # "queen 8: Mate.": for one step of one lesson
                for n, step in enumerate(l["steps"], 1):
                    at = f"{l['id']} {n}: "
                    for t in set(texts(step)):
                        if at + t in have and collections.Counter(MOVE.findall(t)) != collections.Counter(MOVE.findall(have.pop(at + t))): print("  other squares:", at + t)
        want = list(dict.fromkeys(texts(book)))
        missing = [t for t in want if t not in have]
        print(len(want), "texts,", len(missing), "missing,", len([t for t in have if t not in set(want)]), "left over")
        for t in missing[:20]: print("  missing:", t)
        for t in want:
            if t in have and collections.Counter(MOVE.findall(t)) != collections.Counter(MOVE.findall(have[t])):
                print("  other squares:", t, "|", have[t])
        sys.exit(bool(missing))
    only = args[1:]
    part = [l for l in book["lessons"] if l["id"] in only] if only else book
    for n, t in enumerate(dict.fromkeys(texts(part)), 1): print(f"{n}\t{t}")

if __name__ == "__main__": main()
