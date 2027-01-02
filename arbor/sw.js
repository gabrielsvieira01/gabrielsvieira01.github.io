const CACHE_SHELL = "qg-shell-v4";
const CACHE_TREES = "qg-trees-v1";
const CACHE_LITURGIA = "qg-liturgia-v1";
const PRECACHE = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./bosque-engine3d.js",
  "./logo.svg",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
];

function isAppsScriptHost(hostname) {
  return (
    hostname === "script.google.com" ||
    hostname.endsWith(".script.google.com") ||
    hostname === "googleusercontent.com" ||
    hostname.endsWith(".googleusercontent.com")
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_SHELL).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  const allow = new Set([CACHE_SHELL, CACHE_TREES, CACHE_LITURGIA]);
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !allow.has(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.protocol !== "http:" && url.protocol !== "https:") return;

  // Nunca interceptar Apps Script ou URLs com parâmetros de API/token
  if (isAppsScriptHost(url.hostname) || url.searchParams.has("api") || url.searchParams.has("token")) {
    return;
  }

  // Liturgia do dia: network-first com fallback em cache (nunca retorna undefined)
  if (url.hostname === "liturgia.up.railway.app") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            event.waitUntil(
              caches.open(CACHE_LITURGIA).then((cache) => cache.put(req, copy)).catch(() => {})
            );
          }
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || Response.error()))
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  // Não interceptar o próprio Service Worker nem a rota local /widget/ do dev-server
  if (url.pathname.endsWith("/sw.js") || url.pathname === "/widget" || url.pathname.startsWith("/widget/")) {
    return;
  }

  // Navegação HTML: network-first para sempre receber atualizações do app/plano quando online
  if (req.mode === "navigate") {
    const indexUrl = new URL("./index.html", self.registration.scope).href;
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const copy = res.clone();
            event.waitUntil(
              caches.open(CACHE_SHELL).then((cache) => cache.put(indexUrl, copy)).catch(() => {})
            );
          }
          return res;
        })
        .catch(() =>
          caches.match(indexUrl)
            .then((cached) => cached || caches.match(req, { ignoreSearch: true }))
            .then((cached) => cached || Response.error())
        )
    );
    return;
  }

  // Sprites 3D pré-renderizados (./trees/*.png): cache-first em cache dedicado
  if (/\/trees\/[^/]+\.png$/i.test(url.pathname)) {
    event.respondWith(
      caches.open(CACHE_TREES).then((cache) =>
        cache.match(req).then((cached) => {
          if (cached) return cached;
          return fetch(req)
            .then((res) => {
              if (res && res.status === 200 && res.type === "basic") {
                const copy = res.clone();
                event.waitUntil(cache.put(req, copy).catch(() => {}));
              }
              return res;
            })
            .catch(() => Response.error());
        })
      )
    );
    return;
  }

  // Demais assets estáticos mesma origem: stale-while-revalidate com waitUntil
  event.respondWith(
    caches.match(req).then((cached) => {
      const net = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const copy = res.clone();
            event.waitUntil(
              caches.open(CACHE_SHELL).then((cache) => cache.put(req, copy)).catch(() => {})
            );
          }
          return res;
        })
        .catch(() => cached || Response.error());

      if (cached) {
        event.waitUntil(net.catch(() => {}));
        return cached;
      }
      return net;
    })
  );
});
