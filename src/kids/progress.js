// How far a child has come in Fun Screen, and what Hop wears. With the profile, on this device only.
import { storage } from '@/composables/profileStorage.js'

export const PATH = ["penny", "rook", "bishop", "queen", "king", "knight", "crown"]
const DONE_KEY = "kidsDone", HAT_KEY = "kidsHat", GAMES_KEY = "kidsGames"

const read = () => { try { return JSON.parse(storage.getItem(DONE_KEY)) || {} } catch (e) { return {} } }
const write = (done) => { try { storage.setItem(DONE_KEY, JSON.stringify(done)) } catch (e) {} }

export const doneSteps = read
export const markDone = (step) => write({ ...read(), [step] : Date.now() })
export function startOver() {
  write({})
  wearHat("")
  try { storage.removeItem(GAMES_KEY) } catch (e) {}
}
// three stars for each lesson, and for each animal beaten
export const starCount = (done = read()) => 3 * Object.keys(done).length
// the first lesson not finished (PATH.length: all of them are)
export function nextStep(done = read()) {
  const i = PATH.findIndex((s) => !done[s])
  return i < 0 ? PATH.length : i
}
// the Big Games not finished: the moves so far, for each animal
const games = () => { try { return JSON.parse(storage.getItem(GAMES_KEY)) || {} } catch (e) { return {} } }
export const savedGame = (kind) => games()[kind] || []
export const saveGame = (kind, moves) => { try { storage.setItem(GAMES_KEY, JSON.stringify({ ...games(), [kind] : moves })) } catch (e) {} }
export const hatWorn = () => { try { return storage.getItem(HAT_KEY) || "" } catch (e) { return "" } }
export const wearHat = (hat) => { try { storage.setItem(HAT_KEY, hat) } catch (e) {} }
