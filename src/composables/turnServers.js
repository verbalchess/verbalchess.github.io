// Learn With Coach: the coach's relay (TURN) servers, for the voice chat and
// the board where the devices can't reach each other directly (strict
// school, office or mobile networks). As ChessVis, from Twilio's Network
// Traversal Service: the coach's own Twilio account, entered once and kept
// on the coach's device only (never synced). Or a TURN server typed in
// (from any provider that gives a fixed user name and password).
//
//   { mode : "none" | "twilio" | "manual",
//     accountSid, keySid, secret,          Twilio: an API key (or the Auth Token, keySid empty)
//     urls, username, credential }        manual

import { storage } from '@/composables/profileStorage.js'

const KEY = "learnRelay"

export function loadRelay() {
  try {
    return { mode : "none", accountSid : "", keySid : "", secret : "", urls : "", username : "", credential : "",
             ...JSON.parse(storage.getItem(KEY) || "{}") }
  } catch (e) {
    return { mode : "none", accountSid : "", keySid : "", secret : "", urls : "", username : "", credential : "" }
  }
}

export function saveRelay(relay) {
  try { storage.setItem(KEY, JSON.stringify(relay)) } catch (e) {}
}

// Resolves to { iceServers : [...] } or { iceServers : [], error : "what went wrong" }.
export async function relayServers(relay = loadRelay()) {
  if (relay.mode == "manual") {
    const urls = relay.urls.split(/[\s,]+/).filter((u) => u)
    if (!urls.length) return { iceServers : [], error : "No TURN server address." }
    return { iceServers : [{ urls, username : relay.username, credential : relay.credential }] }
  }
  if (relay.mode != "twilio") return { iceServers : [] }
  const account = relay.accountSid.trim(), key = relay.keySid.trim() || account, secret = relay.secret.trim()
  if (!account || !secret) return { iceServers : [], error : "The Twilio details aren't complete." }
  let response
  try {
    response = await fetch("https://api.twilio.com/2010-04-01/Accounts/" + encodeURIComponent(account) + "/Tokens.json", {
      method : "POST",
      headers : { Authorization : "Basic " + btoa(key + ":" + secret), "Content-Type" : "application/x-www-form-urlencoded" },
      body : "Ttl=14400"
    })
  } catch (e) {
    // a browser blocks the answer when Twilio doesn't allow web pages to ask
    return { iceServers : [], error : "Twilio can't be reached from here." }
  }
  if (response.status == 401) return { iceServers : [], error : "Twilio didn't accept the details." }
  if (!response.ok) return { iceServers : [], error : "Twilio: " + response.status }
  const json = await response.json()
  const servers = (json.ice_servers || []).map((s) => {
    const server = { urls : s.urls || s.url }
    if (s.username) { server.username = s.username; server.credential = s.credential }
    return server
  })
  return { iceServers : servers }
}
