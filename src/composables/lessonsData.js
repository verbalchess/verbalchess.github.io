// The lessons done in Learn & My Games > Chess Fundamentals (LessonsView.vue), per profile:
// localStorage "lessons" : { "e1" : time, ... }. They follow the player between devices
// as "lesson.done.fundamentals.<lesson>" in the change log (userData.js, dataRules.js).

import { storage } from '@/composables/profileStorage.js'
import { logSet, loggedPaths } from '@/composables/userData.js'

const KEY = "lessons"
export const LESSON_PATH = "lesson.done.fundamentals."

export function lessonsDone() {
  try { return JSON.parse(storage.getItem(KEY)) || {} } catch (error) { return {} }
}
function save(done) {
  try { storage.setItem(KEY, JSON.stringify(done)) } catch (error) {}
}
export function markLessonDone(id) {
  const done = lessonsDone(), before = done[id]
  done[id] = Date.now()
  save(done)
  if (!before) logSet(LESSON_PATH + id, done[id])
}
// done on another device
export function storeLessonDone(id, time) {
  const done = lessonsDone()
  if (!id || !time || done[id]) return
  done[id] = time
  save(done)
}
// When the book opens: lessons done before they were logged go into the log, and those that
// came from another device while this one still had a version without the rule are ticked.
// True if there are new ticks
export async function matchLessonsWithLog() {
  try {
    const logged = await loggedPaths(LESSON_PATH), before = lessonsDone()
    for (const [id, time] of Object.entries(before))
      if (!logged[LESSON_PATH + id]) logSet(LESSON_PATH + id, time)
    const missing = Object.entries(logged).filter(([path]) => !before[path.slice(LESSON_PATH.length)])
    for (const [path, time] of missing) storeLessonDone(path.slice(LESSON_PATH.length), time)
    return missing.length > 0
  } catch (error) { return false }     // (no IndexedDB: this device only)
}
