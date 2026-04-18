self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// Intentionally passive. This enables installability and standalone launch
// without changing network behavior for auth or API requests.
self.addEventListener("fetch", () => {});
