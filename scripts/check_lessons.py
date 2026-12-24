#!/usr/bin/env python3
"""
A quick look at a book's source before Stockfish spends hours on it: every move legal, written
as chess.js writes it (Nbd2, Qh5+), the player's when he's asked, side lines included; no lesson
or section number used twice; no lesson id that another book has (what's done is kept by id).

  python3 scripts/check_lessons.py src/lessons/<book>.source.json
"""
import collections, glob, json, os, sys
import chess

if len(sys.argv) < 2: sys.exit(__doc__)
d=json.load(open(sys.argv[1], encoding="utf-8")); bad=0
def line(x,fen,side,id):
    global bad
    b=chess.Board(fen)
    for k in x["moves"]:
        try:
            m=b.parse_san(k["move"])
            if b.san(m)!=k["move"]: print(id,x["ask"],"write",b.san(m),"for",k["move"]); bad+=1
            if "ask" in k and (b.turn==chess.WHITE)!=(side=="w"): print(id,x["ask"],k["move"],"not the player's move"); bad+=1
            b.push(m)
        except Exception as e: print(id,x["ask"],k["move"],type(e).__name__,"|",b.fen()); bad+=1; return
        for y in k.get("lines",[]): line(y,b.fen(),side,id)
for l in d["lessons"]:
    if l["task"]=="quiz": continue
    b=chess.Board(l["fen"]); fens=[b.fen()]; ok=True
    if "first" in l: b.push_san(l["first"]); fens=[b.fen()]
    for s in l["steps"]:
        for w,san in [("lead",x) for x in s.get("lead",[])]+[("move",s["move"])]+([("reply",s["reply"])] if "reply" in s else []):
            try:
                if w=="move" and (b.turn==chess.WHITE)!=(l["side"]=="w"): print(l["id"],san,"wrong side to move")
                m=b.parse_san(san)
                if b.san(m)!=san: print(l["id"],"write",b.san(m),"for",san); bad+=1
                b.push(m); fens.append(b.fen())
            except Exception as e: print(l["id"],w,san,type(e).__name__,"|",b.fen()); bad+=1; ok=False; break
        if not ok: break
    if ok:
        for s in l["steps"]:
            for x in s.get("lines",[]): line(x,fens[x["at"]],l["side"],l["id"])

def twice(what, list_):
    global bad
    for x, n in collections.Counter(list_).items():
        if n > 1: print(what, x, "is used", n, "times"); bad += 1
ids = [l["id"] for l in d["lessons"]]
twice("lesson id", ids)
twice("section number", [s["no"] for c in d["chapters"] for s in c["sections"]])
twice("chapter number", [c["no"] for c in d["chapters"]])
if [i for c in d["chapters"] for s in c["sections"] for i in s["lessons"]] != ids:
    print("the chapters and the lessons don't agree (the same ids, in the same order)"); bad += 1
for f in glob.glob(os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), "*.source.json")):
    if os.path.abspath(f) != os.path.abspath(sys.argv[1]):
        for i in set(ids) & {l["id"] for l in json.load(open(f, encoding="utf-8"))["lessons"]}:
            print("lesson id", i, "is also in", os.path.basename(f)); bad += 1
for l in d["lessons"]:
    for k in ("name", "fen", "side", "task", "intro", "steps", "end"):
        if not l.get(k): print(l["id"], "has no", k); bad += 1
    for n, s in enumerate(l["steps"], 1):
        for k in ("ask", "say") + (("choices",) if l["task"] == "quiz" else ("move", "hint")):
            if not s.get(k): print(l["id"], "question", n, "has no", k); bad += 1
print(len(d["lessons"]), "lessons,", bad, "problems")
sys.exit(1 if bad else 0)
