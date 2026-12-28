// The landing pages and the store apps.
import { inNativeApp } from '@/composables/nativeBridge.js'
import { IS_CHESSVIS } from '@/composables/appFlavour.js'

// Turn each on once ITS new Android and iOS apps are BOTH in the stores. The landing page then offers
// Android, iOS and web as equals (Henry, Dec 25). Until then the store buttons lead to the old apps, so
// Verbal Chess recommends the web version, and ChessVis says the store apps are not yet updated.
// The plain-text landing pages written at build time (scripts/landingPages.mjs) read these two
// lines from this file, and get their store buttons from the same switches.
const VERBAL_CHESS_APPS_OUT = false
const CHESSVIS_APPS_OUT = false

// To see it before: ?a=landing&apps=new (read here, as the page loads: App.vue then clears the address)
export const newApps = (IS_CHESSVIS ? CHESSVIS_APPS_OUT : VERBAL_CHESS_APPS_OUT) ||
                       new URLSearchParams(window.location.search).get("apps") == "new"

// Inside one of the store apps: no store links there (Apple can refuse an app that points to Google Play)
export function inStoreApp() {
  try { return inNativeApp() || !!window.Capacitor?.isNativePlatform?.() } catch (e) { return false }
}
