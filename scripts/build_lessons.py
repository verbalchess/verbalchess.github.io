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
                    why: "takes", "stalemate", "draw" or "loses"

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

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("source")
    ap.add_argument("--stockfish", default="stockfish")
    ap.add_argument("--seconds", type=float, default=1.0)
    ap.add_argument("--workers", type=int, default=2)
    a = ap.parse_args()
    book = json.load(open(a.source, encoding="utf-8"))
    WIN, bad = 300, 0
    with Pool(a.workers, start, (a.stockfish,)) as pool:
        for lesson in book["lessons"]:
            b = chess.Board(lesson["fen"])
            if "first" in lesson:
                m = b.parse_san(lesson["first"]); lesson["firstUci"] = m.uci(); b.push(m)
            count = {}
            for n, step in enumerate(lesson["steps"], 1):
                assert (b.turn == chess.WHITE) == (lesson["side"] == "w"), (lesson["id"], n)
                m = b.parse_san(step["move"])
                assert b.san(m) == step["move"], (lesson["id"], n, step["move"], b.san(m))
                step["uci"] = m.uci()
                for san in step.get("others", {}): b.parse_san(san)
                moves = [x for x in b.legal_moves if not x.promotion or x.promotion == chess.QUEEN]
                found = dict(zip([x.uci() for x in moves], pool.map(look, [(b.fen(), x.uci(), a.seconds) for x in moves], chunksize=1)))
                his = found[m.uci()][0]
                keeps = (lambda s: s >= WIN) if lesson["task"] == "win" else (lambda s: s > -WIN)
                if not keeps(his):
                    print("  !!", lesson["id"], n, step["move"], "doesn't keep the result:", his); bad += 1
                step["judged"] = {}
                for x in moves:
                    score, answer = found[x.uci()]
                    if x == m: continue
                    if keeps(score):
                        verdict = ["good" if lesson["task"] == "hold" or score >= his and score > 50000 else "slow"]
                    else:
                        after = b.copy(); after.push(x)
                        why = "stalemate" if after.is_stalemate() else "loses" if lesson["task"] == "hold" else \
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
    out = a.source.replace(".source.json", ".json")
    json.dump(book, open(out, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print("written:", out, os.path.getsize(out), "bytes;", bad, "problems")
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    main()
