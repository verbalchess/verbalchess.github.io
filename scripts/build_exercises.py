#!/usr/bin/env python3
"""
Pack the exercise positions for the app (Learn & My Games > Exercises).

Reads the JSON-lines files that forcing_positions.py writes (or rate_positions.py,
which gives them real ratings) and writes the files the app downloads: each bucket
split by rating band (100 points) into chunks of --chunk positions, shuffled, so the
app reads only the chunks near the player's rating.

  index.json                          { v, built, chunk, buckets : { bucket : { total, bands : { band : chunks } } } }
  <bucket>/<band>/<n>.json            { "records" : [ ... ] }

A record keeps only what the screen needs:
  every bucket   id, fen (before the opponent's move), setup (that move), rating (for
                 count_checks and count_captures, worked out from the board: board_points)
  count_*        count, answer (the moves, or the pieces as "Nc6")
  threat_*       threat (their threat, as a move), threatSan, accept (the moves that meet it)
  free_*         accept (the captures that win), target (their squares); from free_positions.py
  works_*        accept (the checks that work), good and bad (each check that works or fails,
                 with its line: "c5f2 Bxf2+ Rxf2"); from judge_checks.py and rate_checks.mjs

The app reads them from verbalchess.github.io/puzzles/exercises/: pack them, tar them
and attach exercises.tar.gz to the verbalchess/puzzles repo's "exercises" release, then
run its workflow (its README says how). public/exercises_sample is a small sample for
the dev server, and for the app until the files are published.

Usage:
  python3 build_exercises.py ~/forcing_rated ~/free ~/works --out ~/exercises_site
  tar -czf exercises.tar.gz -C ~/exercises_site .
  python3 build_exercises.py sample_dir free_sample_dir --out ../public/exercises_sample
  python3 build_exercises.py ~/forcing_rated --out out --buckets count_,threat_ --per-bucket 400
"""

import argparse, datetime, glob, hashlib, json, os, random, shutil
import chess

KEEP = {
    "count" : ["count", "answer"],
    "threat" : ["threat", "threatSan", "accept"],
    "free" : ["accept", "target"],
    "works" : ["accept", "good", "bad"],
}

# ---- Your Checks, Your Captures: rated by the board, not by a player (Henry, Dec 20):
# no one made a mistake there, so what makes a board hard is the board itself. Simple to
# complex: one piece with one check, up to several pieces with several, harder pieces
# (Q easiest, then R, B, P, N), and the ones people don't see (discovered, backwards,
# long, castling, promotion). Rating = BASE + STEP x points; players' results can tune
# the weights later.
PIECE_POINTS = { chess.QUEEN : 1, chess.ROOK : 2, chess.BISHOP : 3, chess.PAWN : 4, chess.KNIGHT : 5, chess.KING : 4 }
BASE, STEP = 400, 60

def board_points(fen, setup, answers, kind):
    board = chess.Board(fen)
    board.push(chess.Move.from_uci(setup))
    points, pieces = 0, set()
    for san in answers:
        try:
            move = board.parse_san(san)
        except ValueError:
            continue
        piece = board.piece_at(move.from_square)
        pieces.add(move.from_square)
        points += PIECE_POINTS.get(piece.piece_type, 3)
        distance = max(abs(chess.square_file(move.from_square) - chess.square_file(move.to_square)),
                       abs(chess.square_rank(move.from_square) - chess.square_rank(move.to_square)))
        if distance >= 4: points += 1                                         # long
        forward = chess.square_rank(move.to_square) - chess.square_rank(move.from_square)
        if (forward < 0) if piece.color == chess.WHITE else (forward > 0): points += 2   # backwards
        if move.promotion: points += 3
        if board.is_castling(move): points += 4
        if kind == "checks":
            if board.is_capture(move): points += 1                              # a check that also takes
            after = board.copy(stack=False)
            after.push(move)
            if any(sq != move.to_square for sq in after.checkers()): points += 6   # discovered
        else:
            if board.is_en_passant(move): points += 3
            if piece.piece_type == chess.KING: points += 1
    points += 2 * max(0, len(pieces) - 1)                                     # each extra piece
    return points

def board_rating(r):
    kind = "checks" if r["bucket"] == "count_checks" else "captures"
    return min(2800, BASE + STEP * board_points(r["fen"], r["setup"], r.get("answer", []), kind))

def compact(r):
    family = r["bucket"].split("_")[0]
    key = r["bucket"] + r["fen"] + r["setup"]
    rating = board_rating(r) if r["bucket"] in ("count_checks", "count_captures") else int(r["rating"])
    out = { "id" : hashlib.md5(key.encode()).hexdigest()[:10], "fen" : r["fen"], "setup" : r["setup"],
            "rating" : rating }
    for k in KEEP.get(family, []):
        if k in r:
            out[k] = r[k]
    return out

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("source", nargs="+", help="folders of <bucket>.jsonl files (forcing_positions.py, free_positions.py)")
    ap.add_argument("--out", required=True)
    ap.add_argument("--buckets", default="count_checks,count_captures,count_attacked,threat_,free_,works_", help="bucket name prefixes to pack")
    ap.add_argument("--chunk", type=int, default=200)
    ap.add_argument("--per-bucket", type=int, default=0, help="at most this many per bucket (0: all)")
    ap.add_argument("--seed", type=int, default=1)
    a = ap.parse_args()
    random.seed(a.seed)
    prefixes = tuple(p for p in a.buckets.split(",") if p)

    if os.path.isdir(a.out):
        for d in os.listdir(a.out):
            path = os.path.join(a.out, d)
            if os.path.isdir(path) and d.startswith(prefixes):
                shutil.rmtree(path)
    os.makedirs(a.out, exist_ok=True)

    index = { "v" : 1, "built" : datetime.date.today().isoformat(), "chunk" : a.chunk, "buckets" : {} }
    for path in sorted(p for src in a.source for p in glob.glob(os.path.join(src, "*.jsonl"))):
        bucket = os.path.basename(path)[:-len(".jsonl")]
        if not bucket.startswith(prefixes):
            continue
        records = [compact(json.loads(line)) for line in open(path) if line.strip()]
        random.shuffle(records)
        if a.per_bucket:
            records = records[:a.per_bucket]
        bands = {}
        for r in records:
            bands.setdefault(r["rating"] // 100 * 100, []).append(r)
        index["buckets"][bucket] = { "total" : len(records), "bands" : {} }
        for band, rs in sorted(bands.items()):
            folder = os.path.join(a.out, bucket, str(band))
            os.makedirs(folder, exist_ok=True)
            chunks = [rs[i:i + a.chunk] for i in range(0, len(rs), a.chunk)]
            for n, chunk in enumerate(chunks, 1):
                with open(os.path.join(folder, f"{n}.json"), "w") as f:
                    json.dump({ "records" : chunk }, f, separators=(",", ":"))
            index["buckets"][bucket]["bands"][str(band)] = len(chunks)
        print(f"{bucket:22} {len(records):7}  bands {', '.join(f'{b}:{len(rs)}' for b, rs in sorted(bands.items()))}")
    with open(os.path.join(a.out, "index.json"), "w") as f:
        json.dump(index, f, indent=1)
    print("written:", a.out)

if __name__ == "__main__":
    main()
