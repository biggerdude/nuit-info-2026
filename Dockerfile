# ============================================================
# Fennec — image Docker la plus petite possible (défi « Le dRAMe de la pénurie »)
#  Étape 1 : compile notre mini serveur web en C (docker/serveur.c), statique.
#  Étape 2 : minifie une COPIE du site (commentaires et espaces retirés).
#  Étape 3 : image finale partant de "scratch" (image VIDE, 0 octet) :
#            juste le serveur + le site minifié. Pas d'OS, pas de shell.
#  Rien n'est téléchargé au lancement : l'image fonctionne sans Internet.
# ============================================================

# ---------- Étape 1 : le serveur web (quelques dizaines de Ko) ----------
FROM alpine:3.20 AS serveur
RUN apk add --no-cache gcc musl-dev
COPY docker/serveur.c /serveur.c
# -Os : optimiser la taille · -static : aucune bibliothèque nécessaire · -s : retirer les symboles
RUN gcc -Os -static -s -fno-asynchronous-unwind-tables -ffunction-sections -fdata-sections \
        -Wl,--gc-sections -o /serveur /serveur.c && ls -l /serveur

# ---------- Étape 2 : minification du site ----------
FROM node:20-alpine AS minification
WORKDIR /outil
RUN npm init -y >/dev/null && npm install esbuild@0.24.0 >/dev/null 2>&1
COPY src/ /src/
COPY docker/minifier.mjs /outil/minifier.mjs
RUN node /outil/minifier.mjs && du -sb /src /site

# ---------- Étape 3 : image finale ----------
FROM scratch
COPY --from=serveur /serveur /serveur
COPY --from=minification /site/ /site/
# Utilisateur non privilégié (numéro seulement : pas besoin de fichier /etc/passwd)
USER 1000:1000
EXPOSE 8080
ENTRYPOINT ["/serveur"]
