/* ============================================================
   Data Detective — peut-on faire confiance au risque affiché ?
   ------------------------------------------------------------
   Résultat contrôlé : le "risque de coup de chaleur" calculé par l'IA.
   1. Sources : d'où vient chaque valeur (capteur, heure, calcul).
   2. Contrôle : chaque mesure est vérifiée AVANT le calcul
        - manquante  → on reprend la dernière valeur valide
        - incohérente (hors des limites possibles du corps humain) → idem
        - en double (battements comptés deux fois → pouls x2) → divisé par 2
   3. Rejouer un cas : on abîme volontairement une donnée et on compare
      le résultat SANS contrôle et AVEC le contrôle Fennec.
   4. Décision : l'utilisateur accepte la correction ou laisse l'anomalie
      à vérifier, avec un motif. Tout est enregistré (localStorage).
   ============================================================ */

// Limites physiquement possibles (au-delà : le capteur se trompe forcément)
const PLAGES = {
    tempCorps: { min: 34, max: 43 },    // un humain vivant est entre ~34 et ~43 °C
    pouls: { min: 30, max: 220 },
    tempAir: { min: -10, max: 60 },
};

const detective = {
    instantane: null,       // copie figée de l'historique au moment de l'analyse
    cas: null,              // dernier cas rejoué
    decisions: memoire.lire("decisions_detective", []),
};

/* ---------- 1. Le contrôle des données ---------- */
const estValide = (cle, v) => typeof v === "number" && !Number.isNaN(v) && v >= PLAGES[cle].min && v <= PLAGES[cle].max;

// Dernière valeur valide d'une mesure dans l'historique (en ignorant le dernier point)
function derniereValide(historique, cle) {
    for (let i = historique.length - 2; i >= 0; i--) {
        if (estValide(cle, historique[i][cle])) return historique[i][cle];
    }
    return null;
}

// Renvoie les valeurs corrigées et la liste des anomalies trouvées
function controlerEntrees(valeurs, historique) {
    const corrigees = { ...valeurs };
    const anomalies = [];

    ["tempCorps", "pouls", "tempAir"].forEach((cle) => {
        const v = valeurs[cle];
        if (v === null || v === undefined || Number.isNaN(v)) {
            corrigees[cle] = derniereValide(historique, cle);
            anomalies.push({ cle, type: "manquante", brute: v, corrigee: corrigees[cle] });
        } else if (!estValide(cle, v)) {
            corrigees[cle] = derniereValide(historique, cle);
            anomalies.push({ cle, type: "incoherente", brute: v, corrigee: corrigees[cle] });
        }
    });

    // Doublon : un pouls qui vaut soudain ~2 fois la mesure précédente
    // (en 2 minutes de mission, un cœur ne double pas : chaque battement a été compté deux fois)
    const precedent = derniereValide(historique, "pouls");
    if (precedent && estValide("pouls", corrigees.pouls)) {
        const rapport = corrigees.pouls / precedent;
        if (rapport > 1.8 && rapport < 2.2) {
            anomalies.push({ cle: "pouls", type: "doublon", brute: corrigees.pouls, corrigee: Math.round(corrigees.pouls / 2) });
            corrigees.pouls = Math.round(corrigees.pouls / 2);
        }
    }
    return { valeurs: corrigees, anomalies };
}

/* ---------- 2. Les cas à rejouer ---------- */
// Chaque cas abîme une valeur de la dernière mesure
const CAS = {
    manquante: (v) => ({ ...v, tempCorps: null }),                          // la mesure n'est pas arrivée
    incoherente: (v) => ({ ...v, tempCorps: 44.8 }),                        // capteur chauffé au soleil
    doublon: (v) => ({ ...v, pouls: Math.round(v.pouls * 2) }),             // battements comptés deux fois
};

function valeursDe(historique) {
    const d = historique[historique.length - 1];
    return { tempCorps: d.tempCorps, pouls: d.pouls, tempAir: d.tempAir, tendance: +tendance(historique).toFixed(2) };
}

function rejouer(nomCas) {
    if (!detective.instantane) analyser();
    const h = detective.instantane;
    const initiales = valeursDe(h);
    const abimees = CAS[nomCas](initiales);

    // Sans contrôle : on calcule directement avec la donnée abîmée (une valeur manquante vaut 0 en JavaScript)
    const sansControle = calculerRisque(h, { ...abimees, tempCorps: abimees.tempCorps ?? 0 });
    // Avec le contrôle Fennec : on vérifie et corrige d'abord
    const controle = controlerEntrees(abimees, h);
    const avecControle = calculerRisque(h, controle.valeurs);
    const reference = calculerRisque(h, initiales);

    detective.cas = { nomCas, initiales, abimees, sansControle, avecControle, reference, anomalies: controle.anomalies };
    afficherCas();
}

/* ---------- 3. Affichage ---------- */
const fmt = (v, unite) => (v === null || v === undefined ? "—" : `${v} ${unite}`);
const pct = (r) => `${Math.round(r.probabilite * 100)} %`;

// Instantané : on fige le résultat pour l'étudier (le direct continue à côté)
function analyser() {
    detective.instantane = bracelet.historique.map((p) => ({ ...p }));
    afficherSources();
}

function afficherSources() {
    const h = detective.instantane;
    if (!h) return;
    const l = etat.langue;
    const r = calculerRisque(h);
    const dernier = h[h.length - 1];
    const debutTendance = h[Math.max(0, h.length - 15)];

    document.getElementById("dd-resultat").textContent =
        `${pct(r)} — ${t("risque_" + r.niveau)} (${t("label_heure_mission")} ${formatHeure(dernier.heure)})`;

    // Tableau des sources : valeur, origine, poids, contribution
    const origines = {
        tempCorps: `${t("dd_origine_bracelet")} ${formatHeure(dernier.heure)}`,
        pouls: `${t("dd_origine_bracelet")} ${formatHeure(dernier.heure)}`,
        tempAir: `${t("dd_origine_air")} ${formatHeure(dernier.heure)}`,
        tendance: `${t("dd_origine_tendance")} ${formatHeure(debutTendance.heure)} (${debutTendance.tempCorps} °C) → ${formatHeure(dernier.heure)} (${dernier.tempCorps} °C)`,
    };
    const corps = document.getElementById("dd-sources");
    corps.innerHTML = "";
    r.facteurs.forEach((f) => {
        const tr = document.createElement("tr");
        [f[l], `${f.valeur} ${f.unite}`, origines[f.id], `× ${f.poids}`, (f.contribution >= 0 ? "+" : "") + f.contribution.toFixed(2)]
            .forEach((texte) => { const td = document.createElement("td"); td.textContent = texte; tr.appendChild(td); });
        corps.appendChild(tr);
    });
    document.getElementById("dd-regle").textContent = t("dd_regle");
    document.getElementById("dd-zone-cas").hidden = false;
}

function afficherCas() {
    const c = detective.cas;
    if (!c) return;
    const l = etat.langue;
    const zone = document.getElementById("dd-comparaison");
    zone.hidden = false;
    document.getElementById("dd-cas-titre").textContent = t("dd_cas_" + c.nomCas);

    const nomMesure = (cle) => ia.modele.entrees.find((e) => e.id === cle)[l];
    const unite = (cle) => ia.modele.entrees.find((e) => e.id === cle).unite;
    const a = c.anomalies[0];
    document.getElementById("dd-anomalie").textContent = a
        ? `${t("dd_anomalie_" + a.type)} ${nomMesure(a.cle)}${deuxPoints()}${fmt(a.brute, unite(a.cle))} → ${fmt(a.corrigee, unite(a.cle))}`
        : t("dd_aucune_anomalie");

    const remplir = (id, r) => {
        const bloc = document.getElementById(id);
        bloc.dataset.niveau = NIVEAU_COULEUR[r.niveau];
        bloc.querySelector(".dd-pct").textContent = pct(r);
        bloc.querySelector(".dd-niv").textContent = t("risque_" + r.niveau);
    };
    remplir("dd-sans", c.sansControle);
    remplir("dd-avec", c.avecControle);
    document.getElementById("dd-reference").textContent =
        `${t("dd_reference")}${deuxPoints()}${pct(c.reference)} — ${t("risque_" + c.reference.niveau)}`;
    document.getElementById("dd-motif").value = "";
    document.getElementById("dd-confirmation").textContent = "";
}

function afficherDecisions() {
    const ul = document.getElementById("dd-journal");
    ul.innerHTML = "";
    if (!detective.decisions.length) {
        const li = document.createElement("li");
        li.textContent = t("dd_aucune_decision");
        ul.appendChild(li);
        return;
    }
    detective.decisions.forEach((d) => {
        const li = document.createElement("li");
        li.dataset.niveau = d.choix === "accepter" ? "normal" : "attention";
        li.textContent = `${d.date} — ${t("dd_cas_" + d.cas)} : ${d.sansControle} → ${d.avecControle} — ` +
            `${t("dd_choix_" + d.choix)}${d.motif ? " — « " + d.motif + " »" : ""}`;
        ul.appendChild(li);
    });
}

/* ---------- 4. Décision tracée ---------- */
function enregistrerDecision(choix) {
    const c = detective.cas;
    if (!c) return;
    const motif = document.getElementById("dd-motif").value.trim();
    if (!motif) {
        document.getElementById("dd-confirmation").textContent = t("dd_motif_obligatoire");
        document.getElementById("dd-motif").focus();
        return;
    }
    detective.decisions.unshift({
        date: new Date().toLocaleString(etat.langue === "fr" ? "fr-FR" : "en-GB"),
        heureMission: formatHeure(c.reference.heure),
        cas: c.nomCas,
        anomalie: c.anomalies[0] || null,
        sansControle: pct(c.sansControle),
        avecControle: pct(c.avecControle),
        choix,
        motif,
    });
    memoire.ecrire("decisions_detective", detective.decisions);
    document.getElementById("dd-confirmation").textContent = t("dd_enregistre");
    afficherDecisions();
}

/* ---------- 5. Démarrage ---------- */
function demarrerDetective() {
    document.getElementById("dd-analyser").addEventListener("click", analyser);
    document.querySelectorAll("[data-cas]").forEach((b) =>
        b.addEventListener("click", () => rejouer(b.dataset.cas)));
    document.getElementById("dd-accepter").addEventListener("click", () => enregistrerDecision("accepter"));
    document.getElementById("dd-verifier").addEventListener("click", () => enregistrerDecision("verifier"));
    document.getElementById("dd-effacer").addEventListener("click", () => {
        detective.decisions = [];
        memoire.ecrire("decisions_detective", []);
        afficherDecisions();
    });
    afficherDecisions();
    surChangementLangue(() => { afficherSources(); afficherCas(); afficherDecisions(); });
}
