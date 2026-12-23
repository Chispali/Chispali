const CACHE = "chispali-0.17.4";
const FILES = ["./", "index.html", "style.css", "vocab.js", "symbols.js", "ctx.js", "voice.js", "spell.js", "brain.js", "chispi-helper.js", "i18n.js", "chispi.js", "app.js", "manifest.webmanifest", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-512-maskable.png", "icons/wordmark.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// symbol library files are cached the first time they are used (keeps install small and works offline after)
self.addEventListener("fetch", e => {
  if (e.request.method === "GET" && new URL(e.request.url).pathname.includes("/symbols/")) {
    e.respondWith(caches.open(CACHE).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => { c.put(e.request, r.clone()); return r; }))));
    return;
  }
  if (e.request.method !== "GET") return;
  // network first (so updates arrive), cache fallback (so it works offline)
  const net = Promise.race([fetch(e.request), new Promise((_, rej) => setTimeout(() => rej("slow"), 3500))]);
  e.respondWith(net.then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {}); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("index.html"))));
});
