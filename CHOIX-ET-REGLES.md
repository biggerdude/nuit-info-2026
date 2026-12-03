# Nuit de l'Info 2026 — Nos choix et les règles à respecter

> Équipe **« seul contre tous »** — 2 membres — Hub : **Montpellier** (IUT Montpellier-Sète)
> Nuit : **jeudi 3 décembre 2026, 16h39 → vendredi 4 décembre 2026, 08h01**
> Sources : <https://www.nuitdelinfo.com> (accueil, page du défi national, pages des défis), relevé le 03/12/2026.

---

## 1. Nos choix

### Sujet national : Sujet 2018 — « L'assistance numérique d'un explorateur en conditions extrêmes »

Application d'assistance numérique **web et multi-plateforme**, centrée sur l'explorateur (mission « Seul dans le Namib »), en 3 volets :

| Volet | Ce qu'on doit fournir |
|---|---|
| **Cockpit numérique portable** | Tableau de bord type smartphone : position, itinéraire, météo temps réel et prévisionnelle, environnement (température, hygrométrie, vent), alertes (orage, serpent, coup de chaleur…) |
| **Check-list, planification, suivi** | Protocoles médicaux et techniques, tâches ponctuelles et répétitives (bilans de santé, entretien panneaux solaires / éoliennes / robots, systèmes de survie) ; check-list du paquetage de sortie adaptée à la durée et la difficulté (eau, vivres, batteries chargées, connectique…), vérifications rapides et automatiques |
| **Télé-assistance vie** | Vérifier automatiquement (minimum d'intervention humaine) la vigilance et l'activité de l'explorateur via le téléphone, et remonter les infos au QG central |

Contraintes transverses du sujet : **ergonomie, simplicité, utilisable en état de fatigue extrême**, système d'alertes clair, visuel pertinent.

### Nos 5 défis partenaires (maximum autorisé : 5)

| # | Défi | Partenaire | Équipes inscrites* | Lot |
|---|---|---|---|---|
| 1 | Ctrl+Alt+Lab : donnez vie à un objet connecté imaginaire | myDiL – EPSI Lille | ~34–41 | Illicado 25/20/15 € par membre + trophée 3D + médailles |
| 2 | Frugal AI Challenge 2026 | FST – Univ. Nouakchott | ~24–27 | Prix d'excellence, attestations |
| 3 | Data Detective : peut-on faire confiance à ce résultat ? | BGH Experts & Conseils | ~52–55 | 300 € chèques-cadeaux |
| 4 | Défi Getlink Eurotunnel : Mission sous la Manche | Getlink – Eurotunnel | ~37–38 | Goodies + entretien de stage prioritaire (1er) |
| 5 | Le dRAMe de la pénurie | DO IT Montpellier (notre hub !) | ~20–24 | 50 € chèque cadeau |

\* Compteurs du site au 03/12 en soirée, ils évoluent.

**Pourquoi ces choix :** tous reposent sur **la même base** — une **PWA légère, hors connexion, avec capteurs simulés et une IA frugale** — donc un seul développement sert le sujet et les 5 défis.

**Priorités** (on n'est que 2) : Sujet > Ctrl+Alt+Lab > Frugal AI > Data Detective > dRAMe > Getlink.

---

## 2. Règles générales du concours

1. **Horaires** : début jeudi 16h39, **développements figés vendredi 08h01**. Rien de ce qui est fait après ne compte.
2. **Choix du sujet obligatoire** : chaque équipe choisit **un seul** des 3 sujets, **sur la page de son équipe**, **avant de déposer son rendu** du défi national. ⚠️ À faire : sélectionner **Sujet 2018**.
3. **Défis** : **5 maximum**, à cibler **avant une heure impartie** (heure annoncée par l'organisation — à vérifier sur le site/Discord). Un défi **ne remplace pas** le sujet : c'est un aspect « orthogonal » ajouté au projet principal.
4. **Forme du rendu** : le projet doit **obligatoirement être un site / une application web**, **visité par le jury**. Il doit être **déposé sur le site pérenne** (dépôt de rendu sur nuitdelinfo.com) et **accessible en ligne** ; si des outils spécifiques sont utilisés, ils doivent aussi être accessibles à distance.
5. **Chaque défi a ses propres modalités** (type de rendu, documents à fournir, logiciels…) : il faut respecter les spécificités de chacun (voir section 3).
6. **Outils** : choix libre des technologies de développement et de communication (dans la limite des outils autorisés).
7. **Jurys** : un jury par défi + jury du sujet national. Délibération le vendredi matin ; **résultats publiés sous une semaine** à partir du vendredi midi.
8. **Lots** : renseigner correctement les **coordonnées de l'équipe** (nom, e-mail, adresse) sur la plateforme pour recevoir les récompenses.
9. **Visuels Nuit de l'Info** : licence CC BY-NC-ND 4.0 — utilisables sans modification, pas d'usage commercial.

---

## 3. Règles spécifiques à chaque défi choisi

### 3.1 Ctrl+Alt+Lab (myDiL Lille) — notation sur 20
Imaginer **l'objet connecté qui manque au sujet** et le faire vivre dans le site comme **jumeau numérique** (aucun matériel requis).

L'objet doit :
- [ ] Avoir une **identité** : nom, ce qu'il mesure, où il est installé, pourquoi il est utile au sujet
- [ ] Produire des **données simulées crédibles** qui évoluent dans le temps (variation progressive, bruit, pics, cycles…) — ⚠️ *des nombres aléatoires qui sautent dans tous les sens ne suffisent pas*
- [ ] **Afficher en direct** (mise à jour automatique : jauge, courbe, tableau de bord)
- [ ] **Réagir au dépassement de seuil** (alerte, changement visuel, message, action auto)
- [ ] Avoir un bouton **« Simuler un dépassement »** sur sa page

Barème : pertinence 5 · crédibilité simulation 4 · affichage direct 4 · réaction au seuil 4 · originalité/finition 3.
Contrainte : réservé aux sites en France (✔ Montpellier). Lots envoyés à l'e-mail d'inscription de chaque membre.

### 3.2 Frugal AI Challenge 2026 (Univ. Nouakchott) — notation sur 100
Intégrer à l'appli un **assistant intelligent léger**, utile, accessible, fonctionnant avec peu de ressources et une connexion faible/absente.

Exigences minimales :
- [ ] Prototype fonctionnel (app web de préférence)
- [ ] Fonctionnalité intelligente répondant à un besoin concret
- [ ] Approche **frugale** (calcul, mémoire, réseau limités) — un LLM **n'est pas obligatoire**
- [ ] Fonctionnement **au moins partiel hors connexion, démontré**
- [ ] Interface simple, ergonomique, accessible
- [ ] **Documentation** pour reproduire et tester
- [ ] Gestion responsable des **données personnelles** et des **réponses incertaines**

Démonstration attendue : un **scénario d'usage concret**, une **démo en ligne** et une **démo hors ligne** ; indiquer l'environnement de test, les ressources, et si possible **temps de réponse, mémoire, taille des composants**.

Barème : intégration 25 · frugalité 20 · hors ligne 20 · accessibilité 15 · innovation 10 · doc/reproductibilité 10.
Bonus : multilingue (FR/EN/arabe…), vocal/accessibilité, **100 % hors ligne**, optimisé petits appareils, sources vérifiables, **mesure comparative de consommation**.

### 3.3 Data Detective (BGH)
Choisir **un résultat** affiché par l'appli et prouver qu'on peut s'y fier.

Depuis ce résultat, l'utilisateur doit pouvoir :
- [ ] Consulter les **données sources** ou la **règle de calcul**
- [ ] **Rejouer un cas d'incohérence** (donnée manquante, incohérente ou en double) et **comparer** résultat initial vs résultat corrigé
- [ ] **Accepter la correction** ou **laisser l'anomalie à vérifier** — son **choix et son motif restent consultables** (traçabilité)

Un seul résultat + un seul contrôle suffisent. Technos libres, IA facultative.
Critères : intégration au projet, clarté de la preuve, justesse de l'effet, décision utilisateur et traçabilité.

### 3.4 Getlink Eurotunnel — Mission sous la Manche
Ajouter un mode **« Traversée sous la Manche »** (~35 min de trajet, connexion instable) : l'appli doit rester utilisable **connexion coupée ou très dégradée**.

Événements à gérer :
- [ ] 🌊 Remous → l'écran **tremble** légèrement
- [ ] 🌑 Tunnel → **mode sombre**
- [ ] 🇬🇧 Contrôle britannique → interface **en anglais**
- [ ] 🇫🇷 Retour côté français → retour **en français**
- [ ] 🎲 Pause en famille → **activité hors connexion** (quiz, mini-jeu, chasse au trésor, défi bilingue)

Attendus : fonctions essentielles maintenues, **messages clairs** sur les changements d'état, usage **familial**, bilingue FR/EN si possible, intégration cohérente au sujet.
Critères : originalité/ludique, qualité du hors ligne, intérêt familial, clarté des messages, rapidité de compréhension, intégration.

### 3.5 Le dRAMe de la pénurie (DO IT Montpellier)
**Produire l'image Docker de notre projet la plus petite possible.**
- [ ] L'image **contient le projet** (pas d'image vide)
- [ ] Taille mesurée **en local, sur disque**
- [ ] Les essais se font **sans Internet** → l'image doit fonctionner **sans rien télécharger** au lancement (pas de `curl`)
- [ ] **Livrables** : l'image publiée sur un **registre public** (ex. Docker Hub / GHCR) + le **lien du dépôt** pour vérifier le `Dockerfile`

---

## 4. Ce qu'on en déduit pour l'architecture

- **PWA en HTML/CSS/JS sans framework** : légère (dRAMe, Frugal), hors ligne via Service Worker (Frugal, Getlink, sujet).
- **Capteurs simulés réalistes** (température, hygrométrie, vent, pouls…) avec dérive + bruit + cycles jour/nuit → Ctrl+Alt+Lab + cockpit du sujet.
- **IA frugale locale** : modèle de risque (coup de chaleur, déshydratation, fatigue) en JS + poids JSON de quelques Ko, **aucun LLM**.
- **Data Detective** sur le résultat « Risque de coup de chaleur » : sources visibles, simulation capteur en double / en panne, décision tracée.
- **i18n FR/EN** + **mode sombre** + **mode Traversée** → Getlink (et bonus multilingue Frugal).
- **Dockerfile** minimal servant les fichiers statiques sans dépendance réseau → dRAMe.
- **Hébergement en ligne** obligatoire (jury) : GitHub Pages ou équivalent.
- **Données** : tout reste en local (localStorage), pas de compte, pas de traqueur → simple à justifier (Frugal : données personnelles).

## 5. Checklist de fin de nuit (avant 08h01)

- [ ] Sujet **2018** sélectionné sur la page de l'équipe
- [ ] Défis ciblés avant l'heure limite
- [ ] Site **en ligne** et accessible au jury
- [ ] Rendu **déposé sur nuitdelinfo.com** (défi national + chaque défi selon ses modalités)
- [ ] Image Docker publiée + lien du repo (dRAMe)
- [ ] Doc de reproduction + mesures (Frugal AI)
- [ ] Coordonnées d'équipe à jour pour les lots
