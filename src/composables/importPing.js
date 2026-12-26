// Whether an old user's data came over the first time the new app opened, told to the
// server (app_import_ping.php), so problems show up without anyone having to write in
// (Henry, Dec 23). Guest or account, how it ended and how many of each came in, with a random
// number made for this report: it says that a failure one day and a success the next were
// the same device's, and nothing else carries it (the day's ping, usagePing.js, has no
// number for the device). No name, email or sign-in.
//
// A report is kept until the server has taken it, so one made without a connection goes at
// the next start. The same outcome isn't sent twice in a day.

import { IS_CHESSVIS } from '@/composables/appFlavour.js'
import { pingsAllowed, pingNumber, appPlatform } from '@/composables/usagePing.js'

const ENDPOINT = "https://www.chessvis.com/app_import_ping.php"
const KEY = "importPing"                      // { id, last : "day outcome", waiting : fields }

function read() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) { return {} }
}
function write(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch (e) {}
}

export function reportImport(result) {
  if (!pingsAllowed()) return
  const outcome = result.error || "ok"
  const last = new Date().toDateString() + " " + outcome
  const state = read()
  if (state.last == last) return
  const count = (n) => String(Math.min(n || 0, 9999999))
  const id = state.id || pingNumber()              // this report's own number, kept for a later try
  write({ id, last, waiting : {
    id, app : IS_CHESSVIS ? "chessvis" : "verbal", platform : appPlatform(),
    version : String(import.meta.env.VITE_APP_VERSION || "").slice(0, 16), guest : result.guest ? "1" : "0", outcome,
    repertoires : count((result.added || 0) + (result.updated || 0)), puzzles : count(result.puzzles),
    games : count(result.games), visualization : count(result.visualization), seconds : count(result.seconds) } })
  sendWaitingReport()
}

// also at each start, for one that didn't get through
export async function sendWaitingReport() {
  const { waiting } = read()
  if (!waiting || !pingsAllowed()) return
  try {
    const response = await fetch(ENDPOINT, { method : "POST", body : new URLSearchParams(waiting), keepalive : true })
    if (response.ok && (await response.json()).ok) {
      const state = read()
      if (JSON.stringify(state.waiting) == JSON.stringify(waiting))
        write({ id : state.id, last : state.last })
    }
  } catch (e) {}
}
