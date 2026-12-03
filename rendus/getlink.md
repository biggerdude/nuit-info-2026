# Défi Getlink Eurotunnel — Mode « Traversée sous la Manche »

> **Lien direct** : `[URL de l'appli]#traversee` *(à compléter dès la mise en ligne)*
> **Défi** : Getlink Eurotunnel — Mission sous la Manche

---

## 1. Principe et fonctionnement hors ligne
Le mode **« Traversée sous la Manche »** simule un trajet de ~35 minutes avec connexion coupée ou très dégradée.
Comme l'ensemble de l'application Fennec repose sur du **HTML / CSS / JavaScript pur** sans dépendance externe ni CDN, toutes les fonctionnalités essentielles restent utilisables **hors connexion**.

## 2. Les 5 événements gérés
*(Implémentation dans `src/` en cours — données textuelles et quiz déjà prêts dans `src/JSON/contenu/`)* :
1. 🌊 **Remous** → léger tremblement de l'écran et message clair d'état.
2. 🌑 **Tunnel** → passage automatique en **mode sombre**.
3. 🇬🇧 **Contrôle britannique** → bascule immédiate de toute l'interface **en anglais** (clés `en` de [src/JSON/contenu/textes.json](../src/JSON/contenu/textes.json)).
4. 🇫🇷 **Retour côté français** → retour automatique **en français** (clés `fr` de [src/JSON/contenu/textes.json](../src/JSON/contenu/textes.json)).
5. 🎲 **Pause en famille** → quiz de survie bilingue FR/EN utilisable hors ligne avec explications pédagogiques ([src/JSON/contenu/quiz.json](../src/JSON/contenu/quiz.json), 8 questions).
