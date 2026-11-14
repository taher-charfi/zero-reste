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
cp .env.example .env      # puis coller le lien Neon dans DATABASE_URL
npx prisma db push        # crée les tables
npm run seed              # remplit la base avec les données de démo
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

### Comptes de démonstration

Mot de passe : `demo1234`.

| E-mail | Rôle | À essayer |
|---|---|---|
| `client@demo.tn` | Client | réserver un panier, ticket QR, annuler, laisser un avis, Mon impact |
| `commercant@demo.tn` | Commerçant (Boulangerie Le Bon Pain) | valider le code `316507`, publier un panier (il apparaît dans `/paniers`) |
| `association@demo.tn` | Association | réserver une collecte de dons |
| `admin@demo.tn` | Administrateur | valider ou refuser les 3 demandes en attente, masquer un avis |

Pour remettre la base à zéro : `npm run seed` dans `backend/`.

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
Le mode démo (`MODE_DEMO`, actif par défaut) permet de réserver à toute heure, sans tenir compte
de l'heure limite réelle.

## Documentation

- [Décisions du projet](docs/decisions.md) : tout ce qu'on a tranché ensemble.
- [Contrat d'API](docs/api-contract.md) : toutes les routes du backend.
- [Passation](docs/HANDOFF.md) : état du front et du back, ce qui reste.
- [Backlog](docs/backlog.md) : les tâches par étape.
- [Comment on travaille](CONTRIBUTING.md) : branches, commits, pull requests.

## Crédits

Les photos viennent de Wikimedia Commons, sous licence libre. Les auteurs sont cités sur la page À propos du site (section Crédits). Les icônes sont les Doodle Icons de Khushmeen (licence CC0).
