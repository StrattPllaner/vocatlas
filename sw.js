/* Vocatlas: funciona sin conexión.
   La página se pide primero a la red (así siempre llega la versión nueva) y, si no hay red, sale de la copia guardada.
   Íconos y fuentes salen de la copia y se actualizan por detrás. */
/* V y APP los escribe src/build.py en cada build: la caché cambia de nombre con cada versión publicada */
var V = "vocatlas-3577959194";
var APP = ["app/vocatlas.bec662267f.js"];
var SHELL = APP.concat(["./", "index.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "icons/favicon-64.png", "icons/favicon-32.png"].concat(["tap","tab","toggle","tick","pop","coin","ok","win","shine","up","swipe","whoosh","no","err","stamp","book"].map(function (k) { return "media/sfx/" + k + ".m4a" })));

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL) }).then(function () { return self.skipWaiting() }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== V }).map(function (k) { return caches.delete(k) }));
  }).then(function () { return self.clients.claim() }));
});

function fromNetwork(req, key, fresh) {
  /* la página se revalida siempre con el servidor (sin la caché del navegador) */
  return (fresh ? fetch(req.url, { cache: "no-cache", credentials: "same-origin" }) : fetch(req)).then(function (r) {
    if (r && r.status === 200 && r.type !== "opaque") { var cp = r.clone(); caches.open(V).then(function (c) { c.put(key || req, cp) }) }
    return r;
  });
}
self.addEventListener("fetch", function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== "GET") return;
  /* el panel de familias (familia/) es otro sitio: no pasa por esta caché */
  if (url.origin === location.origin && /\/familia\//.test(url.pathname)) return;
  /* la revisión de versión nueva (?u=) siempre va directo a la red */
  if (url.origin === location.origin && url.searchParams.has("u")) return;
  var page = req.mode === "navigate" || (url.origin === location.origin && /\/(index\.html)?$/.test(url.pathname));
  if (page) {
    e.respondWith(fromNetwork(req, "index.html", true).catch(function () {
      return caches.match("index.html").then(function (r) { return r || caches.match("./") });
    }));
    return;
  }
  /* código de la app (app/vocatlas.<huella>.js): el nombre cambia con cada versión, así que la copia guardada
     nunca está vieja: se sirve directo, sin red */
  if (url.origin === location.origin && /\/app\/vocatlas\.[0-9a-f]+\.js$/.test(url.pathname)) {
    e.respondWith(caches.match(req).then(function (hit) { return hit || fromNetwork(req) }));
    return;
  }
  /* código (.js): primero la red, revalidando con el servidor, para que un arreglo llegue en la siguiente apertura;
     sin red, la copia guardada */
  if (url.origin === location.origin && /\.m?js$/.test(url.pathname)) {
    e.respondWith(fromNetwork(req, null, true).catch(function () { return caches.match(req, { ignoreSearch: false }).then(function (r) { return r || caches.match(req, { ignoreSearch: true }) }) }));
    return;
  }
  var font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (url.origin === location.origin || font) {
    /* una copia guardada que no sirve (vacía o con error) no se usa: se pide a la red */
    e.respondWith(caches.match(req).then(function (hit) {
      var good = hit && hit.status === 200 && hit.type !== "error";
      var net = fromNetwork(req).catch(function () { return hit });
      return good ? hit : net;
    }));
  }
});
