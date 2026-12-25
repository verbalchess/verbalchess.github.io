#!/usr/bin/env python3
"""
Plays a book's lessons in the app as a player would: waits for each question, makes the book's
move (or picks the answer), opens every side line and comes back, up to the closing words. It
checks that the board is right at each question and that nothing breaks.

  VITE_STANDALONE=yes npx vite --port 5173            (in another window)
  pip install playwright chess                        (and: playwright install chromium)
  python3 scripts/walk_lessons.py common_sense "Common Sense in Chess" cs1 cs5
  python3 scripts/walk_lessons.py common_sense "Common Sense in Chess"            the whole book

The second argument is the start of the book's name in the Learn menu, in English.
--lang de plays its translation: it also checks that each translated text comes up.
--shots <folder> keeps a picture of each lesson's end.
"""
import argparse, json, os, re, sys
import chess
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("book"); ap.add_argument("menu"); ap.add_argument("lessons", nargs="*")
ap.add_argument("--url", default="http://localhost:5173/"); ap.add_argument("--shots")
ap.add_argument("--under", default="Interactive Books", help="the menu the book is in (First Steps)")
ap.add_argument("--lang", default="en")
a = ap.parse_args()
SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src")
book = json.load(open(os.path.join(SRC, "lessons", a.book + ".json"), encoding="utf-8"))
label = lambda en: en                              # a button's or menu's name in the language
if a.lang != "en":
    from book_texts import FIELDS
    texts = json.load(open(os.path.join(SRC, "lessons", a.lang, a.book + ".json"), encoding="utf-8"))
    def translated(o):                             # (as src/lessons/translate.js)
        if isinstance(o, list): return [translated(x) for x in o]
        if not isinstance(o, dict): return o
        return {k: texts[v] if k in FIELDS and isinstance(v, str) and v in texts else {m: texts[t] for m, t in v.items()} if k == "others"
                else [texts[t] for t in v] if k == "choices" else v if k == "judged" else translated(v) for k, v in o.items()}
    book = translated(book)
    names = open(os.path.join(SRC, "composables", "translationText.js"), encoding="utf-8").read()
    def label(en):
        found = re.search(r'"en": "' + re.escape(en) + r'",[^}]*?"' + a.lang + r'": "(.*)"', names)
        return found[1] if found else en
order = [(c, s, i) for c in book["chapters"] for s in c["sections"] for i in s["lessons"]]
by_id = {l["id"]: l for l in book["lessons"]}
problems = 0
def problem(*what):
    global problems
    problems += 1
    print("  !!", *what, flush=True)

pieces = lambda board: " ".join(sorted(("w" if p.color else "b") + p.symbol().lower() + chess.square_name(s) for s, p in board.piece_map().items()))
SHOWN = "[...document.querySelectorAll('#lessons-page g[data-piece][data-square]')].map(e=>e.dataset.piece+e.dataset.square).sort().join(' ')"

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1024, "height": 690})
    page.on("pageerror", lambda e: problem("page error:", str(e)[:200]))
    page.goto(a.url)
    # touch only, straight in, with the whole tree open
    opened = [k + str(x["no"]) for c in book["chapters"] for k, x in [("c", c)] + [("s", s) for s in c["sections"]]]
    page.evaluate("""([book, open, lang]) => { if (lang != "en") localStorage.setItem("languageIncludingSystem", lang)
        localStorage.setItem("useVoice", "no"); localStorage.setItem("startOnLandingPage", "no")
        for (const k of ["lessonsOpen", "lessonsOpen." + book]) localStorage.setItem(k, JSON.stringify(open)) }""", [a.book, opened, a.lang])
    page.reload()
    page.get_by_text(label("Learn & My Games")).locator("visible=true").first.click(timeout=30000)
    if a.under: page.get_by_text(label(a.under), exact=True).locator("visible=true").first.click(timeout=15000)
    page.get_by_text(label(a.menu)).locator("visible=true").first.click(timeout=15000)
    page.wait_for_timeout(1500)

    text = lambda: page.evaluate("document.querySelector('#lesson-text')?.innerText || ''")
    # (the question on now: its words may have been said before)
    asked = lambda: page.evaluate("[...document.querySelectorAll('#lesson-text [role=log] > *')].findLast(e => !e.matches('ion-button'))?.innerText || ''")
    button = lambda name: page.locator("#lessons-page ion-footer ion-button", has_text=label(name)).locator("visible=true")
    lit = lambda name: page.evaluate("""n => [...document.querySelectorAll('#lessons-page ion-footer ion-button')]
        .some(e => e.offsetParent && e.innerText.trim() == n && !e.disabled)""", label(name))
    board = lambda: page.evaluate(SHOWN)
    def wait(true, seconds=16):
        for _ in range(seconds * 10):
            if true(): return True
            page.wait_for_timeout(100)
        return False
    def play(uci):
        for q in (uci[:2], uci[2:4]):
            b = None
            for _ in range(50):                    # (while the board is drawn again, the square is gone for a moment)
                b = page.evaluate("""q => { const r = document.querySelector(`#lessons-page [data-square="${q}"]`)?.getBoundingClientRect()
                    return r && r.width ? { x : r.x, y : r.y, width : r.width, height : r.height } : null }""", q)
                if b: break
                page.wait_for_timeout(100)
            if not b: return problem("no square", q)
            page.mouse.click(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2)
            page.wait_for_timeout(200)
        if len(uci) > 4:                           # (the piece it becomes, when it's asked)
            page.wait_for_timeout(300)

    def side_line(line):
        c = chess.Board(line["fen"])
        for x in line["moves"]:
            c.push_uci(x["uci"])
            if "ask" in x:
                if not wait(lambda: lit("Hint")): return problem("side line:", line["ask"], "| not asked:", x["move"])
                play(x["uci"])
            else:
                def there():
                    if board() == pieces(c): return True
                    if lit("Next"): button("Next").first.click()
                    return False
                if not wait(there): return problem("side line:", line["ask"], "| the board isn't right after", x["move"])
        def over():
            if line["end"] in text(): return True
            if lit("Next"): button("Next").first.click()
            return False
        if not wait(over): problem("side line:", line["ask"], "| no end")

    def open_line(line):
        page.locator("#lessons-page ion-button.le-whatif", has_text=line["ask"]).last.click()
        if not wait(lambda: page.locator(".le-aside").count() > 0): return problem("didn't open:", line["ask"])
        side_line(line)
        page.wait_for_timeout(300)
        button("Back to Game").first.click()
        wait(lambda: page.locator(".le-aside").count() == 0, 5) or problem("still in the side line:", line["ask"])

    def lesson(section, l):
        here = [s for _, s, i in order if i == l["id"]][0]
        alone = len(here["lessons"]) == 1 and not l.get("example")
        rows = page.locator("#lesson-list ion-item", has_text=f'{here["no"]}. {here["name"]}' if alone else f'{label("Example")} {l.get("example")}: {l["name"]}')
        if not rows.count(): return problem("not in the list")
        rows.first.click()
        c = chess.Board(l["fen"])
        if "firstUci" in l: c.push_uci(l["firstUci"])
        quiz = l["task"] == "quiz"
        for s in l["steps"]:
            if quiz:
                if s.get("fen"): c = chess.Board(s["fen"])
                if not wait(lambda: s["ask"] in asked() and page.locator(".le-choices ion-button").count() == len(s["choices"])): return problem("not asked:", s["ask"])
                page.wait_for_timeout(300)
                page.locator(".le-choices ion-button").nth(s["right"]).click()
                continue
            for u in s.get("leadUci", []): c.push_uci(u)
            if not wait(lambda: s["ask"] in asked() and board() == pieces(c) and lit("Hint"), 30): return problem("not asked, or the board isn't right:", s["ask"])
            page.wait_for_timeout(250)
            for line in s.get("lines", []):
                if line.get("first"): open_line(line)
            play(s["uci"]); c.push_uci(s["uci"])
            if "replyUci" in s: c.push_uci(s["replyUci"])
            page.wait_for_timeout(300)
            for line in s.get("lines", []):
                if not line.get("first"): open_line(line)
        if not wait(lambda: l["end"] in text()): problem("no closing words")
        elif not quiz and board() != pieces(c): problem("the last position isn't right")

    wanted = [i for _, _, i in order if not a.lessons or i in a.lessons]
    for i in a.lessons:
        if i not in by_id: problem("no lesson", i)
    for i in wanted:
        before = problems
        lesson(None, by_id[i])
        print(i, by_id[i]["name"], "| ok" if problems == before else "| see above", flush=True)
        if a.shots:
            os.makedirs(a.shots, exist_ok=True); page.screenshot(path=os.path.join(a.shots, i + ".png"))
        page.locator("#lessons-page").get_by_text(re.compile("^\\s*<")).locator("visible=true").first.click()
        page.wait_for_timeout(700)
    browser.close()
print(len(wanted), "lessons played,", problems, "problems")
sys.exit(1 if problems else 0)
