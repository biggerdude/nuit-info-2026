# Défi Data Detective — Fiabilité du risque de coup de chaleur

> **Lien direct** : `[URL de l'appli]#detective` *(à compléter dès la mise en ligne)*
> **Défi** : Data Detective (BGH Experts & Conseils)

---

## 1. Résultat audité
Le résultat choisi dans l'application est l'indicateur **« Risque de coup de chaleur »**.

## 2. Sources et seuils vérifiables
Les seuils utilisés pour évaluer le risque sont publics et consultables dans [src/JSON/contenu/seuils.json](../src/JSON/contenu/seuils.json) :
- **Température corporelle** : alerte à `38,5 °C`, danger à `40,0 °C` (source : NHS *Heat exhaustion and heatstroke*).
- **Température de l'air** : alerte à `42 °C`, danger à `48 °C` (source : WHO *Heat and health*, seuils adaptés au désert du Namib).
- **Fréquence cardiaque (pouls)** : alerte à `130 bpm`, danger à `160 bpm` (source : American Heart Association).
- **Hygrométrie** : alerte à `15 %`, danger à `10 %` (source : NIH / PMC, effets de l'air sec).
- **Réserve d'eau** : alerte à `2,0 L`, danger à `1,0 L` (source : NHS *Water, drinks and hydration*).

## 3. Contrôle d'incohérence et traçabilité
*(Fonctionnement prévu dans l'interface `#detective` — à vérifier après implémentation dans `src/`)* :
1. **Consultation des sources** : affichage direct des valeurs mesurées, des seuils et de la règle de calcul.
2. **Rejeu d'un cas d'incohérence** : simulation d'un capteur en double ou d'une valeur aberrante / capteur en panne, avec comparaison **résultat initial vs résultat corrigé**.
3. **Décision utilisateur tracée** : l'utilisateur peut **accepter la correction** ou **laisser l'anomalie à vérifier** ; son choix, l'horodatage et le motif restent enregistrés localement (`localStorage`) et consultables.
