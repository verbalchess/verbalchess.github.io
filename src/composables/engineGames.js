// The finished games against the computer (localGame.js), kept on the device: every one of
// them, in IndexedDB. Until 4.1.4 they were in localStorage ("engineGameHistory"), only the
// newest 200 (a game is 3 to 5 KB, and localStorage holds about 5 MB for everything). Those
// move over the first time.
//
// Without IndexedDB, as before: localStorage, the newest 200. In a profile opened only to
// look, changes are kept in memory.

import { storage, dbName, isReadOnly } from '@/composables/profileStorage.js'

const DB_NAME = "verbalchess-engine", GAMES = "games"
const OLD_KEY = "engineGameHistory"
const MAX_WITHOUT_DB = 200

let dbPromise = null
let queue = Promise.resolve()              // writes, in order
const memory = new Map()                   // games of a read-only profile

const newestFirst = (a, b) => (b.ended || b.gameid) - (a.ended || a.gameid)

function oldGames() {
  try {
    const games = JSON.parse(storage.getItem(OLD_KEY))
    return Array.isArray(games) ? games.filter((g) => g && g.gameid != null) : []
  } catch (e) {
    return []
  }
}

function putInto(db, games) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(GAMES, "readwrite")
    for (const game of games)
      tx.objectStore(GAMES).put(game)
    tx.oncomplete = resolve
    tx.onerror = tx.onabort = () => reject(tx.error)
  })
}

// the database, with the games from localStorage moved into it
function openDb() {
  if (!dbPromise)
    dbPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error("no IndexedDB")); return }
      const request = indexedDB.open(dbName(DB_NAME), 1)
      request.onupgradeneeded = () => request.result.createObjectStore(GAMES, { keyPath : "gameid" })
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    }).then(async (db) => {
      if (storage.getItem(OLD_KEY) != null && !isReadOnly()) {
        await putInto(db, oldGames())
        storage.removeItem(OLD_KEY)        // (only once they're safely in the database)
      }
      return db
    })
  return dbPromise
}

// every finished game, newest first
export async function allGames() {
  await queue
  let games
  try {
    const db = await openDb()
    games = await new Promise((resolve, reject) => {
      const request = db.transaction(GAMES).objectStore(GAMES).getAll()
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  } catch (e) {
    games = []
  }
  // (what's still in localStorage: no IndexedDB, or a read-only profile not moved yet)
  const byId = new Map([...oldGames(), ...games, ...memory.values()].map((g) => [String(g.gameid), g]))
  return [...byId.values()].sort(newestFirst)
}

// adds games, or replaces those with the same gameid
export function putGames(games) {
  games = games.filter((g) => g && g.gameid != null)
  if (games.length == 0)
    return queue
  const onlyMemory = isReadOnly()          // (looked at now: a game from Dropbox is saved, asReceived)
  queue = queue.then(async () => {
    if (onlyMemory) {
      for (const game of games)
        memory.set(String(game.gameid), game)
      return
    }
    try {
      await putInto(await openDb(), games)
    } catch (e) {
      const ids = new Set(games.map((g) => String(g.gameid)))
      const all = [...games, ...oldGames().filter((g) => !ids.has(String(g.gameid)))].sort(newestFirst)
      try { storage.setItem(OLD_KEY, JSON.stringify(all.slice(0, MAX_WITHOUT_DB))) } catch (e2) {}
    }
  })
  return queue
}
