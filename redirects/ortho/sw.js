// Kill switch for the retired Ortho service worker (the app moved to /Ortho/).
// An installed copy fetches this on its next update check, clears what it
// cached, unregisters itself and reloads open pages onto the redirect.
//
// The new app at /Ortho/ uses the same "ortho-" cache prefix on this origin,
// so caches are not deleted by name. Only entries whose URL is under the old
// path are removed, and a cache is dropped only once nothing else is left in it.
const OLD = "/life-architecture/ortho/";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (!name.startsWith("ortho-")) continue;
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
