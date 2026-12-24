// Invite by link: verbalchess.github.io/?play=<lichess user> opens the
// challenge screen with a challenge to that user filled in.
//
// App.vue reads ?play= and keeps the invite on the device (localStorage), so
// it survives the trip to the Lichess sign-in page when the visitor isn't
// connected yet: the Lichess Connect screen sends them on to the challenge
// once connected. An invite not used within an hour is forgotten.
//
// The friends screen (LichessFriendView.vue) gives the user their own link.

import { useConnectionStore } from '@/stores/connectionStore'
import { storage } from '@/composables/profileStorage.js'
import { SITE_ADDRESS } from '@/composables/siteAddress.js'

export const LICHESS_INVITE_ACTION = "lichess_invite"

const INVITE_KEY = "lichessInvite"
const INVITE_LIFETIME_MS = 60 * 60 * 1000

// Lichess usernames: 2 to 30 letters, digits, _ and -, starting with a letter or digit
export function isLichessUsername(name) {
  return typeof name == "string" && /^[A-Za-z0-9][A-Za-z0-9_-]{1,29}$/.test(name)
}

export function inviteLink(lichessUserid) {
  return SITE_ADDRESS + "?play=" + encodeURIComponent(lichessUserid)
}

export function setLichessInvite(name) {
  try {
    storage.setItem(INVITE_KEY, JSON.stringify({ name : name, at : Date.now() }))
  } catch (e) {}
}

export function clearLichessInvite() {
  try {
    storage.removeItem(INVITE_KEY)
  } catch (e) {}
}

// the invited user's name, or "" when there's no invite (or it's too old)
export function pendingLichessInvite() {
  var invite = null
  try {
    invite = JSON.parse(storage.getItem(INVITE_KEY))
  } catch (e) {}
  if (invite == null || !isLichessUsername(invite.name) || !(Date.now() - invite.at < INVITE_LIFETIME_MS)) {
    clearLichessInvite()
    return ""
  }
  return invite.name
}

// Where an invite takes the user: the challenge screen (the invite is used
// up), the Lichess Connect screen first when not connected (the invite is
// kept), or the main menu when there is none or it's the user's own link.
export function lichessInviteDestination() {
  const connectionStore = useConnectionStore()
  const name = pendingLichessInvite()
  if (name == "")
    return "/"
  if (connectionStore.getLichessAccessToken == "" || connectionStore.getLichessAccessToken == null)
    return "/lichessconnect"
  clearLichessInvite()
  if (name.toLowerCase() == ("" + connectionStore.getLichessUserid).toLowerCase())
    return "/"
  connectionStore.setLichessFriend(name.toLowerCase(), name)
  connectionStore.setPlayType("friend")
  return "/lichesschallenge"
}
