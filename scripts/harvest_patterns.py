#!/usr/bin/env python3
"""
The harvest: every mistake in a month of Lichess games, tagged with the patterns
that explain it, and counts of moves by rating, so build_profiles.py can work out
which ratings make each mistake and which miss punishing it. Step 2 of "Verbal
Chess training design".

A mistake is a move that drops the mover's winning chances by --threshold or more,
from the %eval comments in the PGN. Winning chances run from -1 (lost) to +1 (won);
Lichess shows them as 0-100% and calls a 10-point drop an inaccuracy, 20 a mistake
and 30 a blunder, which is 0.2, 0.4 and 0.6 here. The default is 0.4. For each one Stockfish finds the line that punishes it, and
the app's own detectors (src/composables/detectPatterns.js, built on analyzeBoard.js,
through analyze_board.py) read the position before the mistake, after it, and along
the punishing line, so the harvest tags a mistake exactly as the app's game review
will:

  core patterns (what went wrong)
    mate_in_one          the mistake allows mate in one
    back_rank            ... on the back rank, by a rook or queen
    back_rank_combined   a longer mate that ends on a weak back rank (after a
                         deflection, a capture, a check)
    mate_attack          a longer forced mate
    moved_piece_hangs    the piece that moved is lost (or lost in a bad exchange)
    removed_defender     the piece that moved was guarding the piece that is lost
    newly_hanging        another piece is lost that was safe before the move (a
                         line opened, a guard blocked)
    ignored_threat       a piece already attacked before the move is lost
    fork                 the reply attacks two pieces (or gives check and attacks one)
    discovered_attack    the reply uncovers an attack by another piece
    pin                  a pin wins the piece in front (absolute: to the king)
    skewer               a skewer wins the piece behind
    trapped_piece        a piece with no safe square is lost
    overworked_defender  a defender with two jobs, and one of them falls
    defender_captured    the reply takes a defender (often giving up more than it
                         takes), and what it guarded falls
    promotion            a pawn runs through to promote
    attacked_bigger_piece  the reply attacks one piece worth more than the attacker,
                         and it falls
    passed_pawn          a passed pawn is pushed to the 6th or 7th rank
    endgame              no queens and at most one piece each besides pawns:
                         king-and-pawn or simple endgame technique
  The fork, discovered attack, attacked bigger piece, capturing the guard and
  passed pawn are looked for on each of the punisher's first three moves: the
  tactic often comes after a check or a trade.
  modifiers (how)
    long_range           the first winning capture comes from 4 or more squares away
    quiet_reply          the punishment starts with a quiet move (no check, no
                         capture): "set it up" material
    check_first          the punishment starts with a check
  positional             no material or mate in the punishing line: a positional mistake
  other                  material is lost but no core pattern explains it: read
                         samples of these for new patterns

Each mistake is a line of records.jsonl in --out:
  site, ply, speed, mover ("w"/"b"), moverElo, opponentElo,
  fenBefore, move (uci), san, fenAfter, evalBefore, evalAfter (centipawns, the
  mover's view; mates as +-10000), drop (winning chances lost),
  pv (Stockfish's punishing line, uci, the opponent first), score (Stockfish's
  score for the opponent: {"cp": n} or {"mate": n}) and depth, reply (the move the
  opponent actually played), punished (the opponent kept at least half of what
  the mistake gave; null when the game ended there), patterns, details
counts.json in --out: games read, skipped (and why), moves by rating band (100s,
by the mover's rating) and latent weaknesses by band, among them:
  back_rank_weak       the mover's king on an open back rank with no way off it,
                       and an enemy rook or queen already reaches that rank
  own_piece_hanging    the mover has a piece hanging when it's their move
  boxed_in             the mover has a piece that can move but has no safe square

Usage:
  python3 harvest_patterns.py lichess_db_standard_rated_2024-01.pgn.zst --out harvest \\
      --speed rapid --workers 8 --stockfish /usr/local/bin/stockfish
  (--evaluate DEPTH: evaluate games that have no %eval with Stockfish; slow)
  (--max-games N: stop after N games that were used)
  A progress line every 30 seconds (--report). Ctrl-C stops it and keeps what's done.

Changed a detector (in detectPatterns.js)? scripts/retag_patterns.py runs the
detectors again over saved records, in minutes and without Stockfish: no need to
harvest again.

Needs: pip3 install chess zstandard, Stockfish, and Node (for analyzeBoard).
"""

import argparse, io, json, math, os, re, signal, sys, time
from multiprocessing import Pool

import chess, chess.engine, chess.pgn

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from analyze_board import AnalyzeBoard

MATE = 10000
PV_PLIES = 8              # the punishing line kept: enough for a fork or a pin to pay off
SPEEDS = {"bullet": (0, 180), "blitz": (180, 480), "rapid": (480, 1500), "classical": (1500, 10 ** 9)}


# ---------------------------------------------------------------- reading games

def open_text(path):
    if path.endswith(".zst"):
        import zstandard
        stream = zstandard.ZstdDecompressor().stream_reader(open(path, "rb"))
        return io.TextIOWrapper(stream, encoding="utf-8", errors="replace")
    return open(path, encoding="utf-8", errors="replace")


def game_texts(paths):
    """Each game's PGN text, split cheaply here; the workers parse it."""
    for path in paths:
        lines = []
        with open_text(path) as f:
            for line in f:
                if line.startswith("[Event ") and lines:
                    yield "".join(lines)
                    lines = []
                lines.append(line)
        if lines:
            yield "".join(lines)


TIME_CONTROL = re.compile(r'\[TimeControl "([^"]*)"\]')


def quick_skip(text, options):
    """Why a game won't be used, from its raw text, before the costly parse: most
    games in a month aren't the wanted speed or have no %eval. None if it may be used."""
    if "[FEN " in text or ("[Variant " in text and '[Variant "Standard"]' not in text):
        return "variant"
    if options["speed"]:
        m = TIME_CONTROL.search(text)
        if speed_of({"TimeControl": m.group(1) if m else "-"}) != options["speed"]:
            return "speed"
    if not options["evaluate"] and "%eval" not in text:
        return "no_eval"
    return None


def wanted(texts, options, skipped):
    """The games worth sending to the workers; the rest counted in skipped."""
    for text in texts:
        why = quick_skip(text, options)
        if why:
            skipped[why] = skipped.get(why, 0) + 1
        else:
            yield text


def speed_of(headers):
    """bullet / blitz / rapid / classical from TimeControl, as Lichess counts them."""
    tc = headers.get("TimeControl", "-")
    m = re.match(r"(\d+)\+(\d+)", tc)
    if not m:
        return None
    estimate = int(m.group(1)) + 40 * int(m.group(2))
    for speed, (low, high) in SPEEDS.items():
        if low <= estimate < high:
            return speed
    return None


def elo(headers, key):
    try:
        return int(headers.get(key, ""))
    except ValueError:
        return None


def band(rating):
    return None if rating is None else (rating // 100) * 100


# ---------------------------------------------------------------- scores

def winning_chances(cp):
    """Lichess's scale: -1 lost, 0 equal, +1 won."""
    return 2 / (1 + math.exp(-0.00368208 * cp)) - 1


def score_record(score, color):
    """Stockfish's score from color's view, for the record: {"cp": n} or {"mate": n}."""
    pov = score.pov(color)
    return {"mate": pov.mate()} if pov.is_mate() else {"cp": pov.score()}


def score_from_record(saved, color):
    """The PovScore back from score_record's dict (None stays None)."""
    if saved is None:
        return None
    value = chess.engine.Mate(saved["mate"]) if "mate" in saved else chess.engine.Cp(saved["cp"])
    return chess.engine.PovScore(value, color)


def cp_of(score, color):
    """A PovScore as centipawns from color's view, mates as +-MATE."""
    return score.pov(color).score(mate_score=MATE)


# ---------------------------------------------------------------- the worker

engine = analyzer = settings = None


def init_worker(options):
    global engine, analyzer, settings
    signal.signal(signal.SIGINT, signal.SIG_IGN)       # Ctrl-C is the main process's to handle
    settings = options
    engine = chess.engine.SimpleEngine.popen_uci(options["stockfish"])
    analyzer = AnalyzeBoard()


def facts_of(board):
    return analyzer.analyze(board.fen(), threats=False)


def side_key(color):
    return "w" if color == chess.WHITE else "b"



def latent(facts, mover):
    m = side_key(mover)
    side = facts[m]
    return {
        "back_rank_weak": bool(side["king"] and side["king"]["backRankReached"]),
        "own_piece_hanging": bool(side["hanging"]),
        "boxed_in": any(not t["trapped"] for t in side["trapped"]),
    }


def evaluate(board):
    info = engine.analyse(board, chess.engine.Limit(depth=settings["evaluate"]))
    return info["score"]


def run_game(text):
    """(records, counts) for one game's PGN text."""
    counts = {"games": 0, "skipped": {}, "moves": {}, "latent": {}}
    skip = lambda why: (counts["skipped"].__setitem__(why, counts["skipped"].get(why, 0) + 1), ([], counts))[1]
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

    # scores after each move, White's view; scores[0] is the start
    scores = [chess.engine.PovScore(chess.engine.Cp(20), chess.WHITE)]
    board = game.board()
    for node in nodes:
        board.push(node.move)
        s = node.eval()
        if s is None and board.is_checkmate():
            s = chess.engine.PovScore(chess.engine.Mate(0), board.turn)
        if s is None:
            if not settings["evaluate"]:
                return skip("no_eval")
            s = evaluate(board)
        scores.append(s)

    white, black = elo(h, "WhiteElo"), elo(h, "BlackElo")
    records = []
    counts["games"] = 1
    board = game.board()
    for i, node in enumerate(nodes):
        mover = board.turn
        mover_elo, opponent_elo = (white, black) if mover == chess.WHITE else (black, white)
        b = band(mover_elo)
        key = str(b)
        counts["moves"][key] = counts["moves"].get(key, 0) + 1
        before = board.copy(stack=False)
        facts = facts_of(before)
        for name, present in latent(facts, mover).items():
            if present:
                counts["latent"].setdefault(name, {})
                counts["latent"][name][key] = counts["latent"][name].get(key, 0) + 1

        move = node.move
        san = board.san(move)
        board.push(move)
        cp_before = cp_of(scores[i], mover)
        cp_after = cp_of(scores[i + 1], mover)
        wc_before, wc_after = winning_chances(cp_before), winning_chances(cp_after)
        drop = wc_before - wc_after
        if drop < settings["threshold"] or abs(wc_before) > 0.95 or board.is_game_over():
            continue

        info = engine.analyse(board, chess.engine.Limit(depth=settings["depth"]))
        pv = info.get("pv", [])[:PV_PLIES]
        if not pv:
            continue
        score = score_record(info["score"], not mover)
        tags = analyzer.detect(before.fen(), move.uci(), [mv.uci() for mv in pv], score, board.fen())
        patterns, details = tags["patterns"], tags["details"]

        punished = None
        if i + 1 < len(nodes):
            punisher = not mover
            kept = winning_chances(cp_of(scores[i + 2], punisher)) - winning_chances(cp_of(scores[i], punisher))
            punished = kept >= 0.5 * drop
        records.append({
            "site": h.get("Site", ""), "ply": i + 1, "speed": speed,
            "mover": side_key(mover), "moverElo": mover_elo, "opponentElo": opponent_elo,
            "fenBefore": before.fen(), "move": move.uci(), "san": san, "fenAfter": board.fen(),
            "evalBefore": cp_before, "evalAfter": cp_after, "drop": round(drop, 3),
            "pv": [mv.uci() for mv in pv], "score": score, "depth": settings["depth"],
            "reply": nodes[i + 1].move.uci() if i + 1 < len(nodes) else None,
            "punished": punished, "patterns": patterns, "details": details,
        })
    return records, counts


def run_batch(texts):
    records, total = [], {"games": 0, "skipped": {}, "moves": {}, "latent": {}}
    for text in texts:
        try:
            r, c = run_game(text)
        except Exception as e:                  # one odd game shouldn't stop a month's run
            r, c = [], {"games": 0, "skipped": {"error": 1}, "moves": {}, "latent": {}}
            print("game failed:", repr(e)[:200], file=sys.stderr)
        records.extend(r)
        merge(total, c)
    return records, total


def merge(total, c):
    total["games"] += c["games"]
    for k, v in c["skipped"].items():
        total["skipped"][k] = total["skipped"].get(k, 0) + v
    for k, v in c["moves"].items():
        total["moves"][k] = total["moves"].get(k, 0) + v
    for name, bands in c["latent"].items():
        t = total["latent"].setdefault(name, {})
        for k, v in bands.items():
            t[k] = t.get(k, 0) + v


def batches(texts, size):
    batch = []
    for t in texts:
        batch.append(t)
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
    ap.add_argument("--threshold", type=float, default=0.4, help="winning chances lost to count as a mistake (0.4: Lichess's mistake)")
    ap.add_argument("--depth", type=int, default=16, help="Stockfish depth for the punishing line")
    ap.add_argument("--evaluate", type=int, default=0, help="evaluate games without %%eval at this depth")
    ap.add_argument("--stockfish", default="stockfish")
    ap.add_argument("--workers", type=int, default=max(1, (os.cpu_count() or 2) - 1))
    ap.add_argument("--batch", type=int, default=20)
    ap.add_argument("--max-games", type=int, default=0, help="stop after this many games used")
    ap.add_argument("--report", type=int, default=30, help="seconds between progress lines")
    a = ap.parse_args()

    os.makedirs(a.out, exist_ok=True)
    options = {"stockfish": a.stockfish, "depth": a.depth, "evaluate": a.evaluate,
               "speed": a.speed or None, "threshold": a.threshold}
    total = {"games": 0, "skipped": {}, "moves": {}, "latent": {}}
    started, mistakes, last_report = time.time(), 0, time.time()
    out = open(os.path.join(a.out, "records.jsonl"), "w")
    pool = Pool(a.workers, initializer=init_worker, initargs=(options,))
    stopped = ""
    prefiltered = {}             # skipped from the raw text, before the workers (counted by the feeding thread)
    try:
        for records, counts in pool.imap_unordered(run_batch, batches(wanted(game_texts(a.pgn), options, prefiltered), a.batch)):
            for r in records:
                out.write(json.dumps(r) + "\n")
            mistakes += len(records)
            merge(total, counts)
            if time.time() - last_report >= a.report:
                last_report = time.time()
                elapsed = max(1, time.time() - started)
                read = total["games"] + sum(total["skipped"].values()) + sum(prefiltered.values())
                print(f"{total['games']} games used of {read} read, {mistakes} mistakes, "
                      f"{total['games'] / elapsed:.1f} used/s, {read / elapsed:.0f} read/s, "
                      f"{round(elapsed / 60)} min", file=sys.stderr, flush=True)
            if a.max_games and total["games"] >= a.max_games:
                break
    except KeyboardInterrupt:
        stopped = " (stopped with Ctrl-C: what was done so far is saved)"
    pool.terminate()
    pool.join()
    out.close()
    for why, n in dict(prefiltered).items():
        total["skipped"][why] = total["skipped"].get(why, 0) + n
    total["mistakes"] = mistakes
    total["seconds"] = round(time.time() - started)
    total["settings"] = {k: v for k, v in options.items() if k != "stockfish"}
    with open(os.path.join(a.out, "counts.json"), "w") as f:
        json.dump(total, f, indent=1, sort_keys=True)
    print(f"done{stopped}: {total['games']} games, {mistakes} mistakes, {total['seconds']} s, skipped {total['skipped']}")


if __name__ == "__main__":
    main()
