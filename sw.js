const CACHE = "liuuj-oo-v37";
const ASSETS = [
  "./", "./index.html", "./manifest.webmanifest", "./game.css", "./storage.css", "./fonts/fredoka-latin.woff2",
  "./levels.js", "./logic.js", "./art.js", "./audio.js", "./actors.js", "./storage.js", "./ui.js", "./game.js",
  "./room1.js", "./room2.js", "./room3.js",
  ...["Idle", "Walk", "Attack", "Hurt"].map((n) => "./cat/" + n + ".png"),
  ...[3, 4, 6].flatMap((id) => ["Idle", "Walk", "Special"].map((n) => "./influencers/" + id + "/" + n + ".png")),
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then((hit) => {
      const net = fetch(e.request)
        .then((res) => {
          if (res && res.ok && new URL(e.request.url).origin === location.origin) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copy));
          }
          return res;
        })
        .catch(() => hit);
      return hit || net;
    })
  );
});
