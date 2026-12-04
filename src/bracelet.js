/* ============================================================
   Bracelet Fennec — jumeau numérique (défi Ctrl+Alt+Lab)
   ------------------------------------------------------------
   Le vrai bracelet n'existe pas : on SIMULE ce qu'il mesurerait.
   Les valeurs ne sont pas tirées au hasard, elles découlent de causes :
     heure de la journée → température de l'air
     programme de la journée → activité (repos / marche / effort)
     air + activité + heure → température corporelle (lente, inertie du corps)
     activité + température corporelle → pouls (réagit vite)
     + un petit bruit de capteur
   Horloge accélérée : 1 seconde réelle = 2 minutes de mission.
   ============================================================ */

const MINUTES_PAR_SECONDE = 2;
const TAILLE_HISTORIQUE = 120;          // points gardés pour les courbes (= 4 h de mission)

const bracelet = {
    minutesMission: 6 * 60,             // la mission démarre à 06:00
    effort: 0,                          // niveau d'effort lissé, de 0 (repos) à 1 (effort intense)
    tempCorps: 36.6,                    // °C
    pouls: 60,                          // battements par minute
    tempAir: 20,                        // °C (contexte, sert au calcul)
    montee: 0,                          // minutes restantes d'une montée de dune (effort intense)
    depassement: false,                 // true tant que le dépassement simulé est actif
    historique: [],                     // [{heure, tempCorps, pouls, tempAir, activite}]
    alertes: [],                        // journal des alertes (pour la traçabilité)
    statutPrecedent: "normal",
};

/* ---------- Petits outils ---------- */
const bruit = (amplitude) => (Math.random() - 0.5) * 2 * amplitude;   // valeur entre -a et +a
const rapprocher = (actuel, cible, vitesse) => actuel + (cible - actuel) * vitesse;  // lissage
const heureMission = () => (bracelet.minutesMission / 60) % 24;
function formatHeure(minutes) {
    const h = Math.floor(minutes / 60) % 24, m = Math.floor(minutes % 60);
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/* ---------- 1. Programme de la journée → activité ---------- */
function activiteDuMoment(h) {
    if (h >= 7 && h < 11) return "marche";      // marche à la fraîche le matin
    if (h >= 15.5 && h < 19) return "marche";   // reprise en fin d'après-midi
    return "repos";                             // nuit + sieste à l'ombre aux heures chaudes
}

/* ---------- 2. Un pas de simulation (appelé chaque seconde) ---------- */
function simulerUnPas() {
    bracelet.minutesMission += MINUTES_PAR_SECONDE;
    const h = heureMission();

    // Température de l'air : cycle jour/nuit, minimum ~12 °C vers 3 h, maximum ~42 °C vers 15 h
    bracelet.tempAir = 27 + 15 * Math.sin((2 * Math.PI * (h - 9)) / 24) + bruit(0.3);

    // Activité : de temps en temps, pendant la marche, une montée de dune (effort intense ~20 min)
    let activite = activiteDuMoment(h);
    if (activite === "marche" && bracelet.montee <= 0 && Math.random() < 0.02) bracelet.montee = 20;
    if (bracelet.montee > 0) { activite = "effort"; bracelet.montee -= MINUTES_PAR_SECONDE; }

    const effortCible = { repos: 0, marche: 0.5, effort: 1 }[activite];
    bracelet.effort = rapprocher(bracelet.effort, effortCible, 0.15);

    // Température corporelle cible :
    //   rythme naturel (plus basse vers 4 h du matin) + effort + chaleur de l'air si on est exposé
    const rythme = -0.3 * Math.cos((2 * Math.PI * (h - 4)) / 24);
    const exposition = bracelet.effort > 0.2 ? 1 : 0.3;            // à l'ombre au repos
    let cibleCorps = 36.9 + rythme + 0.9 * bracelet.effort
                   + Math.max(0, bracelet.tempAir - 34) * 0.06 * exposition;
    // Pouls cible : repos + effort + le corps qui chauffe fait accélérer le cœur
    let ciblePouls = 58 + 62 * bracelet.effort + Math.max(0, bracelet.tempCorps - 37) * 12;

    // Dépassement simulé (bouton) : coup de chaleur forcé tant qu'on ne l'arrête pas
    if (bracelet.depassement) {
        cibleCorps = 40.4; ciblePouls = 165; activite = "effort";
    }

    // Le corps a de l'inertie (lent), le cœur réagit vite
    bracelet.tempCorps = rapprocher(bracelet.tempCorps, cibleCorps, 0.06) + bruit(0.02);
    bracelet.pouls = rapprocher(bracelet.pouls, ciblePouls, 0.2) + bruit(1.5);

    bracelet.historique.push({
        heure: bracelet.minutesMission,
        tempCorps: +bracelet.tempCorps.toFixed(1),
        pouls: Math.round(bracelet.pouls),
        tempAir: +bracelet.tempAir.toFixed(1),
        activite,
    });
    if (bracelet.historique.length > TAILLE_HISTORIQUE) bracelet.historique.shift();
}

/* ---------- 3. Seuils → statut (normal / attention / danger) ---------- */
function niveau(valeur, seuil) {
    if (!seuil) return "normal";
    if (valeur >= seuil.danger) return "danger";
    if (valeur >= seuil.alerte) return "attention";
    return "normal";
}

// Quelle alerte (de alertes.json) correspond à quelle mesure et quel niveau
const ALERTE_POUR = {
    temperature_corporelle: { attention: "chaleur_elevee", danger: "coup_de_chaleur" },
    pouls: { attention: "pouls_eleve", danger: "tachycardie_effort" },
};

function evaluer(point) {
    const s = contenu.seuils || {};
    const niveaux = {
        temperature_corporelle: niveau(point.tempCorps, s.temperature_corporelle),
        pouls: niveau(point.pouls, s.pouls),
    };
    const ordre = { normal: 0, attention: 1, danger: 2 };
    const global = Object.values(niveaux).reduce((a, b) => (ordre[b] > ordre[a] ? b : a), "normal");
    const actives = Object.entries(niveaux)
        .filter(([, n]) => n !== "normal")
        .map(([mesure, n]) => ALERTE_POUR[mesure][n]);
    return { niveaux, global, actives };
}

/* ---------- 4. Réaction au seuil ---------- */
function reagir(resultat, point) {
    // Nouvelle situation plus grave qu'avant → on l'inscrit au journal et on fait vibrer
    if (resultat.global !== bracelet.statutPrecedent) {
        if (resultat.global !== "normal") {
            bracelet.alertes.unshift({ heure: point.heure, niveau: resultat.global, cles: resultat.actives });
            bracelet.alertes = bracelet.alertes.slice(0, 8);
            if (resultat.global === "danger" && navigator.vibrate) navigator.vibrate([300, 150, 300]);
        }
        bracelet.statutPrecedent = resultat.global;
    }
}

/* ---------- 5. Affichage ---------- */
function messageAlerte(cle) {
    const a = contenu.alertes?.[cle];
    return a ? a[etat.langue] : cle;
}

function afficherMesure(id, valeur, unite, niv, seuil) {
    const bloc = document.getElementById(id);
    bloc.dataset.niveau = niv;
    bloc.querySelector(".valeur").textContent = `${valeur} ${unite}`;
    if (seuil) {
        // Barre : de normal_min à un peu au-dessus du seuil danger
        const min = seuil.normal_min, max = seuil.danger * 1.08;
        const pct = Math.max(0, Math.min(100, ((valeur - min) / (max - min)) * 100));
        bloc.querySelector(".barre-remplie").style.width = pct + "%";
        bloc.querySelector(".seuil").textContent =
            `${t("seuil_alerte")} ${seuil.alerte} · ${t("seuil_danger")} ${seuil.danger} ${unite}`;
    }
}

function dessinerCourbe(canvas, valeurs, seuil, couleur) {
    const ctx = canvas.getContext("2d");
    const l = canvas.width = canvas.clientWidth * devicePixelRatio;
    const hauteur = canvas.height = canvas.clientHeight * devicePixelRatio;
    ctx.clearRect(0, 0, l, hauteur);
    if (valeurs.length < 2) return;
    const min = Math.min(...valeurs, seuil?.normal_min ?? Infinity);
    const max = Math.max(...valeurs, seuil?.danger ?? -Infinity);
    const y = (v) => hauteur - ((v - min) / (max - min || 1)) * (hauteur - 8) - 4;

    // Lignes de seuil (pointillés orange et rouge)
    if (seuil) {
        ctx.setLineDash([6, 6]); ctx.lineWidth = devicePixelRatio;
        [[seuil.alerte, "#e6a100"], [seuil.danger, "#c62828"]].forEach(([v, c]) => {
            ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(0, y(v)); ctx.lineTo(l, y(v)); ctx.stroke();
        });
        ctx.setLineDash([]);
    }
    // Courbe des mesures
    ctx.strokeStyle = couleur; ctx.lineWidth = 2.5 * devicePixelRatio;
    ctx.beginPath();
    valeurs.forEach((v, i) => {
        const x = (i / (TAILLE_HISTORIQUE - 1)) * l;
        i === 0 ? ctx.moveTo(x, y(v)) : ctx.lineTo(x, y(v));
    });
    ctx.stroke();
}

function afficherBracelet(resultat, point) {
    const s = contenu.seuils || {};
    document.getElementById("heure-mission").textContent = formatHeure(point.heure);
    document.getElementById("activite").textContent = t("activite_" + point.activite);
    document.getElementById("temp-air").textContent = `${point.tempAir} °C`;

    afficherMesure("mesure-temp", point.tempCorps.toFixed(1), "°C", resultat.niveaux.temperature_corporelle, s.temperature_corporelle);
    afficherMesure("mesure-pouls", point.pouls, "bpm", resultat.niveaux.pouls, s.pouls);

    const h = bracelet.historique;
    dessinerCourbe(document.getElementById("courbe-temp"), h.map((p) => p.tempCorps), s.temperature_corporelle, "#e67e22");
    dessinerCourbe(document.getElementById("courbe-pouls"), h.map((p) => p.pouls), s.pouls, "#8e44ad");

    // Bandeau de statut + messages d'alerte actifs
    const bandeau = document.getElementById("statut-bracelet");
    bandeau.dataset.niveau = resultat.global;
    bandeau.querySelector(".statut-titre").textContent = t("cockpit_statut_" + resultat.global);
    bandeau.querySelector(".statut-messages").textContent =
        resultat.actives.length ? resultat.actives.map(messageAlerte).join(" ") : t("aucune_alerte");

    // Journal des alertes
    const journal = document.getElementById("journal-alertes");
    journal.innerHTML = "";
    bracelet.alertes.forEach((a) => {
        const li = document.createElement("li");
        li.dataset.niveau = a.niveau;
        li.textContent = `${formatHeure(a.heure)} — ${a.cles.map(messageAlerte).join(" ")}`;
        journal.appendChild(li);
    });
}

function afficherIdentite() {
    const o = contenu.identite?.objet;
    if (!o) return;
    const l = etat.langue;
    document.getElementById("objet-nom").textContent = o.nom;
    document.getElementById("objet-description").textContent = o["description_" + l];
    document.getElementById("objet-emplacement").textContent = o["emplacement_" + l];
    document.getElementById("objet-utilite").textContent = o["utilite_" + l];
    document.getElementById("objet-transmission").textContent = o["transmission_" + l] || o.transmission || "";
    document.getElementById("objet-mesures").textContent = (o.mesures || []).map((m) => `${m[l]} (${m.unite})`).join(", ");
}

// Texte et couleur du bouton selon l'état (aria-pressed : annoncé aux lecteurs d'écran)
function majBoutonDepassement() {
    const bouton = document.getElementById("btn-depassement");
    bouton.textContent = t(bracelet.depassement ? "btn_arreter_depassement" : "btn_simuler_depassement");
    bouton.setAttribute("aria-pressed", bracelet.depassement);
    bouton.classList.toggle("actif", bracelet.depassement);
}

/* ---------- 6. Boucle principale ---------- */
let dernierResultat = null;
function tic() {
    simulerUnPas();
    const point = bracelet.historique[bracelet.historique.length - 1];
    dernierResultat = evaluer(point);
    reagir(dernierResultat, point);
    afficherBracelet(dernierResultat, point);
}

function demarrerBracelet() {
    // On "préchauffe" : 60 pas simulés pour avoir déjà une courbe au chargement
    for (let i = 0; i < 60; i++) simulerUnPas();
    afficherIdentite();
    majBoutonDepassement();
    tic();
    setInterval(tic, 1000);

    // Bouton « Simuler un dépassement » / « Arrêter le dépassement » (exigé par le défi)
    // Un seul bouton qui bascule entre les deux états.
    document.getElementById("btn-depassement").addEventListener("click", () => {
        if (!bracelet.depassement) {
            bracelet.depassement = true;    // coup de chaleur maintenu jusqu'à l'arrêt
            bracelet.tempCorps = 40.4;      // réaction IMMÉDIATE : on dépasse tout de suite le seuil
            bracelet.pouls = 165;
        } else {
            bracelet.depassement = false;   // arrêt : les valeurs redescendent progressivement
        }
        majBoutonDepassement();
        tic();
    });
    document.getElementById("btn-reinitialiser-bracelet").addEventListener("click", () => {
        bracelet.depassement = false;
        majBoutonDepassement();
        bracelet.montee = 0;
        bracelet.tempCorps = 36.8;
        bracelet.pouls = 70;
        bracelet.alertes = [];
        bracelet.statutPrecedent = "normal";
        tic();
    });

    // Quand la langue change, on réaffiche les textes du bracelet
    surChangementLangue(() => {
        afficherIdentite();
        majBoutonDepassement();
        if (dernierResultat) afficherBracelet(dernierResultat, bracelet.historique[bracelet.historique.length - 1]);
    });
}
