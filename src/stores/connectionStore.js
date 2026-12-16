import { defineStore } from "pinia";
import { logSet } from "@/composables/userData.js";

// The voices are kept apart for each mode: standalone can use the device's
// own voices, which the server has no mp3 files for. Server mode keeps the
// original names ("playerMp3Name" ...); standalone adds "Standalone".
// a setting kept on the device and logged, so it follows the user to their
// other devices (see userData.js); the value is logged as it's stored, a string
function keepSynced(path, key, value) {
  localStorage.setItem(key, value)
  logSet(path, localStorage.getItem(key))
}

// The system voices (the device's own) as a choice in Select Voices: off, only the cloud
// voices. They're still the last resort, if eSpeak can't speak a line (App.vue sayInstead).
export const SYSTEM_VOICES_OFFERED = false

// The cloud voices (our recordings) are for our own sites, the only ones the clip server
// answers (bypass_cors.php on the server). A copy of the app anywhere else uses the
// device's own voices, with no choice. Decided once, when the app starts.
// On your own machine (npm run dev, a tunnel to it, or vite preview), the cloud voices
// need VITE_CLOUD_VOICES=yes in .env.development.local (or .env.local), which git ignores.
const OUR_HOSTS = /^verbalchess\.github\.io$|(^|\.)verbalchess\.fun$/
const LOCAL_HOSTS = /^(localhost|127\.0\.0\.1|\[::1\]|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)$/
export const CLOUD_VOICES_HOST = OUR_HOSTS.test(location.hostname) ||
  (import.meta.env.VITE_CLOUD_VOICES == "yes" && (import.meta.env.DEV || LOCAL_HOSTS.test(location.hostname)))

function voiceKey(name, useServer) {
  return useServer ? name : name + "Standalone"
}

export const useConnectionStore = defineStore('connectionStore', {
  state : () => ({
    cookie : null,
    dummy : null,

    isSubscriber : null,
    subscriberExpireDate : null,
    subscriberExpireDisplayString : null,
    lastStartupCheckDate : null,
    coordinateLocation : null,
    fileWords : null,
    verified : null,

    // darkmode - set by system for overall screen.
    darkmode : null,
    boardColors : null,
    pieceStyle : null,          // piece drawing style (composables/pieceSprites.js), kept on the device

    email : null,
    isMe : null,
    canPerpetual : null,

    lichessAccessToken : null,
    lichessUserid : null,
    lichessGameId : null,
    lichessFriendId : "",
    lichessFriendName : "",

    // type of play (or string to pass with router)
    playType : "",
    playComputerGameId : null,
    reviewGameId : null,

    // home page for www.verbalchess.fun
    verbalHomePage : "",

    seenTour : null,
    previouslySeenProgramVersion : null,
    
    microphoneIsMuted : false,

    verbalVersion : import.meta.env.VITE_APP_VERSION,

    deviceType : null,
    toolbarHeight : null,
    topIndent : null,
    leftIndent : null,

    // use verbalchess.fun and the redirect program to get to the php files
    //.    if false, it is in a subdirectory within chessvis
    useVerbalWebsite : true,

    // this resolves the "system" language requested
    languageInUse : null,
    languageIncludingSystem : null,

    playerMp3Name : null,
    playerMp3Lang : null,
    playerMp3Vendor : null,
    opponentMp3Name : null,
    opponentMp3Lang : null,
    opponentMp3Vendor : null,
    // Which voices speak: "cloud" (the server's recordings, the Mp3 voices above; a line
    // without one is said by the system voice) or "system" (the device's own voices).
    // The system voices are kept apart, so each side has its own for the fallback.
    speechSource : null,
    systemPlayerName : null,
    systemPlayerLang : null,
    systemOpponentName : null,
    systemOpponentLang : null,

    // true: the hosted version, which uses the Verbal Chess server.
    // false: standalone, which works on the device alone (engine, games, voices).
    // A production build has one mode for good: npm run build is server only
    // (verbalchess.fun), npm run build:standalone is standalone only
    // (verbalchess.github.io and anywhere else). In development, npm run dev
    // starts in server mode and npm run dev:standalone in standalone; there
    // ?a=server and ?a=standalone switch it until the page is reloaded without
    // them (App.vue).
    useServer : null,

    // start on the landing page
    startOnLandingPage : null,
    runRequestFromLandingPage : null,

    // track if audio is playing and if not show a button
    audioCanBeHeard : false,
    preview : null,           // see getPreview
    // "yes": speech recognition (VOSK) and speaking; "no": touch only, like
    // ChessVis - nothing is downloaded, no microphone, nothing said (kept on the device)
    useVoice : null,

    // play friends
    friendOptions : null,
    friendOpenGame : null,

    // standalone mode (useServer false): the computer-game options and the
    // open game, kept on the device instead of the server (composables/localGame.js)
    engineOptions : null,
    engineOpenGame : null,
    lichessOptions : null,       // standalone: the Lichess challenge options (composables/localLichess.js)

    welcomeMp3URL : null

  }),
  getters: {
    getWelcomeMp3URL() {
      // return back the english if not set
      switch (this.languageInUse) {
        case "es" :
          this.welcomeMp3URL = "https://www.verbalchess.fun/say/google/es-ES/es-ES-Wavenet-F/Bienvenido_a_Verbal_Chess.mp3"
          break
        case "fr" :
          this.welcomeMp3URL = "https://www.verbalchess.fun/say/google/fr-FR/fr-FR-Wavenet-F/Bienvenue_sur_Verbal_Chess.mp3"
          break
        case "it" :
          this.welcomeMp3URL = "https://www.verbalchess.fun/say/google/it-IT/it-IT-Wavenet-E/Benvenuto_a_Verbal_Chess.mp3"
          break
        case "de" :
          this.welcomeMp3URL = "https://www.verbalchess.fun/say/google/de-DE/de-DE-Wavenet-G/Willkommen_bei_Verbal_Chess.mp3"
          break
        case "pt" :
          this.welcomeMp3URL = "https://www.verbalchess.fun/say/google/pt-PT/pt-PT-Wavenet-E/Bem-vindo_ao_Verbal_Chess.mp3"
          break
        default :
          this.welcomeMp3URL = "https://www.verbalchess.fun/say/google/en-US/en-US-Wavenet-C/Welcome_to_Verbal_Chess.mp3"
          break
        }
      return this.welcomeMp3URL
    },
    getFriendOpenGame() {
      if (this.friendOpenGame == null) {
        const jsonString = localStorage.getItem("friendOpenGame")
        if (jsonString != null)
          this.friendOpenGame = JSON.parse(jsonString)
      }
      if (this.friendOpenGame == null) {
        this.friendOpenGame = {
          open : false
        }
      }
      return this.friendOpenGame
    },
    getEngineOptions() {
      if (this.engineOptions == null) {
        const jsonString = localStorage.getItem("engineOptions")
        if (jsonString != null)
          this.engineOptions = JSON.parse(jsonString)
      }
      if (this.engineOptions == null) {
        // the server's defaults for a new user, except no play keyword (the server's is "play")
        this.engineOptions = {
          blindness : 2,
          color : 1,
          engine : 1,           // 1 Stockfish, the only engine in standalone mode
          skill : 0,
          play_keyword : "no"          // say moves without "play" first
        }
      }
      return this.engineOptions
    },
    getLichessOptions() {
      if (this.lichessOptions == null) {
        // the server's defaults for a new user; anything missing from the saved
        // options (e.g. saved by an earlier version) comes from these, so a
        // challenge never goes out without a clock
        const defaults = { color : "r", time_control : 1005, rated : 0, correspondence : 3, bot : "ai1", coordinate : "", friend_days : 0 }
        var saved = null
        try {
          saved = JSON.parse(localStorage.getItem("lichessOptions"))
        } catch (e) {}
        this.lichessOptions = { ...defaults }
        if (saved != null && typeof saved == "object")
          for (const key in saved)
            if (saved[key] != null && !(typeof saved[key] == "number" && isNaN(saved[key])))
              this.lichessOptions[key] = saved[key]
      }
      return this.lichessOptions
    },
    getEngineOpenGame() {
      if (this.engineOpenGame == null) {
        const jsonString = localStorage.getItem("engineOpenGame")
        if (jsonString != null)
          this.engineOpenGame = JSON.parse(jsonString)
      }
      return this.engineOpenGame     // null when there is no game
    },
    getFriendOptions() {
      if (this.friendOptions == null) {
        const jsonString = localStorage.getItem("friendOptions")
        if (jsonString != null)
          this.friendOptions = JSON.parse(jsonString)
      }
      if (this.friendOptions == null) {
        this.friendOptions = {
          color : "white",
          blindness : 1,
          playKeyword : "no",
          orientation : "manual"
        }
      }
      return this.friendOptions
    },

    getAudioCanBeHeard() {
      return this.audioCanBeHeard
    },
    // Preview: features not public yet (Visualization, Puzzles) show only on a
    // device where ?preview=on was opened once (?preview=off hides them again)
    getPreview() {
      if (this.preview == null)
        this.preview = (localStorage.getItem("preview") == "on")
      return this.preview
    },
    getUseVoice() {
      if (this.useVoice == null)
        this.useVoice = localStorage.getItem("useVoice")
      if (this.useVoice == null)
        this.useVoice = "yes"
      return this.useVoice
    },
    getRunRequestFromLandingPage() {
      if (this.runRequestFromLandingPage == null)
        this.runRequestFromLandingPage = localStorage.getItem("runRequestFromLandingPage")
      if (this.runRequestFromLandingPage == null)
        this.runRequestFromLandingPage = "no"
      return this.runRequestFromLandingPage
    },
    getUseServer() {
      // a build, and each start of the dev server (npm run dev / dev:standalone),
      // decides the mode; in development ?a= then switches it for the session
      if (this.useServer == null)
        this.useServer = (import.meta.env.VITE_STANDALONE != "yes")
      return this.useServer
    },
    getStartOnLandingPage() {
      if (this.startOnLandingPage == null)
        this.startOnLandingPage = localStorage.getItem("startOnLandingPage")
      if (this.startOnLandingPage == null)
        this.startOnLandingPage = "yes"
      return this.startOnLandingPage
    },
    getUseVerbalWebsite() {
      return this.useVerbalWebsite
    },
    getLanguageInUse() {
      if (this.languageInUse == null)
        this.languageInUse = localStorage.getItem("languageInUse")
      if (this.languageInUse == null)
        this.languageInUse = ""
      return this.languageInUse
    },
    getLanguageIncludingSystem() {
      if (this.languageIncludingSystem == null)
        this.languageIncludingSystem = localStorage.getItem("languageIncludingSystem")
      if (this.languageIncludingSystem == null)
        this.languageIncludingSystem = ""
      return this.languageIncludingSystem
    },
    getDeviceType() {
      if (this.deviceType == null)
        this.deviceType = localStorage.getItem("deviceType")
      if (this.deviceType == null)
        this.deviceType = "web"
      return this.deviceType
    },
    getToolbarHeight() {
      if (this.toolbarHeight == null)
        this.toolbarHeight = localStorage.getItem("toolbarHeight")
      if (this.toolbarHeight == null)
        this.toolbarHeight = "50"
      return this.toolbarHeight
    },
    getMicrophoneIsMuted() {
      //console.log("in get ",this.microphoneIsMuted)
      return (this.microphoneIsMuted)
    },
    getExplainTourWords() {
      return ("command next back new general done scroll down up mute listen english translated")
    },
    getVersion() {
      return (this.verbalVersion)
    },
    getPreviouslySeenProgramVersion() {
      if (this.previouslySeenProgramVersion == null)
        this.previouslySeenProgramVersion = localStorage.getItem("previouslySeenProgramVersion")
      if (this.previouslySeenProgramVersion == null)
        this.previouslySeenProgramVersion = "0.0.0"
      return (this.previouslySeenProgramVersion)
    },
    getSeenTour() {
      if (this.seenTour == null)
        this.seenTour = localStorage.getItem("seenTour")
      if (this.seenTour == null)
        this.seenTour = "n"
      return (this.seenTour)
    },
    getFileWords() {
      if (this.fileWords == null)
        this.fileWords = localStorage.getItem("fileWords")
      if (this.fileWords == null)
        this.fileWords = "letters"
      return (this.fileWords)
    },
    getCoordinateLocation() {
      if (this.coordinateLocation == null)
        this.coordinateLocation = localStorage.getItem("coordinateLocation")
      if (this.coordinateLocation == null)
        this.coordinateLocation = "in"
      return (this.coordinateLocation)
    },
    getIsSubscriber() {
      if (this.isSubscriber == null)
        this.isSubscriber = localStorage.getItem("isSubscriber")
      if (this.isSubscriber == null || this.isSubscriber != "1")
        this.isSubscriber = "0"
      return (this.isSubscriber)
    },
    getSubscriberExpireDate() {
      if (this.subscriberExpireDate == null)
        this.subscriberExpireDate = localStorage.getItem("subscriberExpireDate")
      if (this.subscriberExpireDate == null)
        this.subscriberExpireDate = 0
      return (this.subscriberExpireDate)
    },
    getSubscriberExpireDisplayString() {
      if (this.subscriberExpireDisplayString == null)
        this.subscriberExpireDisplayString = localStorage.getItem("subscriberExpireDisplayString")
      if (this.subscriberExpireDisplayString == null)
        this.subscriberExpireDisplayString = ""
      return (this.subscriberExpireDisplayString)
    },
    getIsMe() {
      if (this.isMe == null)
        this.isMe = localStorage.getItem("isMe")
      if (this.isMe == null)
        this.isMe = "0"
      return this.isMe
    },
     getCanPerpetual() {
      if (this.canPerpetual == null)
        this.canPerpetual = localStorage.getItem("canPerpetual")
      if (this.canPerpetual == null)
        this.canPerpetual = "n"
      return this.canPerpetual
    },
    // "cloud" or "system". The first time: standalone used to keep a device voice in the
    // Mp3 voices (vendor "device"); it moves to the system voices, and then speaks as before.
    // "cloud" (the default) or "system". Kept as "voiceSource": an earlier "speechSource"
    // was "system" by default in standalone, so it isn't a choice. Someone who chose a
    // device voice keeps the system voices: either one standalone kept in the Mp3 voices
    // (vendor "device"), which moves to the system voices, or one already moved there.
    getSpeechSource() {
      if (this.speechSource != null)
        return this.speechSource
      const key = voiceKey("voiceSource", this.getUseServer)
      let source = localStorage.getItem(key)
      if (source == null) {
        source = "cloud"
        for (const side of ["player", "opponent"]) {
          const System = side == "player" ? "systemPlayer" : "systemOpponent"
          if (localStorage.getItem(voiceKey(side + "Mp3Vendor", this.getUseServer)) == "device") {
            localStorage.setItem(voiceKey(System + "Name", this.getUseServer),
                                 localStorage.getItem(voiceKey(side + "Mp3Name", this.getUseServer)) || "")
            localStorage.setItem(voiceKey(System + "Lang", this.getUseServer),
                                 localStorage.getItem(voiceKey(side + "Mp3Lang", this.getUseServer)) || "")
            for (const what of ["Name", "Lang", "Vendor"])
              localStorage.removeItem(voiceKey(side + "Mp3" + what, this.getUseServer))
            source = "system"                  // a device voice, even its default one
          }
          if (localStorage.getItem(voiceKey(System + "Name", this.getUseServer)))
            source = "system"
        }
        localStorage.setItem(key, source)
        localStorage.removeItem(voiceKey("speechSource", this.getUseServer))
      }
      // Only the cloud voices are offered now (SYSTEM_VOICES_OFFERED): a line without a
      // recording is said by eSpeak (App.vue). The choice is kept, for if they come back.
      // Not one of our sites (CLOUD_VOICES_HOST): the system voices, whatever was kept.
      this.speechSource = !CLOUD_VOICES_HOST ? "system" : SYSTEM_VOICES_OFFERED ? source : "cloud"
      return this.speechSource
    },
    getSystemPlayerName() {
      if (this.systemPlayerName == null)
        this.systemPlayerName = localStorage.getItem(voiceKey("systemPlayerName", this.getUseServer)) || ""
      return this.systemPlayerName
    },
    getSystemPlayerLang() {
      if (this.systemPlayerLang == null)
        this.systemPlayerLang = localStorage.getItem(voiceKey("systemPlayerLang", this.getUseServer)) || ""
      return this.systemPlayerLang
    },
    getSystemOpponentName() {
      if (this.systemOpponentName == null)
        this.systemOpponentName = localStorage.getItem(voiceKey("systemOpponentName", this.getUseServer)) || ""
      return this.systemOpponentName
    },
    getSystemOpponentLang() {
      if (this.systemOpponentLang == null)
        this.systemOpponentLang = localStorage.getItem(voiceKey("systemOpponentLang", this.getUseServer)) || ""
      return this.systemOpponentLang
    },
    getPlayerMp3Name() {
      if (this.playerMp3Name == null) {
        this.getSpeechSource                     // first moves a device voice out of these
        this.playerMp3Name = localStorage.getItem(voiceKey("playerMp3Name", this.getUseServer))
      }
      if (this.playerMp3Name == null)
        this.playerMp3Name = ""
      
      return this.playerMp3Name
    },
    getPlayerMp3Lang() {
      if (this.playerMp3Lang == null) {
        this.getSpeechSource                     // first moves a device voice out of these
        this.playerMp3Lang = localStorage.getItem(voiceKey("playerMp3Lang", this.getUseServer))
      }
      if (this.playerMp3Lang == null)
        this.playerMp3Lang = ""
      return this.playerMp3Lang
    },
    getPlayerMp3Vendor() {
      if (this.playerMp3Vendor == null) {
        this.getSpeechSource                     // first moves a device voice out of these
        this.playerMp3Vendor = localStorage.getItem(voiceKey("playerMp3Vendor", this.getUseServer))
      }
      if (this.playerMp3Vendor == null)
        this.playerMp3Vendor = ""
      return this.playerMp3Vendor
    },
    getOpponentMp3Name() {
      if (this.opponentMp3Name == null) {
        this.getSpeechSource                     // first moves a device voice out of these
        this.opponentMp3Name = localStorage.getItem(voiceKey("opponentMp3Name", this.getUseServer))
      }
      if (this.opponentMp3Name == null)
        this.opponentMp3Name = ""
      return this.opponentMp3Name
    },
    getOpponentMp3Lang() {
      if (this.opponentMp3Lang == null) {
        this.getSpeechSource                     // first moves a device voice out of these
        this.opponentMp3Lang = localStorage.getItem(voiceKey("opponentMp3Lang", this.getUseServer))
      }
      if (this.opponentMp3Lang == null)
        this.opponentMp3Lang = ""
      return this.opponentMp3Lang
    },
    getOpponentMp3Vendor() {
      if (this.opponentMp3Vendor == null) {
        this.getSpeechSource                     // first moves a device voice out of these
        this.opponentMp3Vendor = localStorage.getItem(voiceKey("opponentMp3Vendor", this.getUseServer))
      }
      if (this.opponentMp3Vendor == null)
        this.opponentMp3Vendor = ""
      return this.opponentMp3Vendor
    },
    getEmailVerified() {
      if (this.verified == null)
        this.verified = localStorage.getItem("emailVerified")
      if (this.verified == null)
        this.verified = "no"
      return this.verified
    },
    getEmailAddress() {
      if (this.email == null)
        this.email = localStorage.getItem("email")
      if (this.email == null)
        this.email = ""
      return this.email
    },
    getCookie() {
      //console.log("IN GET COOKIE",localStorage.getItem("cookie"))
      if (this.cookie == null)
        this.cookie = localStorage.getItem("cookie")
      if (this.cookie == null)
        this.cookie = ""

      return this.cookie
    },
    getDummy() {
      if (this.dummy == null)
        this.dummy = localStorage.getItem("dummy")
      if (this.dummy == null)
        this.dummy = "1"
      return this.dummy
    },
    getPieceStyle() {
      if (this.pieceStyle == null)
        this.pieceStyle = localStorage.getItem("pieceStyle")
      if (this.pieceStyle == null)
        this.pieceStyle = "standard"
      return this.pieceStyle
    },
    getBoardColors() {
      if (this.boardColors == null)
        this.boardColors = localStorage.getItem("boardColors")
      if (this.boardColors == null)
        this.boardColors = "light"
      return this.boardColors
    },
    getDarkmode() {
      // see if darkmode already set, also fix any old values
      if (this.darkmode == null)
        this.darkmode = localStorage.getItem("dark")
      if (this.darkmode == null || this.darkmode == "n" || this.darkmode == "")
        this.darkmode = "light"
      else
      if (this.darkmode == "y")
        this.darkmode = "dark"
      return (this.darkmode)
    },
    getLastStartupCheckDate() {
      if (this.lastStartupCheckDate == null)
        this.lastStartupCheckDate = localStorage.getItem("lastStartupCheckDate")
      if (this.lastStartupCheckDate == null)
        this.lastStartupCheckDate = "0"
      return this.lastStartupCheckDate
    },
    getPlayType() {
      this.playType = localStorage.getItem("playType")
      return this.playType
    },
    getPlayComputerGameId() {
      if (this.playComputerGameId == null)
        this.playComputerGameId = localStorage.getItem("playComputerGameId")
      if (this.playComputerGameId == null)
        this.playComputerGameId = "0"
      return this.playComputerGameId
    },
    getReviewGameId() {
      if (this.reviewGameId == null)
        this.reviewGameId = localStorage.getItem("reviewGameId")
      if (this.reviewGameId == null)
        this.reviewGameId = "0"
      return this.reviewGameId
    },
    getLichessGameId() {
      if (this.lichessGameId == null)
        this.lichessGameId = localStorage.getItem("lichessGameId")
      if (this.lichessGameId == null)
        this.lichessGameId = ""
      return this.lichessGameId
    },
    getLichessAccessToken() {
      if (this.lichessAccessToken == null)
        this.lichessAccessToken = localStorage.getItem("lichessAccessToken")
      if (this.lichessAccessToken == null)
        this.lichessAccessToken = ""
      return (this.lichessAccessToken)
    },
    getLichessUserid() {
      if (this.lichessUserid == null)
        this.lichessUserid = localStorage.getItem("lichessUserid")
      if (this.lichessUserid == null)
        this.lichessUserid = ""
      return (this.lichessUserid)
    },
    getLichessFriend() {
      this.lichessFriendId = localStorage.getItem("lichessFriendId")
      this.lichessFriendName = localStorage.getItem("lichessFriendName")
      return { id : this.lichessFriendId , name : this.lichessFriendName }
    },
    getVerbalHomePage() {
      this.verbalHomePage = localStorage.getItem("verbalHomePage")
      return this.verbalHomePage
    }
  },
  actions: {
    setWelcomeMp3URL(welcomeMp3URL) {
      this.welcomeMp3URL = welcomeMp3URL
      localStorage.setItem("welcomeMp3URL",welcomeMp3URL)
    },
    setEngineOptions(optionsJson) {
      this.engineOptions = optionsJson
      keepSynced("option.engineOptions", "engineOptions", JSON.stringify(optionsJson))
    },
    setLichessOptions(optionsJson) {
      this.lichessOptions = optionsJson
      keepSynced("option.lichessOptions", "lichessOptions", JSON.stringify(optionsJson))
    },
    setEngineOpenGame(gameJson) {
      this.engineOpenGame = gameJson
      if (gameJson == null)
        localStorage.removeItem("engineOpenGame")
      else
        localStorage.setItem("engineOpenGame",JSON.stringify(gameJson))
    },
    setFriendOptions(friendJson) {
      this.friendOptions = friendJson
      keepSynced("option.friendOptions", "friendOptions", JSON.stringify(friendJson))
    },
    setFriendOpenGame(friendJson) {
      this.friendOpenGame = friendJson
      localStorage.setItem("friendOpenGame",JSON.stringify(friendJson))
    },
    setUseVoice(useVoice) {
      this.useVoice = useVoice
      localStorage.setItem("useVoice", useVoice)
    },
    setAudioCanBeHeard(audioCanBeHeard) {
      this.audioCanBeHeard = audioCanBeHeard
    },
    setUseServer(useServer) {
      if (import.meta.env.PROD)        // a production build's mode is fixed
        return
      this.useServer = useServer
      // each mode has its own voices: read them again for this mode
      this.playerMp3Name = this.playerMp3Lang = this.playerMp3Vendor = null
      this.opponentMp3Name = this.opponentMp3Lang = this.opponentMp3Vendor = null
      this.speechSource = this.systemPlayerName = this.systemPlayerLang = null
      this.systemOpponentName = this.systemOpponentLang = null
    },
    setStartOnLandingPage(startOnLandingPage) {
      this.startOnLandingPage = startOnLandingPage
      localStorage.setItem("startOnLandingPage",startOnLandingPage)
    },
    setPreview(on) {
      this.preview = on
      if (on) localStorage.setItem("preview", "on")
      else localStorage.removeItem("preview")
    },
    setRunRequestFromLandingPage(runRequestFromLandingPage) {
      console.log("set run request",runRequestFromLandingPage)
      this.runRequestFromLandingPage = runRequestFromLandingPage
      localStorage.setItem("runRequestFromLandingPage",runRequestFromLandingPage)
    },
    setToolbarHeight(toolbarHeight) {
      this.toolbarHeight = toolbarHeight
      localStorage.setItem("toolbarHeight","" + toolbarHeight)
    },
    setMicrophoneIsMuted(isMuted) {
      this.microphoneIsMuted = isMuted
    },
    setEmailAddress(email) {
      this.email = email
      localStorage.setItem("email","" + email)
    },
    setIsMe(isMeFlag) {
      this.isMe = isMeFlag
      localStorage.setItem("isMe","" + isMeFlag)
    },
    setCanPerpetual(canPerpetualFlag) {
      this.canPerpetual = canPerpetualFlag
      localStorage.setItem("canPerpetual","" + canPerpetualFlag)
    },
    setPlayerMp3(playerName,playerLang,playerVendor) {
      this.playerMp3Name = playerName
      this.playerMp3Lang = playerLang
      this.playerMp3Vendor = playerVendor
      localStorage.setItem(voiceKey("playerMp3Name", this.getUseServer),playerName)
      localStorage.setItem(voiceKey("playerMp3Lang", this.getUseServer),playerLang)
      localStorage.setItem(voiceKey("playerMp3Vendor", this.getUseServer),playerVendor)
    },
    setSpeechSource(source) {
      this.speechSource = source
      localStorage.setItem(voiceKey("voiceSource", this.getUseServer), source)
    },
    setSystemPlayer(name, lang) {
      this.systemPlayerName = name
      this.systemPlayerLang = lang
      localStorage.setItem(voiceKey("systemPlayerName", this.getUseServer), name)
      localStorage.setItem(voiceKey("systemPlayerLang", this.getUseServer), lang)
    },
    setSystemOpponent(name, lang) {
      this.systemOpponentName = name
      this.systemOpponentLang = lang
      localStorage.setItem(voiceKey("systemOpponentName", this.getUseServer), name)
      localStorage.setItem(voiceKey("systemOpponentLang", this.getUseServer), lang)
    },
    setOpponentMp3(opponentName,opponentLang,opponentVendor) {
      this.opponentMp3Name = opponentName
      this.opponentMp3Lang = opponentLang
      this.opponentMp3Vendor = opponentVendor
      localStorage.setItem(voiceKey("opponentMp3Name", this.getUseServer),opponentName)
      localStorage.setItem(voiceKey("opponentMp3Lang", this.getUseServer),opponentLang)
      localStorage.setItem(voiceKey("opponentMp3Vendor", this.getUseServer),opponentVendor)
    },
    setUserCookieDummy(cookie,dummy) {
      //console.log("in setUserCookieDummy",cookie,dummy)
      this.cookie = cookie
      localStorage.setItem("cookie",cookie)
      this.dummy = dummy
      localStorage.setItem("dummy",dummy)

      // zero out all the other fields on a setting of cookie & dummy. will reload from server
      this.lastStartupCheckDate = null
      this.isSubscriber = null
      this.subscriberExpireDate = null
      this.subscriberExpireDisplayString = null
      this.isMe = null
      this.verified = null

      localStorage.removeItem("isSubscriber")
      localStorage.removeItem("lastStartupCheckDate")
      localStorage.removeItem("subscriberExpireDate")
      localStorage.removeItem("subscriberExpireDisplayString")
      localStorage.removeItem("isMe")
      localStorage.removeItem("emailVerified")
    },
    setPlayType(playType) {
      this.playType = playType
      localStorage.setItem("playType",playType)
    },
    setEmailVerified(verified) {
      this.verified = verified
      localStorage.setItem("emailVerified","" + verified)
    },
    setLastStartupDate(startupDate) {
      this.lastStartupCheckDate = startupDate
      localStorage.setItem("lastStartupCheckDate","" + startupDate)
    },
    setLichessAccessToken(token) {
      this.lichessAccessToken = token
      keepSynced("secret.lichessAccessToken", "lichessAccessToken", token)
    },
    setLichessUserid(userid) {
      this.lichessUserid = userid
      keepSynced("secret.lichessUserid", "lichessUserid", userid)
    },
    setPlayComputerGameId(playComputerGameId) {
      this.playComputerGameId = playComputerGameId
      localStorage.setItem("playComputerGameId","" + playComputerGameId)
    },
    setReviewGameId(reviewGameId) {
      this.reviewGameId = reviewGameId
      localStorage.setItem("reviewGameId","" + reviewGameId)
    },
    setLichessGameId(lichessGameId) {
      this.lichessGameId = lichessGameId
      localStorage.setItem("lichessGameId",lichessGameId)
    },
    setLichessFriend(friendId,friendName) {
      this.lichessFriendId = friendId
      this.lichessFriendName = friendName
      localStorage.setItem("lichessFriendId",friendId)
      localStorage.setItem("lichessFriendName",friendName)
    },
    setVerbalHomePage(verbalHomePage) {
      this.verbalHomePage = verbalHomePage
      localStorage.setItem("verbalHomePage",verbalHomePage)
    },
    setLanguageInUse(languageInUse) {
      this.languageInUse = languageInUse
      keepSynced("option.languageInUse", "languageInUse", languageInUse)
    },
    setLanguageIncludingSystem(language) {
      this.languageIncludingSystem = language
      keepSynced("option.languageIncludingSystem", "languageIncludingSystem", language)
    },
    setDeviceType(deviceType) {
      this.deviceType = deviceType
      localStorage.setItem("deviceType",deviceType)
    },
    setDarkMode(darkmode) {
      this.darkmode = darkmode
      keepSynced("option.dark", "dark", darkmode)
    },
    setPieceStyle(pieceStyle) {
      this.pieceStyle = pieceStyle
      keepSynced("option.pieceStyle", "pieceStyle", pieceStyle)
    },
    setBoardColors(boardColors) {
      this.boardColors = boardColors
      keepSynced("option.boardColors", "boardColors", boardColors)
    },
    setCoordinateLocation(coordinateLocation) {
      this.coordinateLocation = coordinateLocation
      keepSynced("option.coordinateLocation", "coordinateLocation", "" + coordinateLocation)
    },
    setSeenTour(seenTour) {
      this.seenTour = seenTour
      localStorage.setItem("seenTour","" + seenTour)
    },
     setPreviouslySeenProgramVersion(previouslySeenProgramVersion) {
      this.previouslySeenProgramVersion = previouslySeenProgramVersion
      localStorage.setItem("previouslySeenProgramVersion","" + previouslySeenProgramVersion)
    },
    setFileWords(fileWords) {
      this.fileWords = fileWords
      keepSynced("option.fileWords", "fileWords", "" + fileWords)
    },
    setIsSubscriber(isSubscriber) {
      this.isSubscriber = isSubscriber
      localStorage.setItem("isSubscriber","" + isSubscriber)
    },
    setSubscriberExpireDate(subscriberExpireDate) {
      this.subscriberExpireDate = subscriberExpireDate
      localStorage.setItem("subscriberExpireDate","" + subscriberExpireDate)
    },
    setSubscriberExpireDisplayString(subscriberExpireDisplayString) {
      this.subscriberExpireDisplayString = subscriberExpireDisplayString
      localStorage.setItem("subscriberExpireDisplayString",subscriberExpireDisplayString)
    },
  }

})
