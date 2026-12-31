/* Yobih Movies service worker — app shell cache only.
   Never caches API responses (they carry the user's key) or media. */
const CACHE = "yobih-movies-v50";
const POSTERS = "yobih-posters-v1";
const SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./premium.js",
  "./premium.css",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== POSTERS).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Posters: cache-first (small w185 files, repeat visits instant).
  if (url.hostname === "image.tmdb.org") {
    event.respondWith(
      caches.open(POSTERS).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res && (res.ok || res.type === "opaque")) cache.put(req, res.clone());
        return res;
      }).catch(() => fetch(req))
    );
    return;
  }
  // Network-first (never cache): API, Internet Archive media, other cross-origin.
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.includes("admin") || url.pathname.endsWith(".apk")) return; // let browser handle directly (APK always fresh)

  const isCore = req.mode === "navigate" || /\/(index\.html|app\.js|premium\.js)$/.test(url.pathname) || url.pathname === "/";
  if (isCore) {
    // Network-first: a new deploy shows immediately, cache is offline fallback only.
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then((cached) => {
        const network = fetch(req, { cache: "no-cache" }).then((res) => {
          if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((cache) => cache.put(req, copy)); }
          return res;
        }).catch(() => cached || caches.match("./index.html"));
        return cached || network;
      })
    );
    return;
  }
  // Other shell assets: cache-first with background refresh.
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const network = fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
