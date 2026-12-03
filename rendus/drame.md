# Défi Le dRAMe de la pénurie — Image Docker minimale

> **Dépôt GitHub** : https://github.com/biggerdude/nuit-info-2026
> **Image publiée (registre public)** : `[À compléter après build & push Docker Hub / GHCR]`
> **Défi** : Le dRAMe de la pénurie (DO IT Montpellier)

---

## 1. Objectif
Fournir l'image Docker la plus légère possible embarquant l'application web **Fennec** et fonctionnant **sans accès Internet** au lancement.

## 2. Architecture du `Dockerfile`
*(À compléter dès que le `Dockerfile` est finalisé par la personne A)*
- Image de base minimale servant uniquement les fichiers statiques (`src/`).
- Aucun téléchargement (`curl`, `npm`, etc.) au démarrage du conteneur.

## 3. Taille mesurée en local
*(À mesurer après le build final avec `docker images`)* :
- **Commande de build** : `docker build -t fennec:latest .`
- **Taille sur disque** : `[À compléter]`
- **Test hors ligne** : `docker run --network none -p 8080:80 fennec:latest` → `[À vérifier]`
