// Whether an old user's data came over the first time the new app opened, told to the
// server (app_import_ping.php), so problems show up without anyone having to write in
// (Henry, Dec 23). The same anonymous random id as the day's ping (usagePing.js), guest or
// account, how it ended and how many of each came in. No name, email or sign-in.
//
// A report is kept until the server has taken it, so one made without a connection goes at
// the next start. The same outcome isn't sent twice in a day.

import { IS_CHESSVIS } from '@/composables/appFlavour.js'
import { nativeApp } from '@/composables/nativeBridge.js'
import { pingsAllowed, installId } from '@/composables/usagePing.js'

const ENDPOINT = "https://www.chessvis.com/app_import_ping.php"
const KEY = "importPing"                      // { last : "day outcome", waiting : fields }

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
  write({ last, waiting : {
    id : installId(), app : IS_CHESSVIS ? "chessvis" : "verbal", platform : nativeApp() || "web",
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
        write({ last : state.last })
    }
  } catch (e) {}
}
