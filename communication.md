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

## Questions de B`, puis `git pull` → commit → push.

### Question de B (23h) : comment l'objet met à jour ses valeurs sans internet ? Bluetooth avec un Arduino ?
**Réponse :** dans la vraie vie, oui : le bracelet parlerait au téléphone en **Bluetooth Low Energy**, qui **n'a pas besoin d'internet** (liaison directe entre deux appareils proches). Internet / satellite ne servirait qu'à envoyer un résumé au QG.
Pour la Nuit, **pas de vrai Arduino** : le défi dit « aucun matériel nécessaire » ; le JavaScript **fabrique** les mesures dans le navigateur (jumeau numérique), donc ça marche en mode avion. Web Bluetooth ne fonctionne d'ailleurs **pas sur iPhone**.

## Questions de B
