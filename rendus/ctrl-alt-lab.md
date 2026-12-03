# Défi Ctrl+Alt+Lab — Bracelet Fennec

> **Lien direct** : `[URL de l'appli]#bracelet` *(à compléter dès la mise en ligne)*
> **Défi** : Ctrl+Alt+Lab (myDiL – EPSI Lille)

---

## 1. Identité de l'objet connecté
Définie dans [src/JSON/contenu/identite.json](../src/JSON/contenu/identite.json) :
- **Nom** : **Bracelet Fennec**
- **Emplacement** : au poignet de l'explorateur
- **Mesures** :
  - Température corporelle (`°C`)
  - Fréquence cardiaque / pouls (`bpm`)
- **Utilité** : surveiller en temps réel les signes de fatigue et prévenir les coups de chaleur lors d'un effort prolongé dans le désert du Namib.
- **Transmission (modèle réel)** : Bluetooth Low Energy (BLE) vers le téléphone de l'explorateur, sans besoin d'accès internet.

## 2. Jumeau numérique et simulation
*(Section à compléter avec les détails exacts du simulateur JS une fois implémenté dans `src/`)*
- **Principe prévu** : évolution progressive des mesures dans le navigateur (cycle jour/nuit, dérive thermique liée à l'effort, bruit réaliste) — sans valeurs aléatoires incohérentes.
- **Affichage en direct** : mise à jour automatique des jauges et du statut (`normal`, `attention`, `danger`).
- **Réaction au dépassement de seuil** : déclenchement d'alertes bilingues courtes et actionnables définies dans [src/JSON/contenu/alertes.json](../src/JSON/contenu/alertes.json), basées sur les seuils médicaux et environnementaux sourcés dans [src/JSON/contenu/seuils.json](../src/JSON/contenu/seuils.json).
- **Bouton « Simuler un dépassement »** : permet au jury de tester immédiatement la réaction au seuil critique.
