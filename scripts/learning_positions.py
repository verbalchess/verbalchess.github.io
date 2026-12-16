#!/usr/bin/env python3
"""
Learning positions: "free piece" exercises found in real games (issue #135).

For each move in each game, looks for the moment the player to move can take a piece that
looks free: attacked by them, with no defender in sight. Stockfish then decides whether it
really is free (WORKS) or only looks free (DECOY: taking loses), and sorts it:

  works, by how it came about
    just_moved   the piece that just moved is the one left hanging
    uncovered    its defender moved away (or a line to it opened)
    (+ long:     a rook, bishop or queen takes from 4 or more squares away)
  decoys, by the trap
    pinned_to_king     the piece that would take is pinned: the capture is illegal
    hidden_defender    taking is answered by a recapture on that square (an x-ray defender)
    pinned_capturer    taking uncovers an attack on a bigger piece of yours
    overloaded         your capturing piece was guarding something, which is then taken
    mating_trap        taking walks into a mate
    fork               the reply forks two of your pieces (or king and a piece)
    discovered_attack  the reply uncovers a check or an attack on your queen
    ignores_threat     their move had attacked a bigger piece of yours: grab the bait, lose that
    trapped_capturer   your piece takes, then can't get out and is lost
    other              taking loses, for some other reason

Each exercise is the position BEFORE the opponent's move (the app plays that move, as
Puzzles does), so the player sees the piece arrive or the defender leave.

The app mixes the two (25, 50, 75 or 100% really free), so the player can't assume a piece
is there to take, as in a real game, and shows why a decoy loses:
  "punish"   (decoys) the capture, then Stockfish's line that punishes it, up to PUNISH_PLIES
             moves after the capture, in UCI
  "pinned", "pinner"   (pinned_to_king) the square of the piece that would take, and of the
             piece pinning it to the king: there's no capture to play out

Usage:
  python3 learning_positions.py games.pgn.zst [more.pgn ...] --out learning \\
      --target-works 100000 --target-decoys 100000 --workers 6 --max-elo 1800
  python3 learning_positions.py --json-games ../public/move_games/*.json --out sample --max-games 2000

Needs: pip3 install chess zstandard   and Stockfish (macOS: brew install stockfish).
Output: one JSON-lines file per bucket in --out (works_just_moved.jsonl, decoy_fork.jsonl, ...)
and summary.json with the counts. It stops when both targets are reached, or the input ends.
It can be stopped and started again: positions already in --out are read back and skipped.
"""

import argparse, glob, io, json, os, sys, time
from multiprocessing import Pool

import chess, chess.engine, chess.pgn

VALUE = {chess.PAWN : 1, chess.KNIGHT : 3, chess.BISHOP : 3, chess.ROOK : 5, chess.QUEEN : 9, chess.KING : 0}
MATE = 10000
PUNISH_PLIES = 6            # the punishing line after a decoy's capture: enough to see the loss

# ---------------------------------------------------------------- reading games

def open_text(path):
    if path.endswith(".zst"):
        import zstandard
        stream = zstandard.ZstdDecompressor().stream_reader(open(path, "rb"))
        return io.TextIOWrapper(stream, encoding="utf-8", errors="replace")
    return open(path, encoding="utf-8", errors="replace")

def elo(headers, key):
    try:
        return int(headers.get(key, ""))
    except ValueError:
        return None

def pgn_games(paths, max_elo, min_elo):
    """(source, white elo, black elo, [uci moves]) for each game in the PGN files."""
    for path in paths:
        with open_text(path) as f:
            while True:
                game = chess.pgn.read_game(f)
                if game is None:
                    break
                h = game.headers
                if h.get("Variant", "Standard") not in ("Standard", "") or "FEN" in h:
                    continue
                we, be = elo(h, "WhiteElo"), elo(h, "BlackElo")
                if max_elo and ((we and we > max_elo) or (be and be > max_elo)):
                    continue
                if min_elo and ((we and we < min_elo) or (be and be < min_elo)):
                    continue
                moves = [m.uci() for m in game.mainline_moves()]
                if len(moves) >= 6:
                    yield (h.get("Site", path), we, be, moves)

def json_games(paths):
    """The app's own games (public/move_games/*.json: {"games" : ["e4 c5 ...", ...]})."""
    for path in paths:
        for i, sans in enumerate(json.load(open(path)).get("games", [])):
            board, moves = chess.Board(), []
            try:
                for san in sans.split():
                    move = board.parse_san(san)
                    moves.append(move.uci())
                    board.push(move)
            except ValueError:
                continue
            yield (os.path.basename(path) + "#" + str(i), None, None, moves)

# ---------------------------------------------------------------- the static look

def looks_free(board, square, us):
    """Attacked by us, not defended by them (a quick look: no x-rays, pins or tactics)."""
    piece = board.piece_at(square)
    return (piece is not None and piece.color != us and piece.piece_type != chess.KING
            and bool(board.attackers(us, square)) and not board.attackers(not us, square))

def free_targets(board, us, min_value):
    return [sq for sq in chess.SQUARES
            if looks_free(board, sq, us) and VALUE[board.piece_at(sq).piece_type] >= min_value]

def best_capture(board, target):
    """Our legal capture of target with the least valuable piece, or None."""
    captures = [m for m in board.legal_moves if m.to_square == target]
    if not captures:
        return None
    return min(captures, key=lambda m: VALUE[board.piece_at(m.from_square).piece_type])

def is_long(board, move):
    kind = board.piece_at(move.from_square).piece_type
    if kind not in (chess.BISHOP, chess.ROOK, chess.QUEEN):
        return False
    return chess.square_distance(move.from_square, move.to_square) >= 4

# ---------------------------------------------------------------- Stockfish

ENGINE = None
DEPTH = 12

def start_engine(path, depth):
    global ENGINE, DEPTH
    ENGINE = chess.engine.SimpleEngine.popen_uci(path)
    ENGINE.configure({"Threads" : 1, "Hash" : 32})
    DEPTH = depth

def analyse(board, us):
    """(score in centipawns for us, mate counts as +-MATE, principal variation)."""
    info = ENGINE.analyse(board, chess.engine.Limit(depth=DEPTH))
    score = info["score"].pov(us).score(mate_score=MATE)
    return score, info.get("pv", [])

# ---------------------------------------------------------------- the traps

def trap_kind(board, capture, target, pv, after_capture_score):
    """Why taking loses. board: before our capture (us to move)."""
    us = board.turn
    them = not us
    taken = board.piece_at(target)
    after = board.copy(); after.push(capture)
    if after_capture_score <= -MATE + 50:
        return "mating_trap"
    if not pv:
        return "other"
    reply = pv[0]
    if reply.to_square == target:
        return "hidden_defender"
    # taking opened a line from their piece to a bigger piece of ours, through the square we left
    for sq in after.pieces(chess.QUEEN, us) | after.pieces(chess.ROOK, us) | after.pieces(chess.KING, us):
        if VALUE[after.piece_at(sq).piece_type] <= VALUE[taken.piece_type] and after.piece_at(sq).piece_type != chess.KING:
            continue
        for attacker in after.attackers(them, sq):
            if capture.from_square in chess.SquareSet.between(attacker, sq) and attacker not in board.attackers(them, sq):
                return "pinned_capturer"
    # their setup move had attacked something bigger of ours (often by uncovering a line):
    # taking the bait leaves it, and the reply takes it
    if after.is_capture(reply) and reply.to_square != target:
        lost = after.piece_at(reply.to_square)
        if lost and lost.color == us and VALUE[lost.piece_type] > VALUE[taken.piece_type] \
                and board.attackers(them, reply.to_square):
            return "ignores_threat"
    # our capturing piece had been guarding the piece they now take
    if after.is_capture(reply) and capture.from_square in board.attackers(us, reply.to_square) \
            and not after.attackers(us, reply.to_square):
        return "overloaded"
    then = after.copy(); then.push(reply)
    # the reply forks: the moved piece attacks two of ours worth at least a knight, or the king and one
    moved = reply.to_square
    hit = [sq for sq in then.attacks(moved)
           if then.piece_at(sq) and then.piece_at(sq).color == us
           and (then.piece_at(sq).piece_type == chess.KING or VALUE[then.piece_at(sq).piece_type] >= 3)]
    if len(hit) >= 2:
        return "fork"
    # the reply uncovers a check or an attack on our queen by another of their pieces
    king = then.king(us)
    if king is not None and any(a != moved for a in then.attackers(them, king)):
        return "discovered_attack"
    for q in then.pieces(chess.QUEEN, us):
        if any(a != moved for a in then.attackers(them, q)) and not after.attackers(them, q):
            return "discovered_attack"
    # our piece took, and is lost a few moves later without a straight recapture
    where = target
    line = after.copy()
    for i, move in enumerate(pv[:6]):
        if i % 2 == 0 and move.to_square == where and i > 0:
            return "trapped_capturer"
        if i % 2 == 1 and move.from_square == where:
            where = move.to_square
        line.push(move)
    return "other"

def pin_of(board, target, us):
    """pinned_to_king: our piece that attacks target but is pinned, and their piece pinning it."""
    them = not us
    for attacker in board.attackers(us, target):
        if board.is_pinned(us, attacker):
            ray = board.pin(us, attacker)
            pinners = [sq for sq in ray if board.piece_at(sq) and board.piece_at(sq).color == them]
            return { "pinned" : chess.square_name(attacker),
                     "pinner" : chess.square_name(pinners[0]) if pinners else None }
    return { "pinned" : None, "pinner" : None }

# ---------------------------------------------------------------- one game

def find_in_game(args):
    source, white_elo, black_elo, moves, min_value = args
    found = []
    board = chess.Board()
    for ply, uci in enumerate(moves):
        setup = chess.Move.from_uci(uci)
        if setup not in board.legal_moves:
            break
        before = board.copy()
        them = board.turn                 # the side making the setup move
        us = not them
        board.push(setup)
        if before.is_capture(setup) or board.is_check() or before.is_check():
            continue
        targets = free_targets(board, us, min_value)
        if len(targets) != 1:             # one clear piece to think about
            continue
        target = targets[0]
        # it wasn't already free before their move (then it's not "left hanging" by this move)
        was = before.piece_at(target) if setup.to_square != target else None
        if setup.to_square != target and (was is None or looks_free(before, target, us)):
            continue
        piece = board.piece_at(target)
        just_moved = (setup.to_square == target)
        record = { "source" : source, "ply" : ply, "fen" : before.fen(), "setup" : uci,
                   "target" : chess.square_name(target), "piece" : piece.symbol().upper(),
                   "whiteElo" : white_elo, "blackElo" : black_elo }
        capture = best_capture(board, target)
        if capture is None:
            # attacked and undefended, but the only attacker is pinned to its king
            record.update(kind="decoy", trap="pinned_to_king", answer=None, capture=None, **pin_of(board, target, us))
            found.append(record)
            continue
        record["capture"] = capture.uci()
        e0, _ = analyse(before, us)                  # before their move, for us
        eb, pv_best = analyse(board, us)             # our best now
        after = board.copy(); after.push(capture)
        ec, pv_after = analyse(after, us)            # if we take
        gain = ec - e0
        record.update(evalBefore=e0, evalBest=eb, evalTake=ec)
        if ec >= eb - 50 and gain >= VALUE[piece.piece_type] * 60 and ec > -MATE + 50:
            record.update(kind="works", answer=capture.uci(),
                          how="just_moved" if just_moved else "uncovered", long=is_long(board, capture))
            found.append(record)
        elif ec <= e0 - 100 and ec <= eb - 150:
            record.update(kind="decoy", answer=pv_best[0].uci() if pv_best else None,
                          trap=trap_kind(board, capture, target, pv_after, ec),
                          how="just_moved" if just_moved else "uncovered",
                          punish=[capture.uci()] + [m.uci() for m in pv_after[:PUNISH_PLIES]])
            found.append(record)
    return found

# ---------------------------------------------------------------- difficulty

def rating(r):
    """A made-up rating, about 400 to 1000, for the Puzzles range options."""
    base = { chess.QUEEN : 400, chess.ROOK : 450, chess.BISHOP : 500, chess.KNIGHT : 500, chess.PAWN : 600 }
    kind = { "Q" : chess.QUEEN, "R" : chess.ROOK, "B" : chess.BISHOP, "N" : chess.KNIGHT, "P" : chess.PAWN }[r["piece"]]
    value = base[kind]
    if r["kind"] == "works":
        value += 150 if r["how"] == "uncovered" else 0
        value += 150 if r.get("long") else 0
    else:
        value += 250 + { "pinned_to_king" : 0, "hidden_defender" : 50, "mating_trap" : 150, "fork" : 100,
                         "pinned_capturer" : 100, "overloaded" : 150, "discovered_attack" : 150,
                         "trapped_capturer" : 200, "ignores_threat" : 100, "other" : 200 }.get(r["trap"], 150)
    return value

def bucket(r):
    return ("works_" + r["how"]) if r["kind"] == "works" else ("decoy_" + r["trap"])

# ---------------------------------------------------------------- main

def batches(games, size, min_value):
    batch = []
    for g in games:
        batch.append(g + (min_value,))
        if len(batch) == size:
            yield batch
            batch = []
    if batch:
        yield batch

def run_batch(batch):
    out = []
    for args in batch:
        out.extend(find_in_game(args))
    return out, len(batch)

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("pgn", nargs="*", help=".pgn or .pgn.zst files")
    ap.add_argument("--json-games", nargs="*", default=[], help="the app's move_games/*.json, for a test")
    ap.add_argument("--out", default="learning", help="folder for the output")
    ap.add_argument("--stockfish", default="stockfish", help="path to Stockfish")
    ap.add_argument("--depth", type=int, default=12)
    ap.add_argument("--workers", type=int, default=max(1, (os.cpu_count() or 2) - 1))
    ap.add_argument("--target-works", type=int, default=100000)
    ap.add_argument("--target-decoys", type=int, default=100000)
    ap.add_argument("--min-value", type=int, default=3, help="smallest piece to count: 3 = knight, 1 = pawns too")
    ap.add_argument("--max-elo", type=int, default=0, help="skip games with a player rated above this")
    ap.add_argument("--min-elo", type=int, default=0)
    ap.add_argument("--max-games", type=int, default=0)
    a = ap.parse_args()

    os.makedirs(a.out, exist_ok=True)
    seen, counts = set(), {}
    for path in glob.glob(os.path.join(a.out, "*.jsonl")):          # a restart: keep what's there
        for line in open(path):
            r = json.loads(line)
            seen.add(r["fen"] + r["setup"])
            counts[bucket(r)] = counts.get(bucket(r), 0) + 1
    files = {}
    def total(kind):
        return sum(n for b, n in counts.items() if b.startswith(kind))

    games = json_games(a.json_games) if a.json_games else pgn_games(a.pgn, a.max_elo, a.min_elo)
    if a.max_games:
        games = (g for i, g in enumerate(games) if i < a.max_games)
    started, read = time.time(), 0
    with Pool(a.workers, initializer=start_engine, initargs=(a.stockfish, a.depth)) as pool:
        for found, n in pool.imap_unordered(run_batch, batches(games, 20, a.min_value)):
            read += n
            for r in found:
                key = r["fen"] + r["setup"]
                if key in seen:
                    continue
                full = total("works") >= a.target_works if r["kind"] == "works" else total("decoy") >= a.target_decoys
                if full:
                    continue
                seen.add(key)
                r["rating"] = rating(r)
                b = bucket(r)
                if b not in files:
                    files[b] = open(os.path.join(a.out, b + ".jsonl"), "a")
                files[b].write(json.dumps(r) + "\n")
                counts[b] = counts.get(b, 0) + 1
            if read % 1000 < 20:
                rate = read / max(1, time.time() - started)
                print(f"{read} games ({rate:.0f}/s): works {total('works')}, decoys {total('decoy')}", file=sys.stderr, flush=True)
            if total("works") >= a.target_works and total("decoy") >= a.target_decoys:
                pool.terminate()
                break
    for f in files.values():
        f.close()
    summary = { "games" : read, "seconds" : round(time.time() - started), "buckets" : dict(sorted(counts.items())) }
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w"), indent=2)
    print(json.dumps(summary, indent=2))

if __name__ == "__main__":
    main()
