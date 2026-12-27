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
import { errorReportsAllowed, setErrorReporter } from '@/composables/errorReports.js'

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
import '@/css/eyegaze.css'          // EyeGaze Chess: big rows and buttons inside the screens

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
  revision : version,
  // No trail of what happened before the error. Honeybadger keeps one by default: the last
  // console lines, clicks, page changes and network requests. The console has every phrase
  // the recognizer heard and every line to be spoken (App.vue), so a report could carry
  // what the player said, though the privacy policy says speech isn't recorded or sent to
  // us. A report still has the error, where it happened in the code, the page and the version.
  breadcrumbsEnabled : false
}

// Which errors are reported. Honeybadger takes this as honeybadger.beforeNotify(reportThis),
// below. It used to be a "beforeNotify" entry in the config above, which Honeybadger
// doesn't read, so until Dec 26 none of these checks ran.
// Counted on the 30 days before then (398 errors): 188 were one burst from a visitor's
// Chrome extension, 21 were bots, 3 a bad connection or a service worker that didn't register.
const EXTENSION = /^(chrome|moz|safari|safari-web|ms-browser)-extension:\/\//
function reportThis(notice) {
  // only from our sites and the ChessVis apps, never from a copy elsewhere (errorReports.js)
  if (!errorReportsAllowed()) return false
  // Use self instead of window so it safely resolves in Web/Service Workers
  const ua = (typeof self !== 'undefined' && self.navigator)
      ? self.navigator.userAgent
      : ''
  const message = String(notice?.message || "")
  if (/googlebot|bingbot|playstore-google|bot|crawler|spider/i.test(ua)) return false
  // (an empty error: "{}", or "UnhandledPromiseRejectionWarning: {}")
  if (message === '{}' || message.endsWith(': {}')) return false
  if (message.includes('network error')) return false
  if (message.includes('Error: Rejected')) return false
  if (message.includes('Failed to register a ServiceWorker')) return false
  // an error inside a browser extension, not in the program: every place in its trace
  // is one of the extension's own files
  const files = (Array.isArray(notice?.backtrace) ? notice.backtrace : []).map((frame) => String(frame?.file || "")).filter(Boolean)
  if (files.length > 0 && files.every((file) => EXTENSION.test(file))) return false
  return true
}

if (import.meta.env.MODE === 'production') {
  console.log("**** this is production with HoneyBadger Error Trapping")
  app.use(HoneybadgerVue, honeybadgerConfig)
  app.config.globalProperties.$honeybadger?.beforeNotify(reportThis)
  setErrorReporter(app.config.globalProperties.$honeybadger)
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
