// What's New: short announcements, read from news.json on the Standalone site
// (public/news.json), so both versions (Standalone and the server one) show the
// same news, and publishing one is editing that file. No account, nothing sent:
// which items were seen is kept on the device.
//
// news.json: { "items" : [ { "id" : "2026-12-standalone",   unique, never reused
//                            "date" : "2026-12-14",
//                            "title" : "...", "text" : "...",   plain text; a blank line starts a paragraph
//                            "link" : "https://...", "linkText" : "...",   optional
//                            "es" : { "title" : "...", "text" : "...", "linkText" : "..." },   and "fr", "de",
//                                   "it", "pt": the same in that language, optional (English without it)
//                            "audience" : "all" | "server" | "standalone"   optional, "all" by default
//                          } ] }   newest first

import { ref } from 'vue'
import { useConnectionStore } from '@/stores/connectionStore'
import { storage } from '@/composables/profileStorage.js'

// in development, the file being edited; otherwise the published one (GitHub Pages
// allows any site to read it)
const NEWS_URL = import.meta.env.DEV ? "/news.json" : "https://verbalchess.github.io/news.json"
const SEEN_KEY = "newsSeen"

export const SUBSTACK_URL = "https://henryfeldman.substack.com"

// the items for this version, newest first; [] until read (or when they can't be)
export const newsItems = ref([])
let reading = null

function seenIds() {
  try { return JSON.parse(storage.getItem(SEEN_KEY)) || [] } catch (e) { return [] }
}

// an item in the player's language (in English when it isn't translated)
const inLanguage = (item) => ({ ...item, ...(item[useConnectionStore().getLanguageInUse] || {}) })

export const newsInLanguage = () => newsItems.value.map(inLanguage)

export function isNewsSeen(item) {
  return seenIds().includes(item.id)
}

export function unseenNews() {
  const seen = seenIds()
  return newsInLanguage().filter((item) => !seen.includes(item.id))
}

export function markNewsSeen() {
  const ids = [...new Set([...seenIds(), ...newsItems.value.map((item) => item.id)])]
  try { storage.setItem(SEEN_KEY, JSON.stringify(ids)) } catch (e) {}
}

// once a session (call again with `again` to read it fresh)
export function readNews(again = false) {
  if (reading && !again)
    return reading
  reading = (async () => {
    try {
      const response = await fetch(NEWS_URL, { cache : "no-cache" })
      if (!response.ok)
        return newsItems.value
      const json = await response.json()
      const version = "standalone"         // ("server" was Classic, gone in 4.2.0)
      newsItems.value = (Array.isArray(json.items) ? json.items : [])
        .filter((item) => item && item.id && item.title)
        .filter((item) => !item.audience || item.audience == "all" || item.audience == version)
    } catch (e) {
      // offline, or the file isn't there: no news
    }
    return newsItems.value
  })()
  return reading
}
