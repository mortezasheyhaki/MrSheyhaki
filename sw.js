/* Mr. Sheyhaki Service Worker
 * Fast stale-while-revalidate caching for app shell, pages, and static assets.
 * API, socket.io, and auth requests stay network-only. */
const CACHE_NAME = "ms-pwa-v14";
const PRECACHE = [
  "/",
  "/offline.html",
  "/home-cards.css",
  "/style.css",
  "/theme.css",
  "/theme.js",
  "/seasonal.js",
  "/theme-music.js",
  "/seasonal-themes.css",
  "/pwa.js",
  "/search.css",
  "/search.js",
  "/search-index.json",
  "/voice-helper.js",
  "/mistake-review.js",
  "/icon.svg",
  "/pwa-192x192.png",
  "/apple-touch-icon.png",
  "/level-check/",
  "/review/",
  "/dashboard/",
  "/dashboard/style.css",
  "/dashboard/script.js"
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(PRECACHE.map((url) => cache.add(url)))
    )
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) {
    // Cache Google Fonts stylesheets & font files for snappy offline display
    if (url.hostname.includes("fonts.googleapis.com") || url.hostname.includes("fonts.gstatic.com")) {
      event.respondWith(
        caches.match(req).then((cached) =>
          cached || fetch(req).then((res) => {
            if (res && res.ok) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put(req, copy));
            }
            return res;
          }).catch(() => cached)
        )
      );
    }
    return;
  }

  // Never cache live APIs, sockets, health checks, or downloads
  if (
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/socket.io/") ||
    url.pathname === "/health" ||
    url.pathname.endsWith(".zip")
  ) {
    return;
  }

  // HTML navigation: network first with cached fallback then /offline.html
  if (req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html")) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match("/offline.html")))
    );
    return;
  }

  // Static assets: stale-while-revalidate
  event.respondWith(
    caches.match(req).then((cached) => {
      const fetchPromise = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
