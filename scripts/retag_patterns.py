#!/usr/bin/env python3
"""
Run the harvest's detectors again over records it already saved, without
Stockfish: for a new or changed detector in harvest_patterns.py, minutes instead
of another day's harvest. Each record keeps the positions, the move, Stockfish's
punishing line and its score, which is all the detectors read.

  python3 retag_patterns.py harvest_2024-01 --out harvest_2024-01_retagged
  python3 build_profiles.py harvest_2024-01_retagged --out profiles.json

Writes records.jsonl (patterns and details replaced; everything else as it was)
and a copy of counts.json into --out, so build_profiles.py reads it like a
harvest. Prints how many records changed, by pattern gained and lost.

Records from before scores were saved have no "score": they are retagged too,
but without it a longer forced mate (mate_attack, back_rank_combined) can't be
recognised, so those two tags are kept as they were for them.

Needs: pip3 install chess, and Node (for analyzeBoard).
"""

import argparse, json, os, shutil, sys, time
from collections import Counter
from multiprocessing import Pool

import chess

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import harvest_patterns as harvest
from analyze_board import AnalyzeBoard

NEEDS_SCORE = {"mate_attack", "back_rank_combined"}


def init_worker():
    harvest.analyzer = AnalyzeBoard()


def retag(line):
    r = json.loads(line)
    mover = chess.WHITE if r["mover"] == "w" else chess.BLACK
    before = chess.Board(r["fenBefore"])
    after = chess.Board(r["fenAfter"])
    move = chess.Move.from_uci(r["move"])
    pv = [chess.Move.from_uci(u) for u in r["pv"]]
    score = harvest.score_from_record(r.get("score"), not mover)
    patterns, details = harvest.detect(before, move, after, pv, score, mover)
    if score is None:                        # can't judge longer mates: keep what the harvest found
        kept = NEEDS_SCORE & set(r["patterns"])
        if kept:
            patterns = sorted((set(patterns) | kept) - {"positional", "other"})
    old = set(r["patterns"])
    r["patterns"], r["details"] = patterns, details
    return json.dumps(r), sorted(set(patterns) - old), sorted(old - set(patterns))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("harvest", help="a harvest output folder")
    ap.add_argument("--out", required=True)
    ap.add_argument("--workers", type=int, default=max(1, (os.cpu_count() or 2) - 1))
    a = ap.parse_args()
    if os.path.abspath(a.out) == os.path.abspath(a.harvest):
        sys.exit("--out must be a different folder: the original records are kept")

    os.makedirs(a.out, exist_ok=True)
    shutil.copy(os.path.join(a.harvest, "counts.json"), os.path.join(a.out, "counts.json"))
    started, n, changed = time.time(), 0, 0
    gained, lost = Counter(), Counter()
    with open(os.path.join(a.harvest, "records.jsonl")) as src, \
         open(os.path.join(a.out, "records.jsonl"), "w") as out, \
         Pool(a.workers, initializer=init_worker) as pool:
        lines = (line for line in src if line.strip())
        for record, plus, minus in pool.imap(retag, lines, chunksize=50):
            out.write(record + "\n")
            n += 1
            if plus or minus:
                changed += 1
            gained.update(plus)
            lost.update(minus)
    print(f"{n} records in {round(time.time() - started)} s, {changed} changed")
    for p in sorted(set(gained) | set(lost)):
        print(f"  {p:24} +{gained[p]:<6} -{lost[p]}")


if __name__ == "__main__":
    main()
