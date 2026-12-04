# Fiche technique — Frugal AI Challenge 2026 · Fennec

**Équipe** « seul contre tous » (IUT Montpellier-Sète) · **Sujet national** : 2018, assistance numérique d'un explorateur en conditions extrêmes.
**Démo** : https://webinfo.iutmontp.univ-montp2.fr/~eladarissia/fennec/#assistant (secours : https://biggerdude.github.io/nuit-info-2026/#assistant) · **Code** : https://github.com/biggerdude/nuit-info-2026

## 1. Problème traité
Un explorateur seul dans le désert du Namib n'a **pas de réseau**, une **batterie limitée** et sa lucidité baisse avec la chaleur. Le danger principal est le **coup de chaleur**, qu'il ne voit pas venir. Il lui faut une aide intelligente qui fonctionne **dans le téléphone, sans internet**.

## 2. Solution et intégration au défi national
L'assistant est intégré à **Fennec**, l'application du sujet national, et utilise directement les mesures du Bracelet Fennec (objet connecté simulé) :
- **Risque de coup de chaleur dans les 30 min**, recalculé en continu, avec niveau *faible / incertain / élevé*, conseil d'action et explication des facteurs (« Pourquoi ce résultat ? ») ;
- **Assistant questions/réponses** sur la survie (eau, chaleur, tempête, pouls, UV…), réponse avec sa **source** ;
- le risque alimente aussi la **télé-assistance** (« Tout va bien ? » automatique, rapports au QG) et est protégé par le **contrôle des données** (Data Detective).

## 3. Architecture
```
Bracelet Fennec (simulation) ──▶ contrôle des données ──▶ modèle de risque ──▶ affichage + conseil
   bracelet.js                       detective.js            ia.js + modele-risque.json
Question de l'utilisateur ──▶ mots-clés ──▶ recherche pondérée dans quiz.json / alertes.json ──▶ réponse + source
Service worker (sw.js) : toute l'application (≈ 136 Ko) est en cache → fonctionnement hors ligne
```

## 4. Technologies et modèles
- **HTML / CSS / JavaScript pur**, PWA (manifest + service worker), stockage `localStorage`. **Aucune dépendance**, aucun serveur, aucun LLM.
- **Modèle de risque : régression logistique** à 4 entrées : température corporelle (poids 2,2), pouls (0,9), température de l'air (0,5), **tendance** de la température sur 30 min (1,0). `score = −1,5 + Σ poids × (valeur − référence) / unité`, `p = 1 / (1 + e^(−score))`.
- **Incertitude** : « Incertain » si 0,35 < p < 0,65, ou si les données sont douteuses (moins de 15 mesures, capteur de pouls figé).
- **Assistant** : normalisation (minuscules, sans accents, sans mots vides), score = somme des inverses des fréquences des mots partagés (principe TF-IDF), seuil de confiance ; en dessous, « je ne sais pas ».

## 5. Justification de l'approche frugale
- Le besoin (estimer un risque à partir de 4 mesures, retrouver une consigne de survie) **ne nécessite pas** de grand modèle : un modèle linéaire **explicable** et une recherche documentaire suffisent.
- Un LLM embarqué pèserait des centaines de Mo à plusieurs Go et viderait la batterie ; un LLM en ligne est inutilisable sans réseau.
- Notre IA tient en **4 poids** et quelques multiplications : elle tourne sur n'importe quel téléphone, même ancien, sans internet.

## 6. Tests et mesures
| Mesure | Résultat |
|---|---|
| Taille du modèle de risque | **1 130 octets** (`modele-risque.json`) |
| Code de l'IA (`ia.js`, commenté) | 10 Ko |
| Application complète (code + contenus + icônes) | **136 Ko** (44 Ko compressée) |
| Temps de calcul du risque (moyenne sur 1000 calculs, affiché dans l'appli) | **14,2 µs** sur Android (Redmi Note, Chrome, en 4G) — soit ~70 000 calculs par seconde |
| Requêtes réseau pour l'IA | **0** (tout est local) |
| Bibliothèques / dépendances | **0** |

Scénarios testés (Chrome, en cliquant) : repos → 0–1 % « Risque faible » ; « Simuler un dépassement » (40,4 °C, 165 bpm) → 100 % « Risque élevé » ; « tempête de sable », « que faire si j'ai très soif ? », « mon pouls est très élevé » → bonne fiche avec sa source ; question hors sujet (« recette de crêpes ») → « je ne sais pas » ; tout fonctionne **en mode avion** (testé sur iPhone 13 mini et Android).

## 7. Limites et perspectives
- **Poids réglés à la main** à partir de seuils médicaux, faute de données réelles de patients : avec de vraies données, on les **apprendrait** (même modèle, même taille).
- L'assistant ne connaît que le contenu de l'application (≈ 30 fiches) : il ne « comprend » pas une question formulée très différemment.
- Le bracelet et le QG sont **simulés** (pas de matériel ni de serveur pendant la Nuit).
- Perspectives : apprentissage des poids sur données réelles, personnalisation à l'explorateur (sa référence de pouls), interaction vocale, plus de langues (arabe, hassaniya).
