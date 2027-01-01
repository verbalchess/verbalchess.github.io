// The three versions of the program (Preferences > Kids' Version, Henry, Dec 24-25):
//   original   the usual words and look
//   text       Fun Text: kids' words (kidsText.js), the usual look
//   screen     Fun Screen: the pond, all tapping (views/Kids)
// For ages 6 to 9. Kept with the profile, and synced as the other preferences. Only in English for now.
// Not shown, except with ?preview=on or once a link has asked for a version (below).
// KIDS_IN_CHESSVIS = true offers it to everyone in ChessVis (Henry, Dec 25: later, after the new apps
// are out; update privacy.html with it).
//   ?ui=fun (Fun Screen), ?ui=fun_text, ?ui=original
// The link saves the choice, as Preferences does (Henry, Dec 25).
//
// FUN SCREEN IS HIDDEN (Henry, Jan 1, 2027: his six-year-old granddaughter tried the pond "and it
// was a failure. This will need lots and lots of work." Fun Text is fine and stays). It is not
// among the choices, a link asking for it (?ui=fun) gives Fun Text, and a device that was left on
// it opens in Fun Text. Only ?pond=on brings it back, on that device, for working on it
// (?pond=off hides it again).
import { storage } from '@/composables/profileStorage.js'
import { IS_CHESSVIS } from '@/composables/appFlavour.js'

const KIDS_IN_CHESSVIS = false

const saved = (key) => { try { return storage.getItem(key) } catch (e) { return null } }
export const LOOK_KEY = "kidsLook"
export const LOOKS = ["original", "text", "screen"]
const POND_KEY = "pond"
export const pondShown = () => saved(POND_KEY) == "on"
export function setPondShown(on) {
  try { on ? storage.setItem(POND_KEY, "on") : storage.removeItem(POND_KEY) } catch (e) {}
}
// the versions to choose from: without Fun Screen, unless this device has ?pond=on
export const looksOffered = () => LOOKS.filter((look) => look != "screen" || pondShown())

const LINK_KEY = "kidsLink"                  // "yes": opened with ?ui= once, on this device
export const kidsOffered = (language) => ((IS_CHESSVIS && KIDS_IN_CHESSVIS) || saved("preview") == "on" || saved(LINK_KEY) == "yes") && language == "en"
const IN_LINK = { fun : "screen", fun_screen : "screen", fun_text : "text", original : "original" }
// the version a link asks for (null: none, or not one we know)
export function lookInLink(ui) {
  let look = IN_LINK[(ui || "").toLowerCase()] || null
  if (look) try { storage.setItem(LINK_KEY, "yes") } catch (e) {}
  if (look == "screen" && !pondShown())
    look = "text"
  return look
}
export function kidsLook(language) {
  const look = saved(LOOK_KEY)
  if (!kidsOffered(language) || !LOOKS.includes(look))
    return "original"
  return look == "screen" && !pondShown() ? "text" : look
}
