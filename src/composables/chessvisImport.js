// "Get my ChessVis data": the user's repertoires from ChessVis (the same account as
// the Verbal Chess server version), brought onto this device. One direction only,
// and it can be done again at any time (chessvis_export_user_data.php).
//
// Each ChessVis repertoire comes in as "Name (ChessVis)". Done again:
//   - a repertoire that hasn't changed on ChessVis since it was pulled: nothing happens,
//     whatever was done with the copy here (kept, edited, deleted)
//   - one that has changed: its copy is brought up to date, if it hasn't been edited
//     here; if it has (or was deleted), a new "(ChessVis)" copy comes in beside it
//   - one deleted on ChessVis: its copy goes, if it hasn't been edited here
// A copy edited here (its moves, comments or name) becomes the user's own: "(ChessVis)"
// comes off its name and pulling no longer changes it (repertoireData.js detachPulled).
//
// The version last pulled of each ChessVis repertoire is kept as "chessvis.pulled.<key>"
// (synced, so another device doesn't bring in the same copy again).

import { Chess } from 'chess.js'
import { logSet } from '@/composables/userData.js'
import { positionKey, bandOf } from '@/composables/explorerData.js'
import { loadRepertoires, storeRepertoire, loadMoves, storePosition, deleteRepertoire, newId,
         PERCENT_TARGETS, PULLED_SUFFIX } from '@/composables/repertoireData.js'

const SERVER = "https://www.chessvis.com/"
const COOKIE_KEY = "chessvisCookie"          // this device only (not synced)
const EMAIL_KEY = "chessvisEmail"
const PULLED_KEY = "chessvisPulled"          // { key : version }
const ROOT = "0~147869767"                   // ChessVis's start: index 0 ~ the start's fenid4

// ---- signing in

export function chessvisEmail() {
  try { return localStorage.getItem(COOKIE_KEY) ? (localStorage.getItem(EMAIL_KEY) || "") : "" } catch (e) { return "" }
}

export function isChessvisSignedIn() {
  try { return !!localStorage.getItem(COOKIE_KEY) } catch (e) { return false }
}

export function chessvisSignOut() {
  try {
    localStorage.removeItem(COOKIE_KEY)
    localStorage.removeItem(EMAIL_KEY)
  } catch (e) {}
}

async function post(program, fields) {
  const response = await fetch(SERVER + program, { method : "POST", body : new URLSearchParams(fields) })
  if (!response.ok)
    throw new Error("server")
  return await response.json()
}

// "" when signed in, else the reason: "email", "password" or "server"
export async function chessvisSignIn(email, password) {
  let json
  try {
    json = await post("chessvis_login.php", { e : email.trim(), p : password })
  } catch (e) {
    return "server"
  }
  if (json.stat == "e") return "email"
  if (json.stat != "g" || !json.cookie) return "password"
  try {
    localStorage.setItem(COOKIE_KEY, json.cookie)
    localStorage.setItem(EMAIL_KEY, email.trim())
  } catch (e) {}
  return ""
}

// ---- ChessVis's moves -> this app's, position by position

// moves: [index_of_parent, from_fenid4, index_this_move, to_fenid4, san, comment];
// a move's position is the one its parent row leads to (ROOT: the start)
export function positionsFromRows(rows) {
  const children = {}
  for (const row of rows) {
    const from = row[0] + "~" + row[1]
    ;(children[from] = children[from] || []).push(row)
  }
  const positions = {}
  const seen = new Set()
  const stack = [[ROOT, new Chess().fen()]]
  while (stack.length) {
    const [combined, fen] = stack.pop()
    if (seen.has(combined))
      continue
    seen.add(combined)
    const key = positionKey(fen)
    for (const row of children[combined] || []) {
      const chess = new Chess(fen)
      let move
      try { move = chess.move(row[4]) } catch (e) { continue }      // not legal there: left out with what follows it
      const uci = move.from + move.to + (move.promotion || "")
      const list = positions[key] = positions[key] || []
      if (!list.some((m) => m.uci == uci))
        list.push({ uci, san : move.san, comment : row[5] || "" })
      stack.push([row[2] + "~" + row[3], chess.fen()])
    }
  }
  return positions
}

// ChessVis keeps the target as percent * 10000; the nearest of this app's
export function percentFrom(percentage) {
  const percent = (percentage || 0) / 10000
  return PERCENT_TARGETS.reduce((best, p) => Math.abs(p - percent) < Math.abs(best - percent) ? p : best)
}

// ---- pulling

function pulledVersions() {
  try { return JSON.parse(localStorage.getItem(PULLED_KEY)) || {} } catch (e) { return {} }
}

// log false when the change came from another device (dataRules.js)
export function storePulled(key, version, log = true) {
  const all = pulledVersions()
  if (version == null)
    delete all[key]
  else
    all[key] = version
  try { localStorage.setItem(PULLED_KEY, JSON.stringify(all)) } catch (e) {}
  if (log)
    logSet("chessvis.pulled." + key, version == null ? null : version)
}

// the copy here of a ChessVis repertoire that hasn't been edited here
function linkedCopy(key) {
  return loadRepertoires().find((r) => r.chessvis && r.chessvis.key == key) || null
}

function writeMoves(id, positions) {
  const old = loadMoves(id)
  for (const key of Object.keys(old))
    if (!positions[key])
      storePosition(id, key, null)
  for (const [key, list] of Object.entries(positions))
    if (JSON.stringify(old[key]) != JSON.stringify(list))
      storePosition(id, key, list)
}

function bringIn(rep, copy) {
  const now = Date.now()
  const info = copy ? { ...copy } :
               { id : newId(), drill : !!rep.drill, locked : !!rep.locked,
                 band : bandOf(rep.rating_min), bandTo : bandOf(rep.rating_max),
                 percent : percentFrom(rep.percentage), created : (rep.created || 0) * 1000 || now }
  info.name = rep.name + PULLED_SUFFIX
  info.color = rep.white ? "w" : "b"
  info.chessvis = { key : rep.key, version : rep.version }
  info.updated = now
  storeRepertoire(info.id, info)
  writeMoves(info.id, positionsFromRows(rep.moves || []))
}

// { added, updated, removed, unchanged } or { error : "signin" | "server" }
export async function pullChessvisData() {
  let cookie = ""
  try { cookie = localStorage.getItem(COOKIE_KEY) || "" } catch (e) {}
  if (!cookie)
    return { error : "signin" }
  let json
  try {
    json = await post("chessvis_export_user_data.php", { cook : "7", cookie, parts : "repertoires" })
  } catch (e) {
    return { error : "server" }
  }
  if (json.error == "signin") {
    chessvisSignOut()
    return { error : "signin" }
  }
  if (json.error || !Array.isArray(json.repertoires))
    return { error : "server" }

  const result = { added : 0, updated : 0, removed : 0, unchanged : 0 }
  const pulled = pulledVersions()
  for (const rep of json.repertoires) {
    if (!rep || !rep.key)
      continue
    const copy = linkedCopy(rep.key)
    if (rep.deleted) {
      if (copy) {
        deleteRepertoire(copy.id)
        result.removed++
      }
      if (pulled[rep.key] != null)
        storePulled(rep.key, null)
      continue
    }
    if (pulled[rep.key] == rep.version) {
      result.unchanged++
      continue
    }
    bringIn(rep, copy)
    storePulled(rep.key, rep.version)
    copy ? result.updated++ : result.added++
  }
  return result
}
