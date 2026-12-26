// The three versions of the program (Preferences > Kids' Version, Henry, Dec 24-25):
//   original   the usual words and look
//   text       Fun Text: kids' words (kidsText.js), the usual look
//   screen     Fun Screen: the pond, all tapping (views/Kids)
// For ages 6 to 9. Kept with the profile, and synced as the other preferences. Only in English for now.
// ChessVis offers it to everyone (Henry, Dec 25: ChessVis is the kids' home, Verbal Chess isn't).
// Verbal Chess doesn't show it, except with ?preview=on or once a link has asked for a version:
//   ?ui=fun (Fun Screen), ?ui=fun_text, ?ui=original
// The link saves the choice, as Preferences does (Henry, Dec 25).
import { storage } from '@/composables/profileStorage.js'
import { IS_CHESSVIS } from '@/composables/appFlavour.js'

export const LOOK_KEY = "kidsLook"
export const LOOKS = ["original", "text", "screen"]

const saved = (key) => { try { return storage.getItem(key) } catch (e) { return null } }
const LINK_KEY = "kidsLink"                  // "yes": opened with ?ui= once, on this device
export const kidsOffered = (language) => (IS_CHESSVIS || saved("preview") == "on" || saved(LINK_KEY) == "yes") && language == "en"
const IN_LINK = { fun : "screen", fun_screen : "screen", fun_text : "text", original : "original" }
// the version a link asks for (null: none, or not one we know)
export function lookInLink(ui) {
  const look = IN_LINK[(ui || "").toLowerCase()] || null
  if (look) try { storage.setItem(LINK_KEY, "yes") } catch (e) {}
  return look
}
export function kidsLook(language) {
  const look = saved(LOOK_KEY)
  return kidsOffered(language) && LOOKS.includes(look) ? look : "original"
}
