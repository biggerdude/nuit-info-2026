# Rendu — Ctrl+Alt+Lab : donnez vie à un objet connecté imaginaire

**Adresse (champ « Adresse »)** : https://biggerdude.github.io/nuit-info-2026/#bracelet

**Rendu (champ « Rendu », à copier tel quel)** :

Le Bracelet Fennec est un bracelet connecté porté au poignet de l'explorateur du sujet 2018 (mission « Seul dans le Namib ») : il mesure en continu sa température corporelle et son pouls et les transmet au téléphone en Bluetooth Low Energy, sans internet ; son jumeau numérique, intégré au cockpit du site Fennec, simule des données crédibles (horloge de mission accélérée, cycle jour/nuit de l'air, activité repos / marche / montée de dune, inertie de la température corporelle, bruit de capteur) affichées en direct avec jauges et courbes. À 38,5 °C ou 130 bpm l'application passe en « Vigilance requise » (orange) ; à 40 °C ou 160 bpm elle déclenche une « Alerte critique » : bandeau rouge clignotant, message « Risque de coup de chaleur », vibration du téléphone, entrée dans le journal des alertes et risque recalculé par l'assistant IA. Le bouton « Simuler un dépassement » provoque immédiatement ce cas, puis « Arrêter le dépassement » laisse les valeurs redescendre progressivement. Code : https://github.com/biggerdude/nuit-info-2026 (src/bracelet.js).

**Document** : aucun (facultatif).
