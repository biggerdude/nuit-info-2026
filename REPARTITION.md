# Répartition du travail — équipe « seul contre tous »

Deux personnes. Règle d'or : **on ne modifie pas les mêmes fichiers** → pas de conflits git.

| | Personne A (Claude Code) | Personne B (Claude / Gemini gratuits) |
|---|---|---|
| **Rôle** | Code et intégration | Contenu, tests iPhone, rendus |
| **Dossier** | `src/`, `Dockerfile`, `.github/` | `src/JSON/contenu/`, `rendus/` |
| **Téléphone de test** | Redmi Note (Android / Chrome) | iPhone 13 mini (iOS / Safari) |

## Personne A — code (`src/`)
1. Base PWA hors ligne + mise en ligne GitHub Pages
2. Capteurs simulés + tableau de bord en direct (Ctrl+Alt+Lab, cockpit)
3. Check-lists et planification (lit `src/JSON/contenu/checklists.json`, `src/JSON/contenu/taches.json`)
4. IA frugale : modèle de risque (Frugal AI)
5. Contrôle Data Detective sur le résultat « risque coup de chaleur »
6. Mode « Traversée sous la Manche » + FR/EN + mode sombre (Getlink)
7. Dockerfile minimal + publication de l'image (dRAMe)

## Personne B — contenu, tests, rendus (`src/JSON/contenu/`, `rendus/`)
1. `src/JSON/contenu/identite.json` : nom de l'appli, de l'objet connecté, ce qu'il mesure, pourquoi
2. `src/JSON/contenu/seuils.json` : seuils réalistes (température, hygrométrie, pouls, eau…) avec sources
3. `src/JSON/contenu/checklists.json` et `src/JSON/contenu/taches.json` : check-lists de sortie, tâches de maintenance
4. `src/JSON/contenu/alertes.json` : messages d'alerte courts et clairs (FR + EN)
5. `src/JSON/contenu/quiz.json` : quiz survie bilingue pour la « pause en famille »
6. `src/JSON/contenu/textes.json` : tous les textes de l'interface (FR + EN)
7. Tests sur iPhone : mode avion, écran d'accueil, lisibilité sur petit écran → noter les bugs dans `rendus/bugs.md`
8. `rendus/frugal-ai.md` : doc de reproduction + mesures ; `rendus/presentation.md` : texte pour le jury
9. Dépôt des rendus sur nuitdelinfo.com avant 08h01

Les formats exacts des fichiers `src/JSON/contenu/` sont décrits dans [AGENTS.md](AGENTS.md).

## Planning
| Heure | A | B |
|---|---|---|
| 19h–21h | Base PWA en ligne, capteurs simulés | identite, seuils, checklists |
| 21h–00h | Tableau de bord, alertes, check-lists | alertes, quiz, maquette |
| 00h–03h | IA frugale, Data Detective | textes FR/EN, tests iPhone |
| 03h–05h | Mode Traversée, i18n | tests hors ligne, captures, doc Frugal AI |
| 05h–07h | Docker, finitions, bugs | présentation jury, rendus |
| 07h–08h01 | **Gel du code**, vérif en ligne | **Dépôt des rendus** |
