// Keeps the game playable without a connection. The network always wins when it answers quickly,
// so a new release shows up on the next visit. Raise CACHE with every release.
const CACHE = "liuuj-oo-v51";
const ASSETS = [
  "./", "./index.html", "./manifest.webmanifest", "./game.css", "./play.css", "./fonts/fredoka-latin.woff2", "./pack.webp", "./icon-192.png",
  ...["levels", "logic", "art", "pack", "people", "scenes", "audio", "pixel", "fx", "crew", "ui", "game", "room1", "room2", "room3"].map((n) => "./" + n + ".js"),
  ...["Idle", "Walk", "Attack", "Hurt"].map((n) => "./cat/" + n + ".png"),
  ...[2, 3, 4, 6, 10].flatMap((id) => ["Idle", "Walk", "Special"].map((n) => "./influencers/" + id + "/" + n + ".png")),
  ...[5, 9, 11, 12].flatMap((id) => ["Idle", "Walk"].map((n) => "./influencers/" + id + "/" + n + ".png")),
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: "no-cache" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), hit = await cache.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request, { cache: "no-cache" }).then((res) => { if (res.ok && !url.search) cache.put(e.request, res.clone()); return res; });
    if (!hit) return net;
    e.waitUntil(net.catch(() => {}));
    // A slow or missing connection falls back to the saved copy.
    return Promise.race([net.then((res) => (res.ok ? res : hit)).catch(() => hit), new Promise((ok) => setTimeout(() => ok(hit), 2500))]);
  })());
});
