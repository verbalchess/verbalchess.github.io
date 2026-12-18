#!/usr/bin/env python3
"""
"Is it safe?" positions where the answer is "safe": moves from real games that were fine.

The harvest (harvest_patterns.py) keeps only mistakes, which gives the unsafe answers. This
pass reads the same Lichess month and keeps moves that did NOT lose anything, judged by the
game's own %eval comments. No Stockfish and no Node, so it is much faster than the harvest.

Kinds, by what the moved piece faces on its new square:

  looks_unsafe_defended   attacked, but defended well enough: taking it doesn't pay
  looks_unsafe_poisoned   attacked and not defended, still fine: taking it loses to something
  looks_unsafe_bigger     attacked by a cheaper piece, still fine: there's a deeper reason
  safe                    not attacked at all; an ordinary safe move (a sample, so the mix
                          has plainly safe moves too)

The looks_unsafe kinds are the ones that stop a player answering "not safe" every time.

A move counts as fine when the mover's winning chances (Lichess's scale, -1 to +1) drop by at
most --max-drop (0.05). Only moves from ply 10 on, not checks, with the game still open
(winning chances within +-0.6 before the move), and the position after not game over.

Each record: site, ply, speed, mover, moverElo, opponentElo, fenBefore, move, san, fenAfter,
evalBefore, evalAfter, drop, kind, attackers (squares), defenders (squares), capture (bool),
reply (the opponent's move in the game), replyTook (whether the reply took the moved piece),
and, when it did, takerDrop (how much the taker's winning chances fell with it).

Usage:
  python3 safe_positions.py ~/lichess_db_standard_rated_2020-12.pgn.zst --out ~/safe_2020_12 --workers 15
  python3 safe_positions.py games.pgn --out /tmp/safe --max-games 200

Writes records.jsonl and counts.json (games, skipped, moves and kinds by rating band) to --out.
Progress every 30 s; Ctrl-C stops and keeps what was done. Needs: pip3 install chess zstandard.
"""

import argparse, io, json, os, random, signal, sys, time
from multiprocessing import Pool

import chess, chess.engine, chess.pgn

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harvest_patterns import game_texts, wanted, speed_of, elo, band, winning_chances, cp_of

VALUE = {chess.PAWN: 1, chess.KNIGHT: 3, chess.BISHOP: 3, chess.ROOK: 5, chess.QUEEN: 9, chess.KING: 100}
KINDS = ("looks_unsafe_defended", "looks_unsafe_poisoned", "looks_unsafe_bigger", "safe")

settings = None


def init_worker(options):
    global settings
    signal.signal(signal.SIGINT, signal.SIG_IGN)
    settings = options
    random.seed(options["seed"])


def kind_of(board, move, mover):
    """board is the position after move."""
    to = move.to_square
    piece = board.piece_at(to)
    attackers = board.attackers(not mover, to)
    defenders = board.attackers(mover, to)
    if not attackers:
        return "safe", attackers, defenders
    if min(VALUE[board.piece_at(a).piece_type] for a in attackers) < VALUE[piece.piece_type]:
        return "looks_unsafe_bigger", attackers, defenders
    if defenders:
        return "looks_unsafe_defended", attackers, defenders
    return "looks_unsafe_poisoned", attackers, defenders


def run_game(text):
    counts = {"games": 0, "skipped": {}, "moves": {}, "kinds": {}}
    def skip(why):
        counts["skipped"][why] = counts["skipped"].get(why, 0) + 1
        return [], counts
    game = chess.pgn.read_game(io.StringIO(text))
    if game is None:
        return skip("unreadable")
    h = game.headers
    if h.get("Variant", "Standard") not in ("Standard", "") or "FEN" in h:
        return skip("variant")
    speed = speed_of(h)
    if settings["speed"] and speed != settings["speed"]:
        return skip("speed")
    nodes = list(game.mainline())
    if len(nodes) < 10:
        return skip("short")
    scores = [chess.engine.PovScore(chess.engine.Cp(20), chess.WHITE)]
    board = game.board()
    for node in nodes:
        board.push(node.move)
        s = node.eval()
        if s is None and board.is_checkmate():
            s = chess.engine.PovScore(chess.engine.Mate(0), board.turn)
        if s is None:
            return skip("no_eval")
        scores.append(s)

    white, black = elo(h, "WhiteElo"), elo(h, "BlackElo")
    counts["games"] = 1
    found = {"looks": [], "safe": []}
    board = game.board()
    for i, node in enumerate(nodes):
        mover = board.turn
        mover_elo, opponent_elo = (white, black) if mover == chess.WHITE else (black, white)
        key = str(band(mover_elo))
        counts["moves"][key] = counts["moves"].get(key, 0) + 1
        move = node.move
        before = board.copy(stack=False)
        san = board.san(move)
        capture = board.is_capture(move)
        board.push(move)
        if i + 1 < 10 or board.is_check() or board.is_game_over():
            continue
        wc_before = winning_chances(cp_of(scores[i], mover))
        wc_after = winning_chances(cp_of(scores[i + 1], mover))
        drop = wc_before - wc_after
        if abs(wc_before) > 0.6 or drop > settings["max_drop"]:
            continue
        kind, attackers, defenders = kind_of(board, move, mover)
        reply = nodes[i + 1].move if i + 1 < len(nodes) else None
        took = reply is not None and reply.to_square == move.to_square and board.is_capture(reply)
        r = {"site": h.get("Site", ""), "ply": i + 1, "speed": speed,
             "mover": "w" if mover == chess.WHITE else "b", "moverElo": mover_elo, "opponentElo": opponent_elo,
             "fenBefore": before.fen(), "move": move.uci(), "san": san, "fenAfter": board.fen(),
             "evalBefore": cp_of(scores[i], mover), "evalAfter": cp_of(scores[i + 1], mover),
             "drop": round(drop, 3), "kind": kind,
             "attackers": sorted(chess.square_name(s) for s in attackers),
             "defenders": sorted(chess.square_name(s) for s in defenders),
             "capture": capture, "reply": reply.uci() if reply else None, "replyTook": took}
        if took and i + 2 < len(scores):
            taker = not mover
            r["takerDrop"] = round(winning_chances(cp_of(scores[i + 1], taker))
                                   - winning_chances(cp_of(scores[i + 2], taker)), 3)
        found["safe" if kind == "safe" else "looks"].append(r)

    # a few from each game, so the positions come from many games
    records = random.sample(found["looks"], min(settings["per_game"], len(found["looks"])))
    records += random.sample(found["safe"], min(settings["safe_per_game"], len(found["safe"])))
    for r in records:
        kinds = counts["kinds"].setdefault(r["kind"], {})
        key = str(band(r["moverElo"]))
        kinds[key] = kinds.get(key, 0) + 1
    return records, counts


def run_batch(texts):
    records, total = [], {"games": 0, "skipped": {}, "moves": {}, "kinds": {}}
    for text in texts:
        try:
            r, c = run_game(text)
        except Exception:
            r, c = [], {"games": 0, "skipped": {"error": 1}, "moves": {}, "kinds": {}}
        records.extend(r)
        merge(total, c)
    return records, total


def merge(total, c):
    total["games"] += c["games"]
    for k, n in c["skipped"].items():
        total["skipped"][k] = total["skipped"].get(k, 0) + n
    for k, n in c["moves"].items():
        total["moves"][k] = total["moves"].get(k, 0) + n
    for kind, bands in c["kinds"].items():
        t = total["kinds"].setdefault(kind, {})
        for k, n in bands.items():
            t[k] = t.get(k, 0) + n


def batches(items, size):
    batch = []
    for item in items:
        batch.append(item)
        if len(batch) == size:
            yield batch
            batch = []
    if batch:
        yield batch


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("pgn", nargs="+")
    ap.add_argument("--out", required=True)
    ap.add_argument("--speed", default="rapid", help="bullet, blitz, rapid, classical, or '' for all")
    ap.add_argument("--max-drop", type=float, default=0.05, help="most winning chances a fine move may lose")
    ap.add_argument("--per-game", type=int, default=2, help="looks_unsafe moves kept from one game")
    ap.add_argument("--safe-per-game", type=int, default=1, help="plainly safe moves kept from one game")
    ap.add_argument("--workers", type=int, default=max(1, (os.cpu_count() or 2) - 1))
    ap.add_argument("--batch", type=int, default=50)
    ap.add_argument("--max-games", type=int, default=0, help="stop after this many games used")
    ap.add_argument("--report", type=int, default=30, help="seconds between progress lines")
    ap.add_argument("--seed", type=int, default=1)
    a = ap.parse_args()

    os.makedirs(a.out, exist_ok=True)
    options = {"speed": a.speed or None, "evaluate": 0, "max_drop": a.max_drop,
               "per_game": a.per_game, "safe_per_game": a.safe_per_game, "seed": a.seed}
    total = {"games": 0, "skipped": {}, "moves": {}, "kinds": {}}
    started, kept, last_report = time.time(), 0, time.time()
    out = open(os.path.join(a.out, "records.jsonl"), "w")
    pool = Pool(a.workers, initializer=init_worker, initargs=(options,))
    prefiltered, stopped = {}, ""
    try:
        for records, counts in pool.imap_unordered(run_batch, batches(wanted(game_texts(a.pgn), options, prefiltered), a.batch)):
            for r in records:
                out.write(json.dumps(r) + "\n")
            kept += len(records)
            merge(total, counts)
            if time.time() - last_report >= a.report:
                last_report = time.time()
                elapsed = max(1, time.time() - started)
                read = total["games"] + sum(total["skipped"].values()) + sum(prefiltered.values())
                print(f"{total['games']} games used of {read} read, {kept} moves kept, "
                      f"{total['games'] / elapsed:.1f} used/s, {read / elapsed:.0f} read/s, "
                      f"{round(elapsed / 60)} min", file=sys.stderr, flush=True)
            if a.max_games and total["games"] >= a.max_games:
                break
    except KeyboardInterrupt:
        stopped = " (stopped with Ctrl-C: what was done so far is saved)"
    pool.terminate()
    pool.join()
    out.close()
    for why, n in prefiltered.items():
        total["skipped"][why] = total["skipped"].get(why, 0) + n
    total["kept"] = kept
    total["seconds"] = round(time.time() - started)
    total["settings"] = {k: v for k, v in options.items() if k != "evaluate"}
    with open(os.path.join(a.out, "counts.json"), "w") as f:
        json.dump(total, f, indent=1, sort_keys=True)
    by_kind = {k: sum(v.values()) for k, v in sorted(total["kinds"].items())}
    print(f"done{stopped}: {total['games']} games, {kept} moves kept {by_kind}, {total['seconds']} s, "
          f"skipped {total['skipped']}")


if __name__ == "__main__":
    main()
