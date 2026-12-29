// App instalável. De propósito, só a página "sem internet" fica guardada no aparelho.
const CACHE = "app-v1";
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.add(new Request("offline.html", { cache: "reload" }))));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k.startsWith("app-v")).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.mode !== "navigate") return;
  // "no-cache": confere sempre se há versão nova da página, para ninguém ver a antiga
  e.respondWith(fetch(e.request, { cache: "no-cache" }).catch(async () => (await caches.match("offline.html")) || Response.error()));
});
