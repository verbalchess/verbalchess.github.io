// What the boards of Fun Screen share: squares of 48 (with the edge, all of the 390 of a phone), their colours, and movement
import { onBeforeUnmount } from 'vue'
import { boardColorScheme } from '@/composables/boardColors.js'
import { useConnectionStore } from '@/stores/connectionStore'

export const SQUARE = 48
export const ORDER = [..."87654321"].flatMap((r) => [..."abcdefgh"].map((f) => f + r))
export const isDark = (s) => ("abcdefgh".indexOf(s[0]) + Number(s[1])) % 2 == 1
// the board colors picked in Preferences
export const colour = (s) => boardColorScheme(useConnectionStore().getBoardColors)[isDark(s) ? "dark" : "light"]
export const HINT = "#ff5a1f"
// the middle of a square, on the board
export const middle = (s) => [SQUARE * ("abcdefgh".indexOf(s[0]) + 0.5), SQUARE * (8 - Number(s[1]) + 0.5)]
export const smooth = (t) => t * t * (3 - 2 * t)
export const between = (a, b, t) => { const [ax, ay] = middle(a), [bx, by] = middle(b); return [ax + (bx - ax) * t, ay + (by - ay) * t] }
export const squash = (tall) => `scale(${(2 - tall).toFixed(3)},${tall.toFixed(3)})`

// run(ms, each, done): each(0..1) for every frame, then done. later(ms, what): once, and only the last one asked for.
// With less movement asked for on the device, it goes straight to the end.
export function useMotion() {
  let frame = 0
  const timers = {}
  function run(ms, each, done) {
    cancelAnimationFrame(frame)
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { done(); return }
    const began = performance.now()
    const tick = (now) => {
      const t = Math.max(0, now - began) / ms
      if (t >= 1) { done(); return }
      each(t)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }
  function later(ms, what, name = "") {
    clearTimeout(timers[name])
    timers[name] = setTimeout(what, ms)
  }
  function stop() {
    cancelAnimationFrame(frame)
    Object.values(timers).forEach(clearTimeout)
  }
  onBeforeUnmount(stop)
  return { run, later, stop }
}
