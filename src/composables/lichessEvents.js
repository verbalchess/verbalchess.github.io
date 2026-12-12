// One app-wide connection to Lichess's event stream (GET /api/stream/event),
// while the user is connected to Lichess, so challenges from friends reach
// Verbal Chess wherever the user is in the app. Lichess sends any challenges
// already waiting as soon as the stream opens, keeps games through dropped
// connections, and holds correspondence games: Verbal Chess only listens.
//
// The Lichess challenge and game screens open their own streams, so this one
// is paused while they're showing (setLichessEventsPaused), and while the app
// is in the background.

const EVENT_STREAM = "https://lichess.org/api/stream/event"
const RETRY_FIRST_MS = 5000
const RETRY_MAX_MS = 60000

const listeners = []
let controller = null
let paused = false
let tokenOf = () => ""
let retryMs = RETRY_FIRST_MS
let retryTimer = null

export function onLichessEvent(listener) {
  listeners.push(listener)
}

// getToken: () => the Lichess access token, or "" when not connected
export function startLichessEvents(getToken) {
  tokenOf = getToken
  document.addEventListener("visibilitychange", () => update())
  window.addEventListener("online", () => update())
  update()
}

export function setLichessEventsPaused(value) {
  if (paused == value)
    return
  paused = value
  update()
}

// connect or disconnect to match what's wanted now
export function update() {
  const wanted = !paused && document.visibilityState == "visible" && tokenOf() != ""
  if (wanted && !controller) {
    clearTimeout(retryTimer)
    listen()
  }
  else
  if (!wanted && controller) {
    controller.abort()
    controller = null
  }
}

async function listen() {
  const mine = new AbortController()
  controller = mine
  try {
    const response = await fetch(EVENT_STREAM, {
      headers : { "Authorization" : "Bearer " + tokenOf(), "Accept" : "application/x-ndjson" },
      signal : mine.signal,
    })
    if (!response.ok)
      throw new Error("lichess events " + response.status)
    retryMs = RETRY_FIRST_MS
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let pending = ""
    for (;;) {
      const { value, done } = await reader.read()
      if (done)
        break
      pending += decoder.decode(value, { stream : true })
      const lines = pending.split("\n")
      pending = lines.pop()                 // a line can arrive in two pieces
      for (const line of lines)
        if (line.trim())
          try { tell(JSON.parse(line)) } catch (e) {}
    }
  } catch (e) {}
  if (controller == mine) {
    // the stream ended by itself (network, Lichess restarting): try again, more slowly each time
    controller = null
    retryTimer = setTimeout(update, retryMs)
    retryMs = Math.min(retryMs * 2, RETRY_MAX_MS)
  }
}

function tell(event) {
  for (const listener of listeners)
    try { listener(event) } catch (e) {}
}

async function challengeAction(id, action, body) {
  const response = await fetch("https://lichess.org/api/challenge/" + encodeURIComponent(id) + "/" + action, {
    method : "POST",
    headers : { "Authorization" : "Bearer " + tokenOf(), "Content-Type" : "application/x-www-form-urlencoded" },
    body : body ? new URLSearchParams(body) : undefined,
  })
  return response.ok
}

export function acceptChallenge(id) {
  return challengeAction(id, "accept")
}

// reason: one of Lichess's decline reasons ("generic", "later", "standard", ...)
export function declineChallenge(id, reason = "generic") {
  return challengeAction(id, "decline", { reason })
}

// "Henry (1650) challenges you: 10 minutes + 5 seconds, casual, you play Black."
// (in English; App.vue translates the pieces)
export function describeChallenge(c) {
  const who = c.challenger ? c.challenger.name + (c.challenger.rating ? " (" + c.challenger.rating + ")" : "") : "Someone"
  const tc = c.timeControl || {}
  let time = "no clock"
  if (tc.type == "clock")
    time = Math.round(tc.limit / 60 * 100) / 100 + " minutes + " + tc.increment + " seconds"
  else
  if (tc.type == "correspondence")
    time = tc.daysPerTurn + (tc.daysPerTurn == 1 ? " day" : " days") + " per move"
  const theirColor = c.color
  const mine = theirColor == "white" ? "Black" : theirColor == "black" ? "White" : "a random colour"
  return { who, time, rated : c.rated ? "rated" : "casual", color : mine }
}

// is this event a challenge waiting for this user?
export function isChallengeForMe(event, myId) {
  const c = event && event.type == "challenge" && event.challenge
  return !!c && (c.status == null || c.status == "created") && !!c.destUser &&
         c.destUser.id == String(myId).toLowerCase()
}
