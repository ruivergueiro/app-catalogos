const shellCache = "catalogos-shell-v224";
const scopeRoot = new URL("./", self.location.href);
const shellFiles = [
  "./", "./index.html", "./?v=2.2.3", "./app.js?v=2.2.3", "./manifest.json?v=1.7",
  "./centro-documental-180.png?v=1.7", "./centro-documental-192.png?v=1.7",
  "./centro-documental-512.png?v=1.7", "./cabecalho-catalogos.css?v=1.7",
  "./coprax-cabecalho-catalogos.png"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(shellCache).then(cache =>
    cache.addAll(shellFiles.map(url => new Request(new URL(url, scopeRoot), {cache:"reload"})))
  ).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(name => name.startsWith("catalogos-shell-") && name !== shellCache)
    .map(name => caches.delete(name))
  )).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== scopeRoot.origin ||
      !url.pathname.startsWith(scopeRoot.pathname)) return;
  const documentOrManifest = request.mode === "navigate" || request.destination === "manifest";
  event.respondWith(fetch(request, documentOrManifest ? {cache:"no-cache"} : undefined).catch(async () => {
    const cache = await caches.open(shellCache);
    const cached = await cache.match(request);
    if (cached) return cached;
    if (request.mode === "navigate" &&
        [scopeRoot.pathname, new URL("index.html",scopeRoot).pathname].includes(url.pathname)) {
      return await cache.match(scopeRoot.href) || Response.error();
    }
    return Response.error();
  }));
});
