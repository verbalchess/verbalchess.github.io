#!/usr/bin/env python3
"""
Rating profiles from the harvest (harvest_patterns.py): for each pattern, which
ratings make the mistake and which miss punishing it, and from that the ladder;
for each rating band, what its players get wrong most. "Verbal Chess training
design", rating profiles.

  per pattern
    makes    by the mover's rating band: mistakes with this pattern per 10,000
             moves at that rating (counted per opportunity, not raw totals, since
             most players are 1400-1800)
    punish   by the opponent's rating band: how often the opponent kept the gain
             (found the punishment), of the times it was there to find
    ladder   punish50: the rating at which half the players find the punishment
             (Lichess puzzle ratings mean the same); makesHalf: the rating at which
             the mistake rate falls to half its rate in the lowest band
  per band   what its mistakes are: each pattern's share of the band's mistakes
             (frequency) and of the winning chances they lost (cost)
  latent     weaknesses per 10,000 positions by band (back rank, ...)

Usage:
  python3 build_profiles.py harvest_2024-01 [harvest_2024-02 ...] --out profiles.json
  (--min-samples N: a band needs N records to count; default 30)

Prints the ladder and the band profiles; profiles.json holds everything.
"""

import argparse, json, os, sys
from collections import defaultdict

MODIFIERS = {"long_range", "quiet_reply", "check_first"}


def read(dirs):
    records, moves, latent, games = [], defaultdict(int), defaultdict(lambda: defaultdict(int)), 0
    for d in dirs:
        with open(os.path.join(d, "records.jsonl")) as f:
            records.extend(json.loads(line) for line in f if line.strip())
        counts = json.load(open(os.path.join(d, "counts.json")))
        games += counts["games"]
        for band, n in counts["moves"].items():
            moves[band] += n
        for name, bands in counts["latent"].items():
            for band, n in bands.items():
                latent[name][band] += n
    return records, moves, latent, games


def band_of(rating):
    return None if rating is None else str((rating // 100) * 100)


def bands_sorted(keys):
    return sorted((k for k in keys if k not in ("None", None)), key=int)


def crossing(points, level):
    """The rating where a series of (rating, value) first reaches level, by straight
    lines between points; None if it never does. The band's middle is used (1200 band
    -> 1250)."""
    for (r0, v0), (r1, v1) in zip(points, points[1:]):
        if v0 < level <= v1 or v0 > level >= v1:
            return round(r0 + 50 + (level - v0) / (v1 - v0) * (r1 - r0))
    return None


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("harvest", nargs="+", help="harvest output folders")
    ap.add_argument("--out", default="profiles.json")
    ap.add_argument("--min-samples", type=int, default=30)
    a = ap.parse_args()

    records, moves, latent, games = read(a.harvest)
    patterns = sorted({p for r in records for p in r["patterns"]})
    good_bands = [b for b in bands_sorted(moves) if moves[b] >= a.min_samples * 50]

    # per pattern
    makes = defaultdict(lambda: defaultdict(int))
    faced = defaultdict(lambda: defaultdict(int))
    found = defaultdict(lambda: defaultdict(int))
    drops = defaultdict(float)
    combos = defaultdict(int)
    for r in records:
        mb, ob = band_of(r["moverElo"]), band_of(r["opponentElo"])
        core = sorted(p for p in r["patterns"] if p not in MODIFIERS)
        combos["+".join(core)] += 1
        for p in r["patterns"]:
            drops[p] += r["drop"]
            if mb:
                makes[p][mb] += 1
            if ob and r["punished"] is not None:
                faced[p][ob] += 1
                found[p][ob] += r["punished"]

    pattern_out = {}
    for p in patterns:
        make_rates = {b: round(makes[p][b] / moves[b] * 10000, 2) for b in good_bands}
        punish_rates = {b: round(found[p][b] / faced[p][b], 3) for b in bands_sorted(faced[p]) if faced[p][b] >= a.min_samples}
        make_points = [(int(b), v) for b, v in make_rates.items()]
        punish_points = [(int(b), v) for b, v in punish_rates.items()]
        punish50 = crossing(punish_points, 0.5)
        if punish50 is None and punish_points:      # found by half or more everywhere, or nowhere
            punish50 = "below range" if punish_points[0][1] >= 0.5 else "above range"
        base = make_points[0][1] if make_points else 0
        makes_half = crossing(make_points, base / 2) if base else None
        total = sum(makes[p].values())
        pattern_out[p] = {
            "count": total, "meanDrop": round(drops[p] / max(1, sum(1 for r in records if p in r["patterns"])), 3),
            "makesPer10000": make_rates,
            "punishFound": punish_rates,
            "punishFaced": {b: faced[p][b] for b in bands_sorted(faced[p])},
            "punish50": punish50, "makesHalf": makes_half,
        }

    # per band
    band_out = {}
    for b in good_bands:
        mine = [r for r in records if band_of(r["moverElo"]) == b]
        if len(mine) < a.min_samples:
            continue
        cost = sum(r["drop"] for r in mine)
        shares = {}
        for p in patterns:
            with_p = [r for r in mine if p in r["patterns"]]
            if with_p:
                shares[p] = {"frequency": round(len(with_p) / len(mine), 3),
                             "cost": round(sum(r["drop"] for r in with_p) / cost, 3)}
        band_out[b] = {"mistakes": len(mine), "per10000Moves": round(len(mine) / moves[b] * 10000, 1),
                       "patterns": dict(sorted(shares.items(), key=lambda kv: -kv[1]["cost"]))}

    latent_out = {name: {b: round(bands[b] / moves[b] * 10000, 1) for b in good_bands if b in bands}
                  for name, bands in latent.items()}

    out = {"games": games, "mistakes": len(records), "moves": dict(moves), "patterns": pattern_out,
           "bands": band_out, "latent": latent_out,
           "combinations": dict(sorted(combos.items(), key=lambda kv: -kv[1])[:40])}
    with open(a.out, "w") as f:
        json.dump(out, f, indent=1)

    # the summary
    print(f"{games} games, {len(records)} mistakes, bands {good_bands[0] if good_bands else '-'}"
          f"-{good_bands[-1] if good_bands else '-'}\n")
    print("THE LADDER (by punish50: the rating at which half find the punishment)")
    print(f"  {'pattern':24} {'count':>7} {'punish50':>12} {'makesHalf':>10}")
    key = lambda kv: (kv[1]["punish50"] if isinstance(kv[1]["punish50"], int) else
                      (0 if kv[1]["punish50"] == "below range" else 99999))
    for p, v in sorted(pattern_out.items(), key=key):
        print(f"  {p:24} {v['count']:>7} {str(v['punish50']):>12} {str(v['makesHalf']):>10}")
    print("\nWHAT EACH BAND GETS WRONG (top 5 by cost; frequency / cost)")
    for b, v in band_out.items():
        top = list(v["patterns"].items())[:5]
        print(f"  {b}: {v['per10000Moves']} per 10,000 moves  " +
              ", ".join(f"{p} {s['frequency']:.0%}/{s['cost']:.0%}" for p, s in top))
    print(f"\nwritten: {a.out}")


if __name__ == "__main__":
    main()
