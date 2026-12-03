# Réponse à `question.md`

> **Question :** comment l'objet peut actualiser les valeurs si on n'est pas connecté à internet ? Par Bluetooth avec un Arduino ?

## Réponse courte
**Oui, dans la vraie vie, ce serait du Bluetooth (ou une autre liaison radio locale) — et ça n'a pas besoin d'internet.**
**Mais pour la Nuit, on n'a pas besoin de vrai Arduino : on simule l'objet en JavaScript, directement dans le navigateur, donc ça marche hors ligne automatiquement.**

## 1. Dans la vraie vie : internet ≠ connexion locale
Il ne faut pas confondre :
- **Internet** = parler à un serveur lointain (via 4G, Wi-Fi d'une box, satellite…). → **absent dans le désert**.
- **Liaison locale** = deux appareils proches qui se parlent **directement**, sans passer par internet. → **marche partout**.

Un vrai capteur sur l'explorateur enverrait ses mesures au téléphone par une liaison locale :

| Technologie | Portée | Usage typique |
|---|---|---|
| **Bluetooth Low Energy (BLE)** | ~10–50 m | Montre, bracelet cardio, capteur sur le corps → téléphone |
| **Wi-Fi local** (ESP32 en point d'accès) | ~50 m | Station météo du camp → téléphone |
| **LoRa** | plusieurs km | Balise du camp / robot QrX16 → explorateur en sortie |

Internet (ou plutôt un **satellite**, type balise Iridium/Garmin inReach) ne servirait que pour **envoyer un résumé au QG**.

👉 À écrire dans la description de l'objet pour être crédible au jury : *« transmet ses mesures au téléphone en Bluetooth Low Energy, sans internet »*.

## 2. Pour la Nuit : le jumeau numérique
Le défi Ctrl+Alt+Lab dit explicitement : **« Aucun matériel n'est nécessaire »** et demande un **jumeau numérique** = une copie virtuelle de l'objet.
- Le code JavaScript **fabrique** les mesures (cycle, dérive, bruit) toutes les secondes, **dans le navigateur**.
- Comme rien ne vient d'internet, **ça continue de marcher en mode avion** — c'est parfait pour le hors ligne (Frugal AI, Getlink).

## 3. Et un vrai Arduino en Bluetooth, c'est possible ?
Techniquement oui (API **Web Bluetooth**), mais **déconseillé cette nuit** :
- ❌ **Web Bluetooth ne marche pas sur iPhone** (Safari ne le supporte pas) → ton iPhone 13 mini ne pourrait pas le tester, ni une partie du jury.
- ❌ Il faut le matériel (Arduino/ESP32 avec BLE + capteurs), du code embarqué en plus, et le jury ne l'aura pas sous la main en visitant le site.
- ✅ Idée bonus **seulement s'il reste du temps** : un bouton « Connecter un vrai capteur (Bluetooth) » sur Android, la simulation restant le mode par défaut.

## 4. Remarques sur `src/JSON/contenu/identite.json`
Bien joué, le JSON est valide 👍. Deux remarques :
1. **« drone » ne colle pas avec ce qu'il mesure** : un drone ne peut pas mesurer la **température corporelle** et le **pouls** de l'explorateur — il faut un capteur **porté sur le corps**. Propositions :
   - **« Patch Fennec »** / **« Bracelet Fennec »** : porté au poignet ou collé sur la peau → température corporelle, pouls (+ accéléromètre pour la vigilance = volet télé-assistance du sujet).
   - Et éventuellement un 2ᵉ objet **« Balise Oasis »** au camp → température de l'air, humidité, vent.
   Le défi note la **pertinence de l'objet** sur 5 points : un objet logique, c'est des points faciles.
2. **Il manque** « où il est installé » (exigé par le défi) et le **FR/EN**. Format conseillé (cf. `AGENTS.md`) :
```json
{
  "app": { "nom": "Fennec", "slogan_fr": "Jamais seul dans le désert", "slogan_en": "Never alone in the desert" },
  "objet": {
    "nom": "Bracelet Fennec",
    "description_fr": "Bracelet connecté porté par l'explorateur.",
    "description_en": "Smart wristband worn by the explorer.",
    "emplacement_fr": "Au poignet de l'explorateur",
    "emplacement_en": "On the explorer's wrist",
    "utilite_fr": "Surveiller en temps réel les signes de fatigue et prévenir les coups de chaleur lors d'un effort prolongé.",
    "utilite_en": "Monitor fatigue signs in real time and prevent heat stroke during prolonged effort.",
    "transmission": "Bluetooth Low Energy vers le téléphone, sans internet",
    "mesures": [
      { "id": "temperature_corporelle", "fr": "Température corporelle", "en": "Body temperature", "unite": "°C" },
      { "id": "pouls", "fr": "Fréquence cardiaque", "en": "Heart rate", "unite": "bpm" }
    ]
  }
}
```
Le dossier `src/JSON/contenu/` est OK, on garde cet emplacement (le code ira lire là).
