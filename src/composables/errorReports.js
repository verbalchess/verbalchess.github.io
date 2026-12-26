// Where errors may be reported to Honeybadger (Henry, Dec 26): only where the program is
// ours. The key is public, in src/main.js, so a copy of the program published on someone
// else's site would otherwise send its visitors' errors to our project. As with the usage
// count (usagePing.js) and the cloud voices, a copy elsewhere, or a production build on a
// development machine, sends nothing.
//   our sites:         verbalchess.github.io (the Verbal Chess apps load it too),
//                      verbalchess.fun (and old.verbalchess.fun), chessvis.com
//   the ChessVis apps: they carry their own copy, at capacitor://localhost or
//                      https://localhost, so they are known by Capacitor
// Someone who runs a copy puts in their own key and their own address (README).
import { reportsOn } from '@/composables/reportsSetting.js'

const OUR_SITE = /^verbalchess\.github\.io$|(^|\.)verbalchess\.fun$|^(www\.)?chessvis\.com$/

export function errorReportsAllowed() {
  try {
    if (!reportsOn())                 // turned off in Preferences, on this device
      return false
    if (typeof location != "undefined" && OUR_SITE.test(location.hostname))
      return true
    return typeof window != "undefined" && !!window.Capacitor?.isNativePlatform?.()
  } catch (e) { return false }
}
