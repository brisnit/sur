/* Sur service worker — offline shell + static asset caching.
 * Never caches: /api/*, /admin/*, checkout or order tracking (always fresh), or video (range requests). */
const VERSION = "sur-v2";
const SHELL = ["/offline", "/icons/icon-192.png", "/brand/sur-logo.png"];
const NEVER = [/^\/api\//, /^\/admin/, /^\/order\/(checkout|track)/, /^\/bag/, /\.(mp4|webm|m3u8)$/];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (NEVER.some((r) => r.test(url.pathname))) return;

  // Hashed build assets, fonts and licensed photos: cache-first.
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/media/photos/") || url.pathname.startsWith("/icons/") || url.pathname.startsWith("/brand/")) {
    e.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) caches.open(VERSION).then((c) => c.put(req, res.clone()));
            return res;
          }),
      ),
    );
    return;
  }

  // Pages: network-first, fall back to the last good copy, then the offline page.
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match("/offline"))),
    );
  }
});
