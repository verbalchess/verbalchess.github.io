#!/usr/bin/env python3
"""
Pack the exercise positions for the app (Learn & My Games > Exercises).

Reads the JSON-lines files that forcing_positions.py writes (or rate_positions.py,
which gives them real ratings) and writes the files the app downloads: each bucket
split by rating band (100 points) into chunks of --chunk positions, shuffled, so the
app reads only the chunks near the player's rating.

  index.json                          { v, built, chunk, buckets : { bucket : { total, bands : { band : chunks } } } }
  <bucket>/<band>/<n>.json            { "records" : [ ... ] }

A record keeps only what the screen needs:
  every bucket   id, fen (before the opponent's move), setup (that move), rating
  count_*        count, answer (the moves, or the pieces as "Nc6")
  threat_*       threat (their threat, as a move), threatSan, accept (the moves that meet it)
  free_*         accept (the captures that win), target (their squares); from free_positions.py

The app reads them from verbalchess.github.io/puzzles/exercises/: pack them, tar them
and attach exercises.tar.gz to the verbalchess/puzzles repo's "exercises" release, then
run its workflow (its README says how). public/exercises_sample is a small sample for
the dev server, and for the app until the files are published.

Usage:
  python3 build_exercises.py ~/forcing_rated ~/free --out ~/exercises_site
  tar -czf exercises.tar.gz -C ~/exercises_site .
  python3 build_exercises.py sample_dir free_sample_dir --out ../public/exercises_sample
  python3 build_exercises.py ~/forcing_rated --out out --buckets count_,threat_ --per-bucket 400
"""

import argparse, datetime, glob, hashlib, json, os, random, shutil

KEEP = {
    "count" : ["count", "answer"],
    "threat" : ["threat", "threatSan", "accept"],
    "free" : ["accept", "target"],
}

def compact(r):
    family = r["bucket"].split("_")[0]
    key = r["bucket"] + r["fen"] + r["setup"]
    out = { "id" : hashlib.md5(key.encode()).hexdigest()[:10], "fen" : r["fen"], "setup" : r["setup"],
            "rating" : int(r["rating"]) }
    for k in KEEP.get(family, []):
        if k in r:
            out[k] = r[k]
    return out

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("source", nargs="+", help="folders of <bucket>.jsonl files (forcing_positions.py, free_positions.py)")
    ap.add_argument("--out", required=True)
    ap.add_argument("--buckets", default="count_,threat_,free_", help="bucket name prefixes to pack")
    ap.add_argument("--chunk", type=int, default=200)
    ap.add_argument("--per-bucket", type=int, default=0, help="at most this many per bucket (0: all)")
    ap.add_argument("--seed", type=int, default=1)
    a = ap.parse_args()
    random.seed(a.seed)
    prefixes = tuple(p for p in a.buckets.split(",") if p)

    if os.path.isdir(a.out):
        for d in os.listdir(a.out):
            path = os.path.join(a.out, d)
            if os.path.isdir(path) and d.startswith(prefixes):
                shutil.rmtree(path)
    os.makedirs(a.out, exist_ok=True)

    index = { "v" : 1, "built" : datetime.date.today().isoformat(), "chunk" : a.chunk, "buckets" : {} }
    for path in sorted(p for src in a.source for p in glob.glob(os.path.join(src, "*.jsonl"))):
        bucket = os.path.basename(path)[:-len(".jsonl")]
        if not bucket.startswith(prefixes):
            continue
        records = [compact(json.loads(line)) for line in open(path) if line.strip()]
        random.shuffle(records)
        if a.per_bucket:
            records = records[:a.per_bucket]
        bands = {}
        for r in records:
            bands.setdefault(r["rating"] // 100 * 100, []).append(r)
        index["buckets"][bucket] = { "total" : len(records), "bands" : {} }
        for band, rs in sorted(bands.items()):
            folder = os.path.join(a.out, bucket, str(band))
            os.makedirs(folder, exist_ok=True)
            chunks = [rs[i:i + a.chunk] for i in range(0, len(rs), a.chunk)]
            for n, chunk in enumerate(chunks, 1):
                with open(os.path.join(folder, f"{n}.json"), "w") as f:
                    json.dump({ "records" : chunk }, f, separators=(",", ":"))
            index["buckets"][bucket]["bands"][str(band)] = len(chunks)
        print(f"{bucket:22} {len(records):7}  bands {', '.join(f'{b}:{len(rs)}' for b, rs in sorted(bands.items()))}")
    with open(os.path.join(a.out, "index.json"), "w") as f:
        json.dump(index, f, indent=1)
    print("written:", a.out)

if __name__ == "__main__":
    main()
