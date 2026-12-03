# Défi Frugal AI Challenge 2026 — Assistant d'aide à la décision hors ligne

> **Lien direct** : `[URL de l'appli]#assistant` *(à compléter dès la mise en ligne)*
> **Défi** : Frugal AI Challenge 2026 (FST – Univ. Nouakchott)

---

## 1. Scénario d'usage
Lors d'une expédition solitaire dans le désert du Namib sans réseau mobile, l'explorateur épuisé doit savoir en moins de 2 secondes s'il peut continuer sa sortie ou s'il doit s'arrêter immédiatement à l'ombre et se réhydrater.

L'assistant évalue localement le niveau de risque (coup de chaleur, déshydratation, fatigue) à partir des capteurs du **Bracelet Fennec** et de la météo locale, **sans aucun LLM ni appel API externe**.

## 2. Approche frugale et vie privée
- **Aucun LLM, aucun serveur d'inférence** : règles déterministes + modèle léger en JavaScript pur.
- **100 % hors ligne** : aucune requête réseau requise après chargement (PWA / fichiers statiques).
- **Respect des données personnelles** : aucun compte, aucun traceur, aucune donnée envoyée à un tiers ; tout reste dans `localStorage`.
- **Gestion de l'incertitude** : les seuils s'appuient sur des sources médicales vérifiables ([src/JSON/contenu/seuils.json](../src/JSON/contenu/seuils.json)) et les anomalies capteur sont signalées via le module Data Detective.
- **Bilingue FR / EN** : tous les messages et alertes existent en français et en anglais.

## 3. Reproductibilité et mesures
### Procédure de test (en ligne et hors ligne)
1. Ouvrir `[URL de l'appli]#assistant` (ou lancer le conteneur Docker / ouvrir `src/index.html` via un serveur statique local).
2. Activer le mode avion / couper le réseau dans les DevTools du navigateur.
3. Tester les scénarios normaux et le bouton de dépassement de seuil.

### Mesures *(à compléter sur la version finale avant 08h01)*
- **Environnement de test** : `[navigateur / appareil, ex. iPhone 13 mini Safari + macOS Chrome]`
- **Taille totale des composants** : `[XX Ko]` *(données JSON actuelles : ~21 Ko au total)*
- **Temps de réponse de l'assistant** : `[< X ms]`
- **Empreinte mémoire** : `[XX Mo]`
