#!/usr/bin/env python3
"""
Real starting ratings for the threat, forcing and count positions (forcing_positions.py).

forcing_positions.py gave every position a made-up rating, about 400 to 1100. But each
threat and forcing record also says who had to find the answer in the real game (whiteElo,
blackElo) and whether they did (gameFound). That is the same evidence as the harvest's
"found it" curves, so this script rates each bucket the same way build_profiles.py rates a
pattern:

  1. Group the bucket's records by the rating of the player who had to answer (100-point bands).
  2. Fit a logistic curve to the found rates (build_profiles.fit_found).
  3. The bucket's level is the rating where the curve reaches --level (0.7, as the ladder).

Each position then gets its bucket's level plus how far its made-up rating was from the
bucket's average made-up rating, so the old rules still order positions inside a bucket
(more forcing moves to choose from, a longer mate) while the bucket's place on the scale
comes from real games. Ratings are rounded to 10.

Count records have no game evidence (the player was never asked), so they keep their
ratings (build_exercises.py rates checks and captures from the board). Players' own
attempts in the app rate every position later.

--by board (the default; Henry, Dec 20): rate each board instead, at the player who had
to answer in the real game: their rating when they missed it (the mistake is theirs),
--found-shift (100) lower when they found it (likely a little easier than their rating).
The bucket curves above put a whole kind at one high level (where 70% meet a threat, which
real games reach late or never: forks at 2,800), with no climb inside it; per board, each
kind spreads over the players who met it. --by bucket keeps the curves.

Usage:
  python3 rate_positions.py ~/forcing --out ~/forcing_rated
  python3 rate_positions.py ~/forcing --out ~/forcing_rated --level 0.7 --min-samples 30

Writes one .jsonl per bucket to --out, the same records with "rating" replaced and the old
one kept as "placeholderRating", and ratings.json with each bucket's curve. Prints a summary.
"""

import argparse, glob, json, os, sys
from collections import defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_profiles import fit_found, fitted_found, rating_at

RANGE_MARGIN = 300          # don't place a level further than this outside the measured bands


def answerer_elo(r):
    """The player who had to answer: the one to move after the setup move. The fen is the
    position before it, so the side to move there is the other player."""
    white_set_up = r["fen"].split()[1] == "w"
    return r.get("blackElo") if white_set_up else r.get("whiteElo")


def read(folders):
    buckets = defaultdict(list)
    for folder in folders:
        for path in sorted(glob.glob(os.path.join(folder, "*.jsonl"))):
            for line in open(path):
                if line.strip():
                    r = json.loads(line)
                    buckets[r["bucket"]].append(r)
    return buckets


def bucket_curve(records, min_samples, level):
    faced, found = defaultdict(int), defaultdict(int)
    for r in records:
        elo = answerer_elo(r)
        if not elo:
            continue
        band = (int(elo) // 100) * 100
        faced[band] += 1
        found[band] += bool(r["gameFound"])
    bands = sorted(b for b in faced if faced[b] >= min_samples)
    points = [(b + 50, found[b] / faced[b], faced[b]) for b in bands]
    curve = { "faced" : {str(b) : faced[b] for b in bands},
              "found" : {str(b) : round(found[b] / faced[b], 3) for b in bands} }
    fit = fit_found(points) if len(points) >= 3 else None
    if not fit:
        return curve, None
    lv = rating_at(fit, level)
    low, high = bands[0] - RANGE_MARGIN, bands[-1] + 100 + RANGE_MARGIN
    if lv is None or lv > high:
        lv = high
    lv = max(low, lv)
    curve.update({ "level" : lv, "found1000" : round(fitted_found(fit, 1000), 3),
                   "found1500" : round(fitted_found(fit, 1500), 3),
                   "found2000" : round(fitted_found(fit, 2000), 3) })
    return curve, lv


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("folders", nargs="+", help="forcing_positions.py output folders")
    ap.add_argument("--out", required=True)
    ap.add_argument("--level", type=float, default=0.7, help="the found rate a bucket's level stands for")
    ap.add_argument("--min-samples", type=int, default=30, help="records a rating band needs to count")
    ap.add_argument("--by", choices=["board", "bucket"], default="board",
                    help="board: each board at the rating of the player who had to answer; bucket: the curves")
    ap.add_argument("--found-shift", type=int, default=100, help="--by board: how much lower when they found it")
    a = ap.parse_args()
    if any(os.path.abspath(f) == os.path.abspath(a.out) for f in a.folders):
        sys.exit("--out must be a different folder")

    buckets = read(a.folders)
    os.makedirs(a.out, exist_ok=True)
    summary = {}
    print(f"{'bucket':22} {'positions':>9} {'1000':>6} {'1500':>6} {'2000':>6} {'level':>6}  ratings")
    for name in sorted(buckets):
        records = buckets[name]
        lv = None
        if a.by == "board" and all("gameFound" in r for r in records):
            curve, _ = bucket_curve(records, a.min_samples, a.level)
            out = []
            for r in records:
                elo = answerer_elo(r)
                if elo:
                    r = { **r, "placeholderRating" : r["rating"],
                          "rating" : int(round((int(elo) - (a.found_shift if r["gameFound"] else 0)) / 10) * 10) }
                out.append(r)
            with open(os.path.join(a.out, name + ".jsonl"), "w") as f:
                for r in out:
                    f.write(json.dumps(r) + "\n")
            ratings = sorted(r["rating"] for r in out)
            bands = defaultdict(int)
            for x in ratings:
                bands[x // 100 * 100] += 1
            curve.update({ "positions" : len(out), "low" : ratings[0], "high" : ratings[-1], "by" : "board" })
            summary[name] = curve
            print(f"{name:22} {len(out):9} {curve.get('found1000', 0):6.2f} {curve.get('found1500', 0):6.2f} "
                  f"{curve.get('found2000', 0):6.2f} {'board':>6}  {ratings[0]}-{ratings[-1]}, median {ratings[len(ratings) // 2]}")
            print("      by band: " + "  ".join(f"{k}:{v}" for k, v in sorted(bands.items())))
            continue
        if all("gameFound" in r for r in records):
            curve, lv = bucket_curve(records, a.min_samples, a.level)
        else:
            curve = { "kept" : "no game evidence" }
        mean_old = sum(r["rating"] for r in records) / len(records)
        with open(os.path.join(a.out, name + ".jsonl"), "w") as f:
            for r in records:
                if lv is not None:
                    r = { **r, "placeholderRating" : r["rating"],
                          "rating" : int(round((lv + r["rating"] - mean_old) / 10) * 10) }
                f.write(json.dumps(r) + "\n")
        ratings = [r["rating"] for r in records] if lv is None else \
                  [int(round((lv + r["rating"] - mean_old) / 10) * 10) for r in records]
        curve.update({ "positions" : len(records), "low" : min(ratings), "high" : max(ratings) })
        summary[name] = curve
        if lv is None:
            print(f"{name:22} {len(records):9} {'':>6} {'':>6} {'':>6} {'kept':>6}  {min(ratings)}-{max(ratings)}"
                  + ("" if "kept" in curve else "  (too few rating bands to fit)"))
        else:
            print(f"{name:22} {len(records):9} {curve['found1000']:6.2f} {curve['found1500']:6.2f} "
                  f"{curve['found2000']:6.2f} {lv:6}  {min(ratings)}-{max(ratings)}")
    json.dump({ "level" : a.level, "buckets" : summary }, open(os.path.join(a.out, "ratings.json"), "w"), indent=1)
    print(f"\nfound at 1000/1500/2000: the share of players at that rating who found it in their game; "
          f"level: where {round(a.level * 100)}% do; board: each board at the rating of the player who answered")


if __name__ == "__main__":
    main()
