#!/usr/bin/env python3
"""
Pack the Endgame Trainer positions for the app (Learn & My Games > Endgame Trainer).

Reads the JSON-lines files that endgame_positions.py writes (<family>_<band>.jsonl, one
position a line; dropped.jsonl and summary.json are left alone) and writes the files the
app downloads: each family split by band into chunks of --chunk positions, shuffled, so the
app reads one small chunk at a time.

  index.json                         { v, built, chunk, total, families : { family : { total,
                                       bands : { band : { total, chunks, success } } } } }
  <family>/<band>/<n>.json           { "records" : [ ... ] }

and the same positions by the exact material, for "Choose the Pieces" (Henry, Dec 22), when
there are --min-combo of them or more (at most --max-combos kinds, those with the most: they're
chosen by number, and the numbers can be said up to ninety-nine):

  index.json                         combos : { "KRP-KR" : { family, total, bands : { band : total } } }
  combos/KRP-KR/<band>.json          { "records" : [ ... ] }

The stronger side comes first, whichever side the player has.

success in the index is the share of positions the real players managed (won a "win", didn't
lose a "hold"): the app can say "players at your level manage N% of these".

A record keeps only what the trainer needs:
  id           the Lichess game and ply ("tw0YTKGH-94"): unique, and the source game is
               lichess.org/<game>
  fen, task    the position (the player to move) and "win" or "hold"
  keep         the moves that keep the result at the player's first turns (UCI), to judge them
  line         the best line (UCI), for "show me"
  exactness    how many moves keep the result at those turns, e.g. [5, 1, 1]
  judge        "tb" (tablebase, exact) or "sf" (Stockfish)
  signature    the material, e.g. "KRPP-KPPP"; men: the number of men on the board
  elo, opp     the player's and the opponent's ratings in the game
  success      whether the player in the game managed it
  find         how likely players are to find all the checked moves, 0 to 1 (rate_endgames.mjs,
               which also sorts the positions into levels by it)
  tablebase positions also: dtz, plies (walk_plies: the length of the best line, to walk_end),
               end ("mate", "promotion", ...), only and narrow (turns with one move, two or fewer)

The app reads them from verbalchess.github.io/puzzles/endgames/: pack them, tar them and
attach endgames.tar.gz to the verbalchess/puzzles repo's "endgames" release, then run its
workflow (its README says how).

Usage:
  python3 build_endgames.py ~/endgames --out ~/endgames_site
  tar -czf endgames.tar.gz -C ~/endgames_site .
  python3 build_endgames.py ~/endgames --out ../public/endgames_sample --per-band 40 --chunk 20
"""

import argparse, datetime, glob, json, os, random, re, shutil, sys

FAMILIES = ["pawn", "rook", "minor", "queen", "mixed", "complex"]
BANDS = ["novice", "beginner", "intermediate", "advanced", "expert", "master"]
FILE = re.compile(r"^(%s)_(%s)\.jsonl$" % ("|".join(FAMILIES), "|".join(BANDS)))
GAME = re.compile(r"lichess\.org/(\w{8})")

VALUE = { "Q" : 9, "R" : 5, "B" : 3, "N" : 3 }
def combo(signature):
    """The material without saying who is to move: the stronger side first (endgameData.js materialOf)."""
    sides = signature.split("-")
    return "-".join(sorted(sides, key=lambda s: (-sum(VALUE.get(c, 0) for c in s), -s.count("P"), s)))

def pack(r):
    game = GAME.search(r.get("source", ""))
    out = {
        "id" : (game.group(1) if game else "x") + "-" + str(r.get("ply", 0)),
        "fen" : r["fen"],
        "task" : r["task"],
        "keep" : r["keep"],
        "line" : r.get("line", []),
        "exactness" : r.get("exactness", []),
        "judge" : r.get("judge", "sf"),
        "signature" : r.get("signature", ""),
        "men" : r.get("men", 0),
        "elo" : r.get("elo", 0),
        "opp" : r.get("opponent_elo", 0),
        "success" : bool(r.get("success", False)),
    }
    if "find" in r:
        out["find"] = r["find"]
    if "dtz" in r:
        out.update({ "dtz" : r["dtz"], "plies" : r.get("walk_plies", 0), "end" : r.get("walk_end", ""),
                     "only" : r.get("only", 0), "narrow" : r.get("narrow", 0) })
    return out

def read(path):
    records = []
    with open(path, encoding="utf-8") as f:
        for n, line in enumerate(f, 1):
            line = line.strip()
            if not line:
                continue
            try:
                r = json.loads(line)
            except ValueError:
                print("  %s line %d: not JSON, skipped" % (os.path.basename(path), n), file=sys.stderr)
                continue
            if not r.get("fen") or r.get("task") not in ("win", "hold") or not r.get("keep"):
                print("  %s line %d: missing fen, task or keep, skipped" % (os.path.basename(path), n), file=sys.stderr)
                continue
            records.append(pack(r))
    return records

def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("input", help="endgame_positions.py's --out folder")
    p.add_argument("--out", required=True)
    p.add_argument("--chunk", type=int, default=250, help="positions per file (default 250)")
    p.add_argument("--per-band", type=int, default=0, help="at most this many per family and band (default all)")
    p.add_argument("--min-combo", type=int, default=60, help="positions an exact material needs to be offered (default 60)")
    p.add_argument("--max-combos", type=int, default=99)
    p.add_argument("--seed", type=int, default=1)
    a = p.parse_args()

    files = sorted(f for f in glob.glob(os.path.join(a.input, "*.jsonl")) if FILE.match(os.path.basename(f)))
    if not files:
        sys.exit("no <family>_<band>.jsonl files in " + a.input)
    if os.path.exists(a.out):
        shutil.rmtree(a.out)
    os.makedirs(a.out)

    rng = random.Random(a.seed)
    index = { "v" : 1, "built" : datetime.date.today().isoformat(), "chunk" : a.chunk, "total" : 0, "families" : {} }
    seen, combos = set(), {}
    for path in files:
        family, band = FILE.match(os.path.basename(path)).groups()
        records = []
        for r in read(path):
            if r["id"] in seen:                 # (the same game and ply twice: keep one)
                continue
            seen.add(r["id"])
            records.append(r)
        rng.shuffle(records)
        if a.per_band:
            records = records[:a.per_band]
        if not records:
            continue
        for r in records:
            combos.setdefault(combo(r["signature"]), { "family" : family, "bands" : {} })["bands"].setdefault(band, []).append(r)
        folder = os.path.join(a.out, family, band)
        os.makedirs(folder)
        chunks = 0
        for start in range(0, len(records), a.chunk):
            with open(os.path.join(folder, "%d.json" % chunks), "w", encoding="utf-8") as f:
                json.dump({ "records" : records[start:start + a.chunk] }, f, separators=(",", ":"))
            chunks += 1
        entry = index["families"].setdefault(family, { "total" : 0, "bands" : {} })
        entry["bands"][band] = { "total" : len(records), "chunks" : chunks,
                                 "success" : round(sum(r["success"] for r in records) / len(records), 3) }
        entry["total"] += len(records)
        index["total"] += len(records)
        print("%-8s %-13s %6d positions, %3d files, players managed %4.1f%%" %
              (family, band, len(records), chunks, 100 * entry["bands"][band]["success"]))

    # families and bands in the app's order
    index["families"] = { f : { "total" : index["families"][f]["total"],
                                "bands" : { b : index["families"][f]["bands"][b] for b in BANDS
                                            if b in index["families"][f]["bands"] } }
                          for f in FAMILIES if f in index["families"] }
    total = lambda c: sum(len(rs) for rs in c["bands"].values())
    offered = sorted(((k, c) for k, c in combos.items() if total(c) >= a.min_combo), key=lambda kc: (-total(kc[1]), kc[0]))[:a.max_combos]
    index["combos"] = {}
    for key, c in offered:
        os.makedirs(os.path.join(a.out, "combos", key))
        index["combos"][key] = { "family" : c["family"], "total" : total(c), "bands" : { b : len(c["bands"][b]) for b in BANDS if b in c["bands"] } }
        for band, rs in c["bands"].items():
            with open(os.path.join(a.out, "combos", key, band + ".json"), "w", encoding="utf-8") as f:
                json.dump({ "records" : rs }, f, separators=(",", ":"))
    print("%d kinds of material to choose, from %d positions (%s) to %d" % (len(offered), total(offered[-1][1]), offered[-1][0], total(offered[0][1]))
          if offered else "no material has --min-combo positions")
    with open(os.path.join(a.out, "index.json"), "w", encoding="utf-8") as f:
        json.dump(index, f, separators=(",", ":"))
    size = sum(os.path.getsize(os.path.join(d, n)) for d, _, ns in os.walk(a.out) for n in ns)
    print("%d positions in %s, %.1f MB" % (index["total"], a.out, size / 1e6))

if __name__ == "__main__":
    main()
