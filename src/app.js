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

/* ---------- 1. Charger un fichier JSON du dossier contenu ---------- */
async function chargerJSON(nom) {
    const reponse = await fetch(`./JSON/contenu/${nom}.json`);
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
    // Le bouton affiche la langue vers laquelle on va basculer
    document.getElementById("bouton-langue").textContent = etat.langue === "fr" ? "EN" : "FR";
    afficherReseau();
}

function changerLangue(nouvelle) {
    etat.langue = nouvelle;
    localStorage.setItem("langue", nouvelle);
    appliquerLangue();
}

/* ---------- 3. En ligne / hors ligne ----------
   navigator.onLine dit si le téléphone a du réseau.
   Les événements "online"/"offline" préviennent quand ça change.        */
function afficherReseau() {
    const pastille = document.getElementById("reseau");
    const enLigne = navigator.onLine;
    pastille.className = "pastille " + (enLigne ? "en-ligne" : "hors-ligne");
    if (etat.langue === "fr") {
        pastille.textContent = enLigne ? "● En ligne" : "● Hors ligne";
    } else {
        pastille.textContent = enLigne ? "● Online" : "● Offline";
    }
}
window.addEventListener("online", afficherReseau);
window.addEventListener("offline", afficherReseau);

/* ---------- 4. Service worker (le "majordome" du hors ligne) ----------
   On demande au navigateur d'installer sw.js, qui mettra les fichiers
   en cache pour pouvoir les resservir sans internet.                    */
if ("serviceWorker" in navigator) {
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
    try {
        etat.textes = await chargerJSON("textes");
    } catch (err) {
        console.error(err);   // sans les textes, on affiche les clés : l'appli reste utilisable
    }
    appliquerLangue();
}

demarrer();
