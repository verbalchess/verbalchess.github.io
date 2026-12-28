<template>
  <ion-page id="datamoved-page">
    <ion-content>
      <!-- Verbal Chess, for someone who used the old apps or Classic (Henry, Dec 21): their data is
           now kept on the device, and what was brought over. A screen of its own, with the
           buttons on the toolbar; it comes back at each start until Done. Not read aloud (VoiceOver
           and TalkBack read it). ChessVis has the same as a dialog (ChessvisMovedNotice). -->
      <TopLine :style="styleTopline" :title="T('Your data has moved')" :showDone="false"
               :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>

      <div id="datamoved-text" class="dm-text" :style="styleMiddle">
        <!-- sent on from www.chessvis.com (handover/): first, where ChessVis went (Henry, Dec 28) -->
        <h2 v-if="fromChessvis">{{ T("ChessVis has been merged into Verbal Chess", true) }}</h2>
        <h2 v-else>{{ T("Verbal Chess has changed: your data is now kept on this device") }}</h2>
        <p>{{ T("Verbal Chess no longer keeps your puzzles, repertoires and games on its server. They now live on this device, in this app.") }}</p>

        <p v-if="state == 'working'" class="dm-working" aria-live="polite">{{ T("Bringing your data over...") }} {{ T("With years of history, this can take a few minutes. Please keep the app open.") }}</p>
        <div v-else-if="state == 'done'" aria-live="polite">
          <p v-if="lines.length"><b>{{ T("We've brought your data over:") }}</b></p>
          <ul v-if="lines.length">
            <li v-for="line in lines" :key="line">{{ line }}</li>
          </ul>
          <p v-else-if="counted"><b>{{ T("There was no data to bring over.") }}</b></p>
          <p v-else><b>{{ T("Your data has been brought over.") }}</b></p>
        </div>
        <OldDataProblem v-else-if="state == 'refused'" :guest="guest" @retry="retry" />
        <p v-else class="dm-problem" aria-live="polite">{{ T("Your data couldn't be brought over just now. It will try again next time, or use Get my ChessVis data in Preferences.") }}</p>

        <p v-if="!(guest && state == 'refused')">{{ otherDevices }}</p>
        <p v-if="!guest">{{ T("Keep your devices in step, with a backup: connect your own Dropbox.") }}</p>
        <p v-if="voiceOn" class="dm-say">{{ sayLine }}</p>
      </div>

      <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
    </ion-content>
  </ion-page>
</template>

<script setup>
  import { IonPage, IonContent } from '@ionic/vue'
  import { ref, computed, watch } from 'vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { parseWordsSaid } from '@/composables/wordlistSupport.js'
  import { buildStyleToolbar, buildStyleTopline, buildStyleMiddle, availableWidthHeight, scrollElement } from '@/composables/screenSize'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation.js'
  import { movedNoticeSeen, cameFromChessvisSite } from '@/composables/chessvisImport.js'
  import { useOldDataNotice } from '@/composables/oldDataNotice.js'
  import OldDataProblem from '@/components/OldDataProblem.vue'

  const T = translatePhrase
  const fromChessvis = cameFromChessvisSite()
  const emit = defineEmits(['where-next', 'word-list', 'mic-is-muted'])
  const props = defineProps({
    wordsSaid : { type : String, default : "" },
    wordsSaidTrigger : { type : Number, default : 0 },
  })
  const wordsSaidTrigger = computed({ get() { return props.wordsSaidTrigger } })

  const connectionStore = useConnectionStore()
  const windowSizeStore = useWindowSizeStore()
  const voiceOn = connectionStore.getUseVoice != "no"
  const capital = (w) => w ? w.charAt(0).toUpperCase() + w.slice(1) : w

  const wordlist = "command done dropbox mute listen scroll down up ignore"
  emit("word-list", wordlist)

  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))
  watch(() => windowSizeStore.getWindowSize, () => {
    styleToolbar.value = buildStyleToolbar(availableWidthHeight())
    styleTopline.value = buildStyleTopline(availableWidthHeight())
    styleMiddle.value = buildStyleMiddle(availableWidthHeight())
  })

  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted", microphoneIsMuted.value)

  // ---- the import (App.vue starts it): OK and Set Up Dropbox wait for it
  const TOOLBAR_DROPBOX = 0
  const TOOLBAR_OK = 1
  const toolbarElements = ref([
    { index : TOOLBAR_DROPBOX, label : T("Set Up Dropbox"), disabled : true },
    { index : TOOLBAR_OK, label : capital(translateEnglishWords("done")), disabled : true },
  ])
  const toolbarTrigger = ref(0)

  const { state, guest, counted, lines, otherDevices, watchImport, retry } = useOldDataNotice(() => {
    for (const element of toolbarElements.value)
      element.disabled = state.value == "working"
    toolbarTrigger.value++
  })
  watchImport()

  const sayLine = T("Say \"{1}\" when you've read this, or \"{2}\" to set up Dropbox.")
    .replace("{1}", translateEnglishWords("command done"))
    .replace("{2}", translateEnglishWords("command dropbox"))

  // (after a problem that is tried again at the next start, the notice comes back too)
  function noticeSeen() {
    if (state.value != "problem")
      movedNoticeSeen()
  }

  function ok() {
    noticeSeen()
    emit("where-next", "/")
  }

  // Your Data, Sync & Connections, at its Dropbox panel
  function setUpDropbox() {
    noticeSeen()
    try { sessionStorage.setItem("dataMenuPanel", "dropbox") } catch (e) {}
    emit("where-next", "/datamenu")
  }

  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  function toplineClick(whatClicked) {
    if (whatClicked == "microphone")
      setMuted(!microphoneIsMuted.value)
  }

  function toolbarClick(index) {
    processWords(index == TOOLBAR_OK ? "command done" : "command dropbox")
  }

  watch(wordsSaidTrigger, () => processWords(props.wordsSaid))

  function processWords(text) {
    const [command, option] = parseWordsSaid(text, parseCommands)
    switch (command) {
      case "scroll" :
        scrollElement("datamoved-text", option)
        break
      case "mute" :
      case "listen" :
        setMuted(command == "mute")
        break
      case "done" :
        if (state.value != "working")
          ok()
        break
      case "dropbox" :
        if (state.value != "working")
          setUpDropbox()
        break
    }
  }

  function parseCommands(words, currentWordIndex) {
    for (let i = currentWordIndex; i < words.length; i++) {
      const word = words[i], next = words[i + 1]
      if (["ignore", "done", "dropbox", "mute", "listen"].includes(word))
        return [word, ""]
      if (word == "scroll" && (next == "up" || next == "down"))
        return ["scroll", next]
    }
    return ["ignore", ""]
  }
</script>

<style scoped>
.dm-text { overflow-y: auto; padding: 4px 18px 12px; line-height: 1.45; }
.dm-text h2 { margin: 8px 0 12px; font-size: 1.25em; line-height: 1.3; }
.dm-text p { margin: 0 0 12px; }
.dm-text ul { margin: 0 0 12px; padding-left: 22px; }
.dm-working { font-style: italic; }
.dm-problem { color: var(--problem-color, #a85a00); font-weight: 600; }
:global(body.dark .dm-text) { --problem-color: #e0b96a; }
.dm-say { font-style: italic; opacity: 0.85; }
</style>
