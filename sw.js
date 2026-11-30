/* Digital Academy — service worker
   Met en cache le site (fonctionne sans réseau) et les vidéos
   que l'élève télécharge pour un visionnage hors connexion. */
const SITE = "da-site-v1";
const OFFLINE = "da-offline-videos";
const FICHIERS = ["./", "index.html", "catalogue.html", "formation.html", "lecon.html", "abonnement.html", "connexion.html", "compte.html",
  "assets/style.css", "assets/config.js", "assets/data.js", "assets/app.js", "assets/player.js", "assets/logo.svg", "assets/logo-mark.jpg", "media/demo-fr.vtt", "media/demo-en.vtt"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(SITE).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.endsWith(".mp4")) {
    // Vidéo téléchargée → servie depuis l'appareil ; sinon réseau.
    e.respondWith(caches.open(OFFLINE).then((c) => c.match(url.pathname).then((r) => r || fetch(e.request))));
    return;
  }
  // Pages et fichiers : réseau d'abord, cache si hors connexion.
  e.respondWith(fetch(e.request).then((r) => { const copy = r.clone(); caches.open(SITE).then((c) => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
