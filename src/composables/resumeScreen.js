// Voice off: the app opens on the screen it was left on (App.vue whereNext
// remembers each screen; "/main_or_urlaction" comes back to it).
//
// A screen that can start on its own comes back as itself. A screen that needs
// what the screen before it set up (a game being played, a Lichess challenge,
// the game picked for analysis) comes back as the screen it was opened from.
// Sign-in, subscription and landing pages come back as the main menu.
// This device only: it isn't synced.

import { storage } from '@/composables/profileStorage.js'

const RESUME_KEY = "resumeScreen"

const AS_ITSELF = [
  "/enginemenu", "/visualizationmenu", "/puzzlemenu", "/openingsmenu", "/accountmenu",
  "/lichessmenu", "/boardpreferences", "/voicesmenu", "/datamenu",
  "/whoguardswhom", "/staticboard",
  "/movefollowing/beginning", "/movefollowing/random", "/movefollowing/specific",
  "/puzzles/puzzles", "/puzzles/timed", "/puzzles/visualized", "/puzzles/blindfold", "/puzzlehistory",
  "/gamehistory",
  "/explorer", "/repertoires", "/repertoirebuild", "/repertoiretree", "/repertoiredrill",
  "/repertoirepractice", "/mygames",
  "/selectlanguage", "/selectvoices", "/whatsnew",
]

const AS_PARENT = {
  "/movefollowing" : "/visualizationmenu",
  "/verbalplay" : "/enginemenu",              // (the Engines menu has "Continue Previous Game")
  "/friendplay" : "/enginemenu",
  "/gamereview" : "/gamehistory",
  "/repertoireexport" : "/openingsmenu",
  "/mygamesanalysis" : "/mygames",
  "/recognizerdemo" : "/voicesmenu",
  "/lichessconnect" : "/lichessmenu",
  "/lichesschallenge" : "/lichessmenu",
  "/lichessarena" : "/lichessmenu",
  "/lichessfriends" : "/lichessmenu",
  "/lichessopen" : "/lichessmenu",
  "/lichessplay" : "/lichessmenu",
}

// where-next destinations that aren't screens (or are steps of starting up): left as they were
const NOT_SCREENS = [ "initAudio", "/main_or_urlaction", "/restartasr", "install", "android", "IOS" ]

export function rememberScreen(destination) {
  if (NOT_SCREENS.includes(destination))
    return
  const screen = AS_ITSELF.includes(destination) ? destination : (AS_PARENT[destination] || "/")
  try { storage.setItem(RESUME_KEY, screen) } catch (e) {}
}

// the screen to open on, or "/" (the main menu)
export function screenToResume() {
  let screen = null
  try { screen = storage.getItem(RESUME_KEY) } catch (e) {}
  return (screen && AS_ITSELF.includes(screen)) ? screen : "/"
}
