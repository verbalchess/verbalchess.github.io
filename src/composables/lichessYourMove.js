// "It's your move against X" on the main menu: the user's Lichess games
// (/api/account/playing) where it's their turn, and which Verbal Chess can
// play: standard chess at rapid, classical or correspondence speed (as in
// Open Games, LichessOpenView.vue).

import { getLichessData } from '@/composables/getData.js'

// the games already announced on the main menu, while the app is open
export const yourMoveAnnounced = new Set()

const PLAYABLE_SPEEDS = ["rapid", "classical", "correspondence"]

// Calls back with [{ gameId, opponent }] (empty when none, or when Lichess
// can't be reached).
export function lichessGamesWaiting(accessToken, callback) {
  if (accessToken == null || accessToken == "") {
    callback([])
    return
  }
  getLichessData("https://lichess.org/api/account/playing?nb=50", accessToken, null, (json) => {
    if (json == null || !Array.isArray(json.nowPlaying)) {
      callback([])
      return
    }
    callback(json.nowPlaying
      .filter((g) => g.isMyTurn && g.gameId && (g.variant?.key ?? "standard") == "standard" &&
                     PLAYABLE_SPEEDS.includes(g.speed))
      .map((g) => ({
        gameId : g.gameId,
        opponent : g.opponent?.ai ? "Lichess AI" : (g.opponent?.username || "?")
      })))
  })
}
