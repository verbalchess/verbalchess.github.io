import './polyfills.js'          // before anything else: .at() and Object.hasOwn for older browsers
import { createApp } from 'vue'
import App from './App.vue'

import router from './router'

import { createPinia } from 'pinia'
import { version } from '../package.json'

// import Chessboard from './js/henry-chessboard.js'
// import "@/css/henry-chessboardjs.css"

// https://pinia.vuejs.org/core-concepts/outside-component-usage.html#single-page-applications


import HoneybadgerVue from '@honeybadger-io/vue'
import { startAppUpdates } from '@/composables/appUpdate.js'
import { errorReportsAllowed } from '@/composables/errorReports.js'

import { IonicVue } from '@ionic/vue';

/* Core CSS required for Ionic components to work properly */
import '@ionic/vue/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/vue/css/normalize.css';
import '@ionic/vue/css/structure.css';
import '@ionic/vue/css/typography.css';

/* Optional CSS utils that can be commented out */
import '@ionic/vue/css/padding.css';
import '@ionic/vue/css/float-elements.css';
import '@ionic/vue/css/text-alignment.css';
import '@ionic/vue/css/text-transformation.css';
import '@ionic/vue/css/flex-utils.css';
import '@ionic/vue/css/display.css';

import '@/css/henry.css'

// for cm-chessboard
import './css/chessboard.css';
import { installBoardColorCSS } from '@/composables/boardColors.js'
installBoardColorCSS()    // the board color schemes (see boardColors.js)
import './css/arrows.css';
import './css/markers.css';
import "./css/promotion-dialog.css"

/* Theme variables */
import './theme/variables.css';





const pinia = createPinia()
const app = createApp(App)

app.use(IonicVue)
app.use(router)
app.use(pinia)

startAppUpdates()               // a new version: when to look for it, and when to switch

function isBot() {
  const ua = navigator.userAgent.toLowerCase()
  return /googlebot|bingbot|slurp|duckduckbot|baiduspider|yandexbot|facebot|ia_archiver|crawler|spider|bot/.test(ua)
}

const honeybadgerConfig = {
  apiKey: 'hbp_Wko63RgGZzhwHwL2LbOKXl01ZUVhf01rXQyU',
  // "development" under npm run dev, which Honeybadger doesn't report
  environment: import.meta.env.MODE,
  revision : version
}

// Which errors are reported. Honeybadger takes this as honeybadger.beforeNotify(reportThis),
// below. It used to be a "beforeNotify" entry in the config above, which Honeybadger
// doesn't read, so it never ran (found Dec 26).
// OLD_FILTERS: the checks that were in that entry (bots, "network error", "{}",
// "Error: Rejected", a service worker that didn't register). They never ran, so they stay
// off until Henry says to turn them on: they would change which errors he sees.
const OLD_FILTERS = false
function reportThis(notice) {
  // only from our sites and the ChessVis apps, never from a copy elsewhere (errorReports.js)
  if (!errorReportsAllowed()) return false
  if (!OLD_FILTERS) return true
  // Use self instead of window so it safely resolves in Web/Service Workers
  const ua = (typeof self !== 'undefined' && self.navigator)
      ? self.navigator.userAgent
      : ''
  const message = String(notice?.message || "")
  if (/googlebot|bingbot|playstore-google|bot|crawler|spider/i.test(ua)) return false
  if (message === '{}') return false
  if (message.includes('network error')) return false
  if (message.includes('Error: Rejected')) return false
  if (message.includes('Failed to register a ServiceWorker')) return false
  return true
}

if (import.meta.env.MODE === 'production') {
  console.log("**** this is production with HoneyBadger Error Trapping")
  app.use(HoneybadgerVue, honeybadgerConfig)
  app.config.globalProperties.$honeybadger?.beforeNotify(reportThis)
}
else {
  console.log("**** this is DEVELOPMENT")
}

// ?a=privacy and ?a=tos: the privacy policy and the terms, plain pages of their own (public/)
const plainPage = new URLSearchParams(location.search).get('a')
if (plainPage == 'privacy' || plainPage == 'tos')
  location.replace('/' + plainPage + '.html')
else
  router.isReady().then(() => {
    app.mount('#app');
  });

// createApp(App).use(createPinia()).use(router).mount('#app')
