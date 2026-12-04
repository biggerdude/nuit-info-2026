/* ============================================================
   IA frugale de Fennec (défi Frugal AI)
   ------------------------------------------------------------
   1. Modèle de risque : régression logistique (4 entrées) qui donne
      la probabilité de coup de chaleur dans les 30 prochaines minutes.
      Les poids sont dans JSON/modele-risque.json (quelques centaines
      d'octets). Aucun internet, aucun LLM : quelques multiplications.
   2. Gestion de l'incertitude : "Incertain" si la probabilité est
      entre 35 et 65 % OU si les données sont douteuses.
   3. Explication : quels facteurs ont fait monter le risque.
   4. Assistant question/réponse hors ligne : recherche par mots-clés
      dans les contenus (quiz, alertes), avec la source de la réponse.
   ============================================================ */

const ia = {
    modele: null,
    tailleModele: 0,        // en octets (mesure de frugalité)
    dernier: null,          // dernier résultat calculé (utilisé par Data Detective)
    base: [],               // base de connaissances de l'assistant
};

/* ---------- Outils ---------- */
const sigmoide = (z) => 1 / (1 + Math.exp(-z));   // transforme un score en probabilité 0..1

// Tendance = pente de la température corporelle sur les 30 dernières minutes, en °C par heure
function tendance(historique) {
    const n = Math.min(15, historique.length);           // 15 points = 30 min de mission
    if (n < 2) return 0;
    const debut = historique[historique.length - n], fin = historique[historique.length - 1];
    const heures = (fin.heure - debut.heure) / 60;
    return heures > 0 ? (fin.tempCorps - debut.tempCorps) / heures : 0;
}

// Contrôle qualité des données : assez de mesures ? capteur figé ?
function qualiteDonnees(historique) {
    const problemes = [];
    if (historique.length < ia.modele.mesures_minimum) problemes.push("donnees_insuffisantes");
    const derniers = historique.slice(-10);
    if (derniers.length === 10 && derniers.every((p) => p.pouls === derniers[0].pouls)) problemes.push("capteur_fige");
    return problemes;
}

/* ---------- 1. Le modèle de risque ---------- */
// "entrees" peut être fourni à la main (Data Detective rejoue un cas modifié)
function calculerRisque(historique, entrees = null) {
    const debut = performance.now();
    const dernier = historique[historique.length - 1];
    let valeurs = entrees;
    if (!valeurs) {
        valeurs = {
            tempCorps: dernier.tempCorps,
            pouls: dernier.pouls,
            tempAir: dernier.tempAir,
            tendance: +tendance(historique).toFixed(2),
        };
        // Contrôle Data Detective (detective.js) : on vérifie les mesures AVANT de calculer
        if (typeof controlerEntrees === "function") valeurs = controlerEntrees(valeurs, historique).valeurs;
    }

    // Somme pondérée : chaque entrée est centrée et mise à l'échelle, puis multipliée par son poids
    let z = ia.modele.biais;
    const facteurs = ia.modele.entrees.map((e) => {
        const contribution = e.poids * (valeurs[e.id] - e.centre) / e.echelle;
        z += contribution;
        return { ...e, valeur: valeurs[e.id], contribution };
    });
    const probabilite = sigmoide(z);

    // Niveau de risque + incertitude
    const [bas, haut] = ia.modele.zone_incertaine;
    const problemes = qualiteDonnees(historique);
    let niveauRisque = probabilite >= haut ? "eleve" : probabilite <= bas ? "faible" : "incertain";
    if (problemes.length) niveauRisque = "incertain";

    return {
        valeurs,
        probabilite,
        niveau: niveauRisque,
        problemes,
        facteurs: facteurs.sort((a, b) => b.contribution - a.contribution),
        dureeMs: performance.now() - debut,   // temps de calcul (frugalité)
        heure: dernier.heure,
    };
}

/* ---------- Affichage du risque ---------- */
const NIVEAU_COULEUR = { faible: "normal", incertain: "attention", eleve: "danger" };

function afficherRisque(r) {
    const l = etat.langue;
    const bloc = document.getElementById("risque");
    bloc.dataset.niveau = NIVEAU_COULEUR[r.niveau];
    document.getElementById("risque-pourcent").textContent = `${Math.round(r.probabilite * 100)} %`;
    document.getElementById("risque-niveau").textContent = t("risque_" + r.niveau);
    document.getElementById("risque-barre").style.width = `${r.probabilite * 100}%`;

    // Conseil : on réutilise les messages d'alerte de alertes.json
    let conseil = t("conseil_" + r.niveau);
    if (r.niveau === "eleve" && contenu.alertes?.coup_de_chaleur) conseil = contenu.alertes.coup_de_chaleur[l];
    if (r.problemes.length) conseil = r.problemes.map((p) => t("probleme_" + p)).join(" ");
    document.getElementById("risque-conseil").textContent = conseil;

    // Explication : les facteurs qui poussent le risque vers le haut (+) ou le bas (−)
    const ul = document.getElementById("risque-facteurs");
    ul.innerHTML = "";
    r.facteurs.forEach((f) => {
        const li = document.createElement("li");
        const signe = f.contribution >= 0 ? "▲ +" : "▼ ";
        li.className = f.contribution >= 0 ? "hausse" : "baisse";
        li.textContent = `${f[l]}${deuxPoints()}${f.valeur} ${f.unite} → ${signe}${f.contribution.toFixed(1)}`;
        ul.appendChild(li);
    });

    document.getElementById("ia-mesures").textContent =
        `${t("ia_calcul")} ${ia.tempsMoyenMs * 1000 < 0.1 ? "< 0.1" : (ia.tempsMoyenMs * 1000).toFixed(1)} µs · ${t("ia_modele")} ${ia.tailleModele} ${t("octets")} · ${t("ia_hors_ligne")}`;
}

/* ---------- 2. L'assistant question / réponse ---------- */
// Mots trop courants qu'on ignore ("le", "de", "the"…)
const MOTS_VIDES = new Set(("le la les un une des de du d l et ou a au aux en dans sur pour par avec " +
    "que qui quoi quel quelle est sont je tu il on ce se sa son ses mon ma mes ne pas si plus " +
    "the a an of to in on for and or is are i you it what which how do does my if").split(" "));

// "Coup de CHALEUR !" → ["coup", "chaleur"] (minuscules, sans accents, sans mots vides)
function motsCles(texte) {
    return texte.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
        .split(/[^a-z0-9]+/).filter((m) => m.length > 1 && !MOTS_VIDES.has(m));   // garde "uv"
}

// Base de connaissances construite à partir des contenus de la personne B
function construireBase() {
    const base = [];
    (contenu.quiz || []).forEach((q, i) => {
        ["fr", "en"].forEach((l) => base.push({
            langue: l,
            texte: q["question_" + l] + " " + q["choix_" + l][q.bonne] + " " + q["explication_" + l],
            reponse: q["explication_" + l],
            source: `quiz.json n°${i + 1}`,
        }));
    });
    Object.entries(contenu.alertes || {}).forEach(([cle, a]) => {
        ["fr", "en"].forEach((l) => base.push({
            langue: l, texte: cle.replace(/_/g, " ") + " " + a[l], reponse: a[l], source: `alertes.json « ${cle} »`,
        }));
    });
    // Chaque entrée garde ses mots-clés ; on compte dans combien d'entrées apparaît chaque mot
    base.forEach((e) => { e.mots = new Set(motsCles(e.texte)); });
    ia.base = base;
    ia.frequence = {};
    base.forEach((e) => e.mots.forEach((m) => { ia.frequence[m] = (ia.frequence[m] || 0) + 1; }));
}

function repondre(question) {
    const mots = motsCles(question);
    // Questions sur la situation actuelle → on répond avec le modèle de risque
    if (mots.some((m) => ["risque", "risk", "danger", "etat", "status", "sante", "health"].includes(m)) && ia.dernier) {
        const r = ia.dernier;
        return { texte: `${t("risque_" + r.niveau)} (${Math.round(r.probabilite * 100)} %). ${document.getElementById("risque-conseil").textContent}`,
                 source: t("source_modele"), confiance: 1 };
    }
    // Sinon : l'entrée qui partage le plus de mots-clés rares avec la question (principe du TF-IDF)
    let meilleure = null, meilleurScore = 0;
    ia.base.filter((e) => e.langue === etat.langue).forEach((e) => {
        let score = 0;
        mots.forEach((m) => { if (e.mots.has(m)) score += 1 / ia.frequence[m]; });
        if (score > meilleurScore) { meilleurScore = score; meilleure = e; }
    });
    // Réponse incertaine : on préfère avouer qu'on ne sait pas plutôt qu'inventer
    if (!meilleure || meilleurScore < 0.3) return { texte: t("assistant_inconnu"), source: "", confiance: 0 };
    return { texte: meilleure.reponse, source: meilleure.source, confiance: meilleurScore };
}

/* ---------- 3. Démarrage ---------- */
async function demarrerIA() {
    try {
        const reponse = await fetch("./JSON/modele-risque.json", { cache: "no-cache" });
        const texte = await reponse.text();
        ia.tailleModele = new Blob([texte]).size;
        ia.modele = JSON.parse(texte);
    } catch (err) {
        console.error("Modèle de risque introuvable", err);
        return;
    }
    construireBase();

    // Mesure de frugalité : un seul calcul est trop rapide pour être chronométré,
    // on fait la moyenne sur 1000 calculs
    const t0 = performance.now();
    for (let i = 0; i < 1000; i++) calculerRisque(bracelet.historique);
    ia.tempsMoyenMs = (performance.now() - t0) / 1000;

    const miseAJour = () => {
        ia.dernier = calculerRisque(bracelet.historique);
        afficherRisque(ia.dernier);
    };
    miseAJour();
    setInterval(miseAJour, 2000);     // recalcul toutes les 2 s (= 4 min de mission)
    surChangementLangue(() => { construireBase(); if (ia.dernier) afficherRisque(ia.dernier); });

    document.getElementById("form-assistant").addEventListener("submit", (e) => {
        e.preventDefault();               // on reste sur la page (pas d'envoi vers un serveur)
        const champ = document.getElementById("question");
        if (!champ.value.trim()) return;
        const r = repondre(champ.value);
        document.getElementById("reponse-texte").textContent = r.texte;
        document.getElementById("reponse-source").textContent = r.source ? `${t("source")}${deuxPoints()}${r.source}` : "";
    });
}
