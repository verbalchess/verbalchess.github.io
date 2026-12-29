#!/bin/bash
# Makes the store screenshots. See README.md.
#   scripts/store-screenshots/run.sh verbal|chessvis OUTDIR [language ...]
# Languages default to all six: en es fr de it pt
set -u
PROGRAM=${1:?verbal or chessvis}; OUT=${2:?where to put the pictures}; shift 2
LANGS=${*:-en es fr de it pt}
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../.." && pwd)
case $PROGRAM in
  verbal)   SCRIPT=verbal.py;   FLAVOUR=; FOLDER=verbal-chess
            ls "$ROOT"/public/vosk-model-*.zip > /dev/null 2>&1 || { echo "The speech models aren't in public/. Run: npm run get-models"; exit 1; } ;;
  chessvis) SCRIPT=chessvis.py; FLAVOUR=chessvis; FOLDER=chessvis ;;
  *) echo "verbal or chessvis"; exit 1 ;;
esac
mkdir -p "$OUT/work"; OUT=$(cd "$OUT" && pwd)
cd "$ROOT" && node "$HERE/labels.mjs" "$OUT/work/labels.json" || exit 1
export LABELS="$OUT/work/labels.json"
PORT=5199
if curl -s -o /dev/null "http://localhost:$PORT/"; then echo "Something is already running on port $PORT. Stop it first."; exit 1; fi
VITE_FLAVOUR=$FLAVOUR npx vite --port $PORT --strictPort > "$OUT/work/server.log" 2>&1 &
trap 'pkill -f "vite --port $PORT --strictPort" 2>/dev/null' EXIT; sleep 7
for L in $LANGS; do
  for KIND in "phone 440 823 3" "ipad 1032 1376 2"; do
    set -- $KIND; RAW="$OUT/work/raw/$PROGRAM/${L}_$1"; mkdir -p "$RAW"
    if python3 "$HERE/$SCRIPT" "$L" "$RAW" "$2" "$3" "$4" > "$OUT/work/${PROGRAM}_${L}_$1.log" 2>&1 \
       && python3 "$HERE/compose.py" "$RAW" "$OUT/$FOLDER/$L" "$PROGRAM" "$L" "$1" >> "$OUT/work/${PROGRAM}_${L}_$1.log" 2>&1
    then echo "$PROGRAM $L $1: done"
    else echo "$PROGRAM $L $1: FAILED, see $OUT/work/${PROGRAM}_${L}_$1.log"
    fi
  done
done
