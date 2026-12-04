# Comment marche l'IA de Fennec

> Explication simple de l'IA frugale de Fennec (défi **Frugal AI**).
> Code : [`src/ia.js`](src/ia.js) · Modèle : [`src/JSON/modele-risque.json`](src/JSON/modele-risque.json) · Démo : https://biggerdude.github.io/nuit-info-2026/#assistant

---

## 1. « Frugal », ça veut dire quoi ?
**Frugal = sobre, économe, qui se contente de peu.** Un repas frugal, c'est un repas simple et léger.

Une **IA frugale**, c'est une IA qui :
- **consomme très peu** : peu de mémoire, peu de calcul, peu de batterie ;
- **n'a pas besoin d'internet** ;
- **tourne sur un petit appareil** (un vieux téléphone par exemple).

**Pour comparer :**

| | ChatGPT | L'IA de Fennec |
|---|---|---|
| Où elle tourne | D'énormes serveurs avec des milliers de cartes graphiques | **Dans le téléphone** |
| Taille | Des centaines de **milliards** de nombres (des centaines de Go) | **4 poids** (le fichier fait ~1 Ko) |
| Internet | Obligatoire | **Pas besoin** |
| Énergie | Énorme | Quasi nulle |

C'est exactement ce que demande le défi : **une IA utile, même sans internet et avec peu de moyens.** Pour un explorateur dans le désert, sans réseau et avec une batterie limitée, c'est parfaitement adapté.

---

## 2. Comment marche notre IA : le risque de coup de chaleur

### L'idée, avec une image
Imaginez un **médecin qui regarde l'explorateur** et se demande : *« Est-ce qu'il va faire un coup de chaleur dans la prochaine demi-heure ? »*

Il regarde 4 indices, et **certains comptent plus que d'autres** :
1. 🌡️ **Sa température corporelle** : l'indice **le plus important**.
2. ❤️ **Son pouls** : important.
3. ☀️ **La chaleur de l'air** : ça compte un peu.
4. 📈 **Est-ce que sa température monte ?** S'il est à 38 °C mais que ça grimpe vite, c'est plus inquiétant que 38 °C stable.

L'IA fait **exactement la même chose, avec des nombres**.

### Étape 1 : chaque indice reçoit un « poids », c'est-à-dire son importance

| Indice | Poids (importance) |
|---|---|
| Température corporelle | **2,2** (le plus important) |
| Pouls | 0,9 |
| Tendance (ça monte ?) | 1,0 |
| Température de l'air | 0,5 (le moins important) |

### Étape 2 : on regarde à quelle distance chaque indice est de la zone dangereuse
Pour chaque indice, on a fixé un **point de référence**, la limite où ça commence à devenir dangereux :
- température corporelle : **38 °C** ;
- pouls : **120 bpm** ;
- air : **38 °C** ;
- tendance : **0** (stable).

Si la valeur est **au-dessus** de la référence, l'indice **pousse le risque vers le haut**. **En dessous**, il le pousse **vers le bas**.

### Étape 3 : on additionne tout (exemple concret)
**Situation : l'explorateur se repose à l'ombre.** Température 37 °C, pouls 70, air 30 °C, température stable.

| Indice | Distance à la référence | × poids | = contribution |
|---|---|---|---|
| Température 37 °C | 1 degré **en dessous** de 38 → **−1** | × 2,2 | **−2,2** ▼ |
| Pouls 70 | 50 en dessous de 120, soit 2,5 « unités » → **−2,5** | × 0,9 | **−2,25** ▼ |
| Air 30 °C | 8 en dessous de 38, soit 1,6 unité → **−1,6** | × 0,5 | **−0,8** ▼ |
| Tendance stable | **0** | × 1,0 | **0** |
| Point de départ (biais) | | | **−1,5** |
| **TOTAL (le score)** | | | **−6,75** |

Le score est **très négatif** : tout va bien.

*(L'« unité » sert à comparer des choses différentes : 1 °C de température, ce n'est pas pareil que 1 battement de cœur. On a décidé que 20 battements de pouls « valent » autant que 1 °C de température corporelle, et 5 °C d'air autant que 1 °C corporel.)*

### Étape 4 : on transforme le score en pourcentage
Une formule mathématique, la **sigmoïde**, transforme n'importe quel score en **pourcentage entre 0 et 100 %** :

```
score très négatif  (−6)   →   ≈ 0 %     🟢 Risque faible
score autour de 0   ( 0)   →    50 %     🟠 Incertain
score très positif  (+6)   →   ≈ 100 %   🔴 Risque élevé
```

La formule complète :
```
score        = biais + Σ poids × (valeur − référence) / unité
probabilité  = 1 / (1 + e^(−score))
```

Avec −6,75, on obtient **0 %**.

**Même calcul pendant une montée de dune en plein soleil** (38,3 °C, pouls 130, air 42 °C, température qui monte) : le score devient positif, environ **+1,6**, ce qui donne **≈ 83 % → Risque élevé**. L'IA alerte alors **avant même** que la température atteigne le seuil d'alerte de 38,5 °C, grâce à la tendance qui monte.

### C'est vraiment de l'IA ?
**Oui.** Ce calcul s'appelle une **régression logistique**. C'est un des modèles de base du **machine learning**, utilisé par exemple pour les filtres anti-spam ou dans certains outils de diagnostic médical. ChatGPT fonctionne sur un principe proche (des nombres multipliés par des poids, puis additionnés), mais avec des **milliards** de poids au lieu de 4.

**Limite honnête :** en vrai machine learning, les poids sont **appris** automatiquement à partir de milliers d'exemples de vrais patients. Nous n'avons pas ces données, donc **nous les avons réglés à la main** à partir des seuils médicaux de [`seuils.json`](src/JSON/contenu/seuils.json). Le principe est le même, seule l'origine des poids diffère.

---

## 3. Quand l'IA ne sait pas : « Incertain »
Une bonne IA doit **savoir dire qu'elle n'est pas sûre**. La nôtre affiche **« Incertain »** quand :
- le pourcentage est **entre 35 et 65 %**, donc elle hésite ;
- les **données sont douteuses** : pas assez de mesures, ou un **capteur bloqué** (le pouls affiche 10 fois exactement le même nombre, ce qui n'arrive jamais chez un vrai humain).

Dans ces cas, elle conseille : *« Je ne suis pas sûr : ralentis, bois, et vérifie comment tu te sens. »*

---

## 4. Le bouton « Pourquoi ce résultat ? »
Il affiche le **tableau de l'étape 3** : la contribution de chaque indice, ▲ en rouge s'il fait monter le risque, ▼ en vert s'il le fait baisser. L'explorateur (et le jury) **comprend pourquoi** l'IA dit ça. On parle d'**IA explicable**.

---

## 5. L'assistant qui répond aux questions
C'est une autre petite IA, de **recherche** cette fois. Elle ne « comprend » pas vraiment la question, elle **cherche la meilleure réponse** dans les contenus de l'application ([`quiz.json`](src/JSON/contenu/quiz.json), [`alertes.json`](src/JSON/contenu/alertes.json)).

**Exemple :** on tape *« Que faire pendant une tempête de sable ? »*
1. Elle **garde les mots importants** : `tempete`, `sable`. Elle retire « que », « faire », « une », et enlève les accents.
2. Elle cherche quelle fiche (une explication du quiz ou une alerte) contient **le plus de ces mots**.
3. Un mot **rare** compte plus qu'un mot **courant**. « sable » n'apparaît que dans 2 fiches, donc il est très parlant. « désert » apparaît partout, donc il ne sert presque à rien pour départager. C'est le principe des **moteurs de recherche** (on l'appelle **TF-IDF**).
4. Elle répond avec la fiche gagnante **et sa source** (« quiz.json n°4 »).
5. Si aucune fiche ne correspond assez : **« Je ne sais pas »**. Elle **n'invente jamais**, contrairement à ChatGPT qui peut inventer des réponses.

Les questions sur la situation actuelle (« quel est mon risque ? ») sont répondues directement par le modèle de risque, en direct.

---

## 6. Mesures de frugalité
En bas de la section « Assistant IA », l'application affiche :
- le **temps moyen de calcul** du risque (moyenne sur 1000 calculs, en microsecondes) ;
- la **taille du modèle** (~1 130 octets) ;
- « 100 % hors ligne, sans serveur ».

Tout fonctionne **en mode avion**, grâce à la PWA et au service worker qui gardent l'application dans le téléphone.

---

## En résumé, en une phrase
> *Fennec contient une IA frugale : un modèle de régression logistique de 1 Ko qui calcule, dans le téléphone et sans internet, la probabilité d'un coup de chaleur à partir de 4 mesures du bracelet. Il explique son résultat, dit quand il n'est pas sûr, et un assistant de recherche répond aux questions en citant ses sources.*
