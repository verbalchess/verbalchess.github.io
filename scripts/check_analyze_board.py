#!/usr/bin/env python3
"""Check analyzeBoard against python-chess on real games.

python-chess works out the same facts its own way, and every difference is
listed: legal checks and captures (and their SAN), mates in one, who attacks
each piece, absolute pins, check, each king's escape squares, and the
exchange value on each attacked piece (worked out here by a separate,
simpler search). Run it after any change to src/composables/analyzeBoard.js:

    python3 scripts/check_analyze_board.py                     # public/move_games, 300 games
    python3 scripts/check_analyze_board.py --games 2000 --threats
    python3 scripts/check_analyze_board.py games.pgn.zst --games 5000

Needs: pip3 install chess zstandard, and Node.
"""

import argparse, glob, json, os, sys, time

import chess

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from analyze_board import AnalyzeBoard

VALUE = {chess.PAWN: 1, chess.KNIGHT: 3, chess.BISHOP: 3, chess.ROOK: 5, chess.QUEEN: 9, chess.KING: 100}


def games_from(paths, limit):
    """Lists of SAN moves, from move_games JSON files or PGN (optionally .zst)."""
    count = 0
    for path in paths:
        if path.endswith(".json"):
            for line in json.load(open(path))["games"]:
                yield line.split()
                count += 1
                if count >= limit:
                    return
        else:
            import chess.pgn, io
            if path.endswith(".zst"):
                import zstandard
                f = io.TextIOWrapper(zstandard.ZstdDecompressor().stream_reader(open(path, "rb")), encoding="utf-8")
            else:
                f = open(path, encoding="utf-8")
            while count < limit:
                game = chess.pgn.read_game(f)
                if game is None:
                    break
                board = game.board()
                moves = []
                for move in game.mainline_moves():
                    moves.append(board.san(move))
                    board.push(move)
                yield moves
                count += 1


def see(board, square, side):
    """What `side` wins starting captures on square: a minimax over the least
    valuable attackers each turn (every one of equal value tried), done with
    python-chess's attackers, which see x-rays once the front piece is gone.
    Pins are ignored, as in analyzeBoard."""
    target = board.piece_at(square)
    if target is None or target.color == side:
        return 0

    def best(b, mover, on_square_value):
        # mover may capture on square, worth on_square_value, or stop (0)
        attackers = list(b.attackers(mover, square))
        if not attackers:
            return 0
        least = min(VALUE[b.piece_at(s).piece_type] for s in attackers)
        result = 0
        for frm in attackers:
            if VALUE[b.piece_at(frm).piece_type] != least:
                continue
            if least == VALUE[chess.KING] and b.attackers(not mover, square):
                continue
            after = b.copy(stack=False)
            piece = after.remove_piece_at(frm)
            after.set_piece_at(square, piece)
            result = max(result, on_square_value - best(after, not mover, least))
        return result

    return best(board, side, VALUE[target.piece_type])


def escape_squares(board, color):
    k = board.king(color)
    if k is None:
        return set()
    without = board.copy(stack=False)
    without.remove_piece_at(k)
    found = set()
    for t in chess.SquareSet(chess.BB_KING_ATTACKS[k]):
        p = board.piece_at(t)
        if p is not None and p.color == color:
            continue
        if not without.attackers(not color, t):
            found.add(chess.square_name(t))
    return found


def forcing(board):
    checks, captures, mates = set(), set(), set()
    for move in board.legal_moves:
        s = board.san(move)
        if board.gives_check(move):
            checks.add(s)
        if board.is_capture(move):
            captures.add(s)
        board.push(move)
        if board.is_checkmate():
            mates.add(s)
        board.pop()
    return checks, captures, mates


def compare(board, facts, problems, threats):
    fen = board.fen()

    def problem(what, ours, theirs):
        problems.append({"fen": fen, "what": what, "analyzeBoard": ours, "python-chess": theirs})

    # attackers of each piece
    by_square = {p["square"]: p for p in facts["pieces"]}
    for sq, piece in board.piece_map().items():
        name = chess.square_name(sq)
        mine = by_square.get(name)
        if mine is None:
            problem("piece missing " + name, None, piece.symbol())
            continue
        theirs = sorted(chess.square_name(s) for s in board.attackers(not piece.color, sq))
        if sorted(mine["attackers"]) != theirs:
            problem("attackers of " + name, sorted(mine["attackers"]), theirs)
        defenders = sorted(chess.square_name(s) for s in board.attackers(piece.color, sq))
        if sorted(mine["defenders"]) != defenders:
            problem("defenders of " + name, sorted(mine["defenders"]), defenders)
        if piece.piece_type != chess.KING:
            value = see(board, sq, not piece.color)
            if mine["loses"] != value:
                problem("exchange on " + name, mine["loses"], value)

    # absolute pins
    ours = sorted(p["front"] for p in facts["pins"] if p["absolute"])
    theirs = sorted(chess.square_name(s) for s, p in board.piece_map().items()
                    if p.piece_type != chess.KING and board.is_pinned(p.color, s))
    if ours != theirs:
        problem("absolute pins", ours, theirs)

    for color, key in ((chess.WHITE, "w"), (chess.BLACK, "b")):
        king = facts[key]["king"]
        if sorted(king["escapeSquares"]) != sorted(escape_squares(board, color)):
            problem(key + " escape squares", sorted(king["escapeSquares"]), sorted(escape_squares(board, color)))
        in_check = board.is_attacked_by(not color, board.king(color))
        if king["inCheck"] != in_check:
            problem(key + " in check", king["inCheck"], in_check)

        # checks, captures, mates for each side (the side not to move by a pass)
        b = board.copy(stack=False)
        if b.turn != color:
            if b.is_check():
                if facts[key]["forcing"] is not None:
                    problem(key + " forcing should be null (other side in check)", "facts", None)
                continue
            b.push(chess.Move.null())
            b.ep_square = None
        f = facts[key]["forcing"]
        checks, captures, mates = forcing(b)
        if set(m["san"] for m in f["checks"]) != checks:
            problem(key + " checks", sorted(m["san"] for m in f["checks"]), sorted(checks))
        if set(m["san"] for m in f["captures"]) != captures:
            problem(key + " captures", sorted(m["san"] for m in f["captures"]), sorted(captures))
        if set(f["mateInOne"]) != mates:
            problem(key + " mate in one", sorted(f["mateInOne"]), sorted(mates))
        if threats:
            for t in f["threats"]:
                move = b.parse_san(t["san"])
                if b.gives_check(move) or b.is_capture(move):
                    problem(key + " threat is not quiet", t["san"], "check or capture")


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    ap = argparse.ArgumentParser()
    ap.add_argument("files", nargs="*")
    ap.add_argument("--games", type=int, default=300)
    ap.add_argument("--threats", action="store_true", help="also run the threat search (slower)")
    ap.add_argument("--show", type=int, default=15, help="differences to print")
    a = ap.parse_args()
    files = a.files or sorted(glob.glob(os.path.join(here, "..", "public", "move_games", "*.json")))

    problems, positions, started = [], 0, time.time()
    with AnalyzeBoard() as analyzer:
        for moves in games_from(files, a.games):
            board = chess.Board()
            for san in moves:
                facts = analyzer.analyze(board.fen(), threats=a.threats)
                compare(board, facts, problems, a.threats)
                positions += 1
                try:
                    board.push_san(san)
                except ValueError:
                    break
    kinds = {}
    for p in problems:
        kind = p["what"].split(" of ")[0].split(" on ")[0]
        kinds[kind] = kinds.get(kind, 0) + 1
    print(f"{positions} positions, {round(time.time() - started)} s, {len(problems)} differences")
    for kind, n in sorted(kinds.items(), key=lambda x: -x[1]):
        print(f"  {n:6}  {kind}")
    for p in problems[:a.show]:
        print(json.dumps(p))
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
