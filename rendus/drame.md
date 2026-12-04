# Rendu — Le dRAMe de la pénurie

Mode de restitution : **envoyer les liens par e-mail à ndi@axithem.fr** (+ déposer les mêmes infos sur la plateforme).

**Adresse (champ « Adresse »)** : https://github.com/users/biggerdude/packages/container/package/fennec

**Rendu (champ « Rendu ») = corps de l'e-mail** :

Objet : Nuit de l'Info 2026 — Défi « Le dRAMe de la pénurie » — équipe « seul contre tous »

Bonjour,

Voici le rendu de l'équipe « seul contre tous » (hub Montpellier) pour le défi « Le dRAMe de la pénurie ».

- Image Docker publiée (registre public GitHub Container Registry) : ghcr.io/biggerdude/fennec:latest
  Page de l'image : https://github.com/users/biggerdude/packages/container/package/fennec
- Dépôt (Dockerfile à la racine) : https://github.com/biggerdude/nuit-info-2026
- Taille : environ 190 Ko sur disque (44 Ko compressée), dont 25 Ko pour le serveur web.

Lancer : docker run --rm -p 8080:8080 ghcr.io/biggerdude/fennec:latest puis ouvrir http://localhost:8080
L'image contient tout le projet (application Fennec, sujet 2018) et fonctionne sans Internet : rien n'est téléchargé au lancement.

Pourquoi si petite : image de départ vide (FROM scratch, sans système d'exploitation ni shell) ; notre propre mini serveur web écrit en C (≈ 100 lignes, docker/serveur.c), compilé en statique et optimisé pour la taille (17,5 Ko) ; un site 100 % statique en HTML/CSS/JavaScript sans framework, minifié pendant la construction de l'image (esbuild, ≈ 110 Ko) — le code lisible reste dans le dépôt. Seulement 2 couches, utilisateur non privilégié. La construction teste l'image dans un vrai navigateur.

Pas de démonstration de P = NP cette fois, désolés.

Bonne journée,
L'équipe « seul contre tous »
