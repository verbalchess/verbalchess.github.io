// The screens call this as they open, then go on in the callback. It used to ask the
// server (Classic, gone in 4.2.0) for the account's state every six hours; there is no
// server to ask now, so it only runs the callback. The calls stay as they are so the
// screens' order of work doesn't change.
export const doStartupCheck = (force, afterProcessingCallbackRoutine) => {
  if (afterProcessingCallbackRoutine != undefined)
    afterProcessingCallbackRoutine(false)
}
