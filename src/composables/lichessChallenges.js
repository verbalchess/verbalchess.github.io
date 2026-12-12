// Answering a friend's challenge on Lichess, from the Lichess challenge screen
// (LichessChallengeView.vue), which already listens to Lichess's event stream.
// Friends who want to play both go to that screen: one challenges, the other
// sees the challenge there, and Lichess keeps the game from then on (dropped
// connections, resuming, correspondence).

async function challengeAction(token, id, action, body) {
  const response = await fetch("https://lichess.org/api/challenge/" + encodeURIComponent(id) + "/" + action, {
    method : "POST",
    headers : { "Authorization" : "Bearer " + token, "Content-Type" : "application/x-www-form-urlencoded" },
    body : body ? new URLSearchParams(body) : undefined,
  })
  return response.ok
}

export function acceptChallenge(token, id) {
  return challengeAction(token, id, "accept")
}

// reason: one of Lichess's decline reasons ("generic", "later", "standard", ...)
export function declineChallenge(token, id, reason = "generic") {
  return challengeAction(token, id, "decline", { reason })
}

// is this event a challenge waiting for this user?
export function isChallengeForMe(event, myId) {
  const c = event && event.type == "challenge" && event.challenge
  return !!c && (c.status == null || c.status == "created") && !!c.destUser &&
         c.destUser.id == String(myId).toLowerCase()
}

// the pieces of "Henry (1650) challenges you: 10 minutes + 5 seconds, casual, you play Black."
// in English, for the screen to translate
export function describeChallenge(c) {
  const who = c.challenger ? c.challenger.name + (c.challenger.rating ? " (" + c.challenger.rating + ")" : "") : "Someone"
  const tc = c.timeControl || {}
  let time = "no clock"
  if (tc.type == "clock")
    time = Math.round(tc.limit / 60 * 100) / 100 + " minutes + " + tc.increment + " seconds"
  else
  if (tc.type == "correspondence")
    time = tc.daysPerTurn + (tc.daysPerTurn == 1 ? " day" : " days") + " per move"
  const mine = c.color == "white" ? "Black" : c.color == "black" ? "White" : "a random colour"
  return { who, time, rated : c.rated ? "rated" : "casual", color : mine }
}
