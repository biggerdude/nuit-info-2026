/* ============================================================
   Mini serveur web de Fennec (défi « Le dRAMe de la pénurie »)
   ------------------------------------------------------------
   Il ne sait faire qu'une chose : envoyer les fichiers du dossier /site
   en HTTP sur le port 8080. Pas de bibliothèque, pas de configuration :
   compilé en statique, il pèse quelques dizaines de Ko.
   ============================================================ */
#include <fcntl.h>
#include <netinet/in.h>
#include <signal.h>
#include <string.h>
#include <sys/socket.h>
#include <sys/stat.h>
#include <sys/time.h>
#include <unistd.h>

/* Type MIME selon l'extension (le service worker exige du JavaScript bien typé) */
static const char *type_mime(const char *chemin) {
    const char *ext = strrchr(chemin, '.');
    if (!ext) return "application/octet-stream";
    if (!strcmp(ext, ".html")) return "text/html; charset=utf-8";
    if (!strcmp(ext, ".css")) return "text/css; charset=utf-8";
    if (!strcmp(ext, ".js")) return "text/javascript; charset=utf-8";
    if (!strcmp(ext, ".json")) return "application/json; charset=utf-8";
    if (!strcmp(ext, ".svg")) return "image/svg+xml";
    if (!strcmp(ext, ".png")) return "image/png";
    return "application/octet-stream";
}

static void ecrire(int c, const char *s) { write(c, s, strlen(s)); }

/* Nombre → texte (évite d'embarquer printf, qui alourdit le binaire) */
static void ecrire_nombre(int c, long n) {
    char tampon[24];
    int i = sizeof tampon;
    tampon[--i] = 0;
    do { tampon[--i] = '0' + n % 10; n /= 10; } while (n);
    ecrire(c, tampon + i);
}

static void erreur(int c, const char *statut) {
    ecrire(c, "HTTP/1.0 ");
    ecrire(c, statut);
    ecrire(c, "\r\nContent-Length: 0\r\nConnection: close\r\n\r\n");
}

static void servir(int c) {
    char requete[2048];
    int n = read(c, requete, sizeof requete - 1);
    if (n <= 0) return;
    requete[n] = 0;

    int tete = !strncmp(requete, "HEAD ", 5);            /* HEAD = en-têtes seulement */
    if (strncmp(requete, "GET ", 4) && !tete) { erreur(c, "405 Method Not Allowed"); return; }

    char *chemin = requete + (tete ? 5 : 4);
    char *fin = strpbrk(chemin, " ?#\r\n");               /* on ignore ?param et #ancre */
    if (fin) *fin = 0;
    while (*chemin == '/') chemin++;                      /* chemin relatif au dossier /site */
    if (strstr(chemin, "..")) { erreur(c, "403 Forbidden"); return; }   /* pas de sortie du dossier */

    char fichier[600];
    size_t l = strlen(chemin);
    if (l > 500) { erreur(c, "414 URI Too Long"); return; }
    memcpy(fichier, chemin, l + 1);
    if (l == 0 || fichier[l - 1] == '/') strcpy(fichier + l, "index.html");   /* dossier → index.html */

    int f = open(fichier, O_RDONLY);
    struct stat infos;
    if (f < 0 || fstat(f, &infos) || !S_ISREG(infos.st_mode)) {
        if (f >= 0) close(f);
        erreur(c, "404 Not Found");
        return;
    }
    ecrire(c, "HTTP/1.0 200 OK\r\nContent-Type: ");
    ecrire(c, type_mime(fichier));
    ecrire(c, "\r\nContent-Length: ");
    ecrire_nombre(c, infos.st_size);
    ecrire(c, "\r\nCache-Control: no-cache\r\nConnection: close\r\n\r\n");
    if (!tete) {
        char bloc[8192];
        while ((n = read(f, bloc, sizeof bloc)) > 0)
            if (write(c, bloc, n) != n) break;
    }
    close(f);
}

int main(void) {
    signal(SIGPIPE, SIG_IGN);                             /* un client qui coupe ne tue pas le serveur */
    if (chdir("/site")) return 1;
    int s = socket(AF_INET, SOCK_STREAM, 0), oui = 1;
    setsockopt(s, SOL_SOCKET, SO_REUSEADDR, &oui, sizeof oui);
    struct sockaddr_in adresse = {0};
    adresse.sin_family = AF_INET;
    adresse.sin_port = htons(8080);
    if (bind(s, (struct sockaddr *)&adresse, sizeof adresse) || listen(s, 64)) return 1;
    struct timeval delai = {5, 0};                        /* client muet : abandon après 5 s */
    for (;;) {
        int c = accept(s, 0, 0);
        if (c < 0) continue;
        setsockopt(c, SOL_SOCKET, SO_RCVTIMEO, &delai, sizeof delai);
        servir(c);
        close(c);
    }
}
