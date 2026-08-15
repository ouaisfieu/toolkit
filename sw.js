/* ============================================================
   SERVICE WORKER — Toolkit hors ligne.

   Stratégie : tout le nécessaire est mis en cache à l'installation,
   puis servi depuis le cache. Le réseau ne sert qu'à découvrir une
   nouvelle version — et c'est l'utilisateur qui décide de recharger.

   En modifiant un fichier de l'application, changez VERSION :
   sans cela, les personnes qui l'ont installée garderont l'ancienne.
   ============================================================ */

const VERSION = "toolkit-v2.0.0";

const COQUILLE = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/tokens.css",
  "./css/app.css",
  "./css/print.css",
  "./assets/fonts/bricolage-var.woff2",
  "./assets/fonts/publicsans-var.woff2",
  "./assets/fonts/jetbrains-var.woff2",
  "./icons/icone.svg",
  "./icons/icone-192.png",
  "./icons/icone-512.png",
  "./js/boot.js",
  "./js/routes.js",
  "./js/core/bus.js",
  "./js/core/dom.js",
  "./js/core/store.js",
  "./js/core/router.js",
  "./js/core/ui.js",
  "./js/core/md.js",
  "./js/core/zip.js",
  "./js/core/fs.js",
  "./js/core/palette.js",
  "./js/core/exporter.js",
  "./js/core/importer.js",
  "./js/core/avancement.js",
  "./js/core/histoire.js",
  "./js/core/revue.js",
  "./js/core/fusion.js",
  "./js/core/docx.js",
  "./js/core/calendrier.js",
  "./js/data/outils.js",
  "./js/data/referentiels.js",
  "./js/data/ateliers.js",
  "./js/data/cartes.js",
  "./js/data/modeles.js",
  "./js/data/competences.js",
  "./js/modules/accueil.js",
  "./js/modules/guide.js",
  "./js/modules/atelier.js",
  "./js/modules/acteurs.js",
  "./js/modules/reseau.js",
  "./js/modules/objectifs.js",
  "./js/modules/taches.js",
  "./js/modules/journal.js",
  "./js/modules/sources.js",
  "./js/modules/editeur.js",
  "./js/modules/cartes.js",
  "./js/modules/dossier.js",
  "./js/modules/competences.js",
  "./js/modules/frise.js",
  "./js/modules/revue.js",
  "./js/modules/fusion.js",
  "./js/modules/publipostage.js",
  "./js/modules/reglages.js"
];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(VERSION)
      .then(c => c.addAll(COQUILLE))
      .then(() => self.skipWaiting())
      .catch(err => console.error("[sw] pré-cache incomplet", err))
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(cles => Promise.all(cles.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", e => { if (e.data === "passer") self.skipWaiting(); });

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(cache => {
      if (cache) {
        /* rafraîchissement silencieux en arrière-plan */
        fetch(req).then(rep => {
          if (rep.ok) caches.open(VERSION).then(c => c.put(req, rep.clone()));
        }).catch(() => {});
        return cache;
      }
      return fetch(req)
        .then(rep => {
          if (rep.ok) { const copie = rep.clone(); caches.open(VERSION).then(c => c.put(req, copie)); }
          return rep;
        })
        .catch(() => caches.match("./index.html"));
    })
  );
});
