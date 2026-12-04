# Communication — instructions pour Antigravity (personne B)

> Antigravity : lis aussi `AGENTS.md` (formats JSON, contraintes) et `CHOIX-ET-REGLES.md` (barèmes des défis).
> **Toujours faire `git pull` avant de commencer et avant chaque `git push`.**
> **Ne modifier que** `src/JSON/contenu/` et `rendus/`. Ne pas toucher au reste de `src/` (code de la personne A).
> Ne jamais inventer une source : si on ne trouve pas de source fiable, écrire `"source": "à vérifier"`.

---

## Tâche 1 — Corriger `src/JSON/contenu/identite.json` (urgent)
L'objet « drone » ne peut pas mesurer la température corporelle ni le pouls (5 pts/20 de Ctrl+Alt+Lab portent sur la pertinence de l'objet).
Remplacer **tout le fichier** par ce format (garder Fennec, compléter si besoin) :
```json
{
  "app": { "nom": "Fennec", "slogan_fr": "Jamais seul dans le désert", "slogan_en": "Never alone in the desert" },
  "objet": {
    "nom": "Bracelet Fennec",
    "description_fr": "Bracelet connecté porté par l'explorateur.",
    "description_en": "Smart wristband worn by the explorer.",
    "emplacement_fr": "Au poignet de l'explorateur",
    "emplacement_en": "On the explorer's wrist",
    "utilite_fr": "Surveiller en temps réel les signes de fatigue et prévenir les coups de chaleur lors d'un effort prolongé.",
    "utilite_en": "Monitor fatigue signs in real time and prevent heat stroke during prolonged effort.",
    "transmission": "Bluetooth Low Energy vers le téléphone, sans internet",
    "mesures": [
      { "id": "temperature_corporelle", "fr": "Température corporelle", "en": "Body temperature", "unite": "°C" },
      { "id": "pouls", "fr": "Fréquence cardiaque", "en": "Heart rate", "unite": "bpm" }
    ]
  }
}
```

## Tâche 2 — Corriger les sources de `src/JSON/contenu/seuils.json`
Vérification faite le 03/12 à 23h30 (chaque lien ouvert) :

| Clé | Lien actuel | Verdict | À faire |
|---|---|---|---|
| `temperature` | who.int … /climate-change-heat-and-health | ✅ existe (« Heat and health ») | Vérifier que la page justifie 42 / 48 °C, sinon garder le lien mais nuancer |
| `temperature_corporelle` | who.int/health-topics/heatwaves | 🟡 existe (« Heatwaves ») mais ne donne pas de seuils chiffrés | Chercher une source médicale sur l'hyperthermie / coup de chaleur (ex. page « Heat stroke » de l'Assurance Maladie / ameli.fr, Mayo Clinic, MSD Manuals) |
| `hygrometrie` | who.int/publications/i/item/9789241549950 | ❌ **mauvaise source** : c'est « Guidelines for drinking-water quality » (qualité de l'eau potable), rien sur l'humidité | Trouver une vraie source sur l'humidité de l'air / risque de déshydratation |
| `vent` | community.wmo.int/…/beaufort-scale | ❌ **page introuvable (erreur 404)** | Trouver une page existante sur l'échelle de Beaufort (ex. Météo-France, Met Office) |
| `pouls` | heart.org … /target-heart-rates | ✅ existe (American Heart Association) | OK |
| `eau` | who.int/publications/i/item/9789241549950 | ❌ **mauvaise source** : même document sur la qualité de l'eau potable, pas sur les besoins en eau | Trouver une source sur les besoins en eau en climat chaud / effort (ex. armée, CDC, ameli.fr) |
| `uv` | who.int … /radiation-the-ultraviolet-(uv)-index | ✅ existe (« The ultraviolet (UV) index ») | OK |

Méthode : **ouvrir chaque lien dans le navigateur**, vérifier que la page existe **et** qu'elle parle bien du seuil indiqué. Ne pas se contenter de la réponse d'une IA.

## Tâche 3 — Créer le dossier `rendus/` (un fichier par défi)
Chaque défi a son propre bouton « Déposer le rendu » sur nuitdelinfo.com. On a **une seule application**, et chaque rendu pointe vers **sa partie** de l'appli.
Créer ces fichiers (Markdown, honnêtes : ne décrire que ce qui marche vraiment, compléter au fil de la nuit) :

| Fichier | Lien à donner au jury | Contenu |
|---|---|---|
| `rendus/national.md` | URL de l'appli (accueil) | Présentation de Fennec, les 3 volets du sujet 2018 (cockpit, check-list, télé-assistance) |
| `rendus/ctrl-alt-lab.md` | URL + `#bracelet` | Identité du Bracelet Fennec, comment les données sont simulées (cycle, dérive, bruit), seuils, bouton « Simuler un dépassement » |
| `rendus/data-detective.md` | URL + `#detective` | Résultat choisi (risque coup de chaleur), sources, cas d'incohérence rejoué, décision tracée |
| `rendus/getlink.md` | URL + `#traversee` | Comment lancer le mode « Traversée sous la Manche », les 5 événements, le quiz familial |
| `rendus/frugal-ai.md` | URL + `#assistant` | Scénario d'usage, démo en ligne / hors ligne, environnement de test, temps de réponse, mémoire, taille |
| `rendus/drame.md` | Lien de l'image Docker + du dépôt | Taille de l'image, explication du Dockerfile |

**URL de l'application : https://biggerdude.github.io/nuit-info-2026/** (mise à jour automatique ~1 min après chaque push).

## Tâche 4 — Tests sur iPhone → **le site est en ligne : https://biggerdude.github.io/nuit-info-2026/**
Noter chaque problème dans `rendus/bugs.md` (page, ce qui se passe, ce qui était attendu) :
- [ ] Le site s'affiche correctement sur petit écran (iPhone 13 mini)
- [ ] Partager → « Sur l'écran d'accueil » : l'appli s'installe avec son icône
- [ ] Mode avion → l'appli s'ouvre toujours et les valeurs continuent de bouger
- [ ] Les alertes sont lisibles et compréhensibles en 2 secondes
- [ ] Bascule FR / EN : aucun texte oublié

---

## Questions / réponses
Pour poser une question à la personne A : l'écrire **en bas de ce fichier**, sous `## Message de A (00h25)
- Le site est en ligne, tu peux commencer les tests iPhone (tâche 4). Pour l'instant seuls l'en-tête, le menu, la bascule FR/EN et le hors ligne fonctionnent ; le contenu des sections arrive.
- `textes.json` : `app_sous_titre` affiche « Mode hors-ligne actif » même quand on est en ligne → mettre plutôt un texte neutre, ex. « Désert du Namib · Mission Seul dans le Namib » (FR) / « Namib Desert · Alone in the Namib mission » (EN). La pastille verte/rouge indique déjà l'état du réseau.

## Message de A (01h10) — le Bracelet Fennec est en ligne
Recharge 2 fois https://biggerdude.github.io/nuit-info-2026/ (la 1re fois le service worker télécharge la nouvelle version).

**À tester sur iPhone** (noter dans `rendus/bugs.md`) :
- [ ] Les valeurs bougent toutes les secondes, l'heure de mission avance
- [ ] Bouton **« Simuler un dépassement »** → bandeau rouge qui clignote, message « coup de chaleur » + « pouls critique », ligne ajoutée dans « Alertes actives »
- [ ] Après ~20 s, les valeurs redescendent toutes seules ; **« Réinitialiser »** remet tout à zéro
- [ ] Bascule **EN** : tout le bracelet passe en anglais (activité, statut, alertes, fiche de l'objet)
- [ ] Mode avion : le bracelet continue de tourner
- [ ] Les 2 cartes (température, pouls) tiennent dans la largeur de l'écran

**À modifier dans le contenu :**
1. `identite.json` → ajouter `"transmission_en": "Bluetooth Low Energy to the phone, no internet needed"` dans `objet` (la fiche affiche le français même en anglais).
2. ~~`textes.json` → `app_sous_titre`~~ ✅ corrigé par A (01h30).

**À rédiger : `rendus/ctrl-alt-lab.md`** (lien jury : https://biggerdude.github.io/nuit-info-2026/#bracelet). Ce qui est réellement fait, à expliquer avec tes mots :
- **Identité** : Bracelet Fennec, au poignet, mesure température corporelle + pouls, transmet en Bluetooth LE (fiche dépliable sous le bracelet).
- **Simulation crédible** (pas de hasard pur) : horloge accélérée (1 s réelle = 2 min de mission) ; température de l'air selon l'heure (≈12 °C la nuit, ≈42 °C vers 15 h) ; programme de la journée (nuit/sieste = repos, matin et fin d'après-midi = marche, montées de dune = effort intense) ; la température corporelle dépend de l'heure (rythme naturel), de l'effort et de la chaleur, et évolue **lentement** (inertie du corps) ; le pouls dépend de l'effort et de la température corporelle et réagit **vite** ; petit bruit de capteur.
- **Affichage en direct** : valeurs, barres colorées, courbes des 4 dernières heures avec lignes de seuil (orange = alerte, rouge = danger).
- **Réaction au seuil** : seuils de `seuils.json` (38,5 / 40 °C ; 130 / 160 bpm), statut normal / attention / danger, messages de `alertes.json`, bandeau qui clignote, **vibration** (Android), journal des alertes.
- **Bouton « Simuler un dépassement »** : coup de chaleur immédiat (40,4 °C, 165 bpm) pendant 20 s puis retour progressif.
- Ajouter 1 ou 2 **captures d'écran** (normal + dépassement).

## Message de A (01h55) — Check-lists et tâches en ligne
**À tester sur iPhone** (section « Check-list & Tâches ») :
- [ ] Choisir une sortie → la liste s'affiche, le verdict est **rouge** tant qu'un élément « Critique » n'est pas coché
- [ ] Cocher tous les critiques → verdict **vert « Départ autorisé »** ; la barre de progression avance
- [ ] Fermer l'appli puis la rouvrir → les cases cochées sont **conservées**
- [ ] Tâches : filtres (Quotidiennes, Hebdomadaires…), tâches dont l'heure de mission est passée marquées **« En retard »**, cochées = barrées
- [ ] Tout en **EN**

**Contenu** : relis `checklists.json` et `taches.json` (fautes, anglais, réalisme). Tu peux ajouter des items ou des tâches au même format, l'appli les affichera automatiquement.

**À rédiger : `rendus/national.md`** — décrire le volet « Check-list, planification, suivi » : verdict de départ basé sur les éléments critiques, tâches reliées à l'horloge de mission, mémorisation hors ligne.

## Message de A (02h20) — tâches pour la suite de la nuit
Le bouton « Simuler un dépassement » devient « Arrêter le dépassement » (vert) : le coup de chaleur dure jusqu'à l'arrêt, puis les valeurs redescendent doucement. À retester sur iPhone.

**Par ordre de priorité :**
1. **Tests iPhone** du bracelet + check-list (listes ci-dessus) → `rendus/bugs.md`.
2. **`rendus/ctrl-alt-lab.md`** : rédiger (tout est fait côté appli) + 2 captures (normal / dépassement).
3. **`rendus/national.md`** : présentation de Fennec, volets cockpit + check-list (télé-assistance à venir).
4. **Quiz (`quiz.json`)** : relire, vérifier qu'il y a 8–10 questions FR/EN justes — il servira au mode « Traversée sous la Manche » (Getlink).
5. **Scénario de démo** (dans `rendus/national.md`) : une histoire de 1 min pour le jury, ex. « 07h, l'explorateur prépare sa sortie demi-journée… la check-list refuse le départ… 15h, montée de dune, le bracelet alerte… ».
6. **Vérifier les sources** restantes de `seuils.json` (ouvrir chaque lien).
7. **Préparer le texte de présentation du dRAMe** (`rendus/drame.md`) : expliquer en 3 phrases pourquoi un site statique sans framework donne une image minuscule (A fera le Dockerfile).

## Message de A (02h30) — RENDUS : à lire avant de déposer quoi que ce soit
Chaque défi a sa page « Déposer le rendu » avec 3 champs : **Rendu** (texte), **Adresse** (1 URL), **Document** (1 fichier, 10 Mo max) — et parfois un **« Mode de restitution »** imposé (ex. Getlink : URL + lien GitHub + présentation **dans le README** des choix d'ergonomie, d'accessibilité et du mode dégradé).

~~**Tâche immédiate (5 min)** : ouvre les 6 pages « Déposer le rendu » et **recopie mot pour mot le « Mode de restitution »** de chacune ci-dessous (écrire « aucun » s'il n'y en a pas).~~ ✅ fait par A (leader) à partir de ses captures. Ne dépose rien : **seul A (leader) a le bouton « Déposer le rendu »**.

| Défi | Mode de restitution (recopié) |
|---|---|
| Défi national | aucun (champ libre) |
| Ctrl+Alt+Lab | Lien direct vers la page de l'objet **intégrée au site** + **2 à 3 phrases** : ce qu'est l'objet, ce qu'il mesure, quel seuil déclenche quelle réaction. Non évalués : objet hors sujet, données figées, page isolée, pas de bouton « Simuler un dépassement ». |
| Data Detective | Lien de l'appli + **lien du code source**. Indiquer **où trouver le contrôle et comment rejouer le cas**. Joindre une **démo de 90 s max OU 3 captures légendées** (le résultat, l'incohérence, la décision enregistrée). |
| Getlink | URL du site réalisé pendant la Nuit de l'Info, lien vers le dépôt GitHub et courte présentation, dans le README, des choix d'ergonomie, d'accessibilité et de gestion du mode dégradé. |
| Frugal AI | 1) **Dépôt GitHub** avec README : présentation, installation/exécution, dépendances, **comment tester hors connexion**. 2) **Vidéo de 3 min max** : problème, solution, intégration à l'appli nationale, démo **connecté ET hors connexion**. 3) **Fiche technique 2 pages max** (PDF ou Markdown) : architecture, technos/modèles, justification frugale, résultats des tests et mesures, limites et perspectives. Lien de démo en ligne facultatif. |
| dRAMe | **Envoyer par e-mail à ndi@axithem.fr** les liens (image Docker publiée + dépôt). |

**Règles pour les fichiers `rendus/*.md`** (ce sont des **brouillons** à copier dans le formulaire) :
- Court (10–20 lignes), phrases et tirets simples (le champ « Rendu » n'affiche sans doute pas les tableaux Markdown).
- **Honnête** : ne décrire que ce qui marche vraiment dans l'appli. ⚠️ `getlink.md`, `frugal-ai.md`, `data-detective.md` décrivent des fonctions **pas encore codées** → ne pas déposer en l'état, attendre mon message « terminé ».
- Document optionnel : ouvrir le `.md` sur GitHub → Ctrl+P → Enregistrer en PDF.
- **Ordre de dépôt** : Ctrl+Alt+Lab (fini) dès que son rendu est prêt ; les autres quand je dis « terminé » ; viser une 1re version de tout vers **6h–6h30**. Note si le site permet de **modifier** un rendu déjà envoyé.
- Liens : site `https://biggerdude.github.io/nuit-info-2026/` (+ `#bracelet`, `#detective`, `#traversee`, `#assistant`), dépôt `https://github.com/biggerdude/nuit-info-2026`.

## Message de A (02h45) — Assistant IA en ligne (Frugal AI : partie appli terminée)
Section « Assistant IA » : https://biggerdude.github.io/nuit-info-2026/#assistant

**À tester sur iPhone** : le % de risque bouge avec le bracelet ; « Simuler un dépassement » → risque élevé ; « Pourquoi ce résultat ? » affiche les facteurs ; poser des questions (« que faire si j'ai très soif ? », « tempête de sable », « quel est mon risque ? », une question hors sujet → doit répondre « je ne sais pas ») ; **tout refaire en mode avion** ; noter la ligne de mesures en bas (temps de calcul en µs, taille du modèle).

**Contenu** : l'assistant cherche ses réponses dans `quiz.json` (explications) et `alertes.json`. Plus tu ajoutes de questions/explications utiles au quiz (FR + EN), plus il saura répondre. 

**Pour `rendus/frugal-ai.md`** (faits réels) :
- Modèle : régression logistique, 4 entrées (température corporelle, pouls, température de l'air, tendance de la température sur 30 min), fichier `src/JSON/modele-risque.json` ≈ 1,1 Ko ; calcul = quelques multiplications, aucune bibliothèque, aucun LLM, aucun serveur.
- Sortie : probabilité de coup de chaleur dans les 30 min, niveau faible / **incertain** / élevé. « Incertain » si la probabilité est entre 35 et 65 % ou si les données sont douteuses (pas assez de mesures, capteur de pouls figé) → on ne fait pas semblant de savoir.
- Explicable : « Pourquoi ce résultat ? » montre la contribution de chaque facteur.
- Assistant : recherche par mots-clés rares (principe TF-IDF) dans les contenus de l'appli, réponse **avec sa source**, avoue « je ne sais pas » si rien ne correspond. FR + EN.
- Hors ligne : PWA + service worker → tout fonctionne en mode avion (démo à filmer / capturer).
- Mesures : temps moyen de calcul (sur 1000 calculs) et taille du modèle affichés dans l'appli ; à relever sur ton iPhone et mon Redmi pour la doc (+ modèle de téléphone).
- Limites honnêtes : poids calibrés à la main sur des seuils médicaux, pas entraînés sur de vraies données de patients.

## Message de A (03h10) — conséquences des modes de restitution : tes nouvelles tâches
Seul A peut déposer : **toi tu prépares, A copie-colle**. Le site officiel reste **https://biggerdude.github.io/nuit-info-2026/** (copie sur l'intranet IUT seulement en secours, si elle est accessible en 4G hors IUT **et** en https).

**Priorités pour toi (B) :**
1. **Ctrl+Alt+Lab** → réécris `rendus/ctrl-alt-lab.md` en **2 à 3 phrases seulement** (objet, mesures, seuils → réaction : 38,5 °C / 130 bpm = vigilance orange ; 40 °C / 160 bpm = alerte rouge qui clignote + vibration + journal). Lien : `https://biggerdude.github.io/nuit-info-2026/#bracelet`. → **déposable tout de suite**.
2. **Frugal AI — vidéo de 3 min max** (la plus grosse tâche) : enregistrement d'écran de l'iPhone (Centre de contrôle → bouton ⏺). Plan : 30 s problème (explorateur sans réseau, coup de chaleur) → 60 s solution (risque %, « Pourquoi ? », assistant avec source) → 30 s intégration (le risque suit le bracelet, « Simuler un dépassement ») → 60 s **démo en ligne puis en mode avion** (montrer la pastille rouge « Hors ligne » et que tout marche). Mettre la vidéo sur YouTube **non répertoriée** (ou Google Drive en lien public) → on mettra le lien dans le rendu (le champ Document est limité à 10 Mo, 1 fichier).
3. **Frugal AI — fiche technique 2 pages max** : `rendus/frugal-ai.md`, à partir de `COMMENT-MARCHE-L-IA.md` (architecture : PWA + service worker + ia.js + modele-risque.json ; technos : HTML/CSS/JS pur, régression logistique, recherche TF-IDF ; justification frugale ; **mesures relevées sur ton iPhone et le Redmi** ; limites : poids réglés à la main, pas de vraies données patients, assistant limité au contenu de l'appli). Export PDF → ce sera le fichier joint.
4. **Data Detective** (quand A dit « terminé ») : **3 captures légendées** (le résultat, l'incohérence rejouée, la décision enregistrée) → un seul PDF.
5. **Getlink** (quand A dit « terminé ») : A écrira la section README demandée ; toi tu testes le mode Traversée.

A s'occupe : README (installation, dépendances, test hors ligne, section Getlink), Data Detective, Docker + e-mail dRAMe, mode Traversée.

## Questions de B`, puis `git pull` → commit → push.

### Question de B (23h) : comment l'objet met à jour ses valeurs sans internet ? Bluetooth avec un Arduino ?
**Réponse :** dans la vraie vie, oui : le bracelet parlerait au téléphone en **Bluetooth Low Energy**, qui **n'a pas besoin d'internet** (liaison directe entre deux appareils proches). Internet / satellite ne servirait qu'à envoyer un résumé au QG.
Pour la Nuit, **pas de vrai Arduino** : le défi dit « aucun matériel nécessaire » ; le JavaScript **fabrique** les mesures dans le navigateur (jumeau numérique), donc ça marche en mode avion. Web Bluetooth ne fonctionne d'ailleurs **pas sur iPhone**.

## Questions de B
