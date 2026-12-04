# ============================================================
# Fennec — image Docker la plus petite possible (défi « Le dRAMe de la pénurie »)
#  Étape 1 : on compile BusyBox avec UNIQUEMENT son mini serveur web (httpd),
#            en binaire statique (aucune bibliothèque nécessaire).
#  Étape 2 : image finale partant de "scratch" (image VIDE, 0 octet) :
#            juste ce binaire + les fichiers du site. Pas d'OS, pas de shell.
#  Le site est 100 % statique (HTML/CSS/JS) : rien n'est téléchargé au lancement,
#  l'image fonctionne sans Internet.
# ============================================================

# ---------- Étape 1 : compilation du serveur web ----------
FROM alpine:3.20 AS compilation
ARG BUSYBOX_VERSION=1.36.1
RUN apk add --no-cache gcc musl-dev make perl linux-headers wget bzip2
RUN wget -q https://busybox.net/downloads/busybox-${BUSYBOX_VERSION}.tar.bz2 \
 && tar xjf busybox-${BUSYBOX_VERSION}.tar.bz2 \
 && mv busybox-${BUSYBOX_VERSION} /busybox
WORKDIR /busybox
# Configuration minimale : tout désactivé (allnoconfig), puis seulement httpd + binaire statique + optimisation taille
RUN make allnoconfig \
 && sed -i -e 's/# CONFIG_STATIC is not set/CONFIG_STATIC=y/' \
           -e 's/# CONFIG_HTTPD is not set/CONFIG_HTTPD=y/' \
           -e 's/# CONFIG_FEATURE_HTTPD_CONFIG_WITH_MIME_TYPES is not set/CONFIG_FEATURE_HTTPD_CONFIG_WITH_MIME_TYPES=y/' .config \
 && yes "" | make oldconfig >/dev/null \
 && make -j"$(nproc)" >/dev/null \
 && strip busybox \
 && ls -l busybox
# Utilisateur sans privilèges pour lancer le serveur
RUN echo "fennec:x:1000:1000::/site:/sbin/nologin" > /passwd.min

# ---------- Étape 2 : image finale ----------
FROM scratch
COPY --from=compilation /passwd.min /etc/passwd
COPY --from=compilation /busybox/busybox /busybox
COPY docker/httpd.conf /httpd.conf
COPY src/ /site/
USER fennec
EXPOSE 8080
# -f : premier plan · -p : port · -h : dossier du site · -c : types MIME (.json, .svg…)
ENTRYPOINT ["/busybox", "httpd", "-f", "-p", "8080", "-h", "/site", "-c", "/httpd.conf"]
