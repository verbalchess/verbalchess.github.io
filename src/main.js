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
import { registerSW } from 'virtual:pwa-register'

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

// A new version of the app, once downloaded, waits until the app is out of sight (another
// app, the phone locked) and then reloads into it, so it never restarts in the middle of
// a game or a line being spoken. If the app is closed first, the next time it's opened
// is the new version.
let updateWaiting = false
const updateApp = registerSW({
  onNeedRefresh() {
    updateWaiting = true
    if (document.visibilityState == 'hidden')
      updateApp()
  },
  onRegisterError(error) {
    console.warn('SW registration failed:', error)
  }
})
document.addEventListener('visibilitychange', () => {
  if (updateWaiting && document.visibilityState == 'hidden')
    updateApp()                       // the new version takes over; the page reloads
})

function isBot() {
  const ua = navigator.userAgent.toLowerCase()
  return /googlebot|bingbot|slurp|duckduckbot|baiduspider|yandexbot|facebot|ia_archiver|crawler|spider|bot/.test(ua)
}

const honeybadgerConfig = {
  apiKey: 'hbp_Wko63RgGZzhwHwL2LbOKXl01ZUVhf01rXQyU',
  // "development" under npm run dev, which Honeybadger doesn't report
  environment: import.meta.env.MODE,
  revision : version,
    beforeNotify: (notice) => {
      // Use self instead of window so it safely resolves in Web/Service Workers
      const ua = (typeof self !== 'undefined' && self.navigator)
          ? self.navigator.userAgent
          : ''
      if (/googlebot|bingbot|playstore-google|bot|crawler|spider/i.test(ua)) return false
      if (notice.message === '{}') return false
      if (notice.message.includes('network error')) return false
      if (notice.message.includes('Error: Rejected')) return false
      if (notice.message.includes('Failed to register a ServiceWorker')) return false

      return true;
    }
}

if (import.meta.env.MODE === 'production') {
  console.log("**** this is production with HoneyBadger Error Trapping")
  app.use(HoneybadgerVue, honeybadgerConfig)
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
