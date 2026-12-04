/* ============================================================
   Service worker de Fennec — le "majordome" du hors ligne
   Il tourne en arrière-plan, entre la page et internet.
   Stratégie : "réseau d'abord, cache en secours"
     - en ligne  : on prend la version fraîche ET on range une copie
     - hors ligne : on sert la copie rangée dans le cache
   ============================================================ */

// Changer ce numéro force les téléphones à refaire le cache
const VERSION = "fennec-v9";

// Les fichiers à ranger dès l'installation (l'appli complète)
const FICHIERS = [
    "./",
    "./index.html",
    "./style.css",
    "./app.js",
    "./bracelet.js",
    "./checklist.js",
    "./ia.js",
    "./detective.js",
    "./teleassistance.js",
    "./traversee.js",
    "./JSON/modele-risque.json",
    "./manifest.json",
    "./img/icone.svg",
    "./img/icone-192.png",
    "./img/icone-512.png",
    "./JSON/contenu/identite.json",
    "./JSON/contenu/seuils.json",
    "./JSON/contenu/alertes.json",
    "./JSON/contenu/checklists.json",
    "./JSON/contenu/taches.json",
    "./JSON/contenu/quiz.json",
    "./JSON/contenu/textes.json",
];

// 1. INSTALLATION : on remplit le cache avec tous les fichiers
self.addEventListener("install", (event) => {
    event.waitUntil(
        // cache: "reload" : on télécharge des copies fraîches, pas celles gardées par le navigateur
        caches.open(VERSION).then((cache) =>
            cache.addAll(FICHIERS.map((f) => new Request(f, { cache: "reload" }))))
    );
    self.skipWaiting();   // la nouvelle version prend la main tout de suite
});

// 2. ACTIVATION : on supprime les anciens caches (anciennes versions)
self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((noms) =>
            Promise.all(noms.filter((n) => n !== VERSION).map((n) => caches.delete(n)))
        )
    );
    self.clients.claim();
});

// 3. CHAQUE REQUÊTE : réseau d'abord, cache si pas de réseau
self.addEventListener("fetch", (event) => {
    if (event.request.method !== "GET") return;

    // cache: "no-cache" → on redemande TOUJOURS au serveur si le fichier a changé.
    // Sinon le navigateur garde ses copies 10 min (règle de GitHub Pages) et on se
    // retrouve avec un mélange d'ancienne et de nouvelle version.
    event.respondWith(
        fetch(event.request, { cache: "no-cache" })
            .then((reponse) => {
                // En ligne : on met à jour la copie dans le cache
                if (reponse.ok) {   // on ne range pas les erreurs (404…)
                    const copie = reponse.clone();
                    caches.open(VERSION).then((cache) => cache.put(event.request, copie));
                }
                return reponse;
            })
            .catch(() =>
                // Hors ligne : on sert la copie (ignoreSearch : ignore les ?param)
                caches.match(event.request, { ignoreSearch: true })
                    .then((copie) => copie || caches.match("./index.html"))
            )
    );
});
