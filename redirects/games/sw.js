// Kill switch for the retired Games service worker (the app is now Puzzles, at /Puzzles/).
// An installed copy fetches this on its next update check, clears what it
// cached, unregisters itself and reloads open pages onto the redirect.
//
// The old app cached under "games-" (the new one uses "puzzles-"), but the
// rule stays the same: only entries whose URL is under the old
// path are removed, and a cache is dropped only once nothing else is left in it.
const OLD = "/life-architecture/games/";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (!name.startsWith("games-")) continue;
        const cache = await caches.open(name);
        const requests = await cache.keys();
        let kept = 0;
        for (const req of requests) {
          if (new URL(req.url).pathname.startsWith(OLD)) await cache.delete(req);
          else kept++;
        }
        if (kept === 0) await caches.delete(name);
      }
      await self.registration.unregister();
      const pages = await self.clients.matchAll({ type: "window" });
      for (const p of pages) p.navigate(p.url);
    })()
  );
});
