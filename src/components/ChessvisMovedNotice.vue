<template>
  <!-- The ChessVis build, for someone who used the old ChessVis on this device or in this
       browser (Henry, Dec 21): their data is now kept on the device, and what was brought
       over. Over every screen, until they tap OK, which waits for the automatic import. -->
  <div v-if="shown" class="cvm-backdrop" role="dialog" aria-modal="true" aria-labelledby="cvm-title">
    <div class="cvm-box">
      <h2 id="cvm-title">{{ T("ChessVis has changed: your data is now kept on this device") }}</h2>
      <p>{{ T("ChessVis no longer keeps your puzzles, repertoires and games on its server. They now live on this device, in this app.") }}</p>

      <p v-if="state == 'working'" class="cvm-working">{{ T("Bringing your ChessVis data over...") }}</p>
      <template v-else-if="state == 'done'">
        <p v-if="lines.length"><b>{{ T("We've brought your data over:") }}</b></p>
        <ul v-if="lines.length">
          <li v-for="line in lines" :key="line">{{ line }}</li>
        </ul>
        <p v-else-if="counted"><b>{{ T("There was nothing to bring over from ChessVis.") }}</b></p>
        <p v-else><b>{{ T("Your ChessVis data has been brought over.") }}</b></p>
      </template>
      <p v-else class="cvm-problem">{{ T("Your data couldn't be brought over just now. It will try again next time, or use Get my ChessVis data in Preferences.") }}</p>

      <p>{{ otherDevices }}</p>
      <p>{{ T("Keep your devices in step, with a backup: connect your own Dropbox.") }}</p>

      <div class="cvm-buttons">
        <button type="button" class="cvm-button cvm-secondary" :disabled="state == 'working'" @click="setUpDropbox">
          {{ T("Set Up Dropbox") }}
        </button>
        <button type="button" class="cvm-button" :disabled="state == 'working'" @click="ok">{{ T("OK") }}</button>
      </div>
    </div>
  </div>
</template>

<script setup>
  import { ref, computed } from 'vue'
  import { translatePhrase, translateEnglishWords } from '@/composables/translation.js'
  import { IS_CHESSVIS } from '@/composables/appFlavour.js'
  import { oldChessvisUser, whenAutoPulled } from '@/composables/chessvisImport.js'
  import { storage } from '@/composables/profileStorage.js'
  import { useConnectionStore } from '@/stores/connectionStore'

  const T = translatePhrase
  const SEEN_KEY = "chessvisMovedNotice"        // "ok" once OK (or Set Up Dropbox) is tapped

  const connectionStore = useConnectionStore()
  const capital = (w) => w ? w.charAt(0).toUpperCase() + w.slice(1) : w

  function wanted() {
    if (!IS_CHESSVIS)
      return false
    try { if (storage.getItem(SEEN_KEY) == "ok") return false } catch (e) { return false }
    return !!oldChessvisUser()
  }

  const shown = ref(wanted())
  const state = ref("working")       // working, done, problem
  const result = ref({})

  if (shown.value)
    whenAutoPulled().then((r) => {
      result.value = r || {}
      state.value = r && r.error ? "problem" : "done"
    })

  const number = (n) => Number(n || 0).toLocaleString()
  // {} : brought over before the counts were kept
  const counted = computed(() => "added" in result.value)
  const lines = computed(() => {
    const r = result.value, out = []
    const repertoires = (r.added || 0) + (r.updated || 0)
    if (repertoires) out.push(T("Repertoires: {1}").replace("{1}", number(repertoires)))
    if (r.puzzles) out.push(T("Puzzles: {1}").replace("{1}", number(r.puzzles)))
    if (r.games) out.push(T("Games: {1}").replace("{1}", number(r.games)))
    if (r.visualization) out.push(T("Visualization sessions: {1}").replace("{1}", number(r.visualization)))
    return out
  })

  const otherDevices = T("On your other devices: sign in once under {1} > {2} > {3}.")
    .replace("{1}", capital(translateEnglishWords("Preferences")))      // (word lookups come back in lower case)
    .replace("{2}", T("Your Data, Sync & Connections"))
    .replace("{3}", T("Get my ChessVis data"))

  function seen() {
    try { storage.setItem(SEEN_KEY, "ok") } catch (e) {}
    shown.value = false
  }

  function ok() {
    seen()
  }

  // into the app, at the Dropbox panel of Your Data, Sync & Connections (as the landing page's)
  function setUpDropbox() {
    seen()
    try {
      sessionStorage.setItem("dataMenuPanel", "dropbox")
      sessionStorage.setItem("afterLanding", "/datamenu")
    } catch (e) {}
    connectionStore.setStartOnLandingPage("no")
    connectionStore.setRunRequestFromLandingPage("yes")
    location.reload()
  }
</script>

<style scoped>
.cvm-backdrop { position: fixed; inset: 0; z-index: 30000; background: rgba(0, 0, 0, 0.6);
                display: flex; align-items: center; justify-content: center;
                padding: calc(16px + env(safe-area-inset-top)) 16px calc(16px + env(safe-area-inset-bottom)); }
.cvm-box { background: #1a1a2e; color: #e8e8f0; border-radius: 14px; max-width: 520px; width: 100%;
           max-height: 100%; overflow-y: auto; padding: 22px 22px 18px; box-shadow: 0 10px 40px rgba(0,0,0,0.5);
           line-height: 1.45; }
.cvm-box h2 { margin: 0 0 12px; font-size: 1.3em; line-height: 1.3; color: #fff; }
.cvm-box p { margin: 0 0 12px; }
.cvm-box ul { margin: 0 0 12px; padding-left: 22px; }
.cvm-working { font-style: italic; color: #AFA9EC; }
.cvm-problem { color: #e0b96a; }
.cvm-buttons { display: flex; gap: 10px; justify-content: flex-end; flex-wrap: wrap; margin-top: 6px; }
.cvm-button { border: none; border-radius: 8px; padding: 11px 22px; font-size: 1em; font-weight: 600;
              background: #534AB7; color: #fff; cursor: pointer; }
.cvm-secondary { background: transparent; color: #AFA9EC; border: 1px solid #534AB7; }
.cvm-button:disabled { opacity: 0.4; cursor: default; }
</style>
