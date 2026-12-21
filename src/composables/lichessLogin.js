// Connecting to Lichess entirely in the browser: OAuth 2 with PKCE.
//
// Lichess accepts public clients (any client id, no secret), so no server is
// needed to get the token. The steps:
//   1. startLichessLogin() makes a one-time secret (the code verifier), keeps
//      it in localStorage, and sends this tab to lichess.org with its SHA-256
//      fingerprint (the code challenge).
//   2. The user approves on Lichess, which sends the tab back to this app's
//      address with ?code=...&state=... (Lichess drops any query of its own
//      in the return address, so it can't carry an "a=" action). App.vue
//      copies those into localStorage (url_code, url_state) as it does for
//      every URL option, sees a sign-in waiting, and opens the Lichess
//      Connect screen.
//   3. finishLichessLogin() trades the code and the secret for the token at
//      lichess.org/api/token, then asks lichess.org/api/account whose it is.
//
// The token then lives in the browser (connectionStore), which is all the
// Lichess screens need. The hosted version also saves it on the server for
// the user's account; a standalone build would skip that step.

import { storage } from '@/composables/profileStorage.js'

const CLIENT_ID = "verbalchess.fun"
const SCOPES = "board:play challenge:write tournament:write follow:read"
export const LICHESS_RETURN_ACTION = "lichess_connected"
const PENDING_KEY = "lichessLoginPending"
const PENDING_MAX_AGE_MS = 30 * 60 * 1000     // a sign-in left longer than this starts over

function base64url(bytes) {
  let text = ""
  for (const b of bytes)
    text += String.fromCharCode(b)
  return btoa(text).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

function redirectUri() {
  return inStoreApp() ? APP_RETURN : window.location.origin + "/"
}

// ---- the ChessVis apps (Capacitor; Henry, Dec 21): the app's own address (capacitor://localhost,
// https://localhost) can't be opened from a browser, so Lichess sends the person back to the
// app's link scheme instead, which the phone opens in the app (Info.plist CFBundleURLTypes,
// AndroidManifest intent-filter in chessvis_free). Lichess opens in a sign-in sheet over the
// app (the Browser plugin), which is closed when the link comes back.
const APP_RETURN = "com.conceptual.chessvis://lichess"
function capacitor() {
  try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor : null } catch (e) { return null }
}
function inStoreApp() {
  return !!capacitor()
}

// The link the app was opened by: the return from Lichess goes to this page's address with its
// ?code=...&state=..., so App.vue goes on exactly as on the website.
function cameBack(url) {
  if (!url || !String(url).startsWith(APP_RETURN))
    return
  const query = String(url).split("?")[1] || ""
  try { capacitor()?.Plugins?.Browser?.close() } catch (e) {}
  window.location.replace(window.location.origin + "/?" + query)
}

// App.vue, at start: in the ChessVis apps, listen for the return link (and look at the one that
// started the app, if the phone closed it while the person was at Lichess).
export function listenForAppReturns() {
  const app = capacitor()?.Plugins?.App
  if (!app)
    return
  try {
    app.addListener("appUrlOpen", (event) => cameBack(event && event.url))
    app.getLaunchUrl?.().then((launch) => {
      if (launch && launch.url && storage.getItem(PENDING_KEY) != null)
        cameBack(launch.url)
    }).catch(() => {})
  } catch (e) {}
}

// True when this page load is the return from Lichess's sign-in page:
// Lichess sent a code (or an error) and a state, and a sign-in was started here.
export function isReturnFromLichess() {
  return storage.getItem(PENDING_KEY) != null &&
         storage.getItem("url_state") != null &&
         (storage.getItem("url_code") != null || storage.getItem("url_error") != null)
}

// Sends this tab to Lichess. Needs a secure page (https or localhost) for crypto.subtle.
export async function startLichessLogin() {
  const verifier = base64url(crypto.getRandomValues(new Uint8Array(32)))
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))
  const challenge = base64url(new Uint8Array(digest))
  const state = base64url(crypto.getRandomValues(new Uint8Array(16)))

  storage.setItem(PENDING_KEY, JSON.stringify({ verifier, state, when: Date.now() }))

  const query = new URLSearchParams({
    response_type: "code",
    client_id: CLIENT_ID,
    redirect_uri: redirectUri(),
    code_challenge_method: "S256",
    code_challenge: challenge,
    scope: SCOPES,
    state: state,
  })
  const url = "https://lichess.org/oauth?" + query.toString()
  const browser = capacitor()?.Plugins?.Browser
  if (browser)
    browser.open({ url }).catch(() => window.location.assign(url))
  else
    window.location.assign(url)
}

function takeUrlValue(name) {
  const value = storage.getItem("url_" + name)
  storage.removeItem("url_" + name)
  return value
}

// Finishes the sign-in after the return from Lichess.
// Resolves to { token, lichessUserid } or { error: "message for the user" }.
export async function finishLichessLogin() {
  const code = takeUrlValue("code")
  const state = takeUrlValue("state")
  const lichessError = takeUrlValue("error")
  takeUrlValue("error_description")

  let pending = null
  try {
    pending = JSON.parse(storage.getItem(PENDING_KEY))
  } catch (e) {
    pending = null
  }
  storage.removeItem(PENDING_KEY)

  if (lichessError)
    return { error: "Lichess didn't give permission (" + lichessError + ")." }
  if (!code || !state)
    return { error: "Lichess didn't send the sign-in back. Please try Connect again." }
  if (!pending || pending.state !== state || Date.now() - pending.when > PENDING_MAX_AGE_MS)
    return { error: "This sign-in didn't start here, or took too long. Please try Connect again." }

  let token = ""
  try {
    const response = await fetch("https://lichess.org/api/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", "Accept": "application/json" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code: code,
        code_verifier: pending.verifier,
        redirect_uri: redirectUri(),
        client_id: CLIENT_ID,
      }),
    })
    const json = await response.json()
    token = json.access_token || ""
    if (!token)
      return { error: "Lichess didn't give a token (" + (json.error_description || json.error || response.status) + ")." }
  } catch (e) {
    return { error: "Couldn't reach Lichess to finish connecting: " + e.message }
  }

  try {
    const response = await fetch("https://lichess.org/api/account", {
      headers: { "Authorization": "Bearer " + token, "Accept": "application/json" },
    })
    const account = await response.json()
    if (!account.id)
      return { error: "Connected, but Lichess didn't say which account. Please try again." }
    return { token: token, lichessUserid: account.id }
  } catch (e) {
    return { error: "Couldn't read your Lichess account: " + e.message }
  }
}
