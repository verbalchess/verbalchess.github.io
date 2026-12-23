#!/usr/bin/env python3
"""
Checks That Work (Learn & My Games > Exercises), step 1: Stockfish looks at every check.

Reads the forcing_check.jsonl and forcing_none.jsonl that forcing_positions.py writes, keeps
the boards where the player has at least one check, and scores each check by itself (the first
script only kept the moves it needed). Promotions to anything but a queen are left out, as in
the app. Then rate_checks.mjs sorts and rates them.

  source ~/eg/bin/activate
  python3 judge_checks.py ~/forcing --out ~/works/judged.jsonl --engine /usr/games/stockfish --jobs 8
"""
import argparse, json, os
from multiprocessing import Pool
import chess, chess.engine

FILES = ("forcing_check", "forcing_none")
FIELDS = ("fen", "setup", "bucket", "evalBefore")
LINE = 6
engine = None
depth = 15

def start(path, d):
    global engine, depth
    depth = d
    engine = chess.engine.SimpleEngine.popen_uci(path)
    engine.configure({ "Threads" : 1, "Hash" : 64 })

def after_setup(r):
    board = chess.Board(r["fen"])
    board.push(chess.Move.from_uci(r["setup"]))
    return board

def checks_of(board):
    return [m for m in board.legal_moves if board.gives_check(m) and m.promotion in (None, chess.QUEEN)]

def look(r):
    board = after_setup(r)
    us = board.turn
    limit = chess.engine.Limit(depth=depth)
    score = lambda info: info["score"].pov(us).score(mate_score=10000)
    best = engine.analyse(board, limit)
    out = { k : r[k] for k in FIELDS }
    out["best"], out["bestMove"], out["checks"] = score(best), best["pv"][0].uci(), []
    for move in checks_of(board):
        info = engine.analyse(board, limit, root_moves=[move])
        line, b = [], board.copy()
        for m in info["pv"][:LINE]:
            line.append(b.san(m))
            b.push(m)
        out["checks"].append({ "uci" : move.uci(), "score" : score(info), "line" : line })
    return out

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("source", help="the folder with forcing_check.jsonl and forcing_none.jsonl")
    ap.add_argument("--out", required=True)
    ap.add_argument("--engine", default="/usr/games/stockfish")
    ap.add_argument("--depth", type=int, default=15)
    ap.add_argument("--jobs", type=int, default=os.cpu_count())
    a = ap.parse_args()
    todo, seen = [], set()
    for name in FILES:
        for text in open(os.path.join(a.source, name + ".jsonl")):
            r = json.loads(text)
            key = r["fen"].split()[0] + r["setup"]
            if key not in seen and checks_of(after_setup(r)):
                seen.add(key)
                todo.append(r)
    print(len(todo), "boards with a check", flush=True)
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    with Pool(a.jobs, start, (a.engine, a.depth)) as pool, open(a.out, "w") as out:
        for n, r in enumerate(pool.imap(look, todo, chunksize=8), 1):
            out.write(json.dumps(r) + "\n")
            if n % 500 == 0:
                out.flush()
                print(n, flush=True)

if __name__ == "__main__":
    main()
