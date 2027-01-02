<template>
  <ion-page id="datamenu-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <!-- voice on: This device's name on its own screen, as a repertoire's name: type it, then Done -->
      <div v-if="showState == SHOW_NAME">
        <TopLine :style="styleTopline" :title="deviceLabel" :microphoneIsMuted="microphoneIsMuted" @topline-click="nameTopline"/>
        <div :style="styleMiddle" class="data-name">
          <input ref="nameScreenInput" class="data-name-input" type="text" maxlength="40" v-model="newName"
                 :aria-label="deviceLabel" @keyup.enter="nameScreenDone" />
          <p class="data-note">{{ nameNote }}</p>
        </div>
        <ToolBar :style="styleToolbar" :elements="nameToolbar" :trigger="toolbarTrigger" @toolbar-click="nameScreenDone" />
      </div>

      <!-- Disconnect Dropbox asks first: Yes or No (said or tapped) -->
      <div v-if="showState == SHOW_CONFIRM">
        <TopLine :style="styleTopline" :title="disconnectLabel" :microphoneIsMuted="microphoneIsMuted" @topline-click="confirmTopline"/>
        <div :style="styleMiddle" class="data-name">
          <p class="data-question">{{ disconnectQuestion }}</p>
          <p class="data-note">{{ disconnectDetail }}</p>
        </div>
        <ToolBar :style="styleToolbar" :elements="confirmToolbar" :trigger="toolbarTrigger" @toolbar-click="confirmClick" />
      </div>

      <div v-show="showState == SHOW_MENU">
        <TopLine :style="styleTopline" :title="panel ? panelTitles[panel] : topLineTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
        <input ref="fileInput" type="file" accept=".json,application/json" class="hidden-file" @change="fileChosen" />

        <!-- voice off: four tiles, each opening a page that explains it, with its buttons -->
        <div v-if="tiles && panel == null" :style="styleMiddle">
          <MenuTiles tone="teal" remember="data" :split="false" :items="dataTiles" @pick="(i) => openPanel(dataTiles[i].go)" />
          <p class="data-summary">{{ summary }}</p>
        </div>
        <div v-else-if="tiles" :style="styleMiddle" class="data-panel">
          <template v-if="panel == 'device'">
            <p>{{ deviceDetail }}</p>
            <ion-item>
              <ion-input ref="nameInput" v-model="newName" :label="deviceLabel" label-placement="stacked" :maxlength="40"
                         @keyup.enter="saveName" />
            </ion-item>
            <ion-button expand="block" @click="saveName">{{ saveLabel }}</ion-button>
          </template>
          <template v-if="panel == 'file'">
            <h3>{{ saveFileLabel }}</h3>
            <p>{{ saveFileDetail }}</p>
            <ion-button expand="block" @click="open('save')">{{ saveFileLabel }}</ion-button>
            <h3>{{ loadFileLabel }}</h3>
            <p>{{ loadFileDetail }}</p>
            <ion-button expand="block" fill="outline" @click="open('load')">{{ loadFileLabel }}</ion-button>
          </template>
          <template v-if="panel == 'reports'">
            <p>{{ reportsDetail }}</p>
            <p><b>{{ reportsLabel }}: {{ reportsState }}</b></p>
            <ion-button expand="block" :fill="sending ? 'outline' : 'solid'" @click="open('reports')">{{ reportsButton }}</ion-button>
          </template>
          <template v-if="panel == 'dropbox'">
            <p>{{ connectDetail }}</p>
            <template v-if="!connected">
              <ion-button expand="block" @click="open('connect')">{{ connectLabel }}</ion-button>
              <!-- the store apps: Dropbox shows a code in the browser, pasted here -->
              <template v-if="awaitingCode">
                <p>{{ codeSteps }}</p>
                <ion-input v-model="dropboxCode" :placeholder="codePlaceholder" fill="outline" autocapitalize="off"
                           autocorrect="off" :aria-label="codePlaceholder" @keyup.enter="connectWithCode" />
                <ion-button expand="block" :disabled="busy || !dropboxCode.trim()" @click="connectWithCode">{{ codeConnectLabel }}</ion-button>
              </template>
            </template>
            <template v-else>
              <p><b>{{ syncStatus }}</b></p>
              <ion-button expand="block" :disabled="syncing" @click="open('sync')">{{ syncNowLabel }}</ion-button>
              <p>{{ disconnectDetail }}</p>
              <ion-button expand="block" fill="outline" @click="open('disconnect')">{{ disconnectLabel }}</ion-button>
            </template>
          </template>
          <template v-if="panel == 'chessvis'">
            <p>{{ chessvisDetail }}</p>
            <template v-if="chessvisSignedIn">
              <p><b>{{ signedInAs }} {{ chessvisAccount }}</b></p>
              <ion-button expand="block" :disabled="busy" @click="getChessvisData">{{ chessvisLabel }}</ion-button>
              <ion-button expand="block" fill="outline" @click="signOutChessvis">{{ signOutLabel }}</ion-button>
            </template>
            <ChessvisPasswordReset v-else-if="resettingPassword" :start-email="chessvisEmailText"
                                   @reset="afterPasswordReset" @cancel="resettingPassword = false" />
            <template v-else>
              <p>{{ signInFirst }}</p>
              <ion-item>
                <ion-input ref="emailInput" v-model="chessvisEmailText" type="email" autocomplete="username"
                           :label="emailLabel" label-placement="stacked" />
              </ion-item>
              <ion-item>
                <ion-input v-model="chessvisPassword" type="password" autocomplete="current-password"
                           :label="passwordLabel" label-placement="stacked" @keyup.enter="signInChessvis" />
              </ion-item>
              <ion-button expand="block" :disabled="busy" @click="signInChessvis">{{ signInAndGet }}</ion-button>
              <ion-button expand="block" fill="clear" :disabled="busy" @click="forgotPassword">{{ forgotLabel }}</ion-button>
            </template>
          </template>
          <p class="data-message" role="status" aria-live="polite" v-if="message">{{ message }}</p>
        </div>

        <ion-list v-else id="data-menu-list" :style="styleMiddle">
          <ion-item button @click="open('device')">
            <ion-label class="ion-text-wrap">
              {{ deviceLabel }}: {{ deviceName }}
              <div class="indent">{{ deviceDetail }}</div>
            </ion-label>
          </ion-item>
          <ion-item v-if="renaming">
            <ion-input ref="nameInput" v-model="newName" :aria-label="deviceLabel" :maxlength="40"
                       @keyup.enter="saveName" />
            <ion-button slot="end" @click="saveName">{{ saveLabel }}</ion-button>
          </ion-item>
          <ion-item button @click="open('save')">
            <ion-label class="ion-text-wrap">
              {{ saveFileLabel }}
              <div class="indent">{{ saveFileDetail }}</div>
            </ion-label>
          </ion-item>
          <ion-item button @click="open('load')">
            <ion-label class="ion-text-wrap">
              {{ loadFileLabel }}
              <div class="indent">{{ loadFileDetail }}</div>
            </ion-label>
          </ion-item>
          <ion-item v-if="!connected" button @click="open('connect')">
            <ion-label class="ion-text-wrap">
              {{ connectLabel }}
              <div class="indent">{{ connectDetail }}</div>
            </ion-label>
          </ion-item>
          <ion-item v-if="!connected && awaitingCode">
            <ion-label class="ion-text-wrap">
              {{ codeSteps }}
              <ion-input v-model="dropboxCode" :placeholder="codePlaceholder" fill="outline" autocapitalize="off"
                         autocorrect="off" :aria-label="codePlaceholder" @keyup.enter="connectWithCode" />
              <ion-button expand="block" :disabled="busy || !dropboxCode.trim()" @click="connectWithCode">{{ codeConnectLabel }}</ion-button>
            </ion-label>
          </ion-item>
          <ion-item v-if="connected" button @click="open('sync')">
            <ion-label class="ion-text-wrap">
              {{ syncNowLabel }}
              <div class="indent">{{ syncStatus }}</div>
            </ion-label>
          </ion-item>
          <ion-item v-if="connected" button @click="open('disconnect')">
            <ion-label class="ion-text-wrap">
              {{ disconnectLabel }}
              <div class="indent">{{ disconnectDetail }}</div>
            </ion-label>
          </ion-item>
          <!-- the repertoires from ChessVis (the server version's account), and again any time -->
          <ion-item button @click="open('chessvis')">
            <ion-label class="ion-text-wrap">
              {{ chessvisLabel }}
              <div class="indent">{{ chessvisDetail }}</div>
              <div v-if="chessvisSignedIn" class="indent">{{ signedInAs }} {{ chessvisAccount }}</div>
            </ion-label>
            <ion-button v-if="chessvisSignedIn" slot="end" size="small" fill="outline" @click.stop="signOutChessvis">
              {{ signOutLabel }}
            </ion-button>
          </ion-item>
          <ion-item v-if="signingIn && resettingPassword" lines="none">
            <ChessvisPasswordReset class="full-width" :start-email="chessvisEmailText"
                                   @reset="afterPasswordReset" @cancel="resettingPassword = false" />
          </ion-item>
          <template v-else-if="signingIn">
            <ion-item>
              <ion-input ref="emailInput" v-model="chessvisEmailText" type="email" autocomplete="username"
                         :label="emailLabel" label-placement="stacked" />
            </ion-item>
            <ion-item>
              <ion-input v-model="chessvisPassword" type="password" autocomplete="current-password"
                         :label="passwordLabel" label-placement="stacked" @keyup.enter="signInChessvis" />
              <ion-button slot="end" :disabled="busy" @click="signInChessvis">{{ signInLabel }}</ion-button>
            </ion-item>
            <ion-item lines="none">
              <ion-button fill="clear" :disabled="busy" @click="forgotPassword">{{ forgotLabel }}</ion-button>
            </ion-item>
          </template>
          <!-- last: the anonymous usage and error reports: Yes or No, on this device (reportsSetting.js) -->
          <ion-item button @click="open('reports')">
            <ion-label class="ion-text-wrap">
              {{ reportsLabel }}: {{ reportsState }}
              <div class="indent">{{ reportsDetail }}</div>
            </ion-label>
          </ion-item>
          <ion-item class="text-message">
            <ion-label class="ion-text-wrap" role="status" aria-live="polite">{{ message }}</ion-label>
          </ion-item>
          <ion-item>
            <ion-label class="ion-text-wrap" color="medium">{{ summary }}</ion-label>
          </ion-item>
        </ion-list>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  // Your Data, Sync & Connections: the user's data as a file now (a backup, or
  // to move it to another device), and the sync folder and API connections
  // next. See userData.js and the doc "Your data in one place you own".

  import { IonPage, IonContent, IonList, IonItem, IonLabel, IonInput, IonButton } from '@ionic/vue'
  import { computed } from "@vue/reactivity"
  import { ref, watch, nextTick } from 'vue'
  import ToolBar from '@/components/ToolBar.vue'
  import ChessvisPasswordReset from '@/components/ChessvisPasswordReset.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import MenuTiles from '@/components/MenuTiles.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { doStartupCheck } from '@/composables/startupCheck.js'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { buildStyleToolbar, buildStyleTopline, buildStyleMiddle, availableWidthHeight, scrollElement } from '@/composables/screenSize'
  import { thisDevice, setDeviceName, exportFile, importFile, fileName, allChanges } from '@/composables/userData.js'
  import { allHistory } from '@/composables/puzzleData.js'
  import { chessvisSignIn, chessvisSignOut, chessvisEmail, isChessvisSignedIn,
           pullChessvisData } from '@/composables/chessvisImport.js'
  import { savedGames } from '@/composables/localGame.js'
  import { reportsOn, setReportsOn } from '@/composables/reportsSetting.js'
  import { isDropboxConnected, dropboxAccountName, lastSyncTime, startDropboxConnect, finishDropboxConnect,
           dropboxUsesCode, finishDropboxCodeConnect,
           isReturnFromDropbox, disconnectDropbox, syncNow, linkedDevices } from '@/composables/dropboxSync.js'

  const emit = defineEmits(['where-next', 'word-list', 'mic-is-muted'])
  const props = defineProps({
    wordsSaid : { type : String, default : "" },
    wordsSaidTrigger : { type : Number, default : 0 }
  })
  const wordsSaidTrigger = computed({ get() { return props.wordsSaidTrigger } })

  const connectionStore = useConnectionStore()
  const windowSizeStore = useWindowSizeStore()

  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))

  // a phone held upright: the short title, so it isn't cut off
  const topLineTitle = computed(() => windowSizeStore.getWindowSize.width < 500 ? translatePhrase("Your Data")
                                                                                : translatePhrase("Your Data, Sync & Connections"))
  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted", microphoneIsMuted.value)

  const deviceLabel = translatePhrase("This device")
  const deviceDetail = translatePhrase("The name your other devices will see.")
  const saveLabel = translatePhrase("Save")
  const saveFileLabel = translatePhrase("Save my data to a file")
  const saveFileDetail = translatePhrase("A backup, or to move your data to another device.")
  const loadFileLabel = translatePhrase("Load data from a file")
  const loadFileDetail = translatePhrase("Adds the puzzles, games and history from a file saved on another device. For settings, the more recent change wins.")
  const connectLabel = translatePhrase("Sync with Dropbox")
  const connectDetail = translatePhrase("Keeps your data in Apps/Verbal Chess in your own Dropbox, so every device you connect stays up to date by itself.")
  const syncNowLabel = translatePhrase("Sync now")
  const disconnectLabel = translatePhrase("Disconnect Dropbox")
  const disconnectDetail = translatePhrase("Stops syncing on this device. Your data stays here and in your Dropbox.")

  const chessvisLabel = translatePhrase("Get my ChessVis data")
  const chessvisDetail = translatePhrase("Your repertoires, puzzle history, games and Visualization history from ChessVis.com and Verbal Chess Classic. Repertoires come in as \"Name (ChessVis)\"; a copy you edit here becomes your own. Do it again any time: only what's new comes in. Your settings here stay as they are.")
  const signedInAs = translatePhrase("Signed in as")
  const signOutLabel = translatePhrase("Sign out")
  const emailLabel = translatePhrase("ChessVis email")
  const forgotLabel = translatePhrase("Forgot password?")
  const passwordLabel = translatePhrase("Password")
  const signInLabel = translatePhrase("Sign in")

  // voice off: tiles, each opening a page (panel) that explains it, with its buttons
  const tiles = connectionStore.getUseVoice == "no"
  const panel = ref(null)
  // the ChessVis landing page's Set Up Dropbox button opens the Dropbox panel
  try {
    if (sessionStorage.getItem("dataMenuPanel") == "dropbox") panel.value = "dropbox"
    sessionStorage.removeItem("dataMenuPanel")
  } catch (e) {}
  const panelTitles = {
    device : translatePhrase("This device"),
    file : translatePhrase("Save/Load User Data File"),
    dropbox : translatePhrase("Dropbox Sync"),
    chessvis : translatePhrase("Get my ChessVis data"),
    reports : translatePhrase("Usage & Error Reports"),
  }
  // the daily count and error reports, on this device (reportsSetting.js): said as "send"
  const sending = ref(reportsOn())
  const reportsLabel = translatePhrase("Send anonymous usage and error reports")
  const reportsDetail = translatePhrase("Anonymous usage reports show me which parts of the program are used most, so I can spend my time there. They have no name and nothing that says which device. Error reports help me find the last obscure problems. You can turn both off here at any time.")
  const reportsState = computed(() => translateEnglishWords(sending.value ? "Yes" : "No"))
  const reportsButton = computed(() => sending.value ? translatePhrase("Stop sending them") : translatePhrase("Send them again"))
  function toggleReports() {
    sending.value = !sending.value
    setReportsOn(sending.value)
    message.value = sending.value ? translatePhrase("Usage and error reports are sent from this device again.")
                                  : translatePhrase("Usage and error reports are no longer sent from this device.")
  }
  const signInFirst = translatePhrase("Sign in with your ChessVis or Verbal Chess Classic account.")
  const signInAndGet = translatePhrase("Sign in and get my data")
  const dataTiles = computed(() => [
    { label : panelTitles.device, sub : deviceName.value, go : "device" },
    { label : panelTitles.file, sub : translatePhrase("Make a backup or manually move results to another device"), go : "file" },
    { label : panelTitles.dropbox, sub : connected.value ? translatePhrase("Connected to Dropbox") : translatePhrase("Keeps your devices up to date"), go : "dropbox" },
    { label : panelTitles.chessvis, sub : translatePhrase("Import repertoires and history files"), go : "chessvis" },
    { label : panelTitles.reports, sub : reportsLabel + ": " + reportsState.value, go : "reports" },
  ])
  function openPanel(which) {
    panel.value = which
    message.value = ""
    if (which == "device")
      newName.value = deviceName.value
  }

  // numbered like the other lists ("command two"); the names work too
  // chosen by the first word of each line (this, save, load, sync, disconnect, get, send); no numbers
  const wordlistMenu = "command scroll up down done explain ignore mute listen this device name save load file send dropbox sync connect disconnect get chessvis"
  emit("word-list", wordlistMenu)

  const deviceName = ref(thisDevice().name)
  const renaming = ref(false)
  const newName = ref("")
  const nameInput = ref(null)
  const fileInput = ref(null)
  const message = ref("")
  const summary = ref("")

  const SHOW_MENU = 0
  const SHOW_EXPLAINTOUR = 1
  const SHOW_NAME = 2
  const SHOW_CONFIRM = 3
  const showState = ref(SHOW_MENU)

  // ---- This device's name (voice on): its own screen, type it, then Done (said or tapped)
  const nameNote = translatePhrase("Type a name, then Done.")
  const nameToolbar = [{ index : 0, label : translateEnglishWords("Done"), disabled : false }]
  const nameScreenInput = ref(null)
  function openNameScreen() {
    newName.value = deviceName.value
    message.value = ""
    showState.value = SHOW_NAME
    emit("word-list", "command done")
    nextTick(() => {
      if (nameScreenInput.value) {
        nameScreenInput.value.focus()
        nameScreenInput.value.select()     // the first key replaces it
      }
    })
  }
  function nameScreenDone() {
    const name = newName.value.trim()
    if (name != "" && name != deviceName.value) {
      deviceName.value = setDeviceName(name).name
      message.value = translatePhrase("This device is now called") + " " + deviceName.value + "."
    }
    showState.value = SHOW_MENU
    emit("word-list", wordlistMenu)
  }
  function nameTopline(what) {
    if (what == "done") nameScreenDone()
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }

  // ---- Disconnect Dropbox: asks first, Yes or No (said or tapped); Done is No
  const disconnectQuestion = translatePhrase("Disconnect Dropbox on this device?")
  const confirmToolbar = [{ index : 0, label : translateEnglishWords("Yes"), disabled : false },
                          { index : 1, label : translateEnglishWords("No"), disabled : false }]
  function askDisconnect() {
    message.value = ""
    showState.value = SHOW_CONFIRM
    emit("word-list", "command yes no done mute listen")
  }
  function confirmClick(index) {
    showState.value = SHOW_MENU
    emit("word-list", wordlistMenu)
    if (index == 0)
      disconnectDropbox().then(() => {
        connected.value = false
        message.value = translatePhrase("Dropbox is disconnected on this device. Your data is still here and in your Dropbox.")
      })
  }
  function confirmTopline(what) {
    if (what == "done") confirmClick(1)
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }

  const toolbarElements = [{ index : 0, label : translateEnglishWords("Explain"), disabled : false }]
  const toolbarTrigger = ref(0)

  const explainTourWordsSpoken = ref("")
  const explainTourScreen = ref("")
  const explainTourWordsSpokenTrigger = ref(0)

  const connected = ref(isDropboxConnected())

  const chessvisSignedIn = ref(isChessvisSignedIn())
  const chessvisAccount = ref(chessvisEmail())
  const signingIn = ref(false)
  const chessvisEmailText = ref("")
  const chessvisPassword = ref("")
  const resettingPassword = ref(false)     // the forgotten-password steps (ChessvisPasswordReset)
  const emailInput = ref(null)
  const busy = ref(false)
  const syncStatus = ref("")
  const syncing = ref(false)

  // the store apps (dropboxUsesCode): after Sync with Dropbox, the code Dropbox shows
  const awaitingCode = ref(false)
  const dropboxCode = ref("")
  const codeSteps = translatePhrase("Dropbox has opened in your browser. Sign in and tap Allow. Dropbox then shows a long code: tap and hold it, choose Select All and Copy, come back here and paste it below.")
  const codePlaceholder = translatePhrase("Code from Dropbox")
  const codeConnectLabel = translatePhrase("Connect")
  async function connectWithCode() {
    if (busy.value || !dropboxCode.value.trim())
      return
    busy.value = true
    message.value = translatePhrase("Connecting to Dropbox") + "..."
    const result = await finishDropboxCodeConnect(dropboxCode.value)
    busy.value = false
    if (result.error) {
      message.value = translatePhrase(result.error)
      return
    }
    awaitingCode.value = false
    dropboxCode.value = ""
    connected.value = true
    showSyncStatus()
    await runSync(true)
  }

  doStartupCheck(true, () => {})
  showSummary()
  showSyncStatus()
  if (isReturnFromDropbox())
    finishConnecting()

  function showSyncStatus(devices) {
    if (!connected.value)
      return
    const name = dropboxAccountName()
    const last = lastSyncTime()
    syncStatus.value = translatePhrase("Connected to Dropbox") + (name ? " (" + name + ")" : "") + ". " +
      (last ? translatePhrase("Last synced") + " " + new Date(last).toLocaleString() + "." : "") +
      (devices && devices.length ? " " + translatePhrase("Devices") + ": " + devices.join(", ") + "." : "")
  }

  async function finishConnecting() {
    message.value = translatePhrase("Connecting to Dropbox") + "..."
    const result = await finishDropboxConnect()
    if (result.error) {
      message.value = translatePhrase(result.error)
      return
    }
    connected.value = true
    showSyncStatus()
    await runSync(true)
  }

  // first: just connected, so say so before what the sync did
  async function runSync(first = false) {
    if (syncing.value)
      return
    syncing.value = true
    message.value = translatePhrase("Syncing with Dropbox") + "..."
    const result = await syncNow()
    syncing.value = false
    connected.value = isDropboxConnected()
    if (result.error) {
      message.value = translatePhrase(result.error)
      return
    }
    let devices = []
    try { devices = await linkedDevices() } catch (e) {}
    showSyncStatus(devices)
    showSummary()
    message.value = (first ? translatePhrase("Connected to Dropbox.") + " " : "") +
      translatePhrase("Synced") + ": " + result.received + " " + translatePhrase("changes from your other devices") + ", " +
      result.sent + " " + translatePhrase("sent from this one") + "."
    if (result.settingsChanged) {
      message.value += " " + translatePhrase("Restarting to use the new settings") + "..."
      setTimeout(() => window.location.reload(), 2500)
    }
  }

  watch(wordsSaidTrigger, () => processWords(props.wordsSaid))
  watch(() => windowSizeStore.getWindowSize, () => {
    styleToolbar.value = buildStyleToolbar(availableWidthHeight())
    styleTopline.value = buildStyleTopline(availableWidthHeight())
    styleMiddle.value = buildStyleMiddle(availableWidthHeight())
  })

  async function showSummary() {
    try {
      const [history, changes] = await Promise.all([allHistory(), allChanges()])
      const devices = new Set(changes.map((c) => c.d)).size
      summary.value = translatePhrase("On this device") + ": " + history.length + " " + translateEnglishWords("puzzles") + ", " +
        (await savedGames()).length + " " + translateEnglishWords("games") + ", " +
        translatePhrase("data from") + " " + devices + " " + translateEnglishWords(devices == 1 ? "device" : "devices") + "."
    } catch (e) {
      summary.value = ""
    }
  }

  function open(key) {
    if (key == "device" && !tiles) {
      openNameScreen()
      return
    }
    if (key == "device") {
      renaming.value = !renaming.value
      newName.value = deviceName.value
      if (renaming.value)
        nextTick(() => nameInput.value && nameInput.value.$el.setFocus())
    }
    else if (key == "reports")
      toggleReports()
    else if (key == "save")
      saveToFile()
    else if (key == "connect") {
      message.value = translatePhrase("Opening Dropbox") + "..."
      startDropboxConnect()
      if (dropboxUsesCode()) {
        awaitingCode.value = true
        message.value = ""
      }
    }
    else if (key == "sync")
      runSync()
    else if (key == "disconnect")
      askDisconnect()
    else if (key == "chessvis") {
      if (chessvisSignedIn.value)
        getChessvisData()
      else {
        signingIn.value = !signingIn.value
        message.value = signingIn.value ? translatePhrase("Sign in with your ChessVis or Verbal Chess Classic account.") : ""
        if (signingIn.value)
          nextTick(() => emailInput.value && emailInput.value.$el.setFocus())
      }
    }
    else if (key == "load") {
      message.value = ""
      fileInput.value.value = ""
      fileInput.value.click()
    }
  }

  async function signInChessvis() {
    if (busy.value || !chessvisEmailText.value.trim() || !chessvisPassword.value)
      return
    busy.value = true
    message.value = translatePhrase("Signing in") + "..."
    const problem = await chessvisSignIn(chessvisEmailText.value, chessvisPassword.value)
    busy.value = false
    if (problem) {
      message.value = problem == "email" ? translatePhrase("There's no ChessVis account with that email.") :
                      problem == "password" ? translatePhrase("That password isn't right.") :
                      translatePhrase("ChessVis can't be reached right now. Try again later.")
      return
    }
    chessvisPassword.value = ""
    signingIn.value = false
    chessvisSignedIn.value = true
    chessvisAccount.value = chessvisEmail()
    await getChessvisData()
  }

  function forgotPassword() {
    message.value = ""
    resettingPassword.value = true
  }

  // the new password is set: sign in with it, and get the data as a sign-in does
  async function afterPasswordReset(account) {
    resettingPassword.value = false
    chessvisEmailText.value = account.email
    chessvisPassword.value = account.password
    await signInChessvis()
  }

  function signOutChessvis() {
    chessvisSignOut()
    chessvisSignedIn.value = false
    chessvisAccount.value = ""
    message.value = translatePhrase("Signed out of ChessVis on this device. What you got from it stays here.")
  }

  async function getChessvisData() {
    if (busy.value)
      return
    busy.value = true
    message.value = translatePhrase("Getting your ChessVis data") + "..."
    const result = await pullChessvisData()
    busy.value = false
    if (result.error == "signin") {
      chessvisSignedIn.value = false
      signingIn.value = true
      message.value = translatePhrase("Please sign in to ChessVis again.")
      return
    }
    if (result.error) {
      message.value = translatePhrase("ChessVis can't be reached right now. Try again later.")
      return
    }
    if (result.added + result.updated + result.removed + result.puzzles + result.games + result.visualization == 0) {
      message.value = translatePhrase("Everything here is up to date with ChessVis.")
      return
    }
    // what came in, one line each: repertoires, puzzles, games, Visualization
    const lines = []
    if (result.added + result.updated + result.removed > 0)
      lines.push(translatePhrase("Repertoires from ChessVis") + ": " +
        result.added + " " + translateEnglishWords("new") + ", " + result.updated + " " + translatePhrase("updated") + ", " +
        result.removed + " " + translateEnglishWords("removed") + ".")
    if (result.puzzles > 0)
      lines.push(translatePhrase("Puzzles tried") + ": " + result.puzzles + " (" + translatePhrase("in Puzzle History") + ").")
    if (result.games > 0)
      lines.push(translatePhrase("Games") + ": " + result.games + " (" + translatePhrase("in Game History") + ").")
    if (result.visualization > 0)
      lines.push(translatePhrase("Visualization runs") + ": " + result.visualization + ".")
    message.value = lines.join(" ")
  }

  function saveName() {
    deviceName.value = setDeviceName(newName.value).name
    renaming.value = false
    message.value = translatePhrase("This device is now called") + " " + deviceName.value + "."
  }

  async function saveToFile() {
    message.value = translatePhrase("Saving") + "..."
    try {
      const data = await exportFile()
      const name = fileName()
      const blob = new Blob([JSON.stringify(data)], { type : "application/json" })
      const file = new File([blob], name, { type : "application/json" })
      // phones: the share sheet (Save to Files, Drive, email ...); computers: a download
      if (/iPhone|iPad|Android/.test(navigator.userAgent) && navigator.canShare && navigator.canShare({ files : [file] })) {
        try {
          await navigator.share({ files : [file], title : name })
          message.value = translatePhrase("Saved") + ": " + name
        } catch (e) {
          message.value = (e && e.name == "AbortError") ? translatePhrase("Not saved.") : translatePhrase("The file could not be saved.")
        }
        return
      }
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = name
      document.body.appendChild(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 10000)
      message.value = translatePhrase("Saved to your downloads") + ": " + name
    } catch (e) {
      message.value = translatePhrase("The file could not be saved.")
    }
  }

  async function fileChosen() {
    const file = fileInput.value.files && fileInput.value.files[0]
    if (!file)
      return
    message.value = translateEnglishWords("Loading") + "..."
    try {
      const result = await importFile(await file.text())
      if (result.applied == 0) {
        message.value = translatePhrase("Everything in that file is already on this device.")
        return
      }
      message.value = translatePhrase("Added") + " " + result.applied + " " + translatePhrase("changes from") + " " +
        (result.from || translatePhrase("another device")) + ". " + translatePhrase("Restarting to use them") + "..."
      // the options are read when the app starts
      setTimeout(() => window.location.reload(), 2500)
    } catch (e) {
      message.value = (e && e.message == "not a Verbal Chess data file") ?
        translatePhrase("That isn't a Verbal Chess data file.") : translatePhrase("The file could not be loaded.")
    }
  }

  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  function toolbarClick() {
    explainTourInitialize()
  }

  function toplineClick(whatClicked) {
    if (whatClicked == "done" && panel.value) {
      panel.value = null
      message.value = ""
      showSummary()
    }
    else
    if (whatClicked == "done")
      emit("where-next", "/accountmenu")
    else if (whatClicked == "microphone")
      setMuted(!microphoneIsMuted.value)
  }

  function explainTourInitialize() {
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = "data_menu"
    emit("word-list", connectionStore.getExplainTourWords)
  }

  function explainTourToolbarClick(whatClicked) {
    if (whatClicked == "mute") setMuted(true)
    else if (whatClicked == "listen") setMuted(false)
    else if (whatClicked == "done") {
      showState.value = SHOW_MENU
      emit("word-list", wordlistMenu)
    }
  }

  function processWords(text) {
    if (showState.value == SHOW_NAME) {
      if (text.toLowerCase().split(" ").includes("done")) nameScreenDone()
      return
    }
    if (showState.value == SHOW_CONFIRM) {
      const heard = text.toLowerCase().split(" ")
      if (heard.includes("yes")) confirmClick(0)
      else if (heard.includes("no") || heard.includes("done")) confirmClick(1)
      else if (heard.includes("mute")) setMuted(true)
      else if (heard.includes("listen")) setMuted(false)
      return
    }
    if (showState.value == SHOW_EXPLAINTOUR) {
      explainTourWordsSpoken.value = text
      explainTourWordsSpokenTrigger.value++
      return
    }
    const words = text.toLowerCase().split(" ")
    const at = words.indexOf("command")
    if (at < 0)
      return
    const said = words.slice(at + 1)
    const has = (word) => said.includes(word)
    if (has("this") || has("device") || has("name")) open("device")
    else if (has("save")) open("save")
    else if (has("send")) open("reports")
    else if (has("load")) {
      // a browser opens the file chooser only from a tap
      message.value = translatePhrase("Tap Load data from a file, then choose the file.")
    }
    else if (has("get") || has("chessvis")) open("chessvis")
    else if (has("disconnect")) { if (connected.value) open("disconnect") }
    else if (has("dropbox") || has("sync") || has("connect")) open(connected.value ? "sync" : "connect")
    else if (has("explain")) explainTourInitialize()
    else if (has("done")) emit("where-next", "/accountmenu")
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
    else if (has("scroll")) scrollElement("data-menu-list", has("up") ? "up" : "down")
  }
</script>

<style scoped>
.data-name { padding: 16px; }
.data-name-input { width: 100%; max-width: 500px; font-size: 1.3em; padding: 8px; }
.data-note { opacity: 0.8; }
.data-question { font-size: 1.3em; font-weight: 600; }
.indent {
  margin-left: 16px;
  font-size: 0.9em;
  opacity: 0.8;
}
.hidden-file {
  display: none;
}
.data-summary {
  margin: 12px 16px;
  font-size: 0.9em;
  opacity: 0.8;
}
.data-panel {
  padding: 4px 16px;
}
.data-panel h3 {
  margin: 18px 0 4px;
  font-size: 1.05em;
  font-weight: 700;
}
.data-panel ion-button {
  margin: 8px 0;
}
.data-message {
  margin-top: 14px;
  padding: 8px 10px;
  font-weight: 600;
  border-left: 4px solid var(--ion-color-primary);
}
.full-width {
  width: 100%;
}
</style>
