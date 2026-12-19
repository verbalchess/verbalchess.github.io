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
    ladder   punishLevel: the rating at which --level (70%) of players find the
             punishment, from a curve fitted to the found rates of all bands
             (weighted by how many faced it, so a thin band can't move it);
             found1000/1500/2000: the fitted found rate at those ratings;
             makesHalf: the rating at which the mistake rate falls to half its
             rate in the first band with --base-moves moves (100,000)
             Found rates start near or above 50% for every pattern even at 700, so
             50% doesn't separate them; their levels do: at 1500, mate in one is
             found 84% of the time and a quiet first move 58%.
  per band   what its mistakes are: each pattern's share of the band's mistakes
             (frequency) and of the winning chances they lost (cost). The summary
             lists the patterns (what went wrong) first; how the punishment starts
             (quiet_reply, check_first, long_range) and positional/other on a line
             of their own
  latent     weaknesses per 10,000 positions by band (back rank, ...)

Usage:
  python3 build_profiles.py harvest_2024-01 [harvest_2024-02 ...] --out profiles.json
  (--min-samples N: a band needs N records to count; default 30)
  (--level 0.7: the found rate for the ladder number)

Prints the ladder and the band profiles; profiles.json holds everything.
"""

import argparse, json, math, os, sys
from collections import defaultdict

MODIFIERS = {"long_range", "quiet_reply", "check_first"}
CATCH_ALL = {"positional", "other"}


def read_counts(dirs):
    moves, latent, games = defaultdict(int), defaultdict(lambda: defaultdict(int)), 0
    for d in dirs:
        counts = json.load(open(os.path.join(d, "counts.json")))
        games += counts["games"]
        for band, n in counts["moves"].items():
            moves[band] += n
        for name, bands in counts["latent"].items():
            for band, n in bands.items():
                latent[name][band] += n
    return moves, latent, games


def records_of(dirs):
    # one record at a time: a month's harvest (millions of records) doesn't fit in memory
    for d in dirs:
        with open(os.path.join(d, "records.jsonl")) as f:
            for line in f:
                if line.strip():
                    yield json.loads(line)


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


def fit_found(points):
    """A logistic curve through the found rates, p(r) = 1 / (1 + exp(-(a + b (r - 1500) / 100))),
    from points (rating, found rate, how many faced it): binomial maximum likelihood,
    Newton's method. (a, b), or None if it can't be fitted."""
    a = b = 0.0
    for _ in range(60):
        ga = gb = haa = hab = hbb = 0.0
        for r, f, n in points:
            x = (r - 1500) / 100
            p = 1 / (1 + math.exp(-(a + b * x)))
            ga += n * (f - p)
            gb += n * (f - p) * x
            w = n * p * (1 - p)
            haa += w
            hab += w * x
            hbb += w * x * x
        det = haa * hbb - hab * hab
        if det <= 0:
            return None
        da, db = (hbb * ga - hab * gb) / det, (haa * gb - hab * ga) / det
        a, b = a + da, b + db
        if abs(da) < 1e-9 and abs(db) < 1e-9:
            return a, b
    return a, b


def fitted_found(fit, rating):
    a, b = fit
    return 1 / (1 + math.exp(-(a + b * (rating - 1500) / 100)))


def rating_at(fit, level):
    """The rating where the fitted found rate reaches level; None if it never rises."""
    a, b = fit
    if b <= 0:
        return None
    return round(1500 + 100 * (math.log(level / (1 - level)) - a) / b)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("harvest", nargs="+", help="harvest output folders")
    ap.add_argument("--out", default="profiles.json")
    ap.add_argument("--min-samples", type=int, default=30)
    ap.add_argument("--level", type=float, default=0.7, help="the found rate for the ladder number")
    ap.add_argument("--base-moves", type=int, default=100000, help="moves a band needs to be makesHalf's baseline")
    a = ap.parse_args()

    moves, latent, games = read_counts(a.harvest)
    good_bands = [b for b in bands_sorted(moves) if moves[b] >= a.min_samples * 50]

    # one pass over the records, keeping only totals
    makes = defaultdict(lambda: defaultdict(int))
    faced = defaultdict(lambda: defaultdict(int))
    found = defaultdict(lambda: defaultdict(int))
    drops = defaultdict(float)
    with_pattern = defaultdict(int)
    combos = defaultdict(int)
    band_n, band_cost = defaultdict(int), defaultdict(float)
    band_p_n = defaultdict(lambda: defaultdict(int))
    band_p_cost = defaultdict(lambda: defaultdict(float))
    mistakes = 0
    for r in records_of(a.harvest):
        mistakes += 1
        mb, ob = band_of(r["moverElo"]), band_of(r["opponentElo"])
        core = sorted(p for p in r["patterns"] if p not in MODIFIERS)
        combos["+".join(core)] += 1
        band_n[mb] += 1
        band_cost[mb] += r["drop"]
        for p in r["patterns"]:
            drops[p] += r["drop"]
            with_pattern[p] += 1
            band_p_n[mb][p] += 1
            band_p_cost[mb][p] += r["drop"]
            if mb:
                makes[p][mb] += 1
            if ob and r["punished"] is not None:
                faced[p][ob] += 1
                found[p][ob] += r["punished"]
        if mistakes % 1000000 == 0:
            print(f"  read {mistakes:,} records", file=sys.stderr, flush=True)
    patterns = sorted(with_pattern)

    pattern_out = {}
    for p in patterns:
        make_rates = {b: round(makes[p][b] / moves[b] * 10000, 2) for b in good_bands}
        punish_rates = {b: round(found[p][b] / faced[p][b], 3) for b in bands_sorted(faced[p]) if faced[p][b] >= a.min_samples}
        make_points = [(int(b), v) for b, v in make_rates.items()]
        punish_points = [(int(b), v) for b, v in punish_rates.items()]
        # the band's middle (1200 band -> 1250), weighted by how many faced it
        fit = fit_found([(int(b) + 50, v, faced[p][b]) for b, v in punish_rates.items()]) if len(punish_rates) >= 3 else None
        punish_level = rating_at(fit, a.level) if fit else None
        # far outside the bands measured is a guess, not a rating
        measured = [int(b) + 50 for b in punish_rates]
        if punish_level is not None and punish_level < min(measured) - 300:
            punish_level = "below range"
        elif punish_level is not None and punish_level > max(measured) + 300:
            punish_level = "above range"
        # makesHalf: from the first band with enough moves to be a steady baseline
        base_points = [(r, v) for r, v in make_points if moves[str(r)] >= a.base_moves]
        base = base_points[0][1] if base_points else 0
        makes_half = crossing([pt for pt in make_points if pt[0] >= base_points[0][0]], base / 2) if base else None
        total = sum(makes[p].values())
        pattern_out[p] = {
            "count": total, "meanDrop": round(drops[p] / max(1, with_pattern[p]), 3),
            "makesPer10000": make_rates,
            "punishFound": punish_rates,
            "punishFaced": {b: faced[p][b] for b in bands_sorted(faced[p])},
            "punishLevel": punish_level, "level": a.level,
            "found1000": round(fitted_found(fit, 1000), 3) if fit else None,
            "found1500": round(fitted_found(fit, 1500), 3) if fit else None,
            "found2000": round(fitted_found(fit, 2000), 3) if fit else None,
            "makesHalf": makes_half,
        }

    # per band
    band_out = {}
    for b in good_bands:
        if band_n[b] < a.min_samples:
            continue
        cost = band_cost[b]
        shares = {}
        for p in patterns:
            if band_p_n[b][p]:
                shares[p] = {"frequency": round(band_p_n[b][p] / band_n[b], 3),
                             "cost": round(band_p_cost[b][p] / cost, 3) if cost else 0}
        band_out[b] = {"mistakes": band_n[b], "per10000Moves": round(band_n[b] / moves[b] * 10000, 1),
                       "patterns": dict(sorted(shares.items(), key=lambda kv: -kv[1]["cost"]))}

    latent_out = {name: {b: round(bands[b] / moves[b] * 10000, 1) for b in good_bands if b in bands}
                  for name, bands in latent.items()}

    out = {"games": games, "mistakes": mistakes, "moves": dict(moves), "patterns": pattern_out,
           "bands": band_out, "latent": latent_out,
           "combinations": dict(sorted(combos.items(), key=lambda kv: -kv[1])[:40])}
    with open(a.out, "w") as f:
        json.dump(out, f, indent=1)

    # the summary
    print(f"{games} games, {mistakes} mistakes, bands {good_bands[0] if good_bands else '-'}"
          f"-{good_bands[-1] if good_bands else '-'}\n")
    level = f"{a.level:.0%}"
    order = {"below range": -1, "above range": 99998, None: 99999}
    key = lambda kv: kv[1]["punishLevel"] if isinstance(kv[1]["punishLevel"], int) else order[kv[1]["punishLevel"]]
    def ladder(title, names):
        rows = [(p, v) for p, v in sorted(pattern_out.items(), key=key) if p in names]
        if not rows:
            return
        print(title)
        print(f"  {'pattern':24} {'count':>7} {level + ' find':>11}   {'found at 1000 / 1500 / 2000':>27} {'makesHalf':>10}")
        for p, v in rows:
            found = " / ".join(f"{v[k]:.0%}" if v[k] is not None else "-" for k in ("found1000", "found1500", "found2000"))
            print(f"  {p:24} {v['count']:>7} {str(v['punishLevel']):>11}   {found:>27} {str(v['makesHalf']):>10}")
    core = set(pattern_out) - MODIFIERS - CATCH_ALL
    ladder(f"THE LADDER (by the rating at which {level} find the punishment)", core)
    ladder("\nHOW THE PUNISHMENT STARTS", MODIFIERS)
    ladder("\nNO PATTERN", CATCH_ALL)
    print("\nWHAT EACH BAND GETS WRONG (top 5 patterns by cost; frequency / cost)")
    for b, v in band_out.items():
        shares = v["patterns"]
        top = [(p, sh) for p, sh in shares.items() if p in core][:5]
        aside = ", ".join(f"{p} {shares[p]['frequency']:.0%}" for p in ("positional", "other", "quiet_reply", "check_first") if p in shares)
        print(f"  {b}: {v['per10000Moves']} per 10,000 moves  " +
              ", ".join(f"{p} {sh['frequency']:.0%}/{sh['cost']:.0%}" for p, sh in top))
        print(f"  {'':5} also: {aside}")
    print(f"\nwritten: {a.out}")


if __name__ == "__main__":
    main()
