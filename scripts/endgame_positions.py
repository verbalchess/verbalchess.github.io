#!/usr/bin/env python3
"""
Endgame Trainer positions: real endgames from real games, rated by how exact you must be.

Design: https://claude.ai/artifact/MSvw7Ef3Kb1k1UDqKnrmdu

For each game (rapid and classical, both players in the same rating band) it finds the first
SETTLED endgame position: 6 or fewer pieces besides kings and pawns on the board (Lichess's
rule), with the material unchanged for the next two plies, so a half-finished exchange is
not taken. The side to move is the player. Then:

  task         "win" if the player is winning, "hold" if the position is a draw for them;
               positions where they are lost, or Stockfish isn't sure, are left out
  exactness    how many moves keep the result at each of the player's first 3 turns along
               the best line, e.g. [5, 1, 1] (Henry's "5-1-1": harder than 5-3-3)
  keep         those moves, in UCI, so the app can judge the player's moves on the line
  line         the best line from the position, in UCI
  success      whether the player in the game actually won (win) or didn't lose (hold)
  walk         tablebase positions only: the keeping-move count at every player turn along the
               whole best line, to mate, promotion or capture (walk_end), with dtz (moves to
               the next pawn move or capture), only (turns with one move) and narrow (two or
               fewer). For wins, track: the moves within 2 of the quickest win (DTZ) at each
               turn, and track_narrow. Long but easy has few narrow turns; KBN-K, where
               almost no move loses the win but most lose ground, shows up in track.

Positions where every move keeps the result at every turn are dropped (nothing to learn),
but kept in dropped.jsonl so the human results by signature and band count them too.

Who judges:
  6 men or fewer (kings and pawns included): the Syzygy tablebases directly, exactly
  7 men or more: Stockfish (with the tablebases loaded, if it can), MultiPV 5, or every move
      when all 5 keep the result (so keep has them all), WDL output:
      win  = win chance of 80% or more (--win), hold = loss chance under 20% (--loss)

Usage on hp (8 cores):
  python3 endgame_positions.py lichess_db_standard_rated_2026-11.pgn.zst --out endgames \\
      --syzygy ~/syzygy/3-4-5-wdl:~/syzygy/3-4-5-dtz:~/syzygy/6-wdl:~/syzygy/6-dtz \\
      --workers 8 --per-bucket 3000
  python3 endgame_positions.py --json-games ../public/move_games/*.json --out sample \\
      --stockfish "node ../public/stockfish/stockfish-19-lite-single.js" --max-games 3000

  python3 endgame_positions.py --rejudge ~/endgames --out ~/endgames2 --syzygy ... --workers 15
      judges an earlier run's positions again (complete lists, lines that make progress)

Needs: pip3 install chess zstandard   and Stockfish.
Output in --out: <family>_<band>.jsonl (one position a line), dropped.jsonl, summary.json.
It stops when every family/band bucket has --per-bucket positions, at --target positions in
all, or when the input ends. It can be stopped and started again: positions already in
--out are read back and skipped.
"""

import argparse, glob, io, json, os, re, shlex, sys, time
from multiprocessing import Pool

import chess, chess.engine, chess.syzygy

MAX_PIECES = 6          # pieces besides kings and pawns, both sides (Lichess's endgame rule)
TB_MEN = 6              # positions with this many men or fewer go to the tablebases
TURNS = 3               # the player's turns counted for exactness
MULTIPV = 5
LINE_PLIES = 12

BANDS = [("novice", None, 1199), ("beginner", 1200, 1399), ("intermediate", 1400, 1599),
         ("advanced", 1600, 1799), ("expert", 1800, 1999), ("master", 2000, None)]
FAMILIES = ["pawn", "rook", "minor", "queen", "mixed", "complex"]
LETTERS = "KQRBNP"
TYPES = {"K" : chess.KING, "Q" : chess.QUEEN, "R" : chess.ROOK, "B" : chess.BISHOP,
         "N" : chess.KNIGHT, "P" : chess.PAWN}

# ---------------------------------------------------------------- reading games

def open_text(path):
    if path.endswith(".zst"):
        import zstandard
        stream = zstandard.ZstdDecompressor().stream_reader(open(path, "rb"))
        return io.TextIOWrapper(stream, encoding="utf-8", errors="replace")
    return open(path, encoding="utf-8", errors="replace")

HEADER = re.compile(r'^\[(\w+)\s+"(.*)"\]\s*$')
COMMENT = re.compile(r"\{[^}]*\}|\([^)]*\)|\$\d+")
MOVE_NUMBER = re.compile(r"^\d+\.+$")
RESULTS = {"1-0", "0-1", "1/2-1/2", "*"}

def raw_pgn_games(paths):
    """(headers, movetext) for each game, without parsing the moves (that comes later,
    only for games that pass the filter: much faster than chess.pgn.read_game)."""
    for path in paths:
        with open_text(path) as f:
            headers, moves = {}, []
            for line in f:
                line = line.strip()
                if not line:
                    if moves:
                        yield headers, " ".join(moves)
                        headers, moves = {}, []
                    continue
                m = HEADER.match(line)
                if m:
                    if moves:                       # a game with no blank line after it
                        yield headers, " ".join(moves)
                        headers, moves = {}, []
                    headers[m.group(1)] = m.group(2)
                else:
                    moves.append(line)
            if moves:
                yield headers, " ".join(moves)

def san_tokens(movetext):
    for token in COMMENT.sub(" ", movetext).split():
        if MOVE_NUMBER.match(token) or token in RESULTS:
            continue
        token = re.sub(r"^\d+\.+", "", token).rstrip("!?")
        if token:
            yield token

def elo(headers, key):
    try:
        return int(headers.get(key, ""))
    except ValueError:
        return None

def band_of(rating):
    if rating is None:
        return None
    for name, low, high in BANDS:
        if (low is None or rating >= low) and (high is None or rating <= high):
            return name
    return None

def speed_of(headers):
    event = headers.get("Event", "").lower()
    for speed in ("ultrabullet", "bullet", "blitz", "rapid", "classical", "correspondence"):
        if speed in event:
            return speed
    return None

def pgn_games(paths, speeds):
    """(source, white elo, black elo, result, san tokens) for the games that pass the filter:
    standard chess from the start, a speed in speeds, both players in the same band."""
    for headers, movetext in raw_pgn_games(paths):
        if headers.get("Variant", "Standard") not in ("Standard", "") or "FEN" in headers:
            continue
        if speed_of(headers) not in speeds:
            continue
        we, be = elo(headers, "WhiteElo"), elo(headers, "BlackElo")
        if band_of(we) is None or band_of(we) != band_of(be):
            continue
        result = headers.get("Result", "*")
        if result not in ("1-0", "0-1", "1/2-1/2"):
            continue
        yield (headers.get("Site", ""), we, be, result, movetext)

def json_games(paths):
    """The app's own games (public/move_games/*.json), for testing: no ratings or results."""
    for path in paths:
        for i, sans in enumerate(json.load(open(path)).get("games", [])):
            yield (os.path.basename(path) + "#" + str(i), None, None, "*", sans)

# ---------------------------------------------------------------- finding the endgame

def pieces(board):
    """Pieces besides kings and pawns, both sides."""
    return sum(len(board.pieces(t, c)) for t in (chess.QUEEN, chess.ROOK, chess.BISHOP, chess.KNIGHT)
               for c in (chess.WHITE, chess.BLACK))

def material(board):
    return tuple(len(board.pieces(t, c)) for t in chess.PIECE_TYPES for c in chess.COLORS)

def find_settled(movetext):
    """[(board, ply, the next position)] at each SETTLED endgame stage: the first position of
    each new material with 6 or fewer pieces besides kings and pawns, where the material
    doesn't change in the two plies after it. The first stage is usually 5 or 6 pieces; the
    later ones, after more trades, are the rook, minor-piece and pawn endings."""
    board, history = chess.Board(), []
    try:
        for san in san_tokens(movetext):
            board.push_san(san)
            history.append(board.copy(stack=False))
    except ValueError:
        pass
    stages, done = [], set()
    for i, b in enumerate(history):
        if pieces(b) <= MAX_PIECES and not b.is_game_over() and i + 2 < len(history):
            m = material(b)
            if m not in done and material(history[i + 2]) == m:
                done.add(m)
                stages.append((b, i + 1, history[i + 1]))   # the next one, if this one is lost
    return stages

def side_text(board, color):
    return "".join(L * len(board.pieces(TYPES[L], color)) for L in LETTERS)

def signature(board):
    """Material, the player (side to move) first: KRPP-KRP."""
    return side_text(board, board.turn) + "-" + side_text(board, not board.turn)

def family(board):
    kinds = set()
    for t, name in ((chess.QUEEN, "queen"), (chess.ROOK, "rook"),
                    (chess.BISHOP, "minor"), (chess.KNIGHT, "minor")):
        if board.pieces(t, chess.WHITE) or board.pieces(t, chess.BLACK):
            kinds.add(name)
    if pieces(board) >= 5:
        return "complex"
    if not kinds:
        return "pawn"
    return kinds.pop() if len(kinds) == 1 else "mixed"

# ---------------------------------------------------------------- judging (in the workers)

ENGINE, TB, LIMIT, WIN, LOSS = None, None, None, 0.8, 0.2

def start_worker(command, syzygy, nodes, win, loss, hash_mb):
    global ENGINE, TB, LIMIT, WIN, LOSS
    ENGINE = chess.engine.SimpleEngine.popen_uci(shlex.split(command))
    options = {"Threads" : 1, "Hash" : hash_mb, "UCI_ShowWDL" : True}
    syzygy = ":".join(os.path.expanduser(d) for d in syzygy.split(":") if d)   # ~ after a ":"
    if syzygy and "SyzygyPath" in ENGINE.options:
        options["SyzygyPath"] = syzygy
    ENGINE.configure({k : v for k, v in options.items() if k in ENGINE.options})
    if syzygy:                                   # one folder, or several separated by ":"
        folders = [d for d in syzygy.split(":") if d]
        TB = chess.syzygy.open_tablebase(folders[0])
        for folder in folders[1:]:
            TB.add_directory(folder)
    LIMIT, WIN, LOSS = chess.engine.Limit(nodes=nodes), win, loss

def men(board):
    return chess.popcount(board.occupied)

def tb_ok(board):
    """The tablebases can judge it: few enough men, and the table is on disk."""
    if TB is None or men(board) > TB_MEN or board.castling_rights:
        return False
    try:
        TB.probe_wdl(board)
        return True
    except (KeyError, chess.syzygy.MissingTableError):
        return False

def keeps_tb(child, task):
    """The player just moved into child; does it keep the result? (child is the opponent's
    to move; wdl 2 win, 1 cursed win (a draw by the 50-move rule), 0 draw, -1, -2 loss)."""
    wdl = TB.probe_wdl(child)
    return wdl == -2 if task == "win" else wdl <= 1

def class_tb(board):
    wdl = TB.probe_wdl(board)
    return "win" if wdl == 2 else ("hold" if wdl >= -1 else None)

def wdl_class(pov_wdl):
    """'win', 'hold' or None, from Stockfish's expected outcome for the side to move."""
    w = pov_wdl.relative
    total = w.wins + w.draws + w.losses
    if total == 0:
        return None
    if w.wins / total >= WIN:
        return "win"
    if w.losses / total < LOSS:
        return "hold"
    return None

def keeps_sf(pov_wdl, task):
    w = pov_wdl.relative
    total = (w.wins + w.draws + w.losses) or 1
    return w.wins / total >= WIN if task == "win" else w.losses / total < LOSS

def dtz_after(board, move):
    """How many plies from here to the next pawn move or capture, when move is played. A pawn
    move or capture is itself that: 1. (After it the count starts again for the next one, so
    the count after the move can't be compared with the others': that made the line of a won
    pawn ending shuffle the king and never push.)"""
    if board.is_zeroing(move):
        return 1
    board.push(move)
    try:
        return abs(TB.probe_dtz(board)) + 1
    finally:
        board.pop()

def tb_best(board, task_for_mover, keepers=None):
    """The player's (or the defender's) best move by the tablebases: the shortest win, the
    longest resistance. Uses DTZ when the tables are there, else the first keeper."""
    moves = keepers if keepers else list(board.legal_moves)
    def score(move):
        board.push(move)
        try:
            wdl, mate = TB.probe_wdl(board), board.is_checkmate()
        finally:
            board.pop()
        try:
            dtz = 0 if mate else dtz_after(board, move)
        except (KeyError, chess.syzygy.MissingTableError):
            dtz = 0
        # lower is better for the side that moved: the opponent's wdl, then (when the mover
        # wins) the quickest zeroing, (when it loses) the slowest
        return (wdl, -dtz if wdl > 0 else dtz)             # losing: slowest; winning: quickest
    return min(moves, key=score)

def all_moves(board):
    """Every legal move, with as many nodes a move as multipv's five get."""
    n = board.legal_moves.count()
    return ENGINE.analyse(board, chess.engine.Limit(nodes=LIMIT.nodes * n // MULTIPV), multipv=n)

def multipv(board):
    return ENGINE.analyse(board, LIMIT, multipv=min(MULTIPV, board.legal_moves.count()))

def judge_turn(board, task, infos=None):
    """(moves that keep the result, the best move, Stockfish's best line or []) at one of the
    player's turns. infos: a MultiPV search of this position already done."""
    if tb_ok(board):
        keepers = []
        for move in board.legal_moves:
            board.push(move)
            try:
                if keeps_tb(board, task):
                    keepers.append(move)
            finally:
                board.pop()
        return keepers, (tb_best(board, task, keepers) if keepers else None), [], "tb"
    infos = infos or multipv(board)
    def keeping(found):    # (an upper bound, from a search cut short, only says "no better than this")
        return [i["pv"][0] for i in found if i.get("pv") and "wdl" in i and not i.get("upperbound")
                and keeps_sf(i["wdl"], task)]
    keepers = keeping(infos)
    pv = infos[0].get("pv", []) if infos else []
    if len(keepers) == MULTIPV < board.legal_moves.count():    # there may be more: look at them all
        keepers += [m for m in keeping(all_moves(board)) if m not in keepers]
    return keepers, (pv[0] if pv else None), pv, "sf"

WALK_PLIES = 160

def tb_walk(board, task):
    """For tablebase positions: walk the best line to its end and count, at every one of the
    player's turns, how many moves keep the result. The end: mate, a draw on the board, or
    the material changing (a promotion or capture: the job is done or the ending changes),
    or 160 plies. A long line where almost every move works (KP-K, kings far from the pawn)
    gets few narrow turns. But in KBN-K almost no move throws the win away: its difficulty is
    technique, so for wins it also counts the moves that stay ON TRACK, within 2 of the
    quickest win by DTZ. Returns (counts, track counts, plies, how it ended)."""
    b, counts, track, start = board.copy(), [], [], material(board)
    for ply in range(WALK_PLIES):
        if b.is_checkmate():
            return counts, track, ply, "mate"
        if b.is_game_over(claim_draw=True):
            return counts, track, ply, "draw"
        if ply and material(b) != start:
            return counts, track, ply, "converted"
        if not tb_ok(b):
            return counts, track, ply, "left tables"
        if b.turn == board.turn:                  # the player's turn
            keepers = []
            for move in b.legal_moves:
                b.push(move)
                try:
                    if keeps_tb(b, task):
                        keepers.append(move)
                finally:
                    b.pop()
            if not keepers:
                return counts, track, ply, "lost the result"
            counts.append(len(keepers))
            if task == "win":
                track.append(on_track(b, keepers))
            b.push(tb_best(b, task, keepers))
        else:
            b.push(tb_best(b, None))
    return counts, track, WALK_PLIES, "cap"

def on_track(board, keepers, slack=2):
    """How many of the winning moves are within slack moves of the quickest, by DTZ."""
    dtz = {}
    for move in keepers:
        try:
            dtz[move] = dtz_after(board, move)
        except (KeyError, chess.syzygy.MissingTableError):
            return len(keepers)                   # no DTZ table: can't tell
    best = min(dtz.values())
    return sum(1 for d in dtz.values() if d <= best + slack)

def next_move(board, pv):
    """The next move of the line: the tablebases when small enough, else Stockfish's line
    (searching again only when the line has run out)."""
    if tb_ok(board):
        return tb_best(board, None), []
    if pv and pv[0] in board.legal_moves:
        return pv[0], pv[1:]
    info = ENGINE.analyse(board, LIMIT)
    pv = info.get("pv", [])
    return (pv[0], pv[1:]) if pv else (None, [])

def classify(board):
    """(task, judge, a MultiPV search of it or None)."""
    if tb_ok(board):
        return class_tb(board), "tb", None
    infos = multipv(board)
    task = wdl_class(infos[0]["wdl"]) if infos and "wdl" in infos[0] else None
    return task, "sf", infos

def describe(board, extra):
    """The fields that depend on who is to move."""
    white = board.turn == chess.WHITE
    mover = "1-0" if white else "0-1"
    result = extra["result"]
    elo = extra["white_elo"] if white else extra["black_elo"]
    return {"signature" : signature(board), "family" : family(board), "pieces" : pieces(board),
            "men" : men(board), "band" : band_of(elo), "elo" : elo,
            "opponent_elo" : extra["black_elo"] if white else extra["white_elo"],
            "source" : extra["source"], "result" : result,
            "won" : result == mover, "lost" : result not in (mover, "1/2-1/2", "*")}

def analyse(job):
    """The worker: task, exactness, keepers and line for one position. When the side to move
    is lost, the game's next position is used instead, so the winner is the player."""
    fens, extra = job
    claim = {"claim" : extra["claim"]}
    try:
        task = None
        for i, fen in enumerate(fens):
            board = chess.Board(fen)
            if board.is_game_over():
                continue
            task, judge, infos = classify(board)
            if task:
                break
        if not task:
            return {"skip" : "lost or unclear", **claim}
        exactness, keep, line, every = [], [], [], True
        b, pv = board.copy(), []
        for turn in range(TURNS):
            if b.is_game_over():
                break
            keepers, best, pv, how = judge_turn(b, task, infos if turn == 0 else None)
            if not keepers or best is None:
                break
            exactness.append(len(keepers))
            legal = b.legal_moves.count()
            # every move keeps it: all of them (tablebases), or Stockfish's five best
            every = every and len(keepers) >= (legal if how == "tb" else min(legal, MULTIPV))
            keep.append([m.uci() for m in keepers])
            b.push(best)
            line.append(best.uci())
            pv = pv[1:]
            if b.is_game_over():
                break
            r, pv = next_move(b, pv)
            if r is None:
                break
            b.push(r)
            line.append(r.uci())
        if not exactness:
            return {"skip" : "no line", **claim}
        while len(line) < LINE_PLIES and not b.is_game_over():   # run the line on a little
            m, pv = next_move(b, pv)
            if m is None:
                break
            b.push(m)
            line.append(m.uci())
        walk = {}
        if judge == "tb":
            counts, track, plies, end = tb_walk(board, task)
            try:
                dtz = abs(TB.probe_dtz(board))
            except (KeyError, chess.syzygy.MissingTableError):
                dtz = None
            walk = {"dtz" : dtz, "walk" : counts, "walk_plies" : plies, "walk_end" : end,
                    "only" : sum(1 for c in counts if c == 1),
                    "narrow" : sum(1 for c in counts if c <= 2)}
            if task == "win":
                walk.update({"track" : track, "track_narrow" : sum(1 for c in track if c <= 2)})
        return {"fen" : board.fen(), "task" : task, "judge" : judge, "exactness" : exactness, **walk,
                "keep" : keep, "line" : line, "every" : every, "ply" : extra["ply"] + i,
                **describe(board, extra), **claim}
    except (chess.engine.EngineError, chess.engine.EngineTerminatedError, KeyError,
            chess.syzygy.MissingTableError) as e:
        return {"skip" : "error " + type(e).__name__, **claim}

# ---------------------------------------------------------------- the main loop

def bucket_name(fam, band):
    return fam + "_" + (band or "all")

def read_back(out):
    seen, counts = set(), {}
    for path in glob.glob(os.path.join(out, "*.jsonl")):
        name = os.path.basename(path)[:-6]
        with open(path) as f:
            for line in f:
                try:
                    r = json.loads(line)
                except ValueError:
                    continue
                seen.add(epd_key(r["fen"]))
                if name != "dropped":
                    counts[name] = counts.get(name, 0) + 1
    return seen, counts

def epd_key(fen):
    return " ".join(fen.split()[:4])

def jobs(games, seen, counts, a, stats):
    """The positions to judge, one per endgame stage of each game, skipping repeats and
    full buckets."""
    for n, (source, we, be, result, movetext) in enumerate(games):
        if a.max_games and n >= a.max_games:
            return
        stats["games"] += 1
        for board, ply, following in find_settled(movetext):
            stats["endgames"] += 1
            job = make_job(board, ply, following, we, be, source, result, seen, counts, a, stats)
            if job:
                yield job

def make_job(board, ply, following, we, be, source, result, seen, counts, a, stats):
    """The job for one position, or None when it's a repeat or its bucket is full."""
    key = epd_key(board.fen())
    if key in seen:
        stats["repeats"] += 1
        return None
    band = band_of(we if board.turn == chess.WHITE else be)
    claim = bucket_name(family(board), band)
    if a.per_bucket and counts.get(claim, 0) >= a.per_bucket:
        stats["bucket full"] += 1
        return None
    seen.add(key)
    counts[claim] = counts.get(claim, 0) + 1          # claimed until the result is back
    fens = [board.fen()] + ([following.fen()] if following else [])
    return (fens, {"claim" : claim, "white_elo" : we, "black_elo" : be,
                   "source" : source, "ply" : ply, "result" : result})

def rejudge_jobs(folder, seen, passed):
    """--rejudge: the positions of an earlier run, judged again. Only the ones that need it:
    tablebase wins (their line could wander), and Stockfish's with a list of five (there may
    be more). The others go to passed(name, record) as they are."""
    for path in sorted(glob.glob(os.path.join(folder, "*.jsonl"))):
        name = os.path.basename(path)[:-6]
        if name == "dropped":
            continue
        with open(path) as f:
            for line in f:
                try:
                    r = json.loads(line)
                except ValueError:
                    continue
                key = epd_key(r["fen"])
                if key in seen:
                    continue
                seen.add(key)
                if not (r["task"] == "win" if r["judge"] == "tb" else any(len(k) == MULTIPV for k in r["keep"])):
                    passed(name, r)
                    continue
                white = r["fen"].split()[1] == "w"
                yield ([r["fen"]], {"claim" : name, "source" : r["source"], "ply" : r["ply"], "result" : r["result"],
                                    "white_elo" : r["elo"] if white else r["opponent_elo"],
                                    "black_elo" : r["opponent_elo"] if white else r["elo"]})

def all_full(counts, a, bands):
    if not a.per_bucket:
        return False
    return all(counts.get(bucket_name(f, b), 0) >= a.per_bucket for f in FAMILIES for b in bands)

def main():
    ap = argparse.ArgumentParser(description="Endgame Trainer positions from real games")
    ap.add_argument("pgn", nargs="*", help=".pgn or .pgn.zst files (Lichess database)")
    ap.add_argument("--json-games", nargs="*", default=[], help="the app's move_games/*.json, for testing")
    ap.add_argument("--rejudge", default="", help="judge an earlier run's --out again, into a new --out")
    ap.add_argument("--out", required=True)
    ap.add_argument("--stockfish", default="stockfish", help='command, e.g. "stockfish" or "node sf.js"')
    ap.add_argument("--syzygy", default="", help="folder(s) of Syzygy tables, colon separated")
    ap.add_argument("--workers", type=int, default=8)
    ap.add_argument("--nodes", type=int, default=1000000, help="Stockfish nodes a search")
    ap.add_argument("--hash", type=int, default=64, help="Stockfish hash a worker, MB")
    ap.add_argument("--win", type=float, default=0.8, help="win chance that counts as winning")
    ap.add_argument("--loss", type=float, default=0.2, help="loss chance under which it's held")
    ap.add_argument("--speeds", default="rapid,classical")
    ap.add_argument("--per-bucket", type=int, default=3000, help="positions a family and band (0: no cap)")
    ap.add_argument("--target", type=int, default=0, help="stop after this many positions in all")
    ap.add_argument("--max-games", type=int, default=0)
    a = ap.parse_args()

    os.makedirs(a.out, exist_ok=True)
    seen, counts = read_back(a.out)
    done_before = sum(counts.values())
    if a.json_games:
        files = [p for g in a.json_games for p in glob.glob(g)]
        games, bands = json_games(files), [None]
    else:
        games, bands = pgn_games(a.pgn, set(a.speeds.split(","))), [b[0] for b in BANDS]
    stats = {"games" : 0, "endgames" : 0, "repeats" : 0, "bucket full" : 0,
             "kept" : 0, "dropped" : 0, "skipped" : {}, "by judge" : {"tb" : 0, "sf" : 0}}
    files, started, written = {}, time.time(), 0

    def out_file(name):
        if name not in files:
            files[name] = open(os.path.join(a.out, name + ".jsonl"), "a")
        return files[name]

    def passed(name, r):
        out_file(name).write(json.dumps(r) + "\n")
        stats["kept as they were"] = stats.get("kept as they were", 0) + 1

    print(f"{done_before} positions already in {a.out}; starting", flush=True)
    import queue
    results = queue.Queue()
    if a.rejudge:
        a.per_bucket = a.target = 0
        feed = rejudge_jobs(os.path.expanduser(a.rejudge), seen, passed)
    else:
        feed = jobs(games, seen, counts, a, stats)
    pending, finished = 0, False
    with Pool(a.workers, initializer=start_worker,
              initargs=(a.stockfish, a.syzygy, a.nodes, a.win, a.loss, a.hash)) as pool:
        while True:
            # keep a few jobs a worker queued, no more: the reader stays just ahead of the
            # engines, so bucket caps and restarts stay accurate
            while not finished and pending < a.workers * 3:
                job = next(feed, None)
                if job is None:
                    finished = True
                    break
                pool.apply_async(analyse, (job,), callback=results.put,
                                 error_callback=lambda e: results.put({"error" : repr(e)}))
                pending += 1
            if pending == 0:
                break
            r = results.get()
            pending -= 1
            if "error" in r:
                print("worker error:", r["error"], file=sys.stderr, flush=True)
                continue
            claim = r.pop("claim")
            counts[claim] = counts.get(claim, 0) - 1                            # unclaim
            if "skip" in r:
                stats["skipped"][r["skip"]] = stats["skipped"].get(r["skip"], 0) + 1
                continue
            stats["by judge"][r["judge"]] += 1
            r["success"] = r["won"] if r["task"] == "win" else not r["lost"]
            if r.pop("every"):
                out_file("dropped").write(json.dumps(r) + "\n")
                stats["dropped"] += 1
                continue
            name = bucket_name(r["family"], r["band"])
            counts[name] = counts.get(name, 0) + 1
            out_file(name).write(json.dumps(r) + "\n")
            stats["kept"] += 1
            written += 1
            if written % 100 == 0:
                for f in files.values():
                    f.flush()
                rate = written / (time.time() - started)
                print(f"{written} kept, {rate * 86400:.0f}/day, games {stats['games']}, "
                      f"endgames {stats['endgames']}", flush=True)
            if (a.target and done_before + written >= a.target) or all_full(counts, a, bands):
                finished = True                # let the jobs in flight finish, start no more
        pool.terminate()
    for f in files.values():
        f.close()
    summary = {"stats" : stats, "buckets" : dict(sorted(counts.items())),
               "seconds" : round(time.time() - started), "args" : vars(a)}
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w"), indent=1)
    print(json.dumps(stats, indent=1))

if __name__ == "__main__":
    main()
