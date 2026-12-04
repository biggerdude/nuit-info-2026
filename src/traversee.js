/* ============================================================
   Mode « Traversée sous la Manche » (défi Getlink Eurotunnel)
   ------------------------------------------------------------
   Une traversée de 35 min, accélérée (1 s réelle = 1 min de trajet).
   Pendant le trajet, la connexion est COUPÉE (simulée) : l'appli
   continue de fonctionner, les rapports au QG attendent dans leur
   file et partent à l'arrivée. 5 événements, avec un message clair :
     🌊 remous → l'écran tremble        🌑 tunnel → mode sombre
     🇬🇧 contrôle britannique → anglais   🇫🇷 retour côté français → français
     🎲 pause en famille → quiz hors ligne (bilingue)
   Chaque événement peut aussi être déclenché à la main.
   ============================================================ */

const DUREE_TRAVERSEE = 35;     // minutes de trajet (= secondes réelles)

// Programme de la traversée : minute → événement
const PROGRAMME = [
    { minute: 2, evenement: "remous" },
    { minute: 5, evenement: "tunnel" },
    { minute: 10, evenement: "controle" },
    { minute: 15, evenement: "famille" },
    { minute: 30, evenement: "sortie_tunnel" },
    { minute: 33, evenement: "france" },
];

const traversee = {
    enCours: false,
    minute: 0,
    minuterie: null,
    journal: [],
    quiz: { index: 0, score: 0, repondu: false, actif: false },
};

/* ---------- Mode sombre (utilisable aussi hors traversée) ---------- */
function mettreSombre(oui) {
    document.documentElement.classList.toggle("sombre", oui);
    localStorage.setItem("sombre", oui ? "1" : "0");
    const b = document.getElementById("bouton-sombre");
    b.textContent = oui ? "☀️" : "🌙";
    b.setAttribute("aria-pressed", oui);
}

/* ---------- Coupure de réseau simulée ---------- */
function couperReseau(oui) {
    etat.coupureSimulee = oui;          // lu par enLigne() dans app.js
    afficherReseau();
    if (!oui && typeof viderFileAttente === "function") viderFileAttente();   // le réseau revient : envoi
    else if (typeof afficherRapports === "function") afficherRapports();
}

/* ---------- Les événements ---------- */
function annoncer(cle) {
    const bandeau = document.getElementById("tr-message");
    bandeau.textContent = t("tr_msg_" + cle);
    bandeau.hidden = false;
    traversee.journal.unshift(`${String(traversee.minute).padStart(2, "0")} min — ${t("tr_msg_" + cle)}`);
    afficherJournalTraversee();
}

const EVENEMENTS = {
    remous() {
        document.body.classList.remove("remous");
        void document.body.offsetWidth;                 // relance l'animation
        document.body.classList.add("remous");
        setTimeout(() => document.body.classList.remove("remous"), 1600);
        if (navigator.vibrate) navigator.vibrate([100, 60, 100, 60, 100]);
        annoncer("remous");
    },
    tunnel() { mettreSombre(true); annoncer("tunnel"); },
    sortie_tunnel() { mettreSombre(false); annoncer("sortie_tunnel"); },
    controle() { changerLangue("en"); annoncer("controle"); },
    france() { changerLangue("fr"); annoncer("france"); },
    famille() { annoncer("famille"); ouvrirQuiz(); },
};

/* ---------- Déroulement automatique ---------- */
function embarquer() {
    if (traversee.enCours) return arreterTraversee();
    traversee.enCours = true;
    traversee.minute = 0;
    traversee.journal = [];
    couperReseau(true);
    annoncer("depart");
    majTraversee();
    traversee.minuterie = setInterval(() => {
        traversee.minute++;
        PROGRAMME.filter((p) => p.minute === traversee.minute).forEach((p) => EVENEMENTS[p.evenement]());
        if (traversee.minute >= DUREE_TRAVERSEE) arriver();
        majTraversee();
    }, 1000);
}

function arriver() {
    clearInterval(traversee.minuterie);
    traversee.enCours = false;
    mettreSombre(false);
    if (etat.langue !== "fr") changerLangue("fr");
    couperReseau(false);
    annoncer("arrivee");
    majTraversee();
}

function arreterTraversee() {
    clearInterval(traversee.minuterie);
    traversee.enCours = false;
    mettreSombre(false);
    if (etat.langue !== "fr") changerLangue("fr");
    couperReseau(false);
    annoncer("interrompue");
    majTraversee();
}

function majTraversee() {
    const pct = (traversee.minute / DUREE_TRAVERSEE) * 100;
    document.getElementById("tr-barre").style.width = pct + "%";
    document.getElementById("tr-train").style.left = `calc(${pct}% - 14px)`;
    document.getElementById("tr-temps").textContent = traversee.enCours
        ? `${traversee.minute} / ${DUREE_TRAVERSEE} min`
        : t("tr_a_quai");
    const b = document.getElementById("tr-embarquer");
    b.textContent = t(traversee.enCours ? "tr_btn_arreter" : "tr_btn_embarquer");
    b.setAttribute("aria-pressed", traversee.enCours);
}

function afficherJournalTraversee() {
    const ul = document.getElementById("tr-journal");
    ul.innerHTML = "";
    traversee.journal.slice(0, 8).forEach((ligne) => {
        const li = document.createElement("li");
        li.textContent = ligne;
        ul.appendChild(li);
    });
}

/* ---------- Quiz « pause en famille » (hors ligne, bilingue) ---------- */
function ouvrirQuiz() {
    traversee.quiz = { index: 0, score: 0, repondu: false, actif: true };
    document.getElementById("tr-quiz").hidden = false;
    afficherQuestion();
    document.getElementById("tr-quiz").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function afficherQuestion() {
    const q = traversee.quiz, l = etat.langue;
    const questions = contenu.quiz || [];
    const zoneChoix = document.getElementById("tr-choix");
    const retour = document.getElementById("tr-retour");
    zoneChoix.innerHTML = "";
    retour.textContent = "";
    document.getElementById("tr-suivant").hidden = true;
    document.getElementById("tr-score").textContent = `${t("quiz_score")}${deuxPoints()}${q.score} / ${questions.length}`;

    if (q.index >= questions.length) {          // fin du quiz
        document.getElementById("tr-question").textContent = `🏁 ${t("tr_quiz_fini")} ${q.score} / ${questions.length}`;
        const b = document.createElement("button");
        b.type = "button"; b.className = "bouton"; b.textContent = t("btn_recommencer_quiz");
        b.addEventListener("click", ouvrirQuiz);
        zoneChoix.appendChild(b);
        return;
    }
    const question = questions[q.index];
    document.getElementById("tr-question").textContent = `${q.index + 1}. ${question["question_" + l]}`;
    question["choix_" + l].forEach((texte, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "bouton-choix";
        b.textContent = texte;
        b.addEventListener("click", () => repondre_quiz(i, b));
        zoneChoix.appendChild(b);
    });
}

function repondre_quiz(i, bouton) {
    const q = traversee.quiz;
    if (q.repondu) return;
    q.repondu = true;
    const question = contenu.quiz[q.index], l = etat.langue;
    const juste = i === question.bonne;
    if (juste) q.score++;
    bouton.dataset.niveau = juste ? "normal" : "danger";
    bouton.classList.add("repondu");
    document.querySelectorAll("#tr-choix .bouton-choix")[question.bonne].dataset.niveau = "normal";
    document.getElementById("tr-retour").textContent =
        `${juste ? "✔ " + t("quiz_bonne_reponse") : "✖ " + t("quiz_mauvaise_reponse")} ${question["explication_" + l]}`;
    document.getElementById("tr-score").textContent = `${t("quiz_score")}${deuxPoints()}${q.score} / ${contenu.quiz.length}`;
    document.getElementById("tr-suivant").hidden = false;
}

/* ---------- Démarrage ---------- */
function demarrerTraversee() {
    mettreSombre(localStorage.getItem("sombre") === "1");
    document.getElementById("bouton-sombre").addEventListener("click", () =>
        mettreSombre(!document.documentElement.classList.contains("sombre")));
    document.getElementById("tr-embarquer").addEventListener("click", embarquer);
    document.querySelectorAll("[data-evenement]").forEach((b) =>
        b.addEventListener("click", () => EVENEMENTS[b.dataset.evenement]()));
    document.getElementById("tr-suivant").addEventListener("click", () => {
        traversee.quiz.index++;
        traversee.quiz.repondu = false;
        afficherQuestion();
    });
    majTraversee();
    surChangementLangue(() => {
        majTraversee();
        if (traversee.quiz.actif && !traversee.quiz.repondu) afficherQuestion();
    });
}
