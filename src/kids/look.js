// The three versions of the program (Preferences > Kids' Version, Henry, Dec 24-25):
//   original   the usual words and look
//   text       Fun Text: kids' words (kidsText.js), the usual look
//   screen     Fun Screen: the pond, all tapping (views/Kids)
// For ages 6 to 9. Kept with the profile, and synced as the other preferences. For now it's only
// offered with ?preview=on, and in English.
import { storage } from '@/composables/profileStorage.js'

export const LOOK_KEY = "kidsLook"
export const LOOKS = ["original", "text", "screen"]

const saved = (key) => { try { return storage.getItem(key) } catch (e) { return null } }
export const kidsOffered = (language) => saved("preview") == "on" && language == "en"
export function kidsLook(language) {
  const look = saved(LOOK_KEY)
  return kidsOffered(language) && LOOKS.includes(look) ? look : "original"
}
