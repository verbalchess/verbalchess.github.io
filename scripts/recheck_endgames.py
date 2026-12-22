#!/usr/bin/env python3
"""
Endgame Trainer: check the doubtful answers again, in much more depth.

endgame_positions.py gives each of Stockfish's positions about a million nodes, and calls a
move winning at an 80% win chance (or holding, under a 20% loss chance). In a deep ending that
can be wrong. Here every move in the lists is searched on its own: a quick look, then 2 million
nodes if that doesn't confirm it, then 20 million. A move that still isn't confirmed

  - leaves the list if it more likely than not gives the result away
  - stays if it's just unclear (nobody is told it's wrong), and is noted in "unclear"

A turn needs a move that's confirmed, and the line has to follow one. When that fails at the
first turn the position is dropped; later, the checked moves end before or at that turn. Moves
that aren't in the lists are left out: the app checks those itself when they're played.
Turns with six men or fewer are the tablebase's: left alone.

Run it on the positions that are left after rate_endgames.mjs (it drops the easy ones):

  python3 scripts/recheck_endgames.py ~/endgames_rated --out ~/endgames_checked --workers 8

It can be stopped (Ctrl-C) and started again. --limit 200 tries it on a few positions first.
Each record rechecked gets "recheck" : { "searched" : longest searches, "changed" : moves taken
off the lists, "unclear" : [per turn] }. The counts are in recheck.json.

Needs: pip3 install chess, and stockfish
"""
import argparse, collections, glob, json, multiprocessing, os, shlex, time
import chess, chess.engine

ENGINE = None
ARGS = None
KEEPS, SPOILS = 0.8, 0.5         # at least this is confirmed; under this it gives the result away

def start(args):
    global ENGINE, ARGS
    ARGS = args
    ENGINE = chess.engine.SimpleEngine.popen_uci(shlex.split(args.stockfish))
    ENGINE.configure({"UCI_ShowWDL" : True, "Threads" : 1, "Hash" : args.hash})

def chance(board, move, task, nodes):
    """The chance (0 to 1) that the move keeps the result: of a win, or of not losing."""
    b = board.copy()
    mover = b.turn
    b.push(move)
    if b.is_checkmate():
        return 1.0
    if b.is_stalemate() or b.is_insufficient_material():
        return 1.0 if task == "hold" else 0.0
    # (the last whole score: a search cut short can end on a bound, "no better than this")
    found = None
    with ENGINE.analysis(b, chess.engine.Limit(nodes=nodes), game=object()) as search:
        for info in search:
            if "wdl" in info and not info.get("lowerbound") and not info.get("upperbound"):
                found = info["wdl"]
    if found is None:
        return 0.5
    w = found.pov(mover)
    return w.wins / 1000 if task == "win" else 1 - w.losses / 1000

def recheck_turn(board, keep, task, stats):
    """(the listed moves that are confirmed, the unclear ones)"""
    sure, unclear = [], []
    for uci in keep:
        for nodes in (ARGS.quick, ARGS.nodes // 10, ARGS.nodes):
            stats["searched"] += nodes == ARGS.nodes
            c = chance(board, chess.Move.from_uci(uci), task, nodes)
            if c >= KEEPS:
                break
        if c >= KEEPS:
            sure.append(uci)
        elif c >= SPOILS:
            unclear.append(uci)
        else:
            stats["changed"] += 1
    return sure, unclear

def recheck(job):
    name, r = job
    try:
        board = chess.Board(r["fen"])
        stats = {"searched" : 0, "changed" : 0}
        lists, unclear = [], []
        for t, keep in enumerate(r["keep"]):
            if chess.popcount(board.occupied) <= 6:
                lists.append(keep)
                unclear.append([])
            else:
                sure, doubtful = recheck_turn(board, keep, r["task"], stats)
                if not sure:
                    break
                lists.append([u for u in keep if u in sure or u in doubtful])    # (the best first, as it was)
                unclear.append(doubtful)
                if r["line"][2 * t] not in sure:
                    break                          # the line leaves the path here
            for u in r["line"][2 * t:2 * t + 2]:
                board.push_uci(u)
        if not lists:
            return name, r, "dropped"
        r["recheck"] = {**stats, "unclear" : unclear}
        short = len(lists) < len(r["keep"])
        r["keep"] = lists
        r["exactness"] = [len(k) for k in lists]
        return name, r, "shortened" if short else "changed" if stats["changed"] else "stands"
    except Exception as error:                     # one bad record mustn't stop the run
        return name, r, "error: " + repr(error)

def records(folder):
    for path in sorted(glob.glob(os.path.join(folder, "*.jsonl"))):
        name = os.path.basename(path)[:-6]
        with open(path) as f:
            for line in f:
                try:
                    yield name, json.loads(line)
                except ValueError:                 # a line cut short by a stop
                    continue

def main():
    ap = argparse.ArgumentParser(description="Endgame Trainer: check the doubtful answers again")
    ap.add_argument("folder", help="endgame_positions.py's --out")
    ap.add_argument("--out", required=True)
    ap.add_argument("--stockfish", default="stockfish", help='command, e.g. "stockfish"')
    ap.add_argument("--workers", type=int, default=8)
    ap.add_argument("--quick", type=int, default=50000, help="nodes a move, the first look")
    ap.add_argument("--nodes", type=int, default=20000000, help="nodes a move, the longest search")
    ap.add_argument("--hash", type=int, default=128, help="Stockfish hash a worker, MB")
    ap.add_argument("--limit", type=int, default=0, help="stop after this many positions (a trial)")
    a = ap.parse_args()
    a.folder, a.out = os.path.expanduser(a.folder), os.path.expanduser(a.out)
    if os.path.realpath(a.folder) == os.path.realpath(a.out):
        ap.error("--out must be another folder")
    os.makedirs(a.out, exist_ok=True)
    done = {r["fen"] for _, r in records(a.out)}
    files, counts = {}, collections.Counter()
    def write(name, r):
        if name not in files:
            path = os.path.join(a.out, name + ".jsonl")
            cut = os.path.exists(path) and os.path.getsize(path) and open(path, "rb").read()[-1:] != b"\n"
            files[name] = open(path, "a")
            if cut:
                files[name].write("\n")
        files[name].write(json.dumps(r) + "\n")
        files[name].flush()
    todo = []
    for name, r in records(a.folder):
        if name == "dropped" or r["fen"] in done:
            continue
        done.add(r["fen"])
        if r["judge"] != "sf":
            write(name, r)                         # the tablebase's stand
            counts["tablebase"] += 1
        else:
            todo.append((name, r))
    if a.limit:                                    # some of every kind
        todo = todo[::max(1, len(todo) // a.limit)][:a.limit]
    print(f"{len(done)} positions, {len(todo)} to recheck", flush=True)
    started, n = time.time(), 0
    with multiprocessing.Pool(a.workers, start, (a,)) as pool:
        for name, r, what in pool.imap_unordered(recheck, todo):
            n += 1
            counts[what if not what.startswith("error") else "error"] += 1
            if what.startswith("error"):
                print(r["fen"], what, flush=True)
                continue
            write("dropped" if what == "dropped" else name, {**r, "reason" : "recheck"} if what == "dropped" else r)
            if n % 50 == 0:
                left = (time.time() - started) / n * (len(todo) - n) / 3600
                print(f"{n} of {len(todo)}, about {left:.1f} hours left, {dict(counts)}", flush=True)
        pool.terminate()
    for f in files.values():
        f.close()
    json.dump({"counts" : counts, "args" : vars(a)}, open(os.path.join(a.out, "recheck.json"), "w"), indent=1)
    print(dict(counts))

if __name__ == "__main__":
    main()
