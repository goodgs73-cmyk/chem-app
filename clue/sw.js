// 새 버전을 먼저 받고, 인터넷이 없을 때만 저장해 둔 화면을 쓴다
const CACHE = "clue-v4";
const CORE = ["./", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(
  // 같은 주소를 쓰는 다른 앱의 저장 공간은 건드리지 않는다
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("clue-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request.url, { cache: "no-cache" }).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(async () => (await caches.match(e.request)) || caches.match("./")));
});
