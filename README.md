# Test de dactylographie — Français 🇫🇷

Un clone épuré du test de frappe de [10fastfingers](https://10fastfingers.com/typing-test/french),
**entièrement en français**, avec historique persisté côté serveur, classement global,
choix de la durée et thème clair/sombre.

![Stack](https://img.shields.io/badge/React-19-3b82f6) ![Stack](https://img.shields.io/badge/Tailwind-v4-3b82f6) ![Stack](https://img.shields.io/badge/Fastify-5-34c759) ![Stack](https://img.shields.io/badge/SQLite-better--sqlite3-34c759)

## Fonctionnalités

- ⌨️ **Test de frappe** : tapez les mots, validez avec la barre d'espace, le mot courant est surligné, les corrects passent au vert, les erreurs au rouge.
- ⏱️ **Durées au choix** : 15 / 30 / 60 / 120 secondes (le minuteur démarre à la première frappe).
- 📊 **Statistiques** : mots/min (MPM), frappes/min (FPM), mots corrects, erreurs, précision.
- 🗂️ **Historique personnel** persisté côté serveur (par pseudo), avec mini-graphique d'évolution.
- 🏆 **Classement global** des meilleurs scores par durée.
- 🌗 **Thème clair/sombre** suivant le système, mémorisé.
- ✅ **Accents** gérés correctement (normalisation Unicode NFC) ; option « ignorer les accents ».
- 🐳 **Déploiement Docker** en une commande.

## Stack technique

| Couche      | Technologie                                              |
|-------------|----------------------------------------------------------|
| Frontend    | React 19 · TypeScript · Vite 6 · Tailwind CSS v4         |
| Backend     | Node 22 · Fastify 5 · TypeScript                         |
| Base        | SQLite (`better-sqlite3`), fichier sur volume Docker     |
| Déploiement | Docker Compose (nginx + node)                            |

Le thème de couleurs provient de [`Code Couleur.md`](./Code%20Couleur.md) (collé tel quel dans
[`frontend/src/index.css`](./frontend/src/index.css)).

## Démarrage avec Docker (recommandé)

Prérequis : Docker + Docker Compose.

```bash
docker compose up --build
```

Puis ouvrez **http://localhost:8080**.

- Le frontend est servi par **nginx**, qui proxifie `/api` vers le backend.
- La base SQLite est stockée dans le volume **`tt-data`** : l'historique survit à
  `docker compose down` puis `up`.

Pour tout arrêter (en conservant les données) :

```bash
docker compose down
```

Pour repartir de zéro (⚠️ supprime l'historique) :

```bash
docker compose down -v
```

## Développement local (sans Docker)

Deux terminaux.

**Backend** (API sur `http://localhost:3000`) :

```bash
cd backend
npm install
npm run dev
```

**Frontend** (Vite sur `http://localhost:5173`, proxy `/api` → backend) :

```bash
cd frontend
npm install
npm run dev
```

Ouvrez **http://localhost:5173**.

## Architecture

```
.
├── docker-compose.yml          # web (nginx) + api (node) + volume sqlite
├── frontend/                   # SPA React + Tailwind v4
│   ├── nginx.conf              # fallback SPA + cache + proxy /api
│   ├── Dockerfile              # build Vite → nginx
│   └── src/
│       ├── data/words.fr.ts    # corpus de mots français
│       ├── lib/                # shuffle, normalize (NFC), stats, format, api
│       ├── hooks/              # useTypingEngine, useCountdown, useTheme, usePseudo
│       └── components/         # TypingTest, WordsPanel, ResultsPanel, HistoryPanel, Leaderboard…
└── backend/                    # API Fastify
    ├── Dockerfile
    └── src/
        ├── server.ts           # serveur Fastify
        ├── db.ts               # SQLite + schéma
        └── routes/results.ts   # endpoints historique & classement
```

## API

Base : `/api`

| Méthode | Route                                          | Description                                   |
|---------|------------------------------------------------|-----------------------------------------------|
| `POST`  | `/results`                                     | Enregistre un résultat                        |
| `GET`   | `/results?pseudo=…&limit=50`                   | Historique d'un pseudo (récent d'abord)       |
| `DELETE`| `/results?pseudo=…`                            | Efface l'historique d'un pseudo               |
| `GET`   | `/leaderboard?durationSec=60&limit=10`         | Meilleurs scores par durée                    |
| `GET`   | `/health`                                      | Sonde de santé                                |

Corps du `POST /results` :

```json
{
  "pseudo": "Bib",
  "durationSec": 60,
  "wpm": 78,
  "cpm": 390,
  "keystrokes": 390,
  "correctWords": 78,
  "wrongWords": 2,
  "accuracy": 97.5
}
```

## Calcul des scores

Pour une durée `d` secondes :

- **MPM** (mots/min) = `mots_corrects / (d / 60)`
- **FPM** (frappes/min) = `frappes_totales / (d / 60)` (chaque espace de validation compte)
- **Précision** = `mots_corrects / (mots_corrects + mots_erronés) × 100`

La comparaison des mots est **stricte** par défaut (accents et casse comptent), après
normalisation Unicode **NFC** — indispensable en français (« é » peut être encodé de deux façons).
