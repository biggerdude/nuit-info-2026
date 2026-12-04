# 🦊 Fennec — l'assistant de l'explorateur en conditions extrêmes

Projet de l'équipe **« seul contre tous »** (IUT Montpellier-Sète) pour la **Nuit de l'Info 2026**.
**Sujet 2018 : l'assistance numérique d'un explorateur en conditions extrêmes** (mission « Seul dans le Namib »).

| | |
|---|---|
| 🌐 **Application en ligne** | https://webinfo.iutmontp.univ-montp2.fr/~eladarissia/fennec/ |
| 🌐 Lien de secours | https://biggerdude.github.io/nuit-info-2026/ |
| 📦 Code source | https://github.com/biggerdude/nuit-info-2026 (dossier [`src/`](src)) |
| 🧠 Comment marche l'IA | [COMMENT-MARCHE-L-IA.md](COMMENT-MARCHE-L-IA.md) |

---

## Le projet
Un explorateur passe 121 jours seul dans le désert du Namib, **sans réseau**, épuisé par la chaleur. **Fennec** est une application web mobile (PWA) qui l'assiste **entièrement hors connexion** :

| Partie | Où dans l'appli | Ce qu'elle fait |
|---|---|---|
| **Cockpit + Bracelet Fennec** | `#cockpit` / `#bracelet` | Objet connecté simulé (jumeau numérique) : température corporelle et pouls en direct, courbes, seuils, alertes, vibration, bouton « Simuler un dépassement » |
| **Check-list & tâches** | `#checklist` | Paquetage selon la sortie, verdict « Départ autorisé » si tout le matériel critique est coché ; tâches de maintenance « En retard » selon l'horloge de mission |
| **Assistant IA hors ligne** | `#assistant` | Risque de coup de chaleur (régression logistique, 1 Ko), explication, gestion de l'incertitude ; questions/réponses avec sources |
| **Data Detective** | `#detective` (menu « Vérifier ») | Sources du risque, 3 incohérences rejouables (manquante, impossible, doublon), décision tracée |
| **Télé-assistance vie** | `#assistance` | Test de vigilance, « Tout va bien ? » automatique, rapports au QG en file d'attente hors ligne |
| **Mode Traversée sous la Manche** | `#traversee` | Trajet de 35 min sans connexion, 5 événements, quiz familial bilingue hors ligne |

Défis relevés : Ctrl+Alt+Lab · Frugal AI Challenge · Data Detective · Getlink « Mission sous la Manche » · Le dRAMe de la pénurie.

---

## Installation et exécution

### Dépendances
**Aucune.** HTML, CSS et JavaScript pur : pas de framework, pas de npm, pas de CDN, pas de serveur applicatif, pas de base de données, pas d'API externe, pas de LLM.

### Option 1 — rien à installer
Ouvrir https://webinfo.iutmontp.univ-montp2.fr/~eladarissia/fennec/ dans un navigateur récent (Chrome, Safari, Firefox, Edge), sur ordinateur ou téléphone.
Pour l'installer comme une application :
- **Android (Chrome)** : menu ⋮ → « Installer l'application » ;
- **iPhone (Safari)** : bouton Partager → « Sur l'écran d'accueil ».

### Option 2 — en local
```bash
git clone https://github.com/biggerdude/nuit-info-2026.git
cd nuit-info-2026/src
python3 -m http.server 8000        # n'importe quel serveur de fichiers statiques convient
```
Puis ouvrir http://localhost:8000.
⚠️ Ouvrir `index.html` en double-cliquant (`file://`) ne suffit pas : le navigateur bloque alors le chargement des fichiers JSON et le service worker. Le service worker fonctionne en `https://` ou sur `localhost`.

### Option 3 — Docker
```bash
docker run --rm -p 8080:8080 ghcr.io/biggerdude/fennec:latest
```
Puis ouvrir http://localhost:8080 (détails dans la section « Docker » plus bas).

---

## Docker (défi « Le dRAMe de la pénurie »)
Image publiée : **`ghcr.io/biggerdude/fennec:latest`** — environ **190 Ko sur disque** (44 Ko compressée).
```bash
docker pull ghcr.io/biggerdude/fennec:latest
docker run --rm -p 8080:8080 ghcr.io/biggerdude/fennec:latest
# puis ouvrir http://localhost:8080
```
Pour la reconstruire : `docker build -t fennec .` à la racine du dépôt.

Comment elle est si petite ([`Dockerfile`](Dockerfile)) :
- **image de départ vide** (`FROM scratch`) : pas de système d'exploitation, pas de shell ;
- **notre propre mini serveur web en C** ([`docker/serveur.c`](docker/serveur.c), ~100 lignes : GET/HEAD, types MIME, 404), compilé en statique avec `-Os` et `strip` : **17,5 Ko** ;
- le site est **100 % statique** (HTML/CSS/JS, aucun framework) et **minifié pendant la construction** ([`docker/minifier.mjs`](docker/minifier.mjs), esbuild) : ~110 Ko — le code lisible et commenté reste dans `src/` ;
- seulement **2 couches** (serveur + site), aucun fichier système ;
- **aucun téléchargement au lancement** : l'image fonctionne sans Internet ;
- le serveur tourne avec un utilisateur non privilégié.

Construction, test et publication automatiques : [`.github/workflows/docker.yml`](.github/workflows/docker.yml).

## Tester le fonctionnement hors connexion
1. Ouvrir l'application **une fois avec internet** et **recharger la page** : le service worker ([`src/sw.js`](src/sw.js)) met toute l'application en cache (≈ 136 Ko).
2. Couper le réseau : **mode avion** sur téléphone, ou outils de développement (F12) → onglet *Network / Réseau* → « Offline » sur ordinateur.
3. Recharger la page. L'application s'affiche toujours, la pastille en haut passe à **« ● Hors ligne »** (rouge) et **tout fonctionne** :
   - le bracelet continue sa simulation ;
   - l'assistant IA calcule le risque et répond aux questions ;
   - la check-list et le journal des décisions sont mémorisés (localStorage) ;
   - les rapports au QG s'accumulent **en file d'attente** (⏳) puis passent à « transmis » (✔) au retour du réseau.

---

## Architecture
```
src/
├── index.html          structure de la page (une seule page, sections ancrées)
├── style.css           apparence, variables de couleur (mode sombre), gros boutons
├── app.js              démarrage, chargement des JSON, traduction FR/EN, état du réseau
├── bracelet.js         jumeau numérique du Bracelet Fennec (simulation + alertes)
├── checklist.js        check-lists de sortie et tâches de maintenance
├── ia.js               IA frugale : modèle de risque + assistant questions/réponses
├── detective.js        contrôle des données (Data Detective)
├── teleassistance.js   vigilance, « Tout va bien ? », rapports au QG
├── sw.js               service worker : cache hors ligne
├── manifest.json       carte d'identité de la PWA (nom, icônes, couleurs)
├── img/                icônes
└── JSON/
    ├── modele-risque.json   poids du modèle d'IA (≈ 1 Ko)
    └── contenu/             textes FR/EN, seuils, alertes, check-lists, tâches, quiz
```
Le contenu (textes, seuils médicaux, check-lists, quiz) est séparé du code dans des fichiers JSON : on peut le modifier sans toucher au JavaScript.

---

## Choix d'ergonomie, d'accessibilité et de gestion du mode dégradé
*(demandé par le défi Getlink — voir aussi la section « Mode Traversée sous la Manche »)*

**Ergonomie — pour un utilisateur épuisé**
- Texte de base en 18 px, valeurs importantes en très gros caractères, zones tactiles d'au moins 48 px.
- Code couleur constant partout : 🟢 normal, 🟠 vigilance, 🔴 danger.
- Messages d'alerte courts avec une action concrète (« Reste à l'ombre, bois 500 mL »).
- Une seule page avec un menu d'ancres : on arrive directement sur la bonne partie.

**Accessibilité**
- Langue de la page déclarée et mise à jour (`lang="fr"` / `"en"`), interface entièrement bilingue FR/EN.
- Zones qui changent seules annoncées aux lecteurs d'écran (`aria-live`) ; boutons à bascule avec `aria-pressed`.
- Navigation au clavier possible, contour de focus bien visible.
- Information jamais transmise par la couleur seule : texte + icône (✔, ✖, ⚠, ▲, ▼).
- Mise en page adaptée aux petits écrans (testé sur iPhone 13 mini).

**Mode dégradé**
- **Hors ligne par conception** : tout le calcul se fait dans le téléphone ; le service worker sert l'application depuis le cache.
- **État du réseau toujours visible** (pastille « En ligne / Hors ligne »).
- **Rapports au QG en file d'attente** quand le réseau est absent, envoi automatique à son retour.
- **Données douteuses** : l'IA répond « Incertain » plutôt que d'affirmer ; Data Detective corrige une mesure manquante, impossible ou en double.
- Si un fichier de contenu manque, l'application continue de fonctionner (les modules sont indépendants).
- **Mode Traversée** : coupure de connexion simulée, messages clairs à chaque changement d'état, rapports envoyés automatiquement au retour du réseau (voir section dédiée).
- **Mode sombre** (bouton 🌙 ou automatique dans le tunnel) et **tremblement réduit** si l'utilisateur a demandé moins d'animations (`prefers-reduced-motion`).

---

## Mode « Traversée sous la Manche » (défi Getlink Eurotunnel)
Démo : https://webinfo.iutmontp.univ-montp2.fr/~eladarissia/fennec/#traversee — code : [`src/traversee.js`](src/traversee.js)

**Comment l'utiliser** : bouton **« 🚆 Embarquer (35 min) »**. Le trajet est accéléré (1 s réelle = 1 min) ; chaque événement peut aussi être déclenché à la main avec les boutons en dessous.

| Minute | Événement | Réaction de l'application |
|---|---|---|
| 0 | Départ | **Connexion coupée** : pastille « Hors ligne », l'application continue ; les rapports au QG passent en file d'attente |
| 2 | 🌊 Remous | L'écran **tremble** (et le téléphone vibre) |
| 5 | 🌑 Tunnel | **Mode sombre** (repos des yeux, économie de batterie) |
| 10 | 🇬🇧 Contrôle britannique | Toute l'interface passe **en anglais** |
| 15 | 🎲 Pause en famille | **Quiz survie hors ligne**, dans la langue du moment (défi bilingue) |
| 30 | Sortie du tunnel | Retour à l'affichage clair |
| 33 | 🇫🇷 Retour côté français | L'interface repasse **en français** |
| 35 | Arrivée | **Réseau retrouvé** : les rapports en attente partent automatiquement |

Chaque changement d'état est annoncé par **un message clair** (bandeau en haut de la section, lu par les lecteurs d'écran) et noté dans le **journal de la traversée**. Les fonctions essentielles (bracelet, alertes, check-list, IA, télé-assistance) restent utilisables pendant tout le trajet. Le mode sombre est aussi disponible à tout moment avec le bouton 🌙 de l'en-tête.

## IA frugale (défi Frugal AI)
Explication complète et pédagogique : [COMMENT-MARCHE-L-IA.md](COMMENT-MARCHE-L-IA.md). Fiche technique : [`rendus/frugal-ai.md`](rendus/frugal-ai.md).
🎬 **Vidéo de démonstration (en ligne puis en mode avion)** : https://drive.google.com/file/d/1u-85t4O9YjQwELAWLta0dTspy3Zjamri/view?usp=sharing
- **Modèle** : régression logistique à 4 entrées (température corporelle, pouls, température de l'air, tendance sur 30 min), fichier [`src/JSON/modele-risque.json`](src/JSON/modele-risque.json) de **1 130 octets**.
- **Assistant** : recherche par mots-clés pondérés (principe TF-IDF) dans les contenus de l'application, réponse avec sa source, « je ne sais pas » si rien ne correspond.
- **Aucun LLM, aucun serveur, aucune bibliothèque.**

---

## Données personnelles
Aucune donnée ne quitte le téléphone : pas de compte, pas de traceur, pas de mesure d'audience. Les seules données gardées (cases cochées, langue, décisions, rapports) sont dans le `localStorage` du navigateur et peuvent être effacées depuis les réglages du navigateur. Le QG de la télé-assistance est simulé.

---

## Documents du projet
- [CHOIX-ET-REGLES.md](CHOIX-ET-REGLES.md) — sujet, défis choisis et règles
- [COMMENT-MARCHE-L-IA.md](COMMENT-MARCHE-L-IA.md) — l'IA expliquée simplement
- [`rendus/`](rendus) — textes et documents déposés pour chaque défi
