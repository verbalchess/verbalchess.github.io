#!/usr/bin/env node
// Checks src/composables/analyzeBoard.js against the positions with known
// answers in scripts/analyze-board-fixtures.json.
//
//   node --no-warnings scripts/test-analyze-board.mjs
//
// For the broad check against python-chess on thousands of real positions,
// see scripts/check_analyze_board.py.

import { readFileSync } from "node:fs"
import { analyzeBoard } from "../src/composables/analyzeBoard.js"

const { fixtures } = JSON.parse(readFileSync(new URL("./analyze-board-fixtures.json", import.meta.url)))

// "w.forcing.checks[].san": [] maps over a list
function get(value, path) {
  for (const part of path.split(".")) {
    if (value == null)
      return value
    if (part.endsWith("[]"))
      value = value[part.slice(0, -2)]
    else if (Array.isArray(value))
      value = value.map((item) => item?.[part])
    else
      value = value[part]
  }
  return value
}

const canonical = (v) => JSON.stringify(Array.isArray(v) ? v.map(canonical).sort() : v)
const sameValue = (a, b) => canonical(a) == canonical(b)

// an expected object matches when each of its fields matches
function matches(actual, expected) {
  if (expected != null && typeof expected == "object" && !Array.isArray(expected))
    return actual != null && Object.entries(expected).every(([k, v]) => matches(actual[k], v))
  return sameValue(actual, expected)
}

let failed = 0
for (const fixture of fixtures) {
  const answer = analyzeBoard(fixture.fen)
  for (const check of fixture.checks) {
    const actual = get(answer, check.path)
    const ok = ("equals" in check) ? sameValue(actual, check.equals)
                                   : Array.isArray(actual) && actual.some((item) => matches(item, check.includes))
    if (!ok) {
      failed++
      console.log(`FAIL  ${fixture.name}\n      ${check.path}: expected ${("equals" in check) ? "" : "to include "}` +
                  `${JSON.stringify(check.equals ?? check.includes)}\n      got ${JSON.stringify(actual)}`)
    }
  }
}
const total = fixtures.reduce((n, f) => n + f.checks.length, 0)
console.log(`${total - failed} of ${total} checks passed in ${fixtures.length} positions`)
process.exit(failed ? 1 : 0)
