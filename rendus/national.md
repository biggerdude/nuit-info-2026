# Rendu National — Sujet 2018 : Fennec

> **Équipe** : seul contre tous (Hub Montpellier — IUT Montpellier-Sète)
> **Application** : **Fennec** — *Jamais seul dans le désert* / *Never alone in the desert*
> **URL de l'application** : `[À compléter dès la mise en ligne]`
> **Dépôt** : https://github.com/biggerdude/nuit-info-2026

---

## 1. Présentation du projet
**Fennec** est une application web (PWA) pensée pour mobile, utilisable par un explorateur en situation de fatigue extrême lors d'une mission en solitaire de 121 jours dans le désert du Namib.

Principes de conception :
- **Hors ligne par défaut** : HTML / CSS / JavaScript pur, sans framework ni CDN, données locales (`localStorage`).
- **Ergonomie d'urgence** : gros boutons, messages d'alerte courts (≤ 100 caractères) avec action concrète immédiate, mode sombre, interface bilingue **FR / EN**.

## 2. Les 3 volets du sujet 2018

1. **Cockpit numérique portable** (`#cockpit`)
   - Suivi des mesures environnementales et physiologiques (température de l'air, température corporelle, hygrométrie, vent, pouls, réserve d'eau, indice UV).
   - Seuils sourcés ([src/JSON/contenu/seuils.json](../src/JSON/contenu/seuils.json)) et alertes claires ([src/JSON/contenu/alertes.json](../src/JSON/contenu/alertes.json)).
2. **Check-list, planification, suivi** (`#checklist`)
   - Check-lists de sortie adaptées à la durée et aux conditions (courte, demi-journée, journée complète, sécurisation tempête) avec repérage des éléments critiques ([src/JSON/contenu/checklists.json](../src/JSON/contenu/checklists.json)).
   - Tâches de maintenance et de suivi classées par fréquence (`quotidienne`, `avant-sortie`, `hebdomadaire`, `ponctuelle`) ([src/JSON/contenu/taches.json](../src/JSON/contenu/taches.json)).
3. **Télé-assistance vie** (`#assistance`)
   - Surveillance de la vigilance et des signes de fatigue via le **Bracelet Fennec**, avec remontée d'état vers le QG lorsque la liaison le permet.

## 3. État d'avancement
- Données structurées bilingues (`src/JSON/contenu/`) : **prêtes** (`identite.json`, `seuils.json`, `checklists.json`, `taches.json`, `alertes.json`, `quiz.json`, `textes.json`).
- Interface web (`src/index.html`, `src/style.css`, JS) et déploiement en ligne : **en cours** (personne A).
