# Rendu — Data Detective : peut-on faire confiance à ce résultat ?

**Adresse (champ « Adresse »)** : https://webinfo.iutmontp.univ-montp2.fr/~eladarissia/fennec/#detective

**Document** : `data-detective.pdf` (3 captures légendées : le résultat, l'incohérence, la décision enregistrée)

**Rendu (champ « Rendu », à copier tel quel)** :

Résultat contrôlé : le « risque de coup de chaleur dans les 30 min » calculé par l'IA de Fennec à partir du Bracelet Fennec (sujet 2018).

Où trouver le contrôle : menu « Vérifier » (section Data Detective) de l'application. Le bouton « Analyser le risque actuel » affiche d'où vient le résultat : chaque mesure avec sa valeur, son origine (capteur du bracelet, heure de mission, fenêtre de 30 min pour la tendance), son poids, sa contribution et la règle de calcul.

Comment rejouer le cas : 1) dans le Cockpit, cliquer « Simuler un dépassement » ; 2) menu « Vérifier » → « Analyser le risque actuel » ; 3) cliquer « Donnée manquante » : la température n'arrive pas (perte Bluetooth). Sans contrôle, la valeur manquante vaut 0 et l'application annonce 0 % « Risque faible » en plein coup de chaleur ; avec le contrôle Fennec (dernière valeur valide) le risque reste à 100 % « Risque élevé », comme le résultat réel ; 4) écrire un motif puis « Accepter la correction » ou « Laisser l'anomalie à vérifier » : la date, le cas, le résultat avant/après, le choix et le motif restent consultables dans le « Journal des décisions » (mémorisé dans le téléphone).

Deux autres cas sont rejouables : « Donnée incohérente » (44,8 °C, capteur chauffé au soleil → fausse alerte sans contrôle) et « Donnée en double » (battements comptés deux fois, pouls ×2 → fausse alerte sans contrôle, pouls divisé par 2 avec contrôle). Le même contrôle protège en continu le risque affiché en direct.

Code source : https://github.com/biggerdude/nuit-info-2026 (src/detective.js). Lien de secours : https://biggerdude.github.io/nuit-info-2026/#detective
