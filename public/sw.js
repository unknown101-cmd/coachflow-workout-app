const CACHE_NAME = "coachflow-v1";

const urlsToCache = [
  "/",
  "/login",
  "/client",
  "/client/workout",
  "/client/progress",
  "/manifest.json",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(urlsToCache))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;

  // Don't cache API requests, let them fail to trigger offline sync
  if (request.url.includes("/api/")) {
    return;
  }

  event.respondWith(
    caches.match(request).then((response) => {
      if (response) {
        return response;
      }
      return fetch(request).catch(() => {
        // Return fallback or do nothing when entirely offline
      });
    })
  );
});

self.addEventListener("sync", (event) => {
  if (event.tag === "sync-workouts") {
    // We defer to the clients (browser window) to handle sync 
    // since idb operations are implemented there
    event.waitUntil(
      self.clients.matchAll().then((clients) => {
        clients.forEach((client) => {
          client.postMessage({ type: "SYNC_WORKOUTS" });
        });
      })
    );
  }
});
