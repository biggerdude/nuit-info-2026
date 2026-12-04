# Rendu — Défi national (Sujet 2018 : assistance numérique d'un explorateur en conditions extrêmes)

**Adresse (champ « Adresse »)** : https://webinfo.iutmontp.univ-montp2.fr/~eladarissia/fennec/

**Rendu (champ « Rendu », à copier tel quel)** :

Sujet choisi : 2018 — l'assistance numérique d'un explorateur en conditions extrêmes (mission « Seul dans le Namib »).

Fennec est une application web mobile (PWA installable sur l'écran d'accueil) qui fonctionne entièrement hors connexion, car l'explorateur n'a pas de réseau dans le désert. Interface pensée pour quelqu'un d'épuisé : gros boutons, messages courts, couleurs vert / orange / rouge, français et anglais.

Cockpit numérique portable : le Bracelet Fennec (objet connecté simulé) affiche en direct la température corporelle et le pouls de l'explorateur, avec courbes, seuils médicaux, alertes claires, vibration et journal des alertes.

Check-list, planification, suivi : check-lists de paquetage selon la sortie (2 h à une journée, tempête de sable) avec un verdict « Départ autorisé » seulement si tout le matériel critique est coché ; tâches de maintenance reliées à l'horloge de mission, signalées « En retard » si elles ne sont pas faites ; tout est mémorisé dans le téléphone.

Assistant IA hors ligne : un petit modèle (régression logistique, 1 Ko, sans internet ni serveur) calcule le risque de coup de chaleur dans les 30 minutes, explique son résultat et dit quand il n'est pas sûr ; un assistant répond aux questions de survie en citant ses sources.

Télé-assistance vie : test de vigilance (temps de réaction comparé à la référence de l'explorateur : vigilant / fatigue / vigilance dégradée) ; surveillance automatique : si le risque est élevé et que le téléphone n'est plus touché, Fennec demande « Tout va bien ? » et alerte le QG sans réponse en 20 s ; boutons « Je vais bien » et « SOS » ; rapports au QG (vigilance, température, pouls, risque, tâches en retard) mis en file d'attente sans réseau et envoyés automatiquement à son retour (QG simulé).

Data Detective (menu « Vérifier ») : chaque mesure est contrôlée avant le calcul du risque (donnée manquante, impossible ou en double).

Mode « Traversée sous la Manche » : l'application reste utilisable connexion coupée (mode sombre, bascule français/anglais, quiz familial hors ligne) ; mode sombre disponible à tout moment (bouton 🌙).

Déploiement : site statique servi depuis l'intranet de l'IUT et GitHub Pages ; image Docker minimale (≈ 190 Ko) : ghcr.io/biggerdude/fennec:latest.

Aucune donnée ne quitte le téléphone (pas de compte, pas de traceur). Code en HTML/CSS/JavaScript pur, sans framework.

Code source : https://github.com/biggerdude/nuit-info-2026
Lien de secours : https://biggerdude.github.io/nuit-info-2026/

**Document** : aucun.
