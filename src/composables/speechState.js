// Is the program still speaking? App.vue, which does the speaking, says how to tell
// (setSpeechBusy); a screen asks (speechBusy) when it wants to wait for the voice before it
// moves on (FirstStepsView.vue: the praise for a right answer). Where it can't be told
// (speech inside the iOS app), the answer is "no" and the screen keeps to its own pause.
let busy = () => false
export function setSpeechBusy(how) { busy = how }
export function speechBusy() { try { return !!busy() } catch (error) { return false } }
