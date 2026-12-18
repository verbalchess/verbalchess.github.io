#!/usr/bin/env node
// analyzeBoard for the batch scripts: the app's own src/composables/analyzeBoard.js,
// answering over stdin/stdout so Python can use it the way it uses Stockfish.
// One JSON object a line each way:
//
//   in:   {"id": 7, "fen": "<fen>", "options": {"threats": false}}
//         {"id": 8, "op": "detect", "args": {"fenBefore": ..., "move": ..., "line": [...], "score": ..., "fenAfter": ...}}
//   out:  {"id": 7, "result": { ...analyzeBoard's answer... }}
//         {"id": 8, "result": {"patterns": [...], "details": {...}}}   (detectPatterns.js)
//         {"id": 7, "error": "bad FEN: ..."}
//
// Python: scripts/analyze_board.py starts this and talks to it.
// By hand:  echo '{"id":1,"fen":"8/8/8/8/8/8/8/K6k w - - 0 1"}' | node --no-warnings scripts/analyze-board-server.mjs

import { createInterface } from "node:readline"
import { analyzeBoard } from "../src/composables/analyzeBoard.js"
import { detectPatterns } from "../src/composables/detectPatterns.js"

const lines = createInterface({ input : process.stdin, crlfDelay : Infinity })
for await (const line of lines) {
  if (!line.trim())
    continue
  let id = null
  try {
    const request = JSON.parse(line)
    id = request.id ?? null
    const result = (request.op == "detect") ? detectPatterns(request.args)
                                            : analyzeBoard(request.fen, request.options || {})
    process.stdout.write(JSON.stringify({ id, result }) + "\n")
  } catch (e) {
    process.stdout.write(JSON.stringify({ id, error : String(e.message || e) }) + "\n")
  }
}
