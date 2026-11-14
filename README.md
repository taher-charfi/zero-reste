# Zéro Reste

Application web contre le gaspillage alimentaire à Tunis.

- Les commerces publient leurs invendus du jour sous forme de paniers à prix réduit.
- Les clients les réservent et les paient sur place au retrait.
- À l'heure limite, les paniers restants deviennent des dons pour les associations.
- Un service de recettes, relié à la même liste d'ingrédients, propose des plats à partir de ce qu'on a chez soi et indique les paniers qui complètent une recette.

> Projet universitaire (Projet Web, INDP2D, 2025/2026). Les données sont fictives et aucun paiement réel n'est effectué.

## Équipe

| Membre | Rôle |
|---|---|
| Taher Charfi | partie front end  |
| Jesser Slimi | partie back end |

## Technologies

| Partie | Choix | Pourquoi |
|---|---|---|
| Frontend | Angular 19 (composants standalone) + CSS simple | Framework imposé ; les couleurs de la charte sont des variables CSS dans `src/styles.css` |
| Backend | Node.js + Express, en TypeScript | Même langage que le frontend, API REST simple |
| Base de données | PostgreSQL via l'ORM Prisma | Base relationnelle SQL ; schéma lisible et migrations simples |
| Carte | Leaflet + OpenStreetMap | Gratuit, sans clé ni carte bancaire |

## Organisation du dépôt

```
zero-reste/
├── frontend/   application Angular
├── backend/    API Express + Prisma
├── docs/       décisions, backlog, design
└── .github/    modèles de tâches et de pull requests
```

## Lancer le projet

Il faut **Node.js 20 ou plus** et une base **PostgreSQL** (nous utilisons Neon, gratuit).

### 1. Le backend (API)

```bash
cd backend
npm install
cp .env.example .env      # remplir DATABASE_URL, JWT_SECRET, ADMIN_EMAIL, ADMIN_MOT_DE_PASSE
npx prisma db push        # crée les tables
npm run seed              # commerces, paniers, recettes + le compte administrateur
npm start                 # API sur http://localhost:3000/api
```

### 2. Le frontend (dans un deuxième terminal)

```bash
cd frontend
npm install
npm start                 # site sur http://localhost:4200
```

Le front envoie les appels `/api/...` vers le backend grâce à `frontend/proxy.conf.json`.
**Les deux doivent tourner en même temps.**

### Comptes

Il n'y a pas de compte de test. On crée son compte sur le site (`/inscription`) :

- un **client** est actif tout de suite : il peut réserver un panier ;
- un **commerçant** ou une **association** attend la validation de l'administrateur.

Le compte **administrateur** est créé par `npm run seed` avec l'e-mail et le mot de passe
écrits dans `backend/.env` (`ADMIN_EMAIL`, `ADMIN_MOT_DE_PASSE`). Quand il valide un commerçant,
son commerce est créé et il peut publier des paniers, qui apparaissent dans `/paniers`.

Pour remettre la base à zéro : `npm run seed` dans `backend/` (attention : supprime aussi les comptes créés).

### Tests

Avec l'API lancée, dans un autre terminal :

```bash
cd backend
npm test                  # vérifie les routes principales (lecture seule)
```

### Ce qui passe par l'API et ce qui est encore simulé

| Partie | État |
|---|---|
| Paniers, commerces, recettes, avis | **API + base de données** |
| Inscription, connexion (JWT en cookie httpOnly), profil, suppression du compte | **API** |
| Réservation (stock, 3 en cours max, blocage après 3 non-retraits), ticket, annulation, avis | **API** |
| Commerçant : publier, mettre hors ligne, valider un code de retrait, client non venu | **API** |
| Admin : valider / refuser les comptes pros, masquer un avis, statistiques | **API** |
| Dons et collectes des associations | simulés dans le navigateur (localStorage) |
| Notifications, favoris, ingrédients cochés | dans le navigateur |
| Chiffres de la page « Notre impact » | fictifs |

Le contrat complet de l'API est dans [docs/api-contract.md](docs/api-contract.md).
Pour pouvoir tester à toute heure, l'API ne bloque pas les réservations après l'heure limite réelle.
Mettre `MODE_DEMO=false` dans `backend/.env` pour appliquer les vrais horaires.

## Documentation

- [Décisions du projet](docs/decisions.md) : tout ce qu'on a tranché ensemble.
- [Contrat d'API](docs/api-contract.md) : toutes les routes du backend.
- [Backlog](docs/backlog.md) : les tâches par étape.
- [Comment on travaille](CONTRIBUTING.md) : branches, commits, pull requests.

## Crédits

Les photos viennent de Wikimedia Commons, sous licence libre. Les auteurs et les licences sont listés dans [docs/credits-photos.md](docs/credits-photos.md). Les icônes sont les Doodle Icons de Khushmeen (licence CC0).
