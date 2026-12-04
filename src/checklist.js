/* ============================================================
   Check-lists de sortie + tâches de maintenance (volet 2 du sujet)
   ------------------------------------------------------------
   - Check-list : on choisit sa sortie, on coche le paquetage.
     Le départ n'est "autorisé" que si TOUS les éléments critiques
     sont cochés.
   - Tâches : triées par heure, filtrables, reliées à l'horloge de
     mission du bracelet → une tâche dont l'heure est passée et qui
     n'est pas faite est signalée "En retard".
   Tout est mémorisé dans le téléphone (localStorage).
   ============================================================ */

/* ---------- Mémoire du téléphone ---------- */
// lire/écrire un objet JSON dans localStorage (avec une valeur par défaut)
const memoire = {
    lire: (cle, defaut) => {
        try { return JSON.parse(localStorage.getItem(cle)) ?? defaut; } catch { return defaut; }
    },
    ecrire: (cle, valeur) => localStorage.setItem(cle, JSON.stringify(valeur)),
};

const check = {
    sortieChoisie: memoire.lire("sortie_choisie", null),   // id de la check-list affichée
    coches: memoire.lire("coches_sorties", {}),            // { "sortie-courte": ["eau-courte", ...] }
    filtre: "toutes",                                      // filtre des tâches
    tachesFaites: memoire.lire("taches_faites", {}),       // { jour: n°, ids: [...] }
};

// Texte FR ou EN d'un objet de contenu : { fr: "...", en: "..." } ou { titre_fr, titre_en }
// Deux-points : espace avant en français ("Durée : 2 h"), pas en anglais ("Duration: 2 h")
const deuxPoints = () => (etat.langue === "fr" ? " : " : ": ");

const traduire = (objet, champ = "") => objet[(champ ? champ + "_" : "") + etat.langue] ?? objet[champ ? champ + "_fr" : "fr"];

/* ============================================================
   1. CHECK-LIST DE SORTIE
   ============================================================ */
function afficherChoixSorties() {
    const zone = document.getElementById("choix-sorties");
    zone.innerHTML = "";
    (contenu.checklists || []).forEach((liste) => {
        const bouton = document.createElement("button");
        bouton.type = "button";
        bouton.className = "bouton-choix";
        bouton.setAttribute("aria-pressed", liste.id === check.sortieChoisie);
        bouton.innerHTML = `<strong></strong><small></small>`;
        bouton.querySelector("strong").textContent = traduire(liste, "titre");
        bouton.querySelector("small").textContent = `${t("label_duree")}${deuxPoints()}${liste.duree_heures} h`;
        bouton.addEventListener("click", () => {
            check.sortieChoisie = liste.id;
            memoire.ecrire("sortie_choisie", liste.id);
            afficherChecklist();
        });
        zone.appendChild(bouton);
    });
}

function afficherChecklist() {
    afficherChoixSorties();
    const zone = document.getElementById("liste-sortie");
    const liste = (contenu.checklists || []).find((l) => l.id === check.sortieChoisie);
    if (!liste) { zone.hidden = true; return; }
    zone.hidden = false;

    const cochees = new Set(check.coches[liste.id] || []);
    const ul = document.getElementById("items-sortie");
    ul.innerHTML = "";
    liste.items.forEach((item) => {
        const li = document.createElement("li");
        const label = document.createElement("label");
        const caseACocher = document.createElement("input");
        caseACocher.type = "checkbox";
        caseACocher.checked = cochees.has(item.id);
        caseACocher.addEventListener("change", () => {
            caseACocher.checked ? cochees.add(item.id) : cochees.delete(item.id);
            check.coches[liste.id] = [...cochees];
            memoire.ecrire("coches_sorties", check.coches);
            afficherChecklist();
        });
        const texte = document.createElement("span");
        texte.textContent = traduire(item);
        label.append(caseACocher, texte);
        if (item.critique) {
            const badge = document.createElement("span");
            badge.className = "badge-critique";
            badge.textContent = t("badge_critique");
            label.appendChild(badge);
        }
        li.appendChild(label);
        ul.appendChild(li);
    });

    // Progression + verdict de départ
    const total = liste.items.length;
    const faits = liste.items.filter((i) => cochees.has(i.id)).length;
    const critiquesManquants = liste.items.filter((i) => i.critique && !cochees.has(i.id)).length;

    document.getElementById("progression-sortie").value = faits;
    document.getElementById("progression-sortie").max = total;
    document.getElementById("progression-texte").textContent = `${t("progression_label")}${deuxPoints()}${faits}/${total}`;

    const verdict = document.getElementById("verdict-sortie");
    if (critiquesManquants === 0) {
        verdict.dataset.niveau = "normal";
        verdict.textContent = t("pret_depart");
    } else {
        verdict.dataset.niveau = "danger";
        verdict.textContent = t("manque_critiques").replace("{n}", critiquesManquants);
    }
}

/* ============================================================
   2. TÂCHES DE MAINTENANCE
   ============================================================ */
// Jour et heure de mission, lus sur l'horloge du bracelet (bracelet.js)
const jourMission = () => Math.floor(bracelet.minutesMission / 1440);
const minutesDuJour = () => bracelet.minutesMission % 1440;
const enMinutes = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };

function tachesFaitesAujourdhui() {
    // Nouveau jour de mission → les tâches quotidiennes repartent à zéro
    if (check.tachesFaites.jour !== jourMission()) {
        check.tachesFaites = { jour: jourMission(), ids: [] };
        memoire.ecrire("taches_faites", check.tachesFaites);
    }
    return new Set(check.tachesFaites.ids);
}

function afficherFiltres() {
    const zone = document.getElementById("filtres-taches");
    zone.innerHTML = "";
    ["toutes", "quotidienne", "avant-sortie", "hebdomadaire", "ponctuelle"].forEach((f) => {
        const bouton = document.createElement("button");
        bouton.type = "button";
        bouton.className = "filtre";
        bouton.setAttribute("aria-pressed", f === check.filtre);
        bouton.textContent = t("filtre_" + f.replace("-", "_"));
        bouton.addEventListener("click", () => { check.filtre = f; afficherTaches(); });
        zone.appendChild(bouton);
    });
}

function afficherTaches() {
    afficherFiltres();
    const faites = tachesFaitesAujourdhui();
    const maintenant = minutesDuJour();

    // Tri : d'abord les tâches avec une heure (dans l'ordre), puis celles "selon besoin"
    const taches = (contenu.taches || [])
        .filter((tache) => check.filtre === "toutes" || tache.frequence === check.filtre)
        .sort((a, b) => (a.heure ? enMinutes(a.heure) : 9999) - (b.heure ? enMinutes(b.heure) : 9999));

    const ul = document.getElementById("liste-taches");
    ul.innerHTML = "";
    taches.forEach((tache) => {
        const faite = faites.has(tache.id);
        // En retard = tâche du jour, heure passée, pas encore faite
        const enRetard = !faite && tache.heure && tache.frequence === "quotidienne" && maintenant > enMinutes(tache.heure);

        const li = document.createElement("li");
        li.dataset.niveau = faite ? "normal" : enRetard ? "danger" : "aucun";
        const label = document.createElement("label");
        const caseACocher = document.createElement("input");
        caseACocher.type = "checkbox";
        caseACocher.checked = faite;
        caseACocher.addEventListener("change", () => {
            const ids = tachesFaitesAujourdhui();
            caseACocher.checked ? ids.add(tache.id) : ids.delete(tache.id);
            check.tachesFaites.ids = [...ids];
            memoire.ecrire("taches_faites", check.tachesFaites);
            afficherTaches();
        });
        const heure = document.createElement("span");
        heure.className = "heure-tache";
        heure.textContent = tache.heure || t("heure_libre");
        const texte = document.createElement("span");
        texte.textContent = traduire(tache);
        label.append(caseACocher, heure, texte);
        if (enRetard) {
            const badge = document.createElement("span");
            badge.className = "badge-retard";
            badge.textContent = t("tache_en_retard");
            label.appendChild(badge);
        }
        li.appendChild(label);
        ul.appendChild(li);
    });
}

/* ============================================================
   3. DÉMARRAGE
   ============================================================ */
function demarrerChecklist() {
    document.getElementById("btn-decocher").addEventListener("click", () => {
        if (!check.sortieChoisie) return;
        check.coches[check.sortieChoisie] = [];
        memoire.ecrire("coches_sorties", check.coches);
        afficherChecklist();
    });
    afficherChecklist();
    afficherTaches();

    // L'horloge de mission avance : on rafraîchit les "En retard" toutes les 10 s
    setInterval(afficherTaches, 10000);
    surChangementLangue(() => { afficherChecklist(); afficherTaches(); });
}
