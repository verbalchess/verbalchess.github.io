// What the two "your data has moved" notices share (DataMovedView in Verbal Chess,
// ChessvisMovedNotice in ChessVis): how the automatic import is going, and what it brought.

import { ref, computed } from 'vue'
import { translatePhrase as T, translateEnglishWords } from '@/composables/translation.js'
import { whenAutoPulled, autoPullOldChessvis, oldChessvisUser } from '@/composables/chessvisImport.js'

export function useOldDataNotice(onChange = () => {}) {
  // working; done; problem (no connection, say: tried again at the next start);
  // refused (the server doesn't know the old sign-in: OldDataProblem.vue)
  const state = ref("working")
  const result = ref({})
  const guest = oldChessvisUser()?.guest === true

  function watchImport() {
    state.value = "working"
    onChange()
    whenAutoPulled().then((r) => {
      result.value = r || {}
      state.value = !r || !r.error ? "done" : r.error == "signin" ? "refused" : "problem"
      onChange()
    })
  }

  // again, now: after a new sign-in, or Try Again
  function retry() {
    watchImport()
    autoPullOldChessvis()
  }

  const number = (n) => Number(n || 0).toLocaleString()
  // {} : brought over before the counts were kept
  const counted = computed(() => "added" in result.value)
  const lines = computed(() => {
    const r = result.value, out = []
    const repertoires = (r.added || 0) + (r.updated || 0)
    if (repertoires) out.push(T("Repertoires: {1}").replace("{1}", number(repertoires)))
    if (r.puzzles) out.push(T("Puzzles: {1}").replace("{1}", number(r.puzzles)))
    if (r.games) out.push(T("Games: {1}").replace("{1}", number(r.games)))
    if (r.visualization) out.push(T("Visualization sessions: {1}").replace("{1}", number(r.visualization)))
    return out
  })

  const capital = (w) => w ? w.charAt(0).toUpperCase() + w.slice(1) : w
  // a guest has nothing to sign in with elsewhere: Dropbox is the way
  const otherDevices = guest ?
    T("You used the old app without an account, so your data is only on this device. To have a backup, or to use it on your other devices, connect your own Dropbox.") :
    T("On your other devices: sign in once under {1} > {2} > {3}.")
      .replace("{1}", capital(translateEnglishWords("Preferences")))      // (word lookups come back in lower case)
      .replace("{2}", T("Your Data, Sync & Connections"))
      .replace("{3}", T("Get my ChessVis data"))

  return { state, guest, counted, lines, otherDevices, watchImport, retry }
}
