// Offline-Cache für die Einkaufsliste: Die App startet auch ohne Netz (z. B. im Supermarkt-Keller).
// Die Listendaten selbst puffert Firebase in IndexedDB und überträgt Änderungen, sobald wieder Netz da ist.
const CACHE = "einkauf-v1";
const CORE = ["./", "index.html", "config.js", "firebase.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
// Große bzw. unveränderliche Dateien: direkt aus dem Cache.
const CACHE_FIRST = /\/(firebase\.js|icon-\d+\.png)$/;

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k.startsWith("einkauf-") && k !== CACHE).map(k => caches.delete(k))
  )));
  self.clients.claim();
});

// Nur im eigenen Cache suchen (der Ordner darüber hat eine andere App mit eigenem Cache).
const fromCache = (req, opts) => caches.open(CACHE).then(c => c.match(req, opts));

function fromNetwork(req) {
  return fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  });
}

// Netz zuerst (damit Updates ankommen), aber nach 3 s auf den Cache ausweichen.
function networkFirst(req) {
  const cached = () => fromCache(req, {ignoreSearch: true})
    .then(hit => hit || (req.mode === "navigate" ? fromCache("index.html") : undefined));
  return new Promise(resolve => {
    let done = false;
    const finish = res => { if (!done && res) { done = true; resolve(res); } };
    const timer = setTimeout(() => cached().then(finish), 3000);
    fromNetwork(req)
      .then(res => { clearTimeout(timer); finish(res); })
      .catch(() => { clearTimeout(timer); cached().then(hit => { finish(hit); if (!done) resolve(Response.error()); }); });
  });
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || !url.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  if (CACHE_FIRST.test(url.pathname)) {
    e.respondWith(fromCache(req, {ignoreSearch: true}).then(hit => hit || fromNetwork(req)));
  } else {
    e.respondWith(networkFirst(req));
  }
});
