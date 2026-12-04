# Dépôt — Frugal AI Challenge 2026

**Adresse (champ « Adresse »)** : https://github.com/biggerdude/nuit-info-2026

**Document** : `frugal-ai-fiche-technique.pdf` (fiche technique, 1 page)

**Rendu (champ « Rendu », à copier tel quel)** :

1) Dépôt GitHub : https://github.com/biggerdude/nuit-info-2026 — le README présente le projet et donne l'installation et l'exécution (aucune dépendance : HTML/CSS/JavaScript pur), les instructions pour tester le fonctionnement hors connexion, et explique l'IA (fichier COMMENT-MARCHE-L-IA.md).

2) Vidéo de démonstration (2 min 30, démo en ligne puis en mode avion) : https://drive.google.com/file/d/1u-85t4O9YjQwELAWLta0dTspy3Zjamri/view?usp=sharing

3) Fiche technique (PDF joint, aussi dans rendus/frugal-ai.md) : architecture, technologies et modèles, justification frugale, mesures, limites.

Démo en ligne : https://webinfo.iutmontp.univ-montp2.fr/~eladarissia/fennec/#assistant (secours : https://biggerdude.github.io/nuit-info-2026/#assistant)

En bref : l'IA est intégrée à Fennec, l'application du sujet national 2018 (explorateur seul dans le désert du Namib, sans réseau). Un modèle de régression logistique de 1 130 octets calcule dans le téléphone, à partir du Bracelet Fennec, la probabilité de coup de chaleur dans les 30 minutes (14,2 µs par calcul mesurés sur Android), explique son résultat facteur par facteur et répond « incertain » quand il hésite ou que les données sont douteuses. Un assistant de recherche (principe TF-IDF) répond aux questions de survie en français et en anglais, en citant sa source, et dit « je ne sais pas » plutôt que d'inventer. Aucun LLM, aucun serveur, aucune dépendance ; l'application complète pèse 136 Ko et fonctionne entièrement en mode avion (PWA + service worker).
