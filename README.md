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
| Frontend | Angular (composants standalone, signals) + Tailwind CSS | Framework imposé ; Tailwind reprend directement les couleurs et tailles de notre charte |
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

*Cette section sera complétée quand le frontend et le backend seront initialisés.*

## Documentation

- [Décisions du projet](docs/decisions.md) : tout ce qu'on a tranché ensemble.
- [Backlog](docs/backlog.md) : les tâches par étape.
- [Comment on travaille](CONTRIBUTING.md) : branches, commits, pull requests.

## Crédits

Les photos viennent de Wikimedia Commons, sous licence libre. Les auteurs seront cités sur la page Crédits du site. Les icônes sont les Doodle Icons de Khushmeen (licence CC0).
