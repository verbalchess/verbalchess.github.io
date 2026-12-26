// Send the daily count and error reports: Yes or No (Preferences > Your Data, Sync &
// Connections). Henry, Dec 26, after a reader of the code on r/ALS found no way to turn
// them off. No stops, from this device:
//   the daily count              usagePing.js
//   the report on moving old data  importPing.js (it asks usagePing.js)
//   error reports to Honeybadger   errorReports.js, read when an error happens (src/main.js)
// It doesn't stop what the program needs in order to work: the recorded voices, Lichess,
// Dropbox. Kept per device, for every profile on it, and not synced (profileStorage.js
// DEVICE_KEYS). Read straight from localStorage each time, so a change needs no restart,
// and so a report made before the program has started (main.js) sees it too.
const KEY = "sendReports"          // "no": nothing is sent. Missing: sent

export function reportsOn() {
  try { return localStorage.getItem(KEY) != "no" } catch (e) { return true }
}
export function setReportsOn(yes) {
  try { yes ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, "no") } catch (e) {}
}
