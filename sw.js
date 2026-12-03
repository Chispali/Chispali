const CACHE = "chispali-0.13.0";
const FILES = ["./", "index.html", "style.css", "vocab.js", "ctx.js", "voice.js", "brain.js", "i18n.js", "chispi.js", "app.js", "manifest.webmanifest", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-512-maskable.png", "icons/wordmark.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  // network first (so updates arrive), cache fallback (so it works offline)
  const net = Promise.race([fetch(e.request), new Promise((_, rej) => setTimeout(() => rej("slow"), 3500))]);
  e.respondWith(net.then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {}); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("index.html"))));
});
