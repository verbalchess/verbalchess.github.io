<template>
  <ion-page id="learn-with-coach-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen"
                      :wordsSpoken="explainTourWordsSpoken"
                      :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                    @toolbar-click="explainTourToolbarClick" />
      </div>

      <div v-if="showState == SHOW_MULTIPLE_OPTIONS">
        <MultiOptions :displayArray="multipleOptionsArray"
                      :wordsSpoken="optionsWordsSpoken"
                      :wordsSpokenTrigger="optionsWordsSpokenTrigger"
                      @item-selected="optionSelected"
                      @toolbar-click="optionsToolbarClick" />
      </div>

      <div v-if="showState == SHOW_SINGLE_OPTION">
        <SingleOption :displayArray="singleOptionArray"
                      :descriptionHeading="singleOptionHeading"
                      :initialSelected="''"
                      :wordsSpoken="optionsWordsSpoken"
                      :wordsSpokenTrigger="optionsWordsSpokenTrigger"
                      @item-selected="singleOptionClick"
                      @toolbar-click="singleOptionToolbarClick" />
      </div>

      <!-- the join screen, as ChessVis's -->
      <div v-show="showState == SHOW_JOIN" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
        <TopLine :style="styleTopline" :title="title" :microphoneIsMuted="microphoneIsMuted" @topline-click="joinTopline"/>
        <div :style="styleMiddle" class="lc-join">
          <h3>{{ startText }}</h3>
          <label class="lc-field"><span>{{ coachEmailText }}</span>
            <input id="lc-email" type="email" autocomplete="email" autocapitalize="off" spellcheck="false" v-model="email" /></label>
          <label class="lc-field"><span>{{ roomNameText }}</span>
            <input id="lc-room" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" v-model="roomName" /></label>
          <label class="lc-field"><span>{{ yourNameText }}</span>
            <input id="lc-name" type="text" autocomplete="name" v-model="displayName" /></label>
          <label class="lc-check"><input id="lc-voice" type="checkbox" v-model="voiceWanted" /> <i>{{ voiceChatText }}</i></label>
          <p class="lc-note" v-if="voiceWanted">{{ voiceNote }}</p>
          <p class="lc-status" aria-live="polite">{{ joinStatus }}</p>
        </div>
        <ToolBar :style="styleToolbar" :elements="joinToolbar" :trigger="toolbarTrigger" @toolbar-click="joinToolbarClick" />
      </div>

      <!-- the coach's relay (TURN) servers, for the voice chat and strict networks -->
      <div v-show="showState == SHOW_RELAY" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
        <TopLine :style="styleTopline" :title="relayTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="relayTopline"/>
        <div :style="styleMiddle" class="lc-join">
          <p>{{ relayIntro }}</p>
          <div class="lc-row">
            <label v-for="m in RELAY_MODES" :key="m.value" class="lc-check">
              <input type="radio" name="lc-relay" :value="m.value" v-model="relay.mode" /> {{ m.label }}</label>
          </div>
          <div v-if="relay.mode == 'twilio'">
            <label class="lc-field"><span>Account SID</span>
              <input id="lc-twilio-account" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" v-model="relay.accountSid" /></label>
            <label class="lc-field"><span>API Key SID</span>
              <input id="lc-twilio-key" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" v-model="relay.keySid" /></label>
            <label class="lc-field"><span>{{ secretText }}</span>
              <input id="lc-twilio-secret" type="password" autocomplete="off" v-model="relay.secret" /></label>
            <p class="lc-note">{{ twilioNote }}</p>
          </div>
          <div v-if="relay.mode == 'manual'">
            <label class="lc-field"><span>TURN URL</span>
              <input id="lc-turn-urls" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="turn:example.com:3478" v-model="relay.urls" /></label>
            <label class="lc-field"><span>{{ userNameText }}</span>
              <input id="lc-turn-user" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" v-model="relay.username" /></label>
            <label class="lc-field"><span>{{ passwordText }}</span>
              <input id="lc-turn-password" type="password" autocomplete="off" v-model="relay.credential" /></label>
          </div>
          <p class="lc-note">{{ relayKeptNote }}</p>
          <p class="lc-status-ok" aria-live="polite">{{ relayStatus }}</p>
        </div>
        <ToolBar :style="styleToolbar" :elements="relayToolbar" :trigger="toolbarTrigger" @toolbar-click="relayToolbarClick" />
      </div>

      <!-- the room, and setting up the board (the same board, pieces beside it) -->
      <div v-show="showState == SHOW_ROOM || showState == SHOW_SETUP" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
        <TopLine :style="styleTopline" :title="roomTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="roomTopline"/>
        <div :style="styleMiddle">
          <div :style="styleBoard" aria-hidden="true">
            <div v-show="showState == SHOW_SETUP || inRoom">
              <CMChessboard :fen="boardFen" :validMoves="availableMoves" :orientation="orientation" :boardSize="boardSize"
                            :setSquareColor="squareColors" :arrows="arrows" :sideCarPiece="sideCarPiece"
                            :doEmitEveryMove="showState == SHOW_SETUP" :sparePieces="showState == SHOW_SETUP ? 'static' : ''"
                            :flagBadMove="false" :canPromoteToAnyPiece="false"
                            @board-move="boardMove" @move-made="moveMade" />
            </div>
            <div v-show="showState == SHOW_ROOM && !inRoom" class="lc-waiting">{{ waitingText }}</div>
          </div>

          <!-- setting up: the pieces to put on the board, as the Static Board's
               (white over black, then Move and Remove) -->
          <div v-if="showState == SHOW_SETUP" :style="stylePicker">
            <div class="lc-palette" role="group" :aria-label="paletteLabel">
              <button v-for="code in PALETTE" :key="code" type="button" class="lc-piece"
                      :class="{ 'lc-picked' : picked == code, 'lc-tool' : TOOLS.includes(code) }"
                      :aria-pressed="picked == code ? 'true' : 'false'" :aria-label="toolLabel(code)" @click="pick(code)">
                <svg v-if="!TOOLS.includes(code)" viewBox="0 0 40 40" class="lc-piece-image" aria-hidden="true"><use :href="'#' + code"/></svg>
                <span v-else class="lc-tool-label" aria-hidden="true">{{ code == "move" ? "&#x2725;" : "&#x2715;" }}<br><small>{{ toolLabel(code) }}</small></span>
              </button>
            </div>
            <p class="lc-setup-note" aria-live="polite">{{ setupNote }}</p>
          </div>

          <div v-show="showState == SHOW_ROOM" :style="styleSide" class="lc-side">
            <div class="lc-chat" ref="chatBox">
              <div class="lc-welcome">{{ welcomeText }}</div>
              <div v-for="c in chat" :key="c.id" class="lc-bubble"
                   :class="{ 'lc-me' : c.uuid == myUuid, 'lc-event' : c.kind == 'event' }">
                <span v-if="c.uuid != myUuid">{{ c.name }}: </span>{{ c.text }}
              </div>
            </div>
            <div v-if="isCoach && engineOn" class="lc-engine" aria-live="polite">{{ engineText }}</div>
            <div v-if="timerShown" class="lc-timer">{{ timerText }}</div>
            <div v-if="voiceStream" class="lc-voice" aria-live="polite">{{ voiceLine }}</div>

            <!-- the moves, as one line (tap a move to go to it), or the Mark-Up choices -->
            <div v-if="!markup.on" class="lc-moves">
              <span v-for="(m, i) in lineItems" :key="i" class="lc-move" :class="{ 'lc-current' : i == line.index }"
                    @click="goTo(i)">{{ m }}</span>
            </div>
            <div v-else class="lc-markup">
              <div class="lc-row">
                <button v-for="c in COLORS" :key="c" class="lc-chip" :class="['lc-' + c, { 'lc-on' : markColor == c }]"
                        @click="markColor = c">{{ colorName(c) }}</button>
              </div>
              <div class="lc-row">
                <button v-for="a in ACTIONS" :key="a" class="lc-chip" :class="{ 'lc-on' : markAction == a }"
                        @click="markActionClick(a)">{{ actionName(a) }}</button>
              </div>
            </div>

            <div class="lc-send">
              <input class="lc-chat-input" type="text" :placeholder="chatPlaceholder" v-model="chatText"
                     @keyup.enter="sendChat" :aria-label="chatPlaceholder" />
              <button class="lc-send-button" @click="sendChat" :aria-label="sendText">&#10148;</button>
              <button v-if="voiceStream" class="lc-send-button" :class="{ 'lc-mic-off' : micOff }" @click="toggleMic"
                      :aria-label="micOff ? unmuteMicText : muteMicText">{{ micOff ? unmuteMicText : muteMicText }}</button>
            </div>
          </div>
        </div>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
      <!-- the voices heard (voice chat): one audio element for each -->
      <div ref="audioBox" class="lc-audio" aria-hidden="true"></div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  // Learn With Coach, as ChessVis's shared board (learn/SharedBoardView.vue),
  // without its server: a coach and any number of students on one board. The
  // coach's device is the room (sharedRoom.js), so the coach goes in first; a
  // student who comes early waits for the coach.
  //
  // Everyone can move, go back and forward, mark squares and draw arrows
  // (Mark-Up), chat, set up the board, paste a game (Game goes back to it after
  // a side line), copy the moves and flip the board; the coach can run the
  // session timer and see Stockfish's best moves with their scores (worked out
  // on the coach's device; the students don't see them).
  //
  // What's shared: the line (the starting position, its moves, the move shown,
  // and the pasted game), the markup, the chat, the timer. A change goes to the
  // coach's device and from there to everyone, the one who made it too, so
  // every device ends with the same board. A student who comes in gets the
  // board, markup, timer and chat so far from the coach.
  //
  // Spoken: the others' moves and chat. Voice: moves as in a game ("e4",
  // "knight f3"), "command back / forward / markup / game / options / flip /
  // explain / done". A spoken move the same as the one just played by someone
  // else (the speaker heard through a microphone) isn't played again.
  //
  // Voice chat (Enable Voice Chat), as ChessVis: the coach hears every
  // student, each student hears the coach. While it's on, nothing is listened
  // for: the conversation isn't commands, so it's tap, and Done to leave. The
  // coach's Voice Relay (Twilio, or a TURN server; turnServers.js) carries the
  // voice and the board between networks that can't reach each other.

  import { IonPage, IonContent } from '@ionic/vue'
  import { ref, computed, watch, nextTick, onUnmounted } from 'vue'
  import { Chess, validateFen } from 'chess.js'
  import CMChessboard from '@/components/CMChessboard.vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import MultiOptions from '@/components/MultiOptions.vue'
  import SingleOption from '@/components/SingleOption.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { buildStyleToolbar, buildStyleTopline, buildStyleMiddle, availableWidthHeight,
           isScreenPortraitOrientation } from '@/composables/screenSize'
  import { buildAvailableMoves, buildVerbalSan, buildCastleString } from '@/composables/blindfoldSupport.js'
  import { buildWordList, parseGameWordsSaid, processDescribe } from '@/composables/parsePlay.js'
  import { buildWordListFromChoiceList } from '@/composables/wordlistSupport.js'
  import { analyseLines } from '@/composables/stockfishEngine.js'
  import { joinRoom, newId } from '@/composables/sharedRoom.js'
  import { loadRelay, saveRelay, relayServers } from '@/composables/turnServers.js'
import { storage } from '@/composables/profileStorage.js'

  const emit = defineEmits(['where-next', 'word-list', 'mic-is-muted', 'string-to-speak'])
  const props = defineProps({
    wordsSaid : { type : String, default : "" },
    wordsSaidTrigger : { type : Number, default : 0 }
  })

  const connectionStore = useConnectionStore()
  const windowSizeStore = useWindowSizeStore()
  const isDark = ref(connectionStore.getDarkmode != "light")
  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted", microphoneIsMuted.value)
  const fileWords = connectionStore.getSayFileWords

  const SHOW_JOIN = 0, SHOW_ROOM = 1, SHOW_SETUP = 2, SHOW_EXPLAINTOUR = 3, SHOW_MULTIPLE_OPTIONS = 4, SHOW_SINGLE_OPTION = 5, SHOW_RELAY = 6
  const showState = ref(SHOW_JOIN)

  const INITIAL_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
  const EMPTY_FEN = "8/8/8/8/8/8/8/8 w - - 0 1"

  const title = translatePhrase("Learn With Coach")
  const startText = translatePhrase("Let's Start Learning!")
  const coachEmailText = translatePhrase("Coach Email")
  const roomNameText = translatePhrase("Room Name")
  const yourNameText = translatePhrase("Your Name")
  const chatPlaceholder = translatePhrase("Enter Chat Message")
  const sendText = translateEnglishWords("Send")
  const voiceChatText = translatePhrase("Enable Voice Chat")
  const voiceNote = translatePhrase("With voice chat on, the app doesn't listen for moves or commands in the room: tap, and Done to leave.")
  const muteMicText = translatePhrase("Mic On")
  const unmuteMicText = translatePhrase("Mic Off")

  // ---- the join screen (the entries are kept on this device for next time)
  const stored = (key) => { try { return storage.getItem(key) || "" } catch (e) { return "" } }
  const store = (key, value) => { try { storage.setItem(key, value) } catch (e) {} }
  const email = ref(stored("learnCoachEmail"))
  const roomName = ref(stored("learnRoomName"))
  const displayName = ref(stored("learnDisplayName"))
  const joinStatus = ref("")

  const J_STUDENT = 0, J_COACH = 1, J_RELAY = 3, J_EXPLAIN = 2
  const joinToolbar = ref([])
  const toolbarTrigger = ref(0)
  function setJoinToolbar() {
    const ready = email.value.trim() && roomName.value.trim() && displayName.value.trim()
    joinToolbar.value = [
      { index : J_STUDENT, label : translatePhrase("Enter Room As Student"), disabled : !ready },
      { index : J_COACH, label : translatePhrase("Enter Room As Coach"), disabled : !ready },
      { index : J_RELAY, label : translatePhrase("Voice Relay"), disabled : false },
      { index : J_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false },
    ]
    toolbarTrigger.value++
  }
  watch([email, roomName, displayName], setJoinToolbar)

  function joinToolbarClick(i) {
    if (i == J_STUDENT) enterRoom("student")
    else if (i == J_COACH) enterRoom("coach")
    else if (i == J_RELAY) openRelay()
    else if (i == J_EXPLAIN) explainTourInitialize("learn_join")
  }

  function joinTopline(what) {
    if (what == "done") emit("where-next", "/learnmenu")
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }

  // ---- the room
  const myUuid = newId()
  const role = ref("student")
  const isCoach = computed(() => role.value == "coach")
  const inRoom = ref(false)              // a student: connected to the coach (the coach: always)
  const waitingText = ref("")
  const roomTitle = ref(title)
  const welcomeText = ref("")
  let room = null
  const me = () => ({ name : displayName.value.trim(), role : role.value, uuid : myUuid })

  // the shared state
  const line = ref({ start : INITIAL_FEN, sans : [], index : 0, game : null })
  const markup = ref({ on : false, squares : [], arrows : [] })
  const chat = ref([])
  const timer = ref({ running : false, seconds : 0 })
  let chatId = 0

  async function enterRoom(as) {
    if (entering) return
    entering = true
    store("learnCoachEmail", email.value.trim())
    store("learnRoomName", roomName.value.trim())
    store("learnDisplayName", displayName.value.trim())
    role.value = as
    inRoom.value = as == "coach"
    line.value = { start : INITIAL_FEN, sans : [], index : 0, game : null }
    markup.value = { on : false, squares : [], arrows : [] }
    chat.value = []
    timer.value = { running : false, seconds : 0 }
    if (as == "coach") restoreRoom()
    engineOn.value = false
    roomTitle.value = roomName.value.trim()
    welcomeText.value = translatePhrase("Welcome to") + " " + roomName.value.trim()
    waitingText.value = translatePhrase("Connecting...")
    joinStatus.value = ""
    // voice chat: the microphone first (and then no listening for commands);
    // the coach's relay servers
    await startVoice()
    let iceServers = []
    if (as == "coach") {
      const r = await relayServers()
      iceServers = r.iceServers
      if (r.error) relayProblem = translatePhrase("Voice Relay") + ": " + translatePhrase(r.error)
    }
    entering = false
    showState.value = SHOW_ROOM
    showPosition(true)
    renderMarks()
    setToolbar()
    emit("word-list", roomWords())
    if (relayProblem) { addChat({ name : "", uuid : "", kind : "event", text : relayProblem }); relayProblem = "" }
    room = joinRoom({ role : as, email : email.value, room : roomName.value, name : displayName.value.trim(), uuid : myUuid,
                      iceServers, voice : voiceStream.value, onMessage : received, onStatus : roomStatus, onPeer : peerChange,
                      onAudio : playAudio, onAudioGone : stopAudio })
  }
  let entering = false
  let relayProblem = ""

  // ---- voice chat, as ChessVis's: the coach hears every student, each student
  // hears the coach. While it's on, nothing is listened for (no voice commands
  // or moves): the microphone is the conversation's.
  const voiceWanted = ref(stored("learnVoiceChat") == "yes")
  watch(voiceWanted, () => store("learnVoiceChat", voiceWanted.value ? "yes" : "no"))
  const voiceStream = ref(null)
  const micOff = ref(false)
  const voices = ref(new Map())          // id -> audio element
  const audioBox = ref(null)
  const voiceLine = ref("")
  let mutedBeforeVoice = null

  async function startVoice() {
    voiceStream.value = null
    if (!voiceWanted.value) return
    try {
      voiceStream.value = await navigator.mediaDevices.getUserMedia({ audio : { echoCancellation : true, noiseSuppression : true }, video : false })
      micOff.value = false
      mutedBeforeVoice = microphoneIsMuted.value
      setMuted(true)                    // no voice commands while talking
      showVoiceLine()
    } catch (e) {
      relayProblem = translatePhrase("The microphone can't be used, so voice chat is off.")
    }
  }

  function stopVoice() {
    if (voiceStream.value) voiceStream.value.getTracks().forEach((t) => t.stop())
    voiceStream.value = null
    for (const id of [...voices.value.keys()]) stopAudio(id)
    if (mutedBeforeVoice !== null) { setMuted(mutedBeforeVoice); mutedBeforeVoice = null }
  }

  function playAudio(id, stream) {
    stopAudio(id)
    const audio = document.createElement("audio")
    audio.autoplay = true
    audio.setAttribute("playsinline", "")
    audio.srcObject = stream
    if (audioBox.value) audioBox.value.appendChild(audio)
    audio.play().catch(() => {})
    voices.value.set(id, audio)
    showVoiceLine()
  }

  function stopAudio(id) {
    const audio = voices.value.get(id)
    if (!audio) return
    audio.srcObject = null
    audio.remove()
    voices.value.delete(id)
    showVoiceLine()
  }

  function showVoiceLine() {
    const n = voices.value.size
    voiceLine.value = translatePhrase("Voice chat") + ": " + (micOff.value ? translatePhrase("your microphone is off") + ", " : "") +
      (n == 0 ? translatePhrase("waiting for the others' voices")
              : isCoach.value ? n + " " + translateEnglishWords(n == 1 ? "student" : "students") : translatePhrase("talking with the coach"))
  }

  function toggleMic() {
    if (!voiceStream.value) return
    micOff.value = !micOff.value
    voiceStream.value.getAudioTracks().forEach((t) => { t.enabled = !micOff.value })
    showVoiceLine()
  }

  function roomStatus(status, detail) {
    switch (status) {
      case "open" :
        if (!chat.value.some((c) => c.uuid == myUuid && c.kind == "event"))
          addChat({ ...me(), kind : "event", text : translatePhrase("joined the room as coach") })
        break
      case "taken" :
        leaveRoom(translatePhrase("This room is already open with this coach email, on another device."))
        break
      case "waiting" :
        inRoom.value = false
        waitingText.value = translatePhrase("Waiting for Coach to enter room")
        break
      case "connected" :
        waitingText.value = ""
        break                      // in the room once the coach's device sends the room ("state")
      case "lost" :
        inRoom.value = false
        waitingText.value = translatePhrase("The coach has left. Waiting for the coach to come back...")
        say(waitingText.value)
        break
      case "error" :
        if (!inRoom.value || !isCoach.value) waitingText.value = translatePhrase(detail || "Can't connect.")
        else {
          const text = translatePhrase(detail || "Can't connect.")
          const last = chat.value[chat.value.length - 1]
          if (!last || last.text != text) addChat({ name : "", uuid : "", kind : "event", text })
        }
        break
    }
  }

  // the coach: a student came or went
  const people = new Map()                // uuid -> { name, role }
  function peerChange(event, p) {
    if (event == "join") {
      room.sendTo(p.id, { t : "state", line : line.value, markup : markup.value, chat : chat.value.slice(-50),
                          timer : timerNow(), from : me() })
      shareFromCoach({ t : "event", text : "joined the room as student", from : { name : p.name, role : "student", uuid : p.uuid } })
    }
    else
      shareFromCoach({ t : "event", text : "left the room", from : { name : p.name, role : "student", uuid : p.uuid } })
  }

  // ---- messages. Each has t (what) and from ({ name, role, uuid }).
  //   line    { line }       the board's line, all of it
  //   markup  { markup }     Mark-Up on or off, its squares and arrows
  //   chat    { text }
  //   timer   { timer }      the coach's
  //   event   { text }       joined / left (from the coach)
  //   state   { line, markup, chat, timer }  everything, to a student coming in
  const FROM_STUDENTS = ["line", "markup", "chat"]

  // a change made here: the coach shares it; a student shows it at once and
  // sends it to the coach, who shares it with everyone (this device too)
  function share(msg) {
    msg.from = me()
    if (isCoach.value) shareFromCoach(msg)
    else {
      if (msg.t != "chat") apply(msg, true)
      if (room) room.send(msg)
    }
  }

  function shareFromCoach(msg) {
    apply(msg, msg.from.uuid == myUuid)
    if (room) room.send(msg)
    keepRoom()
  }

  // The coach's device keeps the room (the board, markup, chat) for 30
  // minutes, as ChessVis's server does, so a coach who leaves and comes back
  // (or whose app restarts) carries on where the room was.
  const KEEP_MS = 30 * 60 * 1000
  const keepKey = () => "learnRoom:" + email.value.trim().toLowerCase() + "\n" + roomName.value.trim().toLowerCase()
  let keepTimer = null
  function keepRoom() {
    clearTimeout(keepTimer)
    keepTimer = setTimeout(() => store(keepKey(), JSON.stringify({ at : Date.now(), line : line.value,
                                        markup : markup.value, chat : chat.value.slice(-50) })), 300)
  }
  function restoreRoom() {
    try {
      const kept = JSON.parse(stored(keepKey()) || "null")
      if (!kept || Date.now() - kept.at > KEEP_MS) return
      line.value = kept.line
      markup.value = kept.markup
      chat.value = kept.chat.map((c) => ({ ...c, id : chatId++ }))
    } catch (e) {}
  }

  function received(msg, fromId) {
    if (!msg || !msg.t || !msg.from) return
    if (isCoach.value) {
      if (FROM_STUDENTS.includes(msg.t)) shareFromCoach(msg)
      return
    }
    if (msg.t == "state") {
      line.value = msg.line
      markup.value = msg.markup
      chat.value = msg.chat.map((c) => ({ ...c, id : chatId++ }))
      setTimer(msg.timer)
      inRoom.value = true
      waitingText.value = ""
      showPosition(true)
      renderMarks()
      setToolbar()
      say(translatePhrase("Welcome to") + " " + roomName.value.trim())
      return
    }
    apply(msg, msg.from.uuid == myUuid)
  }

  function apply(msg, mine) {
    switch (msg.t) {
      case "line" : {
        const before = line.value
        if (sameLine(before, msg.line)) return
        line.value = msg.line
        showPosition(false, before)
        if (!mine) announceLine(msg.from, before, msg.line)
        break
      }
      case "markup" : {
        const wasOn = markup.value.on
        markup.value = msg.markup
        renderMarks()
        if (wasOn != markup.value.on) {
          setToolbar()
          showPosition(true)
          if (!mine) say(msg.from.name + ": " + translatePhrase(markup.value.on ? "Mark-Up" : "Moves"))
        }
        break
      }
      case "chat" :
        addChat({ ...msg.from, kind : "chat", text : msg.text })
        if (!mine && speakChat.value) say(msg.from.name + " " + translateEnglishWords("says") + ": " + msg.text)
        break
      case "event" :
        addChat({ ...msg.from, kind : "event", text : translatePhrase(msg.text) })
        if (!mine) say(msg.from.name + " " + translatePhrase(msg.text))
        break
      case "timer" :
        if (!isCoach.value) setTimer(msg.timer)
        break
    }
  }

  const sameLine = (a, b) => a.start == b.start && a.index == b.index && a.sans.join(" ") == b.sans.join(" ") &&
                             JSON.stringify(a.game) == JSON.stringify(b.game)

  function addChat(c) {
    chat.value.push({ ...c, id : chatId++ })
    if (chat.value.length > 200) chat.value.splice(0, chat.value.length - 200)
    nextTick(() => { if (chatBox.value) chatBox.value.scrollTop = chatBox.value.scrollHeight })
  }
  const chatBox = ref(null)

  // ---- chat
  const chatText = ref("")
  function sendChat() {
    const text = chatText.value.trim()
    if (!text) return
    chatText.value = ""
    share({ t : "chat", text })
  }

  // ---- the line: the board shows line.start played to line.index
  const boardFen = ref(INITIAL_FEN)
  const orientation = ref("white")
  const availableMoves = ref([])
  let chess = new Chess()

  function chessAt(l, index) {
    const c = new Chess(l.start)
    for (const san of l.sans.slice(0, index)) c.move(san)
    return c
  }

  function showPosition(quiet, before) {
    chess = chessAt(line.value, line.value.index)
    boardFen.value = chess.fen()
    availableMoves.value = markup.value.on || showState.value == SHOW_SETUP ? [] : buildAvailableMoves(chess.moves({ verbose : true }), false)
    if (isCoach.value && engineOn.value) scorePosition()
    setToolbar()
    nextTick(() => {
      const current = document.querySelector(".lc-current")
      if (current) current.scrollIntoView({ block : "nearest" })
    })
  }

  // "Start 1.e4 e5 2.Nf3": the line's items, the starting position first
  const lineItems = computed(() => {
    const items = [translateEnglishWords("Start")]
    const c = new Chess(line.value.start)
    for (const san of line.value.sans) {
      const n = c.moveNumber(), white = c.turn() == "w"
      items.push(white ? n + "." + san : (items.length == 1 ? n + "..." + san : san))
      c.move(san)
    }
    return items
  })

  const onGame = () => line.value.game && line.value.game.sans.join(" ") == line.value.sans.join(" ")

  function setLine(next) {
    share({ t : "line", line : next })
  }

  function goTo(index) {
    if (index < 0 || index > line.value.sans.length || index == line.value.index) return
    setLine({ ...line.value, index })
  }

  // a move played here: the next move of the line goes forward; another one
  // ends the line there and goes on with it (leaving the pasted game, which
  // keeps where it was left, for Game)
  let lastSpoken = { san : "", at : 0 }
  function play(san) {
    const l = line.value
    if (l.index < l.sans.length && l.sans[l.index] == san) {
      goTo(l.index + 1)
      return
    }
    let game = l.game
    if (game && onGame()) game = { ...game, index : l.index }
    setLine({ start : l.start, sans : [...l.sans.slice(0, l.index), san], index : l.index + 1, game })
  }

  function boardMove(i) {
    const chosen = availableMoves.value[i] && availableMoves.value[i].chessJS
    if (!chosen) return
    const test = new Chess(chess.fen())
    const played = test.move({ from : chosen.from, to : chosen.to, promotion : chosen.promotion })
    if (played) play(played.san)
  }

  function backToGame() {
    const l = line.value
    if (!l.game || onGame()) return
    setLine({ start : l.start, sans : l.game.sans.slice(), index : l.game.index, game : l.game })
  }

  // the others' moves, spoken: "Henry: knight f3", or where they went
  function announceLine(from, before, after) {
    const who = from.name + ": "
    if (after.start != before.start) { say(who + translatePhrase("a new position")); return }
    if (after.index == before.index + 1 && after.sans[after.index - 1] && (before.sans[before.index] != after.sans[after.index - 1] ||
        after.sans.slice(0, after.index).join(" ") == before.sans.slice(0, after.index).join(" "))) {
      const c = chessAt(after, after.index - 1)
      const m = c.move(after.sans[after.index - 1])
      lastSpoken = { san : m.san, at : Date.now() }
      say(who + buildVerbalSan(m, fileWords))
      return
    }
    if (after.index == 0) { say(who + translatePhrase("the starting position")); return }
    say(who + lineItems.value[after.index])
  }

  // ---- Mark-Up, as ChessVis: a colour, then Fill, Border or Arrow (two
  // squares), or Clear; a square tapped again with the same mark loses it
  const COLORS = ["blue", "yellow", "green", "red"]
  const ACTIONS = ["fill", "border", "arrow", "clear"]
  const markColor = ref(stored("learnMarkColor") || "yellow")
  const markAction = ref(stored("learnMarkAction") || "fill")
  watch([markColor, markAction], () => { store("learnMarkColor", markColor.value); store("learnMarkAction", markAction.value) })
  const colorName = (c) => translateEnglishWords(c.charAt(0).toUpperCase() + c.slice(1))
  const actionName = (a) => translateEnglishWords(a.charAt(0).toUpperCase() + a.slice(1))
  const squareColors = ref([])
  const arrows = ref([])
  const sideCarPiece = ref("")
  let arrowFrom = ""

  function markActionClick(a) {
    if (a == "clear") {
      share({ t : "markup", markup : { on : markup.value.on, squares : [], arrows : [] } })
      return
    }
    markAction.value = a
    arrowFrom = ""
    renderMarks()
  }

  function renderMarks() {
    if (showState.value == SHOW_SETUP) return
    sideCarPiece.value = markup.value.on ? "markup" : ""
    squareColors.value = []
    nextTick(() => {
      const marks = markup.value.squares.slice()
      if (arrowFrom) marks.push({ square : arrowFrom, color : markColor.value + "_arrow" })
      squareColors.value = marks
      arrows.value = markup.value.arrows.slice()
    })
  }

  function markSquare(square) {
    const m = markup.value
    if (markAction.value == "arrow") {
      if (!arrowFrom) { arrowFrom = square; renderMarks(); return }
      if (arrowFrom == square) { arrowFrom = ""; renderMarks(); return }
      const arrow = arrowFrom + "-" + square + "-" + markColor.value
      arrowFrom = ""
      const list = m.arrows.includes(arrow) ? m.arrows.filter((a) => a != arrow) : [...m.arrows, arrow]
      share({ t : "markup", markup : { ...m, arrows : list } })
      return
    }
    const color = markAction.value == "border" ? markColor.value + "_frame" : markColor.value
    const had = m.squares.find((s) => s.square == square)
    const squares = m.squares.filter((s) => s.square != square)
    if (!had || had.color != color) squares.push({ square, color })
    share({ t : "markup", markup : { ...m, squares } })
  }

  function toggleMarkup() {
    arrowFrom = ""
    share({ t : "markup", markup : { on : !markup.value.on, squares : [], arrows : [] } })
  }

  function moveMade(fen, square) {
    if (showState.value == SHOW_SETUP) { setupChanged(fen, square); return }
    if (fen == "markup" && markup.value.on) markSquare(square)
  }

  // ---- the session timer (the coach's): it runs on each device from the
  // seconds the coach sends; the coach sends them again now and then
  const timerShown = computed(() => timer.value.running)
  const timerText = ref("")
  let timerBase = { seconds : 0, at : 0 }
  let timerTick = null
  let timerShare = null
  const timerNow = () => timer.value.running ? { running : true, seconds : Math.floor(timerBase.seconds + (Date.now() - timerBase.at) / 1000) }
                                             : { running : false, seconds : 0 }
  function setTimer(t) {
    timer.value = t || { running : false, seconds : 0 }
    timerBase = { seconds : timer.value.seconds, at : Date.now() }
    clearInterval(timerTick)
    if (timer.value.running) {
      showTimer()
      timerTick = setInterval(showTimer, 1000)
    }
  }
  function showTimer() {
    const s = timerNow().seconds, two = (n) => String(n).padStart(2, "0")
    timerText.value = Math.floor(s / 3600) + ":" + two(Math.floor(s / 60) % 60) + ":" + two(s % 60)
  }
  function toggleTimer() {
    const next = timer.value.running ? { running : false, seconds : 0 } : { running : true, seconds : 0 }
    setTimer(next)
    shareFromCoach({ t : "timer", timer : next, from : me() })
    clearInterval(timerShare)
    if (next.running)
      timerShare = setInterval(() => { if (room) room.send({ t : "timer", timer : timerNow(), from : me() }) }, 30000)
  }

  // ---- the coach's engine scores: Stockfish's best three moves here
  const engineOn = ref(false)
  const engineText = ref("")
  const engineCache = new Map()
  async function scorePosition() {
    const fen = chess.fen()
    if (chess.isGameOver()) { engineText.value = ""; return }
    if (engineCache.has(fen)) { engineText.value = engineCache.get(fen); return }
    engineText.value = translatePhrase("Calculating...")
    const lines = await analyseLines(fen, 3, 800)
    const c = new Chess(fen)
    const whiteSign = c.turn() == "w" ? 1 : -1
    const parts = lines.map((l) => {
      const test = new Chess(fen)
      let san = l.move
      try { san = test.move({ from : l.move.slice(0, 2), to : l.move.slice(2, 4), promotion : l.move[4] }).san } catch (e) {}
      const v = l.score.value * whiteSign
      const score = l.score.type == "mate" ? (v > 0 ? "#" : "#-") + Math.abs(v) : (v >= 0 ? "+" : "") + (v / 100).toFixed(2)
      return san + " " + score
    })
    const text = "Stockfish: " + parts.join(",  ")
    engineCache.set(fen, text)
    if (chess.fen() == fen) engineText.value = text
  }

  // ---- setting up the board, as ChessVis: a piece from the pieces beside the
  // board, then squares (a square with the same piece loses it); Board Source
  // (the starting position, an empty board, a position from the clipboard),
  // who is to move, Paste Game (a game from the clipboard), Done
  const setupNote = ref("")
  let setupPlacement = ""
  let setupWhiteToMove = true
  let setupValid = false

  let portrait = true

  // the palette, as the Static Board's: a piece (tap squares to put it down;
  // a square with the same piece loses it), Move (drag a piece) or Remove
  const TOOLS = ["move", "erase"]
  const PALETTE = ["wk", "wq", "wr", "wb", "wn", "wp", "move", "bk", "bq", "br", "bb", "bn", "bp", "erase"]
  const PIECE_NAMES = { k : "King", q : "Queen", r : "Rook", b : "Bishop", n : "Knight", p : "Pawn" }
  const toolLabel = (code) => code == "move" ? translateEnglishWords("Move") : code == "erase" ? translateEnglishWords("Remove") :
                              translateEnglishWords(code[0] == "w" ? "White" : "Black") + " " + translateEnglishWords(PIECE_NAMES[code[1]])
  const paletteLabel = translatePhrase("Choose a piece, then tap a square")
  const picked = ref("wp")
  function pick(code) {
    picked.value = code
    setupTools()
  }
  function setupTools() {
    sideCarPiece.value = picked.value == "move" ? "" : picked.value == "erase" ? "markup" : picked.value
    availableMoves.value = picked.value == "move" ? [{ from : "any", to : "any" }] : []
  }

  function openSetup() {
    arrowFrom = ""
    squareColors.value = []
    arrows.value = []
    showState.value = SHOW_SETUP
    layout()
    setupPlacement = chess.fen().split(" ")[0]
    setupWhiteToMove = chess.turn() == "w"
    setupTools()
    checkSetup()
    setToolbar()
    emit("word-list", "command board source turn white black paste game done explain mute listen")
  }

  function setupChanged(fen, square) {
    if (fen == "markup") {               // Remove: the square tapped loses its piece
      const c = new Chess()
      try { c.load(setupPlacement + " w - - 0 1", { skipValidation : true }) } catch (e) { return }
      if (!c.get(square)) return
      c.remove(square)
      loadSetupFen(c.fen().split(" ")[0] + " " + (setupWhiteToMove ? "w" : "b") + " - - 0 1")
      return
    }
    setupPlacement = fen.split(" ")[0]
    checkSetup()
  }

  function setupFen() {
    const c = new Chess()
    try { c.load(setupPlacement + " w - - 0 1", { skipValidation : true }) } catch (e) { return null }
    return setupPlacement + " " + (setupWhiteToMove ? "w" : "b") + " " + buildCastleString(c.board()) + " - 0 1"
  }

  function checkSetup() {
    const fen = setupFen()
    setupValid = !!fen && validateFen(fen).ok
    if (setupValid) { try { new Chess(fen) } catch (e) { setupValid = false } }
    setupNote.value = translatePhrase(setupValid ? (setupWhiteToMove ? "White to move." : "Black to move.") : "Not a legal position yet.")
    setToolbar()
  }

  function loadSetupFen(fen) {
    setupPlacement = fen.split(" ")[0]
    setupWhiteToMove = fen.split(" ")[1] != "b"
    boardFen.value = fen + (boardFen.value.endsWith(" ") ? "" : " ")     // a new value, the same position allowed
    checkSetup()
  }

  async function readClipboard() {
    try { return (await navigator.clipboard.readText()) || "" } catch (e) { return "" }
  }

  async function boardSourceChosen(which) {
    showState.value = SHOW_SETUP
    setupTools()
    if (which == "initial") loadSetupFen(INITIAL_FEN)
    else if (which == "empty") loadSetupFen(EMPTY_FEN)
    else if (which == "paste") {
      const text = (await readClipboard()).trim()
      let ok = false
      try { ok = validateFen(text).ok && !!new Chess(text) } catch (e) { ok = false }
      if (ok) loadSetupFen(text)
      else { setupNote.value = translatePhrase("The clipboard doesn't have a position (FEN)."); say(setupNote.value) }
    }
    emit("word-list", "command board source turn white black paste game done explain mute listen")
    setToolbar()
  }

  async function pasteGame() {
    const text = (await readClipboard()).trim()
    const c = new Chess()
    try { c.loadPgn(text) } catch (e) {
      setupNote.value = translatePhrase("The clipboard doesn't have a game (PGN).")
      say(setupNote.value)
      return
    }
    const history = c.history({ verbose : true })
    const start = history.length ? history[0].before : c.fen()
    const sans = history.map((m) => m.san)
    finishSetup({ start, sans, index : 0, game : sans.length ? { sans, index : 0 } : null })
  }

  function finishSetup(next) {
    showState.value = SHOW_ROOM
    layout()
    sideCarPiece.value = ""
    if (next) setLine(next)
    else { showPosition(true); }
    renderMarks()
    emit("word-list", roomWords())
  }

  // ---- toolbar: Back, Forward, Mark-Up (Moves), Game, Coach / Student (the options); setting up: Board
  // Source, White/Black to Move, Paste Game, Done
  const T_BACK = 0, T_FORWARD = 1, T_MARKUP = 2, T_GAME = 3, T_OPTIONS = 4
  const T_SOURCE = 10, T_TURN = 11, T_PASTE = 12, T_SETUP_DONE = 13
  const toolbarElements = ref([])
  function setToolbar() {
    if (showState.value == SHOW_SETUP) {
      toolbarElements.value = [
        { index : T_SOURCE, label : translatePhrase("Board Source"), disabled : false },
        { index : T_TURN, label : translatePhrase(setupWhiteToMove ? "White to Move" : "Black to Move"), disabled : false },
        { index : T_PASTE, label : translatePhrase("Paste Game"), disabled : false },
        { index : T_SETUP_DONE, label : translateEnglishWords("Done"), disabled : !setupValid },
      ]
    }
    else {
      const l = line.value
      const waiting = !inRoom.value
      toolbarElements.value = [
        { index : T_BACK, label : translateEnglishWords("Back"), disabled : waiting || l.index == 0 },
        { index : T_FORWARD, label : translateEnglishWords("Forward"), disabled : waiting || l.index >= l.sans.length },
        { index : T_MARKUP, label : translatePhrase(markup.value.on ? "Moves" : "Mark-Up"), disabled : waiting },
        { index : T_GAME, label : translateEnglishWords("Game"), disabled : waiting || !l.game || onGame() },
        { index : T_OPTIONS, label : translateEnglishWords(isCoach.value ? "Coach" : "Student"), disabled : false },
      ]
    }
    toolbarTrigger.value++
  }

  function toolbarClick(i) {
    switch (i) {
      case T_BACK : goTo(line.value.index - 1); break
      case T_FORWARD : goTo(line.value.index + 1); break
      case T_MARKUP : toggleMarkup(); break
      case T_GAME : backToGame(); break
      case T_OPTIONS : openOptions(); break
      case T_SOURCE : openBoardSource(); break
      case T_TURN : setupWhiteToMove = !setupWhiteToMove; checkSetup(); break
      case T_PASTE : pasteGame(); break
      case T_SETUP_DONE :
        if (setupValid) finishSetup({ start : setupFen(), sans : [], index : 0, game : null })
        break
    }
  }

  function roomTopline(what) {
    if (what == "done") {
      if (showState.value == SHOW_SETUP) finishSetup(null)
      else leaveRoom("")
    }
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }

  function leaveRoom(why) {
    if (room) {
      // the coach says goodbye; a student's going is seen by the coach's device
      if (isCoach.value) shareFromCoach({ t : "event", text : "left the room", from : me() })
      const r = room
      room = null
      setTimeout(() => r.leave(), 300)          // the goodbye goes first
    }
    clearInterval(timerTick)
    clearInterval(timerShare)
    stopVoice()
    inRoom.value = false
    showState.value = SHOW_JOIN
    joinStatus.value = why
    if (why) say(why)
    setJoinToolbar()
    emit("word-list", JOIN_WORDS)
  }
  onUnmounted(() => { if (room) room.leave(); clearInterval(timerTick); clearInterval(timerShare); stopVoice() })

  // ---- the coach's Voice Relay: Twilio (as ChessVis) or a TURN server typed
  // in, kept on this device only. Test asks Twilio for the servers now.
  const relay = ref(loadRelay())
  const relayStatus = ref("")
  const RELAY_MODES = [{ value : "none", label : translateEnglishWords("None") }, { value : "twilio", label : "Twilio" },
                       { value : "manual", label : translatePhrase("TURN server") }]
  const relayTitle = translatePhrase("Voice Relay")
  const relayIntro = translatePhrase("A relay carries the voice chat and the board between networks that can't reach each other directly (some school, office and mobile networks). Only the coach needs one.")
  const twilioNote = translatePhrase("From your Twilio console: the Account SID, and an API key's SID and secret (or leave API Key SID empty and use the Auth Token).")
  const relayKeptNote = translatePhrase("These stay on this device only.")
  const secretText = translatePhrase("Secret or Auth Token")
  const userNameText = translatePhrase("User Name")
  const passwordText = translateEnglishWords("Password")
  const R_TEST = 0, R_DONE = 1, R_EXPLAIN = 2
  const relayToolbar = ref([
    { index : R_TEST, label : translateEnglishWords("Test"), disabled : false },
    { index : R_DONE, label : translateEnglishWords("Done"), disabled : false },
    { index : R_EXPLAIN, label : translateEnglishWords("Explain"), disabled : false },
  ])
  watch(relay, () => saveRelay(relay.value), { deep : true })

  function openRelay() {
    relay.value = loadRelay()
    relayStatus.value = ""
    showState.value = SHOW_RELAY
    emit("word-list", "command test done explain mute listen")
  }
  async function testRelay() {
    relayStatus.value = translatePhrase("Checking...")
    const r = await relayServers(relay.value)
    relayStatus.value = r.error ? translatePhrase(r.error)
                      : r.iceServers.length ? translatePhrase("Relay servers") + ": " + r.iceServers.length
                      : translatePhrase("No relay: the devices connect directly.")
    say(relayStatus.value)
  }
  function relayToolbarClick(i) {
    if (i == R_TEST) testRelay()
    else if (i == R_DONE) closeRelay()
    else if (i == R_EXPLAIN) explainTourInitialize("learn_relay")
  }
  function closeRelay() {
    showState.value = SHOW_JOIN
    emit("word-list", JOIN_WORDS)
    setJoinToolbar()
  }
  function relayTopline(what) {
    if (what == "done") closeRelay()
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }

  // ---- Options (the Coach / Student button), as ChessVis's
  const speakChat = ref(stored("learnSpeakChat") != "no")
  const O_TIMER = 0, O_ENGINE = 1, O_SETUP = 2, O_COPY = 3, O_FLIP = 4, O_SPEAK = 5, O_EXPLAIN = 6, O_LEAVE = 7
  let optionKeys = []
  const multipleOptionsArray = ref([])
  const copiedNote = ref("")
  function openOptions() {
    const all = [
      { key : O_TIMER, heading : timer.value.running ? "Stop Session Timer" : "Start Session Timer", words : "timer", coach : true },
      { key : O_ENGINE, heading : engineOn.value ? "Stop Engine Score Display" : "Start Engine Score Display", words : "engine scores", coach : true },
      { key : O_SETUP, heading : "Set Up Board", words : "set up board" },
      { key : O_COPY, heading : "Copy to Clipboard", words : "copy clipboard", current : copiedNote.value },
      { key : O_FLIP, heading : "Flip Board", words : "flip" },
      { key : O_SPEAK, heading : "Speak Chat", words : "speak chat", current : translateEnglishWords(speakChat.value ? "Yes" : "No") },
      { key : O_EXPLAIN, heading : "Explain", words : "explain" },
      { key : O_LEAVE, heading : "Leave Room", words : "leave room" },
    ].filter((o) => !o.coach || isCoach.value)
    optionKeys = all.map((o) => o.key)
    multipleOptionsArray.value = all.map((o, i) => ({
      index : i, heading : translatePhrase(o.heading), headingWords : o.words, varname : "" + o.key,
      display : [], displayWords : [], values : [], current : "", currentString : o.current || ""
    }))
    showState.value = SHOW_MULTIPLE_OPTIONS
    emit("word-list", buildWordListFromChoiceList(all.map((o) => o.words)))
  }

  async function optionSelected(shown) {
    const key = optionKeys[shown]
    switch (key) {
      case O_TIMER : toggleTimer(); backToRoom(); break
      case O_ENGINE :
        engineOn.value = !engineOn.value
        backToRoom()
        if (engineOn.value) scorePosition()
        break
      case O_SETUP : openSetup(); break
      case O_COPY : {
        const ok = await copyText(pgnText())
        copiedNote.value = ok ? translateEnglishWords("Copied") : translatePhrase("Couldn't copy")
        openOptions()
        break
      }
      case O_FLIP :
        orientation.value = orientation.value == "white" ? "black" : "white"
        backToRoom()
        break
      case O_SPEAK :
        speakChat.value = !speakChat.value
        store("learnSpeakChat", speakChat.value ? "yes" : "no")
        openOptions()
        break
      case O_EXPLAIN : explainTourInitialize(isCoach.value ? "learn_room" : "learn_room"); break
      case O_LEAVE : leaveRoom(""); break
    }
  }

  function backToRoom() {
    copiedNote.value = ""
    showState.value = SHOW_ROOM
    emit("word-list", roomWords())
    showPosition(true)
    renderMarks()
  }

  function optionsToolbarClick(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "explain") explainTourInitialize("options_multiple")
    else if (what == "done") backToRoom()
  }

  // Board Source: a list of three
  const singleOptionArray = ref([])
  const singleOptionHeading = ref("")
  function openBoardSource() {
    const choices = [
      { name : translatePhrase("Initial Board"), words : "initial starting", radio : "initial" },
      { name : translatePhrase("Empty Board"), words : "empty", radio : "empty" },
      { name : translatePhrase("Paste FEN from Clipboard"), words : "paste clipboard", radio : "paste" },
    ]
    singleOptionHeading.value = translatePhrase("Board Source")
    singleOptionArray.value = choices.map((c, i) => ({ index : i, id : c.radio, ...c }))
    showState.value = SHOW_SINGLE_OPTION
    emit("word-list", buildWordListFromChoiceList(choices.map((c) => c.words)))
  }
  function singleOptionClick(j) { boardSourceChosen(singleOptionArray.value[j].radio) }
  function singleOptionToolbarClick(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "explain") explainTourInitialize("options_single")
    else if (what == "done") boardSourceChosen("")
  }

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true } catch (e) { return false }
  }

  // the line as a PGN, as ChessVis's (Event, Date, the coach and the room)
  function pgnText() {
    const c = new Chess(line.value.start)
    const d = new Date(), two = (n) => String(n).padStart(2, "0")
    c.setHeader("Event", "Verbal Chess Coaching")
    c.setHeader("Date", d.getFullYear() + "." + two(d.getMonth() + 1) + "." + two(d.getDate()))
    c.setHeader("Room", roomName.value.trim())
    if (line.value.start != INITIAL_FEN) { c.setHeader("SetUp", "1"); c.setHeader("FEN", line.value.start) }
    for (const san of line.value.sans) c.move(san)
    return c.pgn()
  }

  // ---- speaking and the microphone
  function say(text) { emit("string-to-speak", true, text) }
  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  // ---- explain
  const explainTourWordsSpoken = ref("")
  const explainTourScreen = ref("")
  const explainTourWordsSpokenTrigger = ref(0)
  let explainFrom = SHOW_JOIN
  function explainTourInitialize(screen) {
    explainFrom = showState.value == SHOW_MULTIPLE_OPTIONS || showState.value == SHOW_SINGLE_OPTION ? SHOW_ROOM : showState.value
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = screen
    emit("word-list", connectionStore.getExplainTourWords)
  }
  function explainTourToolbarClick(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "done") {
      showState.value = explainFrom
      if (explainFrom == SHOW_JOIN) emit("word-list", JOIN_WORDS)
      else if (explainFrom == SHOW_RELAY) emit("word-list", "command test done explain mute listen")
      else backToRoom()
    }
  }

  // ---- voice
  const JOIN_WORDS = "command student coach relay explain done mute listen"
  const roomWords = () => buildWordList("computer", connectionStore.getLanguageInUse) +
                          " command back forward markup mark moves game options coach student flip explain done mute listen"
  emit("word-list", JOIN_WORDS)
  const optionsWordsSpoken = ref("")
  const optionsWordsSpokenTrigger = ref(0)
  watch(() => props.wordsSaidTrigger, () => processWords(props.wordsSaid))

  function processWords(text) {
    if (voiceStream.value && showState.value != SHOW_JOIN)
      return                            // voice chat: the conversation isn't commands
    if (showState.value == SHOW_EXPLAINTOUR) {
      explainTourWordsSpoken.value = text
      explainTourWordsSpokenTrigger.value++
      return
    }
    if (showState.value == SHOW_MULTIPLE_OPTIONS || showState.value == SHOW_SINGLE_OPTION) {
      optionsWordsSpoken.value = text
      optionsWordsSpokenTrigger.value++
      return
    }
    const words = text.toLowerCase().split(" ").filter((w) => w != "")
    const at = words.indexOf("command")
    if (at >= 0) {
      const said = words.slice(at + 1)
      const has = (w) => said.includes(w)
      if (showState.value == SHOW_RELAY) {
        if (has("test")) testRelay()
        else if (has("explain")) explainTourInitialize("learn_relay")
        else if (has("done")) closeRelay()
      }
      else if (showState.value == SHOW_JOIN) {
        if (has("student") && joinToolbar.value[J_STUDENT] && !joinToolbar.value[J_STUDENT].disabled) enterRoom("student")
        else if (has("coach") && joinToolbar.value[J_COACH] && !joinToolbar.value[J_COACH].disabled) enterRoom("coach")
        else if (has("relay")) openRelay()
        else if (has("explain")) explainTourInitialize("learn_join")
        else if (has("done")) emit("where-next", "/learnmenu")
      }
      else if (showState.value == SHOW_SETUP) {
        if (has("source") || has("board")) openBoardSource()
        else if (has("white") || has("black") || has("turn")) toolbarClick(T_TURN)
        else if (has("paste") || has("game")) pasteGame()
        else if (has("done")) setupValid ? toolbarClick(T_SETUP_DONE) : finishSetup(null)
        else if (has("explain")) explainTourInitialize("learn_room")
      }
      else if (has("back")) toolbarClick(T_BACK)
      else if (has("forward")) toolbarClick(T_FORWARD)
      else if (has("markup") || has("mark") || has("moves")) { if (inRoom.value) toggleMarkup() }
      else if (has("game")) backToGame()
      else if (has("options") || has("coach") || has("student")) openOptions()
      else if (has("flip")) orientation.value = orientation.value == "white" ? "black" : "white"
      else if (has("explain")) explainTourInitialize("learn_room")
      else if (has("done")) leaveRoom("")
      if (has("mute")) setMuted(true)
      else if (has("listen")) setMuted(false)
      return
    }
    if (showState.value != SHOW_ROOM || !inRoom.value || markup.value.on)
      return
    const result = parseGameWordsSaid(words.join(" "), true, false, availableMoves, "no")
    switch (result[0]) {
      case "play" : {
        const chosen = availableMoves.value[result[1]] && availableMoves.value[result[1]].chessJS
        if (!chosen) break
        const test = new Chess(chess.fen())
        const played = test.move({ from : chosen.from, to : chosen.to, promotion : chosen.promotion })
        // the same move someone else just played, heard through the speaker: not again
        if (played && lastSpoken.san == played.san && Date.now() - lastSpoken.at < 8000) break
        if (played) play(played.san)
        break
      }
      case "ambiguous" : say(result[2]); break
      case "describe" :
        say(processDescribe(result[1], result[2], result[3], result[4], result[5], result[6], fileWords, chess.fen()))
        break
    }
  }

  // ---- layout: the board, and beside it (landscape) or under it (portrait)
  // the chat, the moves or the Mark-Up choices, and the chat entry
  const styleToolbar = ref({})
  const styleTopline = ref({})
  const styleMiddle = ref({})
  const styleBoard = ref({})
  const styleSide = ref({})
  const stylePicker = ref({})
  const boardSize = ref(100)
  function layout() {
    const space = availableWidthHeight()
    styleToolbar.value = buildStyleToolbar(space)
    styleTopline.value = buildStyleTopline(space)
    styleMiddle.value = buildStyleMiddle(space)
    const middleHeight = space.height - 56
    const left = space.leftRightIndent
    portrait = isScreenPortraitOrientation(space)
    const setup = showState.value == SHOW_SETUP
    if (portrait) {
      const side = Math.floor(Math.min(space.width - left * 2, middleHeight * (setup ? 0.62 : 0.55)))
      boardSize.value = side
      styleBoard.value = { position : "absolute", top : "0px", left : Math.floor((space.width - side) / 2) + "px", width : side + "px", height : side + "px" }
      const below = { position : "absolute", top : (side + 8) + "px", left : left + "px", width : (space.width - left * 2) + "px",
                      height : (middleHeight - side - 8) + "px" }
      styleSide.value = below
      stylePicker.value = { ...below, "overflow-y" : "auto" }
    }
    else {
      const side = Math.floor(Math.min(space.width * 0.5, middleHeight * 0.95))
      boardSize.value = side
      styleBoard.value = { position : "absolute", top : "0px", left : left + "px", width : side + "px", height : side + "px" }
      const beside = { position : "absolute", top : "0px", left : (left + side + 16) + "px", width : (space.width - side - left * 2 - 16) + "px",
                       height : middleHeight + "px" }
      styleSide.value = beside
      stylePicker.value = { ...beside, "overflow-y" : "auto" }
    }
  }
  layout()
  watch(() => windowSizeStore.getWindowSize, layout)

  setJoinToolbar()
</script>

<style scoped>
.lc-join { padding: 8px 16px; overflow-y: auto; }
.lc-join h3 { margin: 6px 0 14px; }
.lc-field { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; flex-wrap: wrap; }
.lc-field span { min-width: 120px; }
.lc-field input { flex: 1; min-width: 200px; max-width: 420px; font-size: 1.1em; padding: 6px 8px; border-radius: 4px;
                  border: 1px solid #9aa0a6; background: transparent; color: inherit; }
.lc-status { min-height: 1.4em; color: #e57373; }
.lc-waiting { background: #f5c542; color: #222; padding: 14px; font-size: 1.2em; font-weight: bold; margin-top: 30px; }
.lc-side { display: flex; flex-direction: column; gap: 6px; }
.lc-chat { flex: 1; min-height: 60px; overflow-y: auto; background: #000; color: #fff; padding: 6px; border-radius: 4px; }
.lc-welcome { text-align: center; font-weight: bold; margin: 4px 0 8px; }
.lc-bubble { margin: 4px 0; padding: 5px 10px; border-radius: 12px; background: #3a3a3a; max-width: 85%; width: fit-content; }
.lc-me { margin-left: auto; background: #4a7bd8; }
.lc-event { font-style: italic; opacity: 0.85; }
.lc-engine { background: #4a7bd8; color: #fff; padding: 4px 8px; border-radius: 4px; font-size: 0.95em; }
.lc-timer { background: #4a7bd8; color: #fff; padding: 4px 8px; border-radius: 4px; width: fit-content; font-variant-numeric: tabular-nums; }
.lc-moves { max-height: 30%; overflow-y: auto; line-height: 1.8; }
.lc-move { padding: 2px 5px; margin-right: 2px; border-radius: 3px; cursor: pointer; white-space: nowrap; }
.lc-current { background: #4a7bd8; color: #fff; }
.lc-markup .lc-row { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 6px; }
.lc-chip { padding: 6px 12px; border-radius: 6px; border: 2px solid #9aa0a6; background: transparent; color: inherit; font-size: 1em; }
.lc-on { border-width: 3px; font-weight: bold; background: rgba(255, 255, 255, 0.15); }
.lc-blue { border-color: #4a7bd8; } .lc-yellow { border-color: #f5c542; } .lc-green { border-color: #5cb85c; } .lc-red { border-color: #e5534b; }
.lc-send { display: flex; gap: 6px; }
.lc-chat-input { flex: 1; font-size: 1em; padding: 6px 8px; border-radius: 4px; border: 1px solid #9aa0a6; background: transparent; color: inherit; }
.lc-send-button { font-size: 1.2em; padding: 0 12px; border-radius: 4px; border: 1px solid #9aa0a6; background: transparent; color: inherit; }
.lc-setup-note { margin: 8px 4px; }
/* as the Static Board's: white pieces over black ones, 2 x 6, then Move and Remove */
.lc-palette { display: grid; grid-template-columns: repeat(6, 1fr) 0.9fr; gap: 4px; max-width: 420px; }
.lc-piece { aspect-ratio: 1; border: 1px dotted currentColor; border-radius: 4px; background: #c8c8c8; color: #222; padding: 2px;
            font-size: 20px; display: flex; align-items: center; justify-content: center; }
.lc-piece.lc-tool { aspect-ratio: auto; }
.lc-picked { background: #5470a8; color: #fff; border-style: solid; }
.lc-piece-image { width: 100%; height: 100%; }
.lc-tool-label { line-height: 1.1; }
.lc-tool-label small { font-size: 11px; }
.lc-check { display: inline-flex; align-items: center; gap: 6px; margin: 4px 14px 8px 0; font-size: 1.05em; }
.lc-check input { width: 20px; height: 20px; }
.lc-note { opacity: 0.8; font-size: 0.9em; max-width: 640px; }
.lc-status-ok { min-height: 1.4em; font-weight: bold; }
.lc-row { display: flex; flex-wrap: wrap; }
.lc-voice { background: #2e7d32; color: #fff; padding: 4px 8px; border-radius: 4px; font-size: 0.95em; }
.lc-mic-off { background: #e5534b; color: #fff; }
.lc-audio { display: none; }
</style>
