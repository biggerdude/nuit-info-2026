/* ============================================================
   Fennec — script principal
   1. Charge les textes FR/EN (src/JSON/contenu/textes.json)
   2. Affiche la page dans la langue choisie (i18n)
   3. Affiche si on est en ligne ou hors ligne
   4. Enregistre le service worker (fonctionnement hors ligne)
   ============================================================ */

// L'état de l'appli : la langue est mémorisée dans le téléphone (localStorage)
const etat = {
    langue: localStorage.getItem("langue") || "fr",
    textes: null,
};

// Tout le contenu JSON préparé par la personne B (seuils, alertes, identité…)
const contenu = {};

// Fonctions à rappeler quand la langue change (chaque module s'y inscrit)
const ecouteursLangue = [];
function surChangementLangue(fonction) { ecouteursLangue.push(fonction); }

/* ---------- 1. Charger un fichier JSON du dossier contenu ---------- */
async function chargerJSON(nom) {
    // no-cache : toujours vérifier auprès du serveur qu'on a la dernière version
    const reponse = await fetch(`./JSON/contenu/${nom}.json`, { cache: "no-cache" });
    if (!reponse.ok) throw new Error(`Impossible de charger ${nom}.json`);
    return reponse.json();
}

/* ---------- 2. Traduction (i18n) ----------
   Dans le HTML, chaque texte a une "clé" : <h2 data-cle="titre_cockpit">.
   On va chercher le texte correspondant dans la langue choisie.        */
function t(cle) {
    return etat.textes?.[etat.langue]?.[cle] ?? cle;   // si la clé manque, on affiche la clé
}

function appliquerLangue() {
    document.documentElement.lang = etat.langue;
    document.querySelectorAll("[data-cle]").forEach((el) => {
        el.textContent = t(el.dataset.cle);
    });
    // Textes d'aide dans les champs de saisie (placeholder)
    document.querySelectorAll("[data-cle-placeholder]").forEach((el) => {
        el.placeholder = t(el.dataset.clePlaceholder);
    });
    // Le bouton affiche la langue vers laquelle on va basculer
    document.getElementById("bouton-langue").textContent = etat.langue === "fr" ? "EN" : "FR";
    afficherReseau();
    ecouteursLangue.forEach((f) => f());
}

function changerLangue(nouvelle) {
    etat.langue = nouvelle;
    localStorage.setItem("langue", nouvelle);
    appliquerLangue();
}

/* ---------- 3. En ligne / hors ligne ----------
   navigator.onLine dit si le téléphone a du réseau.
   Les événements "online"/"offline" préviennent quand ça change.        */
// En ligne = le téléphone a du réseau ET on n'est pas dans le tunnel (coupure simulée, traversee.js)
function enLigne() { return navigator.onLine && !etat.coupureSimulee; }

function afficherReseau() {
    const pastille = document.getElementById("reseau");
    const connecte = enLigne();
    pastille.className = "pastille " + (connecte ? "en-ligne" : "hors-ligne");
    if (etat.langue === "fr") {
        pastille.textContent = connecte ? "● En ligne" : "● Hors ligne";
    } else {
        pastille.textContent = connecte ? "● Online" : "● Offline";
    }
}
window.addEventListener("online", afficherReseau);
window.addEventListener("offline", afficherReseau);

/* ---------- 4. Service worker (le "majordome" du hors ligne) ----------
   On demande au navigateur d'installer sw.js, qui mettra les fichiers
   en cache pour pouvoir les resservir sans internet.                    */
if ("serviceWorker" in navigator) {
    // Quand une NOUVELLE version du service worker prend la main, on recharge la page
    // une fois pour afficher la nouvelle version (sauf lors de la toute 1re visite).
    const dejaControle = !!navigator.serviceWorker.controller;
    let rechargee = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (dejaControle && !rechargee) { rechargee = true; location.reload(); }
    });

    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js")
            .then(() => console.log("Service worker installé ✔"))
            .catch((err) => console.error("Service worker : échec", err));
    });
}

/* ---------- Démarrage ---------- */
async function demarrer() {
    document.getElementById("bouton-langue").addEventListener("click", () => {
        changerLangue(etat.langue === "fr" ? "en" : "fr");
    });
    // On charge tous les fichiers en parallèle ; si l'un manque, l'appli continue sans lui
    const noms = ["textes", "identite", "seuils", "alertes", "checklists", "taches", "quiz"];
    const resultats = await Promise.allSettled(noms.map(chargerJSON));
    resultats.forEach((r, i) => {
        if (r.status === "fulfilled") contenu[noms[i]] = r.value;
        else console.error(r.reason);
    });
    etat.textes = contenu.textes || null;   // sans les textes, on affiche les clés

    appliquerLangue();
    // Défini dans bracelet.js ; on vérifie qu'il est bien chargé pour ne pas tout bloquer
    if (typeof demarrerBracelet === "function") demarrerBracelet();
    else console.error("bracelet.js n'est pas chargé");
    // La check-list utilise l'horloge du bracelet : on la démarre après
    if (typeof demarrerChecklist === "function") demarrerChecklist();
    else console.error("checklist.js n'est pas chargé");
    // L'IA lit les mesures du bracelet : on la démarre en dernier
    if (typeof demarrerIA === "function") demarrerIA();
    else console.error("ia.js n'est pas chargé");
    if (typeof demarrerDetective === "function") demarrerDetective();
    else console.error("detective.js n'est pas chargé");
    if (typeof demarrerTeleassistance === "function") demarrerTeleassistance();
    else console.error("teleassistance.js n'est pas chargé");
    if (typeof demarrerTraversee === "function") demarrerTraversee();
    else console.error("traversee.js n'est pas chargé");
}

// Les scripts sont chargés avec "defer" : le HTML est prêt quand on démarre
document.addEventListener("DOMContentLoaded", demarrer);
