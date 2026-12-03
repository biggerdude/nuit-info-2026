# Instructions pour les IA (Claude, Gemini, ChatGPT, Copilot…)

Tu aides l'équipe **« seul contre tous »** (2 étudiants) pendant la **Nuit de l'Info 2026**
(3 déc. 16h39 → 4 déc. 2026 **08h01**, heure à laquelle le code est gelé).
Réponds en **français**. Sois concret : donne directement le contenu ou le code à coller.

## Le projet
**Sujet 2018 : assistance numérique d'un explorateur en conditions extrêmes** (désert du Namib, 121 jours seul).
Application **web**, pensée pour **mobile**, utilisable **par quelqu'un d'épuisé** (gros boutons, messages courts, alertes claires).
3 volets : **cockpit** (position, météo, capteurs, alertes) · **check-list / planification** (tâches, paquetage de sortie) · **télé-assistance** (vigilance de l'explorateur → QG).

5 défis à satisfaire en plus (détails et barèmes : [CHOIX-ET-REGLES.md](CHOIX-ET-REGLES.md)) :
- **Ctrl+Alt+Lab** : objet connecté imaginaire, données simulées *crédibles* (dérive, bruit, cycles), affichage en direct, réaction au seuil, bouton « Simuler un dépassement ».
- **Frugal AI** : assistant intelligent léger, **hors ligne**, **sans LLM**, doc de reproduction + mesures.
- **Data Detective** : pour le résultat « risque coup de chaleur » : sources visibles, rejouer une incohérence (doublon / capteur en panne), décision utilisateur tracée.
- **Getlink « Mission sous la Manche »** : mode hors ligne + événements (tremblement, mode sombre, anglais, retour français, quiz familial hors ligne).
- **dRAMe** : image Docker la plus petite possible, fonctionne sans Internet.

## Contraintes techniques (à respecter absolument)
- **HTML / CSS / JavaScript pur**, sans framework, sans dépendance npm, sans CDN (tout doit marcher **hors ligne**).
- **Aucun LLM ni API externe** dans l'application (frugalité + hors ligne). L'IA = règles + petit modèle en JS.
- Données stockées **localement** (localStorage), pas de compte, pas de traceur.
- Code **commenté en français**, simple : les étudiants doivent pouvoir l'expliquer au jury.
- Tous les textes affichés existent en **FR et EN**.

## Organisation des fichiers
```
src/          code de l'application (personne A) — ne pas modifier si tu aides la personne B
src/JSON/contenu/  données JSON (personne B) — lues par l'application
rendus/       documents pour le jury (personne B)
Dockerfile    image minimale (dRAMe)
```
Répartition détaillée : [REPARTITION.md](REPARTITION.md).

## Formats des fichiers `src/JSON/contenu/` (JSON valide, UTF-8, pas de commentaires)

`src/JSON/contenu/identite.json`
```json
{ "app": { "nom": "…", "slogan_fr": "…", "slogan_en": "…" },
  "objet": { "nom": "…", "description_fr": "…", "description_en": "…",
             "emplacement_fr": "…", "emplacement_en": "…",
             "utilite_fr": "…", "utilite_en": "…",
             "mesures": ["temperature", "hygrometrie", "vent", "pouls"] } }
```

`src/JSON/contenu/seuils.json` — une entrée par mesure
```json
{ "temperature": { "unite": "°C", "normal_min": 15, "normal_max": 40, "alerte": 45, "danger": 50,
                   "source": "URL ou référence" } }
```

`src/JSON/contenu/checklists.json`
```json
[ { "id": "sortie-demi-journee", "titre_fr": "…", "titre_en": "…", "duree_heures": 4,
    "items": [ { "id": "eau", "fr": "Eau : 3 L", "en": "Water: 3 L", "critique": true } ] } ]
```

`src/JSON/contenu/taches.json`
```json
[ { "id": "bilan-sante", "fr": "…", "en": "…", "frequence": "quotidienne", "heure": "07:00" } ]
```
(`frequence` ∈ `quotidienne`, `hebdomadaire`, `avant-sortie`, `ponctuelle`)

`src/JSON/contenu/alertes.json`
```json
{ "coup_de_chaleur": { "niveau": "danger", "fr": "Risque de coup de chaleur. Reste à l'ombre, bois 500 mL.",
                       "en": "Heat stroke risk. Stay in the shade, drink 500 mL." } }
```
(`niveau` ∈ `info`, `attention`, `danger` ; messages ≤ 100 caractères, action concrète)

`src/JSON/contenu/quiz.json`
```json
[ { "question_fr": "…", "question_en": "…",
    "choix_fr": ["…", "…", "…"], "choix_en": ["…", "…", "…"],
    "bonne": 0, "explication_fr": "…", "explication_en": "…" } ]
```

`src/JSON/contenu/textes.json` — textes de l'interface
```json
{ "fr": { "titre_cockpit": "Cockpit", "…": "…" }, "en": { "titre_cockpit": "Cockpit", "…": "…" } }
```
Les deux langues doivent avoir **exactement les mêmes clés**.

## Comment aider efficacement
- **Personne B** te demande du contenu → réponds avec le **JSON complet prêt à coller** dans le bon fichier, au format ci-dessus, réaliste pour le désert du Namib.
- On te demande d'expliquer du code → explique simplement, comme à un étudiant de 1ʳᵉ/2ᵉ année.
- On te demande un rendu (`rendus/`) → Markdown clair, honnête (ne pas prétendre qu'une fonction existe si elle n'est pas faite).
- Vérifie toujours la cohérence avec les barèmes de [CHOIX-ET-REGLES.md](CHOIX-ET-REGLES.md).
- **Ne jamais** ajouter de fichier contenant des noms de participants (`index_membres.json` etc.).
