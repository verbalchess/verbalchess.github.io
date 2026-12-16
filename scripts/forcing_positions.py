#!/usr/bin/env python3
"""
Learning positions, part two: checks, captures and threats (issue #135).

Three families, each from real games, each as one JSON-lines file per bucket in --out:

  threat     "What's the threat?"  The opponent has just moved. If you passed, they would win
             something. Name the threat, or find a move that meets it.
               threat_mate_in_one  they threaten mate in one
               threat_mate         they threaten a longer mate
               threat_capture      they threaten to win a piece
               threat_fork         they threaten a fork
               threat_double       two of your pieces are attacked at once
               threat_other        something else (a trapped piece, a pin, ...)
             Each record has the threat, the moves that meet it ("accept": every move within
             80 centipawns of the best, out of Stockfish's top 5), and whether the player
             in the game found one.

  forcing    "Checks, captures, threats."  You have at least 3 forcing moves; exactly one wins.
               forcing_check       the winning move is a check
               forcing_capture     ... a capture
               forcing_threat      ... a quiet move that threatens something (the hardest)
             Each record lists all the forcing moves with Stockfish's score for each, so the
             tempting ones that don't work are there too.

  count      No engine. "How many checks do you have?" and friends; answers of 1 to 4 or 5,
             short enough to say aloud.
               count_checks     your checking moves
               count_captures   your captures
               count_attacked   your pieces (not the king) that their pieces attack
               count_hanging    your pieces that are attacked and not defended

Every record starts from the position BEFORE the opponent's last move ("fen" + "setup"),
so the app can play that move first, as Puzzles does. "rating" is made up, about 400 to 1100.

Usage:
  python3 forcing_positions.py games.pgn.zst --out forcing --max-elo 1800 --workers 8
  python3 forcing_positions.py --json-games ../public/move_games/*.json --out sample --max-games 2000

Options: --families threat,forcing,count (default all three); --per-bucket N stops filling a
bucket at N (default 25000); --per-game N keeps at most N records of a bucket from one game
(default 2, so the positions come from many games); --max-games stops after that many games.
It can be stopped and started again: what's already in --out is read back and skipped.

Needs: pip3 install chess zstandard, Stockfish (macOS: brew install stockfish), and
learning_positions.py beside it (for reading games).
"""

import argparse, glob, json, os, sys, time
from multiprocessing import Pool

import chess, chess.engine

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from learning_positions import VALUE, MATE, pgn_games, json_games

# ---------------------------------------------------------------- Stockfish

ENGINE = None
LIMIT = None
FAMILIES = ()
PER_GAME = 2

def start_worker(path, depth, families, per_game):
    global ENGINE, LIMIT, FAMILIES, PER_GAME
    if {"threat", "forcing"} & set(families):
        ENGINE = chess.engine.SimpleEngine.popen_uci(path)
        ENGINE.configure({"Threads" : 1, "Hash" : 32})
    LIMIT = chess.engine.Limit(depth=depth)
    FAMILIES, PER_GAME = families, per_game

def lines(board, pov, multipv=1, moves=None):
    """[(score for pov, pv)] best first."""
    infos = ENGINE.analyse(board, LIMIT, multipv=multipv, root_moves=moves)
    if isinstance(infos, dict):
        infos = [infos]
    return [(i["score"].pov(pov).score(mate_score=MATE), i.get("pv", [])) for i in infos if i.get("pv")]

# ---------------------------------------------------------------- static helpers

def threatened(board, side):
    """Squares of the other side's pieces that side attacks with profit: undefended,
    or worth more than the cheapest attacker. Knights and up only."""
    out = set()
    for sq in chess.SQUARES:
        p = board.piece_at(sq)
        if not p or p.color == side or p.piece_type in (chess.KING, chess.PAWN):
            continue
        attackers = board.attackers(side, sq)
        if not attackers:
            continue
        cheapest = min(VALUE[board.piece_at(a).piece_type] for a in attackers)
        if not board.attackers(not side, sq) or VALUE[p.piece_type] > cheapest:
            out.add(sq)
    return out

def is_threat(board, move):
    """A quiet move that makes a new profitable attack (directly or by uncovering)."""
    if board.is_capture(move) or board.gives_check(move):
        return False
    us = board.turn
    before = threatened(board, us)
    after = board.copy(); after.push(move)
    return bool(threatened(after, us) - before)

def forcing_moves(board):
    return [m for m in board.legal_moves
            if board.gives_check(m) or board.is_capture(m) or is_threat(board, m)]

def kind_of(board, move):
    if board.gives_check(move):
        return "check"
    if board.is_capture(move):
        return "capture"
    return "threat"

def forks(board, move, victim_side):
    after = board.copy(); after.push(move)
    hit = [sq for sq in after.attacks(move.to_square)
           if after.piece_at(sq) and after.piece_at(sq).color == victim_side
           and (after.piece_at(sq).piece_type == chess.KING or VALUE[after.piece_at(sq).piece_type] >= 3)]
    return len(hit) >= 2

# ---------------------------------------------------------------- the three families

def threat_record(board, us, best, top):
    """board: us to move, not in check. best: our best score. top: our top lines."""
    if abs(best) > 600:                     # already decided: not the time to learn this
        return None
    passed = board.copy(); passed.push(chess.Move.null())
    passed = chess.Board(passed.fen())      # as a plain position: engines take no null moves
    them_lines = lines(passed, us, multipv=2)   # scores for us; their best first (lowest)
    if not them_lines:
        return None
    them_lines.sort(key=lambda l: l[0])
    after_pass, pv = them_lines[0]
    cost = best - after_pass
    if cost < 250:
        return None
    threat = pv[0]
    if after_pass <= -MATE + 50:
        mated = passed.copy(); mated.push(threat)
        kind = "threat_mate_in_one" if mated.is_checkmate() else "threat_mate"
    elif len(threatened(passed, not us)) >= 2:
        kind = "threat_double"
    elif passed.is_capture(threat):
        kind = "threat_capture"
    elif forks(passed, threat, us):
        kind = "threat_fork"
    else:
        kind = "threat_other"
    accept = [pv2[0].uci() for score, pv2 in top if score >= best - 80]
    rating = 450 + { "threat_mate_in_one" : 0, "threat_capture" : 50, "threat_fork" : 150,
                     "threat_mate" : 250, "threat_double" : 250, "threat_other" : 300 }[kind]
    rating += 100 if len(accept) == 1 else 0
    return { "bucket" : kind, "threat" : threat.uci(), "threatSan" : passed.san(threat),
             "threatCost" : cost, "accept" : accept, "eval" : best, "rating" : rating }

def forcing_record(board, us, best, top, before_eval):
    if abs(before_eval) > 300 or not top or best - before_eval < 200:
        return None                         # their move has to be the mistake
    candidates = forcing_moves(board)
    if len(candidates) < 3 or top[0][1][0] not in candidates:
        return None
    scored = lines(board, us, multipv=len(candidates), moves=candidates)
    if len(scored) < 2:
        return None
    s1, pv1 = scored[0]
    s2 = scored[1][0]
    if s1 - s2 < 200 or s1 < 150:          # one clear winner, and it really wins
        return None                         # more than one works: not a clear exercise
    win = pv1[0]
    kind = "forcing_" + kind_of(board, win)
    moves = [{ "uci" : pv[0].uci(), "san" : board.san(pv[0]), "kind" : kind_of(board, pv[0]),
               "score" : score } for score, pv in scored]
    rating = 500 + { "forcing_check" : 0, "forcing_capture" : 50, "forcing_threat" : 250 }[kind]
    rating += min(200, 25 * (len(candidates) - 3))
    rating += 150 if s1 >= MATE - 50 and len(pv1) > 1 else 0
    return { "bucket" : kind, "answer" : win.uci(), "answerSan" : board.san(win),
             "forcing" : moves, "eval" : s1, "evalBefore" : before_eval, "rating" : rating }

def count_records(board, us):
    out = []
    checks = [m for m in board.legal_moves if board.gives_check(m)]
    captures = [m for m in board.legal_moves if board.is_capture(m)]
    mine = [sq for sq in chess.SQUARES if board.piece_at(sq) and board.piece_at(sq).color == us
            and board.piece_at(sq).piece_type != chess.KING]
    attacked = [sq for sq in mine if board.attackers(not us, sq)]
    hanging = [sq for sq in attacked if not board.attackers(us, sq)]
    pieces = len(board.piece_map())
    for bucket, items, top, as_moves in (("count_checks", checks, 4, True), ("count_captures", captures, 5, True),
                                         ("count_attacked", attacked, 4, False), ("count_hanging", hanging, 3, False)):
        if 1 <= len(items) <= top:
            answer = [board.san(m) for m in items] if as_moves else \
                     [board.piece_at(sq).symbol().upper() + chess.square_name(sq) for sq in items]
            out.append({ "bucket" : bucket, "count" : len(items), "answer" : answer,
                         "rating" : 400 + 60 * len(items) + (60 if pieces > 20 else 0) })
    return out

# ---------------------------------------------------------------- one game

def find_in_game(args):
    source, white_elo, black_elo, moves = args
    found, per = [], {}
    board = chess.Board()
    last = 30                               # score of the current board for the side to move
    for ply, uci in enumerate(moves):
        setup = chess.Move.from_uci(uci)
        if setup not in board.legal_moves:
            break
        before = board.copy()
        board.push(setup)
        us = board.turn
        before_eval = -last
        if board.is_game_over():
            break
        top = []
        if ENGINE:
            top = lines(board, us, multipv=5)
            if not top:
                break
            last = top[0][0]
        quiet = not before.is_capture(setup) and not board.is_check() and not before.is_check()
        game_move = moves[ply + 1] if ply + 1 < len(moves) else None
        base = { "source" : source, "ply" : ply, "fen" : before.fen(), "setup" : uci,
                 "whiteElo" : white_elo, "blackElo" : black_elo, "gameMove" : game_move }
        records = []
        if quiet and ply >= 8:
            if "threat" in FAMILIES:
                r = threat_record(board, us, last, top)
                if r:
                    r["gameFound"] = game_move in r["accept"]
                    records.append(("threat", r))
            if "forcing" in FAMILIES:
                r = forcing_record(board, us, last, top, before_eval)
                if r:
                    r["gameFound"] = game_move == r["answer"]
                    records.append(("forcing", r))
            if "count" in FAMILIES and ply % 6 == 0:
                for r in count_records(board, us):
                    records.append(("count", r))
        for family, r in records:
            if per.get(r["bucket"], 0) < PER_GAME:      # at most N of each bucket from one game
                per[r["bucket"]] = per.get(r["bucket"], 0) + 1
                found.append({ **base, **r })
    return found

def run_batch(batch):
    out = []
    for args in batch:
        out.extend(find_in_game(args))
    return out, len(batch)

def batches(games, size):
    batch = []
    for g in games:
        batch.append(g)
        if len(batch) == size:
            yield batch
            batch = []
    if batch:
        yield batch

# ---------------------------------------------------------------- main

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("pgn", nargs="*", help=".pgn or .pgn.zst files")
    ap.add_argument("--json-games", nargs="*", default=[], help="the app's move_games/*.json, for a test")
    ap.add_argument("--out", default="forcing")
    ap.add_argument("--stockfish", default="stockfish")
    ap.add_argument("--depth", type=int, default=12)
    ap.add_argument("--workers", type=int, default=max(1, (os.cpu_count() or 2) - 1))
    ap.add_argument("--families", default="threat,forcing,count")
    ap.add_argument("--per-bucket", type=int, default=25000)
    ap.add_argument("--per-game", type=int, default=2)
    ap.add_argument("--max-elo", type=int, default=0)
    ap.add_argument("--min-elo", type=int, default=0)
    ap.add_argument("--max-games", type=int, default=0)
    a = ap.parse_args()
    families = tuple(f.strip() for f in a.families.split(",") if f.strip())

    os.makedirs(a.out, exist_ok=True)
    seen, counts, files = set(), {}, {}
    for path in glob.glob(os.path.join(a.out, "*.jsonl")):
        for line in open(path):
            r = json.loads(line)
            seen.add(r["bucket"] + r["fen"] + r["setup"])
            counts[r["bucket"]] = counts.get(r["bucket"], 0) + 1

    games = json_games(a.json_games) if a.json_games else pgn_games(a.pgn, a.max_elo, a.min_elo)
    if a.max_games:
        games = (g for i, g in enumerate(games) if i < a.max_games)
    started, read, shown = time.time(), 0, 0
    with Pool(a.workers, initializer=start_worker,
              initargs=(a.stockfish, a.depth, families, a.per_game)) as pool:
        for found, n in pool.imap_unordered(run_batch, batches(games, 10)):
            read += n
            for r in found:
                b, key = r["bucket"], r["bucket"] + r["fen"] + r["setup"]
                if key in seen or counts.get(b, 0) >= a.per_bucket:
                    continue
                seen.add(key)
                if b not in files:
                    files[b] = open(os.path.join(a.out, b + ".jsonl"), "a")
                files[b].write(json.dumps(r) + "\n")
                counts[b] = counts.get(b, 0) + 1
            for f in files.values():
                f.flush()                   # so a stopped run keeps what it found
            if read - shown >= 500:
                shown = read
                rate = read / max(1, time.time() - started)
                print(f"{read} games ({rate:.1f}/s): " + ", ".join(f"{k} {v}" for k, v in sorted(counts.items())),
                      file=sys.stderr, flush=True)
    for f in files.values():
        f.close()
    summary = { "games" : read, "seconds" : round(time.time() - started), "buckets" : dict(sorted(counts.items())) }
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w"), indent=2)
    print(json.dumps(summary, indent=2))

if __name__ == "__main__":
    main()
