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

Right answers ("a win is a win", but "wrong is wrong"): Stockfish's punishing move, which
must be a capture (a board where it isn't is not a free-piece board and is left out), and
any other capture that Stockfish confirms is about as good: --stockfish looks at each
capture that wins material by a straight exchange and keeps it if the taker is still
--win-cp or more ahead after it, or within --close-cp of the punishing capture's score
(Henry, Dec 20: taking the loose queen with the bishop, +0.13, is right beside the
knight's +0.37, even though taking it only restores the balance) (a capture that falls into a trap, like a bishop taking
a pawn and being shut in, is wrong). Without --stockfish only the punishing move counts.
And taking has to pay: with --stockfish a board is left out unless the best right capture is
--min-gain better than the best move that wins no material (Henry, Dec 22: Black leaves two
knights to be taken, but the attack is worth them, and a quiet move is just as good). Those
aren't Nones either: taking there isn't wrong, only not clearly winning.
A defended or safe decoy where some capture wins material by exchange is left out, so None
is right there. A poisoned decoy always has such a capture (that's the bait): --stockfish
checks every capture that looks like it wins and keeps the board only if none still leaves
the taker --win-cp ahead; without --stockfish, only if those captures all take the poisoned
piece itself.

And something has to be free (Henry, Jan 1: "it looks just like a recapture"): a board is
left out unless one of its right captures wins material by a straight exchange on its square.
Before this, a board got in when Stockfish's best move was a capture that only traded (bishop
takes a knight the queen guards: nothing is free, the trade is just the best move). The sample
(--json-games) also leaves out a plain taking back: their move took something, and the best
capture wins no more than that.
--refilter applies this rule to boards already built, without Stockfish or the harvest:
  python3 free_positions.py --refilter ~/free_all --out ~/free_strict
then pack ~/free_strict in place of ~/free_all.
With --take-backs DIR it also moves out the boards that are only a taking back (their move took
something, and the right capture wins no more than that: "he took, I take back"), and writes
them to DIR, for an exercise of their own some day:
  python3 free_positions.py --refilter ~/free --out ~/free_strict --take-backs ~/free_take_back

Each record: bucket, fen (before their move), setup (their move, uci), rating, accept
(the right captures, uci), target (the squares those captures take on), source.

Usage:
  python3 free_positions.py --harvest ~/harvest_2020_12 --safe ~/safe_2020_12 --out ~/free \\
      --stockfish stockfish --workers 15   (up to --per-band 1500 of each kind per 100-point band)
  python3 free_positions.py --json-games ../public/move_games/*.json --out /tmp/free   (a sample:
      no evals or ratings in those games, so captures that win by exchange stand in for the
      harvest and ratings are placeholders)
Then build_exercises.py packs ~/free with the other exercises (it takes several sources).
"""

import argparse, json, os, random, sys
from multiprocessing import Pool
import chess, chess.engine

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

def something_free(board, captures):
    """One of these captures wins material by a straight exchange: a piece really is free."""
    return any(m in board.legal_moves and capture_gain(board, m) > 0 for m in captures)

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
    pv = r.get("pv") or []
    if not pv:
        return None
    first = chess.Move.from_uci(pv[0])
    if first not in board.legal_moves or not board.is_capture(first):
        return None                          # the punishment doesn't start by taking: not a free piece
    out = record(bucket, r["fenBefore"], r["move"], r["moverElo"], [first], r.get("site", "") + "#" + str(r.get("ply", "")))
    # other captures that look like they win: Stockfish checks them (check_others), or they don't count
    out["candidates"] = [m.uci() for m in winning_captures(board) if m != first]
    out["firstWins"] = capture_gain(board, first) > 0
    if not out["firstWins"] and not out["candidates"]:
        return None                          # the best move only trades, and nothing else wins: nothing is free
    out["fenAfter"] = r["fenAfter"]
    return out

def from_safe(r):
    bucket = DECOYS.get(r.get("kind"))
    if bucket is None or not r.get("moverElo"):
        return None
    board = chess.Board(r["fenAfter"])
    wins = winning_captures(board)
    out = record(bucket, r["fenBefore"], r["move"], r["moverElo"], [], r.get("site", "") + "#" + str(r.get("ply", "")))
    if bucket == "free_none_poisoned":
        # the bait looks like it wins by exchange; Stockfish (check_decoy) says whether anything really does
        out["candidates"] = [m.uci() for m in wins]
        out["fenAfter"] = r["fenAfter"]
        out["bait"] = chess.Move.from_uci(r["move"]).uci()[2:4]
        return out
    if wins:                                 # something is free after all: None wouldn't be right
        return None
    return out

# ---------------------------------------------------------------- Stockfish checks the other captures

engine = None
MATE, UNCLEAR = 100000, 200
def start_engine(path, depth, win_cp, close_cp=100, min_gain=100, deep=20):
    global engine, settings
    engine = chess.engine.SimpleEngine.popen_uci(path)
    settings = (depth, win_cp, close_cp, min_gain, deep)

def scores_of(board, moves, multipv, depth=None):
    """{ move : centipawns for the side to move } for the best of these moves."""
    if not moves:
        return {}
    infos = engine.analyse(board, chess.engine.Limit(depth=depth or settings[0]), multipv=multipv, root_moves=moves)
    return {info["pv"][0] : info["score"].pov(board.turn).score(mate_score=100000) for info in infos}

def check_others(r):
    """Keep the other captures only if the taker is still win_cp ahead after them, or close to
    the punishing one. None (left out) when taking isn't min_gain better than not taking."""
    candidates = r.pop("candidates", [])
    r.pop("firstWins", None)
    board = chess.Board(r.pop("fenAfter"))
    _, win_cp, close_cp, min_gain, deep = settings
    first = chess.Move.from_uci(r["accept"][0])
    takes = list(dict.fromkeys([first] + [chess.Move.from_uci(u) for u in candidates]))
    try:
        scores = scores_of(board, takes, len(takes))
        if first not in scores:
            return None
        right = [first] + [m for m, score in scores.items() if m != first and (score >= win_cp or score >= scores[first] - close_cp)]
        rest = [m for m in board.legal_moves if m not in takes]
        gain = lambda depth=None: (max(scores_of(board, right, 1, depth).values()) - max(scores_of(board, rest, 1, depth).values())
                                   if rest else MATE)
        # an attack that makes up for the piece is only seen deeper down: unless it's clear, a deeper look decides
        first_look = gain()
        if first_look < min_gain - UNCLEAR or (first_look < min_gain + UNCLEAR and gain(deep) < min_gain):
            return None
    except chess.engine.EngineError:
        return None
    if not something_free(board, right):
        return None                          # every right capture only trades: nothing is free
    r["accept"] = [m.uci() for m in right]
    r["target"] = sorted({u[2:4] for u in r["accept"]})
    return r

def check_decoy(r):
    """A poisoned decoy: kept (returned) only if no capture leaves the taker win_cp ahead."""
    candidates = r.pop("candidates", [])
    fen = r.pop("fenAfter")
    r.pop("bait", None)
    if candidates:
        depth, win_cp = settings[:2]
        board = chess.Board(fen)
        moves = [chess.Move.from_uci(u) for u in candidates]
        try:
            infos = engine.analyse(board, chess.engine.Limit(depth=depth), multipv=len(moves), root_moves=moves)
        except chess.engine.EngineError:
            return None
        for info in infos:
            score = info["score"].pov(board.turn).score(mate_score=100000)
            if score is None or score >= win_cp:
                return None                  # something really is free: not a decoy
    return r

def check(r):
    return check_decoy(r) if r["bucket"].startswith("free_none") else check_others(r)

def drop_check_fields(r):
    """Without Stockfish: the other captures don't count; a poisoned decoy stays only if every
    capture that looks like it wins takes the bait."""
    candidates = r.pop("candidates", None)
    r.pop("fenAfter", None)
    bait = r.pop("bait", None)
    if r.pop("firstWins", True) is False:
        return None                          # only the punishing capture counts here, and it only trades
    if bait is not None and any(u[2:4] != bait for u in candidates or []):
        return None
    return r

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
                    # a plain taking back isn't a free piece: their move took something, and the best
                    # capture wins no more than that
                    took = VALUE[board.piece_at(move.to_square).piece_type] if board.piece_at(move.to_square) else (1 if board.is_en_passant(move) else 0)
                    if wins and took and max(capture_gain(after, m) for m in wins) <= took:
                        board.push(move)
                        continue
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

def refilter(source, out, take_backs=None):
    """Boards already built (the .jsonl files free_positions.py wrote): the ones with something
    to take are kept only if a right capture wins material by exchange. The None boards are
    copied as they are. No Stockfish, no harvest."""
    os.makedirs(out, exist_ok=True)
    if take_backs:
        os.makedirs(take_backs, exist_ok=True)
    for name in sorted(os.listdir(source)):
        if not name.endswith(".jsonl"):
            continue
        kept, dropped, taking_back, bands, aside = [], 0, 0, {}, []
        with open(os.path.join(source, name)) as f:
            for line in f:
                if not line.strip():
                    continue
                r = json.loads(line)
                if r.get("accept"):
                    board = chess.Board(r["fen"])
                    setup = chess.Move.from_uci(r["setup"])
                    took = VALUE[board.piece_at(setup.to_square).piece_type] if board.piece_at(setup.to_square) else 0
                    board.push(setup)
                    right = [chess.Move.from_uci(u) for u in r["accept"]]
                    if not something_free(board, right):
                        dropped += 1
                        bands[r["rating"] // 100 * 100] = bands.get(r["rating"] // 100 * 100, 0) + 1
                        continue
                    if took and max(capture_gain(board, m) for m in right if m in board.legal_moves) <= took:
                        taking_back += 1     # their capture was a mistake by the harvest's evals, but to the
                        if take_backs:       # player it is "he took, I take back"
                            aside.append(line if line.endswith("\n") else line + "\n")
                            continue
                kept.append(line if line.endswith("\n") else line + "\n")
        with open(os.path.join(out, name), "w") as f:
            f.writelines(kept)
        if take_backs and aside:
            with open(os.path.join(take_backs, name), "w") as f:
                f.writelines(aside)
        print(f"{name[:-6]:20} {len(kept):7} kept, {dropped:6} left out (only a trade)"
              + (f", {taking_back} " + ("moved out (only taking back)" if take_backs else "kept that take back no more than was taken") if taking_back else ""))
        if bands:
            print("      left out by band: " + "  ".join(f"{k}:{v}" for k, v in sorted(bands.items())))
    print("written:", out + (" and " + take_backs if take_backs else ""))

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--harvest", help="harvest_patterns.py output folder")
    ap.add_argument("--safe", help="safe_positions.py output folder")
    ap.add_argument("--json-games", nargs="*", help="the app's games, for a sample")
    ap.add_argument("--refilter", help="a folder of boards already built (.jsonl): keep the ones where something is "
                                       "really free, and write them to --out")
    ap.add_argument("--out", required=True)
    ap.add_argument("--per-band", type=int, default=1500,
                    help="kept per bucket and 100-point rating band (a random sample): every band as well covered as the "
                         "crowded middle, not in proportion to how many players are there")
    ap.add_argument("--per-game", type=int, default=3, help="sample: positions kept from one game")
    ap.add_argument("--stockfish", help="Stockfish, to check captures besides the punishing one (without it, only that one counts)")
    ap.add_argument("--depth", type=int, default=12)
    ap.add_argument("--win-cp", type=int, default=80, help="how far ahead the taker must still be (centipawns; 80: about a pawn)")
    ap.add_argument("--close-cp", type=int, default=100,
                    help="or how close to the punishing capture's score another capture may be (centipawns)")
    ap.add_argument("--min-gain", type=int, default=100,
                    help="how much better taking must be than the best move that wins no material (centipawns); "
                         "a board where it isn't is left out")
    ap.add_argument("--deep", type=int, default=20, help="the depth of the second look, when the gain isn't clear")
    ap.add_argument("--workers", type=int, default=max(1, (os.cpu_count() or 2) - 1))
    ap.add_argument("--seed", type=int, default=1)
    ap.add_argument("--take-backs", help="with --refilter: also move the boards that only take back into this folder")
    a = ap.parse_args()
    random.seed(a.seed)
    if a.refilter:
        return refilter(a.refilter, a.out, a.take_backs)

    # a random sample of each bucket and rating band, in one pass (reservoir sampling): the inputs
    # are millions of lines, most of them from the crowded middle ratings
    pools, seen = {}, {}
    def offer(r):
        if r is None:
            return
        key = (r["bucket"], r["rating"] // 100 * 100)
        seen[key] = seen.get(key, 0) + 1
        pool = pools.setdefault(key, [])
        if len(pool) < a.per_band:
            pool.append(r)
        else:
            i = random.randrange(seen[key])
            if i < a.per_band:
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

    kept = {}
    for (b, band), pool in sorted(pools.items()):
        kept.setdefault(b, []).extend(pool)
    seen_bucket = {}
    for (b, band), n in seen.items():
        seen_bucket[b] = seen_bucket.get(b, 0) + n

    # the kept harvest boards: Stockfish checks their other captures
    to_check = [r for pool in kept.values() for r in pool if "candidates" in r]
    if to_check and a.stockfish:
        print(f"  Stockfish checks that taking pays on {sum(1 for r in to_check if not r['bucket'].startswith('free_none')):,} boards,"
              f" and the poisoned decoys' {sum(1 for r in to_check if r['bucket'].startswith('free_none')):,}", file=sys.stderr, flush=True)
        with Pool(a.workers, initializer=start_engine, initargs=(a.stockfish, a.depth, a.win_cp, a.close_cp, a.min_gain, a.deep)) as workers:
            checked = workers.map(check, to_check, chunksize=50)
        by_id = {id(r) : c for r, c in zip(to_check, checked)}
    else:
        by_id = {id(r) : drop_check_fields(r) for r in to_check}
    checked_in = { b : len(pool) for b, pool in kept.items() }
    for b in kept:
        kept[b] = [by_id[id(r)] if id(r) in by_id else r for r in kept[b]]
        kept[b] = [r for r in kept[b] if r is not None]

    os.makedirs(a.out, exist_ok=True)
    for b, pool in sorted(kept.items()):
        if not pool:
            print(f"{b:20}       0 kept of {seen_bucket[b]:9,}")
            continue
        if checked_in[b] > len(pool):
            print(f"{b:20} {checked_in[b] - len(pool):7} left out by the check")
        with open(os.path.join(a.out, b + ".jsonl"), "w") as f:
            for r in pool:
                f.write(json.dumps(r) + "\n")
        ratings = sorted(r["rating"] for r in pool)
        bands = {}
        for r in pool:
            bands[r["rating"] // 100 * 100] = bands.get(r["rating"] // 100 * 100, 0) + 1
        print(f"{b:20} {len(pool):7} kept of {seen_bucket[b]:9,}   ratings {ratings[0]}-{ratings[-1]}, median {ratings[len(ratings) // 2]}")
        print("      by band: " + "  ".join(f"{k}:{v}" for k, v in sorted(bands.items())))
    print("written:", a.out)

if __name__ == "__main__":
    main()
