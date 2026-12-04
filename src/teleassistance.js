/* ============================================================
   Télé-assistance vie (volet 3 du sujet 2018)
   ------------------------------------------------------------
   1. Test de vigilance : 5 ronds apparaissent à des moments
      imprévisibles, on mesure le temps de réaction et on le compare
      à la référence de l'explorateur (son 1er test, reposé).
   2. Surveillance automatique : si le risque est élevé et que
      l'explorateur ne touche plus le téléphone, on lui demande
      « Tout va bien ? ». Sans réponse → alerte automatique au QG.
   3. Rapport au QG : résumé automatique (vigilance, risque, alertes,
      tâches en retard). Sans réseau, il attend dans une file
      d'attente et part dès que le réseau revient.
   Le QG est SIMULÉ : aucune donnée ne quitte réellement le téléphone.
   ============================================================ */

const TA = {
    ESSAIS: 5,
    DELAI_MAX_REPONSE: 2000,          // au-delà de 2 s sans toucher = "oubli"
    INACTIVITE_MAX: 30000,            // 30 s réelles (= 1 h de mission) sans toucher l'écran
    COMPTE_A_REBOURS: 20,             // secondes pour répondre à « Tout va bien ? »
    RAPPORT_AUTO: 60000,              // un rapport automatique toutes les 60 s réelles (= 2 h de mission)
};

const tele = {
    reference: memoire.lire("vigilance_reference", null),   // temps de réaction moyen au repos (ms)
    dernierTest: memoire.lire("vigilance_dernier", null),   // { moyenne, oublis, niveau, heure }
    fileAttente: memoire.lire("rapports_qg", []),           // rapports envoyés ou en attente
    derniereActivite: Date.now(),
    test: null,                                             // test en cours
    compteur: null,                                         // minuterie « Tout va bien ? »
};

/* ============================================================
   1. TEST DE VIGILANCE (temps de réaction)
   ============================================================ */
function demarrerTest() {
    tele.test = { essai: 0, temps: [], oublis: 0, tropTot: 0, apparition: null, minuterie: null };
    document.getElementById("ta-resultat").textContent = "";
    prochainEssai();
}

function prochainEssai() {
    const zone = document.getElementById("ta-zone");
    const test = tele.test;
    if (test.essai >= TA.ESSAIS) return finirTest();
    zone.dataset.etat = "attente";
    zone.textContent = t("ta_attends");
    // Délai imprévisible entre 1,5 et 4 s : on ne peut pas anticiper
    const delai = 1500 + Math.random() * 2500;
    test.minuterie = setTimeout(() => {
        zone.dataset.etat = "go";
        zone.textContent = t("ta_touche");
        test.apparition = performance.now();
        // Pas de réponse en 2 s → oubli (signe de baisse de vigilance)
        test.minuterie = setTimeout(() => {
            test.oublis++;
            test.essai++;
            test.apparition = null;
            prochainEssai();
        }, TA.DELAI_MAX_REPONSE);
    }, delai);
}

function toucherZone() {
    const test = tele.test;
    if (!test) return;
    const zone = document.getElementById("ta-zone");
    clearTimeout(test.minuterie);
    if (test.apparition === null) {
        // Touché avant l'apparition du rond : faux départ, on recommence cet essai
        test.tropTot++;
        zone.dataset.etat = "erreur";
        zone.textContent = t("ta_trop_tot");
        test.minuterie = setTimeout(prochainEssai, 1000);
        return;
    }
    test.temps.push(performance.now() - test.apparition);
    test.apparition = null;
    test.essai++;
    zone.dataset.etat = "ok";
    zone.textContent = `${Math.round(test.temps[test.temps.length - 1])} ms`;
    test.minuterie = setTimeout(prochainEssai, 700);
}

function finirTest() {
    const test = tele.test;
    tele.test = null;
    const zone = document.getElementById("ta-zone");
    zone.dataset.etat = "repos";
    zone.textContent = t("ta_zone_repos");

    const moyenne = test.temps.length ? test.temps.reduce((a, b) => a + b, 0) / test.temps.length : null;
    let niveau;
    if (!tele.reference && moyenne && test.oublis === 0) {
        // 1er test réussi : il devient la référence de l'explorateur
        tele.reference = moyenne;
        memoire.ecrire("vigilance_reference", moyenne);
        niveau = "reference";
    } else if (!moyenne || test.oublis >= 2) {
        niveau = "degradee";
    } else {
        const rapport = moyenne / (tele.reference || moyenne);
        niveau = rapport < 1.3 && test.oublis === 0 ? "vigilant" : rapport < 1.6 ? "fatigue" : "degradee";
    }
    tele.dernierTest = {
        moyenne: moyenne ? Math.round(moyenne) : null,
        oublis: test.oublis,
        tropTot: test.tropTot,
        niveau,
        heure: bracelet.minutesMission,
    };
    memoire.ecrire("vigilance_dernier", tele.dernierTest);
    afficherVigilance();
    // Vigilance dégradée → le QG est prévenu automatiquement
    envoyerRapport(niveau === "degradee" ? "alerte_vigilance" : "test_vigilance");
}

function afficherVigilance() {
    const d = tele.dernierTest;
    const bloc = document.getElementById("ta-vigilance");
    const couleur = { reference: "normal", vigilant: "normal", fatigue: "attention", degradee: "danger" };
    if (!d) {
        bloc.dataset.niveau = "aucun";
        document.getElementById("ta-niveau").textContent = t("ta_pas_de_test");
        document.getElementById("ta-resultat").textContent = "";
        return;
    }
    bloc.dataset.niveau = couleur[d.niveau];
    document.getElementById("ta-niveau").textContent = t("ta_niveau_" + d.niveau);
    const ref = tele.reference ? Math.round(tele.reference) : "—";
    document.getElementById("ta-resultat").textContent =
        `${t("ta_moyenne")}${deuxPoints()}${d.moyenne ?? "—"} ms · ${t("ta_reference")}${deuxPoints()}${ref} ms · ` +
        `${t("ta_oublis")}${deuxPoints()}${d.oublis} · ${t("label_heure_mission")} ${formatHeure(d.heure)}`;
}

/* ============================================================
   2. SURVEILLANCE AUTOMATIQUE (« Tout va bien ? »)
   ============================================================ */
// Toute interaction avec le téléphone prouve que l'explorateur est conscient
["pointerdown", "keydown"].forEach((evt) =>
    document.addEventListener(evt, () => { tele.derniereActivite = Date.now(); }, { passive: true }));

function surveiller() {
    const risqueEleve = ia.dernier?.niveau === "eleve" || bracelet.statutPrecedent === "danger";
    const inactif = Date.now() - tele.derniereActivite > TA.INACTIVITE_MAX;
    if (risqueEleve && inactif && !tele.compteur) demanderSiCaVa();
}

function demanderSiCaVa() {
    const fenetre = document.getElementById("ta-ca-va");
    let reste = TA.COMPTE_A_REBOURS;
    document.getElementById("ta-ca-va-compte").textContent = reste;
    if (!fenetre.open) fenetre.showModal();
    if (navigator.vibrate) navigator.vibrate([500, 200, 500, 200, 500]);
    clearInterval(tele.compteur);
    tele.compteur = setInterval(() => {
        reste--;
        document.getElementById("ta-ca-va-compte").textContent = reste;
        if (reste <= 0) {
            // Pas de réponse : l'explorateur est peut-être inconscient → alerte automatique
            fermerCaVa();
            envoyerRapport("sans_reponse");
        }
    }, 1000);
}

function fermerCaVa() {
    clearInterval(tele.compteur);
    tele.compteur = null;
    tele.derniereActivite = Date.now();
    const fenetre = document.getElementById("ta-ca-va");
    if (fenetre.open) fenetre.close();
}

/* ============================================================
   3. RAPPORT AU QG (file d'attente hors ligne)
   ============================================================ */
function tachesEnRetard() {
    if (typeof tachesFaitesAujourdhui !== "function") return 0;
    const faites = tachesFaitesAujourdhui();
    return (contenu.taches || []).filter((tache) => tache.frequence === "quotidienne" && tache.heure &&
        !faites.has(tache.id) && minutesDuJour() > enMinutes(tache.heure)).length;
}

// Le résumé envoyé au QG : tout ce que le téléphone sait de l'explorateur
function construireRapport(type) {
    const dernier = bracelet.historique[bracelet.historique.length - 1];
    return {
        type,                                                   // ok, sos, sans_reponse, alerte_vigilance, auto…
        dateReelle: new Date().toISOString(),
        heureMission: formatHeure(bracelet.minutesMission),
        tempCorps: dernier?.tempCorps,
        pouls: dernier?.pouls,
        statutBracelet: bracelet.statutPrecedent,
        risque: ia.dernier ? Math.round(ia.dernier.probabilite * 100) : null,
        niveauRisque: ia.dernier?.niveau,
        vigilance: tele.dernierTest?.niveau || null,
        tachesEnRetard: tachesEnRetard(),
        statut: "attente",                                      // attente → transmis
    };
}

function envoyerRapport(type) {
    tele.fileAttente.unshift(construireRapport(type));
    tele.fileAttente = tele.fileAttente.slice(0, 20);
    viderFileAttente();
}

// "Envoi" au QG simulé : en ligne → transmis ; hors ligne → reste en attente
function viderFileAttente() {
    if (navigator.onLine) tele.fileAttente.forEach((r) => { r.statut = "transmis"; });
    memoire.ecrire("rapports_qg", tele.fileAttente);
    afficherRapports();
}

function texteRapport(r) {
    const morceaux = [
        `${r.heureMission} — ${t("ta_type_" + r.type)}`,
        `${r.tempCorps} °C · ${r.pouls} bpm`,
        `${t("ta_risque")}${deuxPoints()}${r.risque ?? "—"} %`,
        `${t("ta_vigilance")}${deuxPoints()}${r.vigilance ? t("ta_niveau_" + r.vigilance) : "—"}`,
        `${t("ta_taches_retard")}${deuxPoints()}${r.tachesEnRetard}`,
    ];
    return morceaux.join(" · ");
}

function afficherRapports() {
    const enAttente = tele.fileAttente.filter((r) => r.statut === "attente").length;
    document.getElementById("ta-file-etat").textContent = navigator.onLine
        ? t("ta_reseau_ok")
        : `${t("ta_reseau_absent")} ${enAttente} ${t("ta_en_attente")}`;
    const ul = document.getElementById("ta-rapports");
    ul.innerHTML = "";
    tele.fileAttente.slice(0, 8).forEach((r) => {
        const li = document.createElement("li");
        const grave = ["sos", "sans_reponse", "alerte_vigilance"].includes(r.type);
        li.dataset.niveau = grave ? "danger" : "normal";
        li.textContent = `${r.statut === "transmis" ? "✔" : "⏳"} ${texteRapport(r)}`;
        ul.appendChild(li);
    });
    // Aperçu du prochain rapport (ce que le QG recevrait maintenant)
    document.getElementById("ta-apercu").textContent = texteRapport(construireRapport("apercu"));
}

/* ============================================================
   4. DÉMARRAGE
   ============================================================ */
function demarrerTeleassistance() {
    document.getElementById("ta-demarrer").addEventListener("click", demarrerTest);
    document.getElementById("ta-zone").addEventListener("pointerdown", toucherZone);
    document.getElementById("ta-reset-ref").addEventListener("click", () => {
        tele.reference = null;
        tele.dernierTest = null;
        memoire.ecrire("vigilance_reference", null);
        memoire.ecrire("vigilance_dernier", null);
        afficherVigilance();
    });
    document.getElementById("ta-ok").addEventListener("click", () => envoyerRapport("ok"));
    document.getElementById("ta-sos").addEventListener("click", () => envoyerRapport("sos"));
    document.getElementById("ta-tester-alarme").addEventListener("click", demanderSiCaVa);
    document.getElementById("ta-ca-va-oui").addEventListener("click", () => { fermerCaVa(); envoyerRapport("ok"); });
    document.getElementById("ta-ca-va-sos").addEventListener("click", () => { fermerCaVa(); envoyerRapport("sos"); });

    // Le réseau revient → les rapports en attente partent
    window.addEventListener("online", viderFileAttente);
    window.addEventListener("offline", afficherRapports);

    afficherVigilance();
    afficherRapports();
    setInterval(surveiller, 2000);
    setInterval(afficherRapports, 5000);
    setInterval(() => envoyerRapport("auto"), TA.RAPPORT_AUTO);
    surChangementLangue(() => {
        afficherVigilance();
        afficherRapports();
        if (!tele.test) document.getElementById("ta-zone").textContent = t("ta_zone_repos");
    });
}
