#!/usr/bin/env python3
"""
Free Pieces: "did their move leave something to take?" (Learn & My Games > Exercises,
the first loose-pieces exercise; "Learn screens: checks, captures and threats").

The board is the position before their move; the app plays the move, and the player
takes what it left, or says None. Built from what's already on disk, no Stockfish:

  from the harvest (harvest_patterns.py records.jsonl), mistakes tagged
    free_moved    moved_piece_hangs       they moved a piece where it's free
    free_left     newly_hanging           their move left another piece free
    free_bigger   attacked_bigger_piece   a bigger piece falls, although protected
  (a mistake with several of these goes in the first that fits, in that order)

  from safe_positions.py (records.jsonl), moves that look loose but aren't: the decoys,
  where the answer is None
    free_none_defended   attacked, but defended well enough
    free_none_poisoned   attacked and undefended, but taking it loses to something
    free_none_safe       nothing looks loose (an ordinary move)

Rating: the rating of the player who made the move, the one who left the piece loose
(Henry, Dec 19: "we don't want to be that player"). Low-rated players leave pieces loose
in the open, high-rated ones among other pieces, so the rating carries the difficulty.

Right answers ("a win is a win"): Stockfish's punishing move when it's a capture, and
any other capture that wins material in a straight exchange (static exchange, no
tactics). A harvest board with neither isn't a free-piece board and is left out. A decoy
where some capture wins material anyway is left out too, so None is always right there.

Each record: bucket, fen (before their move), setup (their move, uci), rating, accept
(the right captures, uci), target (the squares those captures take on), source.

Usage:
  python3 free_positions.py --harvest ~/harvest_2020_12 --safe ~/safe_2020_12 --out ~/free
  python3 free_positions.py --json-games ../public/move_games/*.json --out /tmp/free   (a sample:
      no evals or ratings in those games, so captures that win by exchange stand in for the
      harvest and ratings are placeholders)
Then build_exercises.py packs ~/free with the other exercises (it takes several sources).
"""

import argparse, json, os, random, sys
import chess

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from learning_positions import json_games

VALUE = {chess.PAWN : 1, chess.KNIGHT : 3, chess.BISHOP : 3, chess.ROOK : 5, chess.QUEEN : 9, chess.KING : 100}
CASES = [("moved_piece_hangs", "free_moved"), ("newly_hanging", "free_left"), ("attacked_bigger_piece", "free_bigger")]
DECOYS = {"looks_unsafe_defended" : "free_none_defended", "looks_unsafe_poisoned" : "free_none_poisoned",
          "safe" : "free_none_safe"}

# ---------------------------------------------------------------- static exchange

def exchange(board, square):
    """What the side to move gains by capturing on square and then trading off there,
    least valuable piece first, either side free to stop (0 if it shouldn't start)."""
    captures = [m for m in board.legal_moves if m.to_square == square and board.piece_at(square)]
    if not captures:
        return 0
    move = min(captures, key=lambda m: VALUE[board.piece_at(m.from_square).piece_type])
    taken = VALUE[board.piece_at(square).piece_type]
    after = board.copy(stack=False)
    after.push(move)
    return max(0, taken - exchange(after, square))

def capture_gain(board, move):
    """Material won by this capture, then the best trading off on that square."""
    taken = board.piece_at(move.to_square)
    if taken is None:                       # en passant
        taken_value = 1 if board.is_en_passant(move) else 0
    else:
        taken_value = VALUE[taken.piece_type]
    after = board.copy(stack=False)
    after.push(move)
    return taken_value - exchange(after, move.to_square)

def winning_captures(board):
    return [m for m in board.legal_moves if board.is_capture(m) and capture_gain(board, m) > 0]

def record(bucket, fen, setup, rating, accept, source):
    return { "bucket" : bucket, "fen" : fen, "setup" : setup, "rating" : int(rating),
             "accept" : [m.uci() for m in accept], "target" : sorted({chess.square_name(m.to_square) for m in accept}),
             "source" : source }

# ---------------------------------------------------------------- the harvest and the decoys

def from_harvest(r):
    bucket = next((b for p, b in CASES if p in r.get("patterns", [])), None)
    if bucket is None or not r.get("moverElo"):
        return None
    board = chess.Board(r["fenAfter"])
    accept = winning_captures(board)
    pv = r.get("pv") or []
    if pv:
        first = chess.Move.from_uci(pv[0])
        if first in board.legal_moves and board.is_capture(first) and first not in accept:
            accept.append(first)
    if not accept:
        return None
    return record(bucket, r["fenBefore"], r["move"], r["moverElo"], accept, r.get("site", "") + "#" + str(r.get("ply", "")))

def from_safe(r):
    bucket = DECOYS.get(r.get("kind"))
    if bucket is None or not r.get("moverElo"):
        return None
    board = chess.Board(r["fenAfter"])
    if winning_captures(board):              # something is free after all: None wouldn't be right
        return None
    return record(bucket, r["fenBefore"], r["move"], r["moverElo"], [], r.get("site", "") + "#" + str(r.get("ply", "")))

# ---------------------------------------------------------------- a sample from the app's games

def from_games(paths, per_game):
    """No evals here: a move that lets the opponent win material by exchange stands in for a
    mistake; a move whose piece is attacked but not winnable stands in for a defended decoy."""
    for source, _, _, moves in json_games(paths):
        board = chess.Board()
        kept = 0
        for ply, uci in enumerate(moves):
            move = chess.Move.from_uci(uci)
            if ply >= 10 and kept < per_game and not board.is_check():
                before = board.fen()
                mover = board.turn
                had = {m.to_square for m in winning_captures(board_after_pass(board))}
                after = board.copy(stack=False)
                after.push(move)
                if not after.is_game_over() and not after.is_check():
                    wins = winning_captures(after)
                    rating = min(1800, 600 + 20 * (ply // 2))          # a placeholder
                    to = move.to_square
                    if wins:
                        moved = [m for m in wins if m.to_square == to]
                        bigger = [m for m in wins if after.piece_at(m.to_square) and after.attackers(mover, m.to_square)
                                  and VALUE[after.piece_at(m.from_square).piece_type] < VALUE[after.piece_at(m.to_square).piece_type]]
                        left = [m for m in wins if m.to_square != to and m.to_square not in had]
                        bucket = "free_moved" if moved else "free_left" if left else "free_bigger" if bigger else None
                        if bucket:
                            yield record(bucket, before, uci, rating, wins, source + "#" + str(ply))
                            kept += 1
                    elif after.attackers(after.turn, to):
                        yield record("free_none_defended", before, uci, rating, [], source + "#" + str(ply))
                        kept += 1
                    elif random.random() < 0.03:
                        yield record("free_none_safe", before, uci, rating, [], source + "#" + str(ply))
                        kept += 1
            board.push(move)

def board_after_pass(board):
    """The same position with the other side to move: what they could already win."""
    passed = board.copy(stack=False)
    passed.push(chess.Move.null())
    return passed

# ---------------------------------------------------------------- main

def records(path):
    with open(os.path.join(path, "records.jsonl")) as f:
        for line in f:
            if line.strip():
                yield json.loads(line)

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--harvest", help="harvest_patterns.py output folder")
    ap.add_argument("--safe", help="safe_positions.py output folder")
    ap.add_argument("--json-games", nargs="*", help="the app's games, for a sample")
    ap.add_argument("--out", required=True)
    ap.add_argument("--per-bucket", type=int, default=25000, help="kept per bucket (a random sample)")
    ap.add_argument("--per-game", type=int, default=3, help="sample: positions kept from one game")
    ap.add_argument("--seed", type=int, default=1)
    a = ap.parse_args()
    random.seed(a.seed)

    # a random sample of each bucket, in one pass (reservoir sampling): the inputs are millions of lines
    kept, seen = {}, {}
    def offer(r):
        if r is None:
            return
        b = r["bucket"]
        seen[b] = seen.get(b, 0) + 1
        pool = kept.setdefault(b, [])
        if len(pool) < a.per_bucket:
            pool.append(r)
        else:
            i = random.randrange(seen[b])
            if i < a.per_bucket:
                pool[i] = r

    read = 0
    sources = []
    if a.harvest: sources.append((records(a.harvest), from_harvest))
    if a.safe: sources.append((records(a.safe), from_safe))
    for lines, make in sources:
        for r in lines:
            offer(make(r))
            read += 1
            if read % 500000 == 0:
                print(f"  read {read:,}", file=sys.stderr, flush=True)
    if a.json_games:
        for r in from_games(a.json_games, a.per_game):
            offer(r)

    os.makedirs(a.out, exist_ok=True)
    for b, pool in sorted(kept.items()):
        with open(os.path.join(a.out, b + ".jsonl"), "w") as f:
            for r in pool:
                f.write(json.dumps(r) + "\n")
        ratings = sorted(r["rating"] for r in pool)
        print(f"{b:20} {len(pool):7} kept of {seen[b]:9,}   ratings {ratings[0]}-{ratings[-1]}, median {ratings[len(ratings) // 2]}")
    print("written:", a.out)

if __name__ == "__main__":
    main()
