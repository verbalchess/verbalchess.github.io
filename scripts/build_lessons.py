#!/usr/bin/env python3
"""
Lessons (Learn & My Games > Chess Fundamentals): judge every move the player could make.

Reads src/lessons/<book>.source.json, written by hand: each lesson has a position and the
steps the player is asked for ({ move, ask, hint, say, reply, others }). It checks that the
moves are legal and that the last one does what it should, has Stockfish look at every other
legal move at each step, and writes src/lessons/<book>.json, which the app plays without an
engine. Each step gets
  uci, replyUci     the moves
  judged            { uci : ["good"] | ["slow"] | ["spoils", the reply that shows why, why] }
                    good: as quick as the book's move; slow: it keeps the result;
                    why: "takes", "stalemate", "draw" (endings), "loses", "slips" (no longer
                    won, but not lost) or "worse"
A lesson's task is "win", "hold" (a draw), "play" (openings: a move within half a pawn of the
book's is good, one that gives up a pawn and a half spoils it) or "quiz" (choices, no moves).
A step's lead: moves (both sides') that play themselves before it's asked. A lesson's who: the
player whose moves they are, when it isn't Capablanca.
A lesson's winAt: the score that counts as won, for a mate Stockfish scores low (knight and
bishop); winCp: nothing is won before the opponent goes wrong.
A step's lines: side lines, "What if...?" ({ ask, at, moves, end }): at is how many moves of the
game, both sides', come before it; first: it's offered with the question, not after the move;
ours: it isn't in the book. Its moves are { move, say }, and those with an ask are the player's
to find (good: others that do as well). A move can have lines of its own, from there on. Each
line gets its fen, and each move its uci.
A step's accept: the only other moves that count as good there ("which first move opens a
line for the queen and a bishop?"); the rest are slow.
A lesson whose position and moves haven't changed keeps what was found the last time.

  python3 scripts/build_lessons.py src/lessons/chess_fundamentals.source.json --stockfish stockfish
"""
import argparse, json, os, sys
from multiprocessing import Pool
import chess, chess.engine

E = None
def start(path):
    global E
    E = chess.engine.SimpleEngine.popen_uci(path)
    E.configure({"Threads" : 1, "Hash" : 128})

def look(job):
    """The score after the move for the player who made it, and the best answer."""
    fen, uci, seconds = job
    b = chess.Board(fen)
    b.push_uci(uci)
    if b.is_checkmate(): return 100000, None
    if b.is_stalemate() or b.is_insufficient_material(): return 0, None
    info = E.analyse(b, chess.engine.Limit(time=seconds), game=object())
    return info["score"].pov(not b.turn).score(mate_score=100000), info["pv"][0].uci()

def judge_line(pool, line, fen, seconds, known, side):
    line["fen"] = fen
    b = chess.Board(fen)
    for step in line["moves"]:
        m = b.parse_san(step["move"])
        assert b.san(m) == step["move"], (line["ask"], step["move"], b.san(m))
        step["uci"] = m.uci()
        if "ask" in step:
            assert (b.turn == chess.WHITE) == (side == "w"), (line["ask"], step["move"])
            key = b.fen() + step["uci"]
            if key not in known:
                moves = [x.uci() for x in b.legal_moves if not x.promotion or x.promotion == chess.QUEEN]
                found = dict(zip(moves, [s for s, _ in pool.map(look, [(b.fen(), u, seconds) for u in moves], chunksize=1)]))
                his = found[step["uci"]]
                known[key] = [u for u in moves if u != step["uci"] and found[u] >= (his if his > 50000 else his - 50)]
                better = [b.san(chess.Move.from_uci(u)) for u in moves if found[u] > his + 100 and his <= 50000]
                print("    ", line["ask"], step["move"], his, "| as good:", [b.san(chess.Move.from_uci(u)) for u in known[key]], "| better:" if better else "", better or "", flush=True)
            step["good"] = known[key]
        b.push(m)
        for sub in step.get("lines", []): judge_line(pool, sub, b.fen(), seconds, known, side)

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("source")
    ap.add_argument("--stockfish", default="stockfish")
    ap.add_argument("--seconds", type=float, default=1.0)
    ap.add_argument("--workers", type=int, default=2)
    a = ap.parse_args()
    book = json.load(open(a.source, encoding="utf-8"))
    WIN, bad = 300, 0
    out = a.source.replace(".source.json", ".json")
    before = { l["id"] : l for l in json.load(open(out, encoding="utf-8"))["lessons"] } if os.path.exists(out) else {}
    same = lambda l: (l["fen"], l["task"], l.get("first"), l.get("winAt"), l.get("winCp"), [(s.get("lead"), s.get("move"), s.get("reply")) for s in l["steps"]])
    listed = [i for c in book["chapters"] for s in c["sections"] for i in s["lessons"]]
    assert listed == [l["id"] for l in book["lessons"]], "the chapters and the lessons don't agree"
    def save(what):
        json.dump(what, open(out, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    for lesson in book["lessons"]:                                          # (what's there already)
        old = before.get(lesson["id"])
        if lesson["task"] != "quiz" and old and same(old) == same(lesson):
            if "firstUci" in old: lesson["firstUci"] = old["firstUci"]
            for s, o in zip(lesson["steps"], old["steps"]): s.update({ k : o[k] for k in ("uci", "replyUci", "leadUci", "judged") if k in o })
    known = {}                                                              # (the lines' moves found the last time)
    def remember(line):
        c = chess.Board(line["fen"])
        for step in line["moves"]:
            if "good" in step: known[c.fen() + step["uci"]] = step["good"]
            c.push_uci(step["uci"])
            for sub in step.get("lines", []): remember(sub)
    for old in before.values():
        for s in old["steps"]:
            for line in s.get("lines", []): remember(line)
    with Pool(a.workers, start, (a.stockfish,)) as pool:
        for lesson in book["lessons"]:
            b = chess.Board(lesson["fen"])
            if "first" in lesson: b.push_san(lesson["first"])
            fens = [b.fen()]
            for s in lesson["steps"] if lesson["task"] != "quiz" else []:
                for san in s.get("lead", []) + [s["move"]] + ([s["reply"]] if "reply" in s else []):
                    b.push_san(san)
                    fens.append(b.fen())
            for s in lesson["steps"]:
                for line in s.get("lines", []): judge_line(pool, line, fens[line["at"]], a.seconds, known, lesson["side"])
        for lesson in book["lessons"]:
            b = chess.Board(lesson["fen"])
            assert b.is_valid(), lesson["id"]
            if lesson["task"] == "quiz":
                continue
            if "judged" in lesson["steps"][-1]: continue
            if "first" in lesson:
                m = b.parse_san(lesson["first"]); lesson["firstUci"] = m.uci(); b.push(m)
            count = {}
            for n, step in enumerate(lesson["steps"], 1):
                if "lead" in step:
                    step["leadUci"] = []
                    for san in step["lead"]:
                        x = b.parse_san(san); step["leadUci"].append(x.uci()); b.push(x)
                assert (b.turn == chess.WHITE) == (lesson["side"] == "w"), (lesson["id"], n)
                m = b.parse_san(step["move"])
                assert b.san(m) == step["move"], (lesson["id"], n, step["move"], b.san(m))
                step["uci"] = m.uci()
                for san in step.get("others", {}): b.parse_san(san)
                moves = [x for x in b.legal_moves if not x.promotion or x.promotion == chess.QUEEN]
                found = dict(zip([x.uci() for x in moves], pool.map(look, [(b.fen(), x.uci(), a.seconds) for x in moves], chunksize=1)))
                # a combination can need more time than a quick look: the book's move when it looks
                # doubtful, and any other that's neither clearly good nor clearly bad
                won = lesson.get("winAt", WIN)
                if lesson["task"] == "win":
                    doubtful = [u for u, (s, _) in found.items() if (s < won if u == m.uci() else 50 < s < won)]
                    if doubtful:
                        found.update(zip(doubtful, pool.map(look, [(b.fen(), u, 20 if u == m.uci() else 5) for u in doubtful], chunksize=1)))
                his = found[m.uci()][0]
                task = lesson["task"]
                win = min(WIN, his) if "winCp" in lesson else won          # (a trap: nothing is won until he falls into it)
                keeps = (lambda s: s >= win) if task == "win" else (lambda s: s > -WIN) if task == "hold" else (lambda s: s > his - 150)
                if not keeps(his):
                    print("  !!", lesson["id"], n, step["move"], "doesn't keep the result:", his); bad += 1
                step["judged"] = {}
                for x in moves:
                    score, answer = found[x.uci()]
                    if x == m: continue
                    if task == "play" and not keeps(score) and score >= WIN:
                        verdict = ["slow"]                                 # (not as good, but still winning)
                    elif keeps(score):
                        verdict = ["good" if task == "hold" or (score >= his if his > 50000 else score >= his - 50) else "slow"]
                    else:
                        after = b.copy(); after.push(x)
                        why = "stalemate" if after.is_stalemate() else "worse" if task == "play" else "loses" if task == "hold" or score <= -200 else \
                              "slips" if chess.popcount(b.occupied) > 7 else \
                              "takes" if answer and after.is_capture(chess.Move.from_uci(answer)) else "draw"
                        verdict = ["spoils", answer, why]
                    step["judged"][x.uci()] = verdict
                    count[verdict[0]] = count.get(verdict[0], 0) + 1
                b.push(m)
                if "reply" in step:
                    r = b.parse_san(step["reply"])
                    assert b.san(r) == step["reply"], (lesson["id"], n, step["reply"], b.san(r))
                    step["replyUci"] = r.uci(); b.push(r)
            print("%-10s %2d steps, ends %s; other moves: %s" % (lesson["id"], len(lesson["steps"]),
                  "in mate" if b.is_checkmate() else "in stalemate" if b.is_stalemate() else b.fen(), count), flush=True)
            save({ **book, "lessons" : [l for l in book["lessons"] if l["task"] == "quiz" or "judged" in l["steps"][-1]] })     # (so far)
    for lesson in book["lessons"]:
        b = chess.Board(lesson["fen"])
        if "winAt" in lesson:            # (the scores there don't tell a good move from a slow one: his only)
            for step in lesson["steps"]:
                step["judged"] = { u : ["slow"] if v[0] == "good" else v for u, v in step["judged"].items() }
        for step in lesson["steps"][:1]:
            if "accept" in step:
                for san in ([lesson["first"]] if "first" in lesson else []) + step.get("lead", []): b.push_san(san)
                good = [b.parse_san(san).uci() for san in step["accept"]]
                step["judged"] = { u : ["slow"] if v[0] == "good" and u not in good else v for u, v in step["judged"].items() }
    save(book)
    print("written:", out, os.path.getsize(out), "bytes;", bad, "problems")
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    main()
