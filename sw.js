/* VetDoz Pro – çevrimdışı destek.
   Önce ağ: doz düzeltmeleri hekimlere hemen ulaşır; ağ yoksa son kopya kullanılır.
   Dosyaları her güncellediğinizde SURUM değerini artırın. */
const SURUM = "vetdoz-3.4.0";
const FILES = ["./", "index.html", "style.css", "drugs.js", "calc.js", "i18n-drugs.js","i18n.js", "app.js", "kontrol.html",
  "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SURUM)
    .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== SURUM).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const net = fetch(e.request, { cache: "no-cache" }).then((res) => {
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(SURUM).then((c) => c.put(e.request, copy))); }
    return res;
  });
  const cached = () => caches.match(e.request, { ignoreSearch: true })
    .then((r) => r || (e.request.mode === "navigate" ? caches.match("index.html") : undefined));
  /* Zayıf bağlantıda 4 sn sonra kayıtlı kopyaya düş */
  const timeout = new Promise((resolve) => setTimeout(resolve, 4000)).then(cached).then((r) => r || net);
  e.respondWith(Promise.race([net, timeout]).catch(() => cached().then((r) => r || Response.error())));
});
