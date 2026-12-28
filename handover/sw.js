// The service worker that takes the old program's place at www.verbalchess.fun and
// www.chessvis.com (see README.md beside this file).
//
// The old program (Classic, the old ChessVis) kept itself in the browser: its own
// service worker answers a visit with the stored program and never asks the server for
// the page. A browser does ask the server for /sw.js itself on each visit, finds this
// file there instead, and starts it. It throws the stored program away, loads the open
// pages again (now from the server, which has the hand-over page), and removes itself.
// Nothing is stored and nothing is answered from here: every request goes to the server.

self.addEventListener("install", () => {
  self.skipWaiting()                      // take over now; don't wait for the old pages to close
})

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names.map((name) => caches.delete(name)))
    await self.clients.claim()
    const pages = await self.clients.matchAll({ type : "window" })
    for (const page of pages) {
      // ?moved: an address the browser hasn't kept a copy of, so the page comes from the server
      const address = new URL(page.url)
      address.searchParams.set("moved", "1")
      try { await page.navigate(address.href) } catch (e) {}
    }
    await self.registration.unregister()
  })())
})
