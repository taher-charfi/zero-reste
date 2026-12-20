<div align="center">

# 🍞 Zéro Reste

**Sauver · Partager · Cuisiner**

Application web contre le gaspillage alimentaire à Tunis.

![Angular](https://img.shields.io/badge/Angular-19-DD0031?logo=angular&logoColor=white)
![Express](https://img.shields.io/badge/Express-TypeScript-3178C6?logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-OpenStreetMap-199900?logo=leaflet&logoColor=white)

<img src="docs/captures/accueil.jpg" alt="Page d'accueil de Zéro Reste" width="90%">

</div>

> Projet universitaire (Projet Web, INDP2D, 2025/2026, groupe 2). Les données sont fictives et aucun paiement réel n'est effectué.

## Sommaire

- [Le projet](#le-projet)
- [Comment ça marche](#comment-ça-marche)
- [Les fonctionnalités en images](#les-fonctionnalités-en-images)
- [Démos animées](#démos-animées)
- [Architecture et technologies](#architecture-et-technologies)
- [Lancer le projet](#lancer-le-projet)
- [Parcours de test](#parcours-de-test)
- [Documentation](#documentation)
- [Équipe](#équipe)

## Le projet

Chaque soir, les boulangeries, pâtisseries, épiceries et primeurs de Tunis jettent des produits encore bons.
**Zéro Reste** leur donne une seconde vie :

| | |
|---|---|
| 🛒 **Vendre** | Les commerces publient leurs invendus du jour sous forme de **paniers à au moins −50 %**. |
| 🎫 **Réserver** | Les clients réservent un panier en ligne et le **paient sur place** au retrait, avec un ticket (QR code + code à 6 chiffres). |
| 🤝 **Donner** | À l'heure limite, les paniers restants deviennent des **dons** pour les associations, qui réservent la collecte. |
| 🍲 **Cuisiner** | Un service de **recettes par ingrédients**, relié à la même liste de produits, propose des plats et indique les paniers qui complètent une recette. |

## Comment ça marche

```mermaid
flowchart LR
    A["🏪 Le commerce<br/>publie ses invendus"] --> B["🛒 Le client<br/>réserve un panier"]
    B --> C["🎫 Retrait en boutique<br/>code à 6 chiffres"]
    A --> D["⏰ Heure limite :<br/>les restes deviennent des dons"]
    D --> E["🤝 L'association<br/>réserve la collecte"]
    C --> F["🍲 On cuisine<br/>avec les recettes"]
```

Le site a **quatre espaces**, un par rôle :

| Rôle | Ce qu'il fait | Route |
|---|---|---|
| **Client** | cherche, filtre et réserve des paniers, suit ses réservations, laisse un avis | `/paniers`, `/reservations` |
| **Commerçant** | publie des paniers, valide les retraits, donne ses restes | `/commercant` |
| **Association** | voit les dons disponibles par quartier et réserve les collectes | `/association` |
| **Administrateur** | valide les comptes pros, modère les avis, suit les statistiques | `/admin` |

## Les fonctionnalités en images

### 🛒 Côté client

<table>
<tr>
<td width="50%"><img src="docs/captures/paniers.jpg" alt="Liste des paniers"><br><b>Paniers près de vous</b> : filtres par quartier, heure, type de commerce, prix, distance et ingrédient ; vue liste ou carte.</td>
<td width="50%"><img src="docs/captures/fiche.jpg" alt="Fiche d'un panier"><br><b>Fiche panier</b> : contenu, prix, créneau de retrait, adresse sur la carte et réservation.</td>
</tr>
<tr>
<td><img src="docs/captures/ticket.jpg" alt="Ticket de réservation"><br><b>Ticket de retrait</b> : QR code et code à 6 chiffres à montrer au commerçant.</td>
<td><img src="docs/captures/mes-reservations.jpg" alt="Mes réservations"><br><b>Mes réservations</b> : 3 réservations en cours au maximum, annulation possible jusqu'à l'heure prévue.</td>
</tr>
<tr>
<td><img src="docs/captures/recettes-res.jpg" alt="Recettes par ingrédients"><br><b>Recettes</b> : on coche ce qu'on a chez soi, le site propose des plats et les paniers qui les complètent.</td>
<td><img src="docs/captures/impact.jpg" alt="Notre impact"><br><b>Notre impact</b> : paniers sauvés, kilos, dinars économisés et dons, calculés depuis la base.</td>
</tr>
</table>

### 🏪 Côté commerçant

<table>
<tr>
<td width="50%"><img src="docs/captures/commercant.jpg" alt="Espace commerçant"><br><b>Tableau de bord</b> : chiffres du jour, validation d'un retrait par code, paniers en ligne.</td>
<td width="50%"><img src="docs/captures/publier.jpg" alt="Publier un panier"><br><b>Publier un panier</b> : formulaire avec aperçu côté client en direct (réduction d'au moins 50 % vérifiée).</td>
</tr>
<tr>
<td colspan="2"><img src="docs/captures/commercant-dons.jpg" alt="Mes dons" width="60%"><br><b>Mes dons</b> : les restes sont donnés en un clic, puis la collecte est confirmée avec le code de l'association.</td>
</tr>
</table>

### 🤝 Côté association et 🛡️ administration

<table>
<tr>
<td width="50%"><img src="docs/captures/association.jpg" alt="Espace association"><br><b>Espace association</b> : dons disponibles ce soir, filtre par quartier, réservation de la collecte.</td>
<td width="50%"><img src="docs/captures/admin.jpg" alt="Tableau de bord administrateur"><br><b>Administration</b> : validation des commerçants et associations, modération des avis, statistiques.</td>
</tr>
</table>

## Démos animées

<details open>
<summary><b>Un client réserve un panier</b></summary>
<br>
<img src="docs/captures/demo-client-reserver.gif" alt="Démo : réservation d'un panier" width="80%">
</details>

<details>
<summary><b>Un commerçant publie un panier et valide un retrait</b></summary>
<br>
<img src="docs/captures/demo-commercant.gif" alt="Démo : espace commerçant" width="80%">
</details>

<details>
<summary><b>Recherche de recettes par ingrédients</b></summary>
<br>
<img src="docs/captures/demo-recettes.gif" alt="Démo : recettes" width="80%">
</details>

## Architecture et technologies

```mermaid
flowchart LR
    N["🌐 Navigateur<br/>Angular 19"] -- "/api/... (JSON)<br/>cookie httpOnly" --> E["⚙️ API REST<br/>Express + TypeScript"]
    E -- "requêtes typées" --> P["🔷 Prisma<br/>ORM"]
    P --> D[("🐘 PostgreSQL<br/>Neon")]
```

Le navigateur appelle `/api/...` ; en développement, le proxy d'Angular transmet ces appels à Express.
Express vérifie le jeton JWT dans le cookie, applique les règles métier, puis Prisma lit ou écrit dans PostgreSQL.

| Partie | Choix | Pourquoi |
|---|---|---|
| Frontend | Angular 19 (composants standalone) + CSS simple | Framework imposé ; les couleurs de la charte sont des variables CSS dans `src/styles.css` |
| Backend | Node.js + Express, en TypeScript | Même langage que le frontend, API REST simple |
| Base de données | PostgreSQL via l'ORM Prisma | Base relationnelle SQL ; schéma lisible et migrations simples |
| Sécurité | JWT en cookie httpOnly, mots de passe hachés, contrôle des rôles | Chaque route vérifie qui appelle |
| Carte | Leaflet + OpenStreetMap | Gratuit, sans clé ni carte bancaire |

**Règles métier appliquées par l'API** : réduction d'au moins 50 %, 3 réservations en cours au maximum,
blocage après 3 paniers non retirés, code de retrait à 6 chiffres, comptes pros validés par l'administrateur,
restes transformés en dons à l'heure limite.

### Organisation du dépôt

```
zero-reste/
├── frontend/   application Angular (pages, composants, services)
├── backend/    API Express + schéma Prisma + seed + tests
├── docs/       décisions, contrat d'API, backlog, captures
└── .github/    modèles de tâches et de pull requests
```

## Lancer le projet

Il faut **[Node.js](https://nodejs.org) 20 ou plus** et une base **PostgreSQL** (nous utilisons [Neon](https://neon.tech), gratuit).

### 1. Le backend (API)

```bash
cd backend
npm install
cp .env.example .env      # remplir DATABASE_URL, JWT_SECRET, ADMIN_EMAIL, ADMIN_MOT_DE_PASSE
npx prisma db push        # crée les tables
npm run seed              # commerces, paniers, recettes, dons + le compte administrateur
npm start                 # API sur http://localhost:3000/api
```

> Pour l'évaluation : si vous avez reçu notre fichier `.env`, copiez-le dans `backend/` ; la base est déjà
> remplie, il suffit de faire `npm install` puis `npm start`.

### 2. Le frontend (dans un deuxième terminal)

```bash
cd frontend
npm install
npm start                 # site sur http://localhost:4200
```

Le front envoie les appels `/api/...` vers le backend grâce à `frontend/proxy.conf.json`.
**Les deux terminaux doivent rester ouverts.**

### Comptes

Il n'y a pas de compte de test. On crée son compte sur le site (`/inscription`) :

- un **client** est actif tout de suite ;
- un **commerçant** ou une **association** attend la validation de l'administrateur.

Le compte **administrateur** est créé par `npm run seed` avec l'e-mail et le mot de passe écrits dans
`backend/.env` (`ADMIN_EMAIL`, `ADMIN_MOT_DE_PASSE`).
Pour remettre la base à zéro : `npm run seed` dans `backend/` (supprime aussi les comptes créés).

### Tests

Avec l'API lancée, dans un autre terminal :

```bash
cd backend
npm test                  # vérifie les routes principales (lecture seule)
```

## Parcours de test

1. **Client** : créez un compte client, choisissez un panier dans `Paniers` et réservez-le.
   Un ticket avec un QR code et un code à 6 chiffres s'affiche (`Mes réservations`).
2. **Commerçant** : déconnectez-vous et créez un compte commerçant. Il est « en attente de validation ».
3. **Administrateur** : connectez-vous avec le compte admin du `.env` et validez la demande.
4. **Commerçant** : reconnectez-vous et publiez un panier (au moins −50 %). Il apparaît tout de suite dans `Paniers`.
5. **Retrait** : réservez ce panier avec le compte client puis, côté commerçant, saisissez le code du ticket.
6. **Dons** : côté commerçant, cliquez « Donner les N restant(s) ». Créez un compte association, faites-le
   valider, puis réservez la collecte dans `Espace association`. Le commerçant saisit le code dans « Mes dons ».
7. À voir aussi : `Recettes`, `Notre impact`, la fiche d'un commerce (carte et avis), `À propos`.

### Ce qui passe par l'API et ce qui est encore simulé

| Partie | État |
|---|---|
| Paniers, commerces, recettes, avis | ✅ API + base de données |
| Inscription, connexion, profil, suppression du compte | ✅ API |
| Réservation (stock, limites, blocage), ticket, annulation, avis | ✅ API |
| Commerçant : publier, retirer de la vente, valider un retrait, client non venu | ✅ API |
| Admin : valider / refuser les comptes pros, masquer un avis, statistiques | ✅ API |
| Dons et collectes des associations | ✅ API |
| Chiffres de l'accueil et de « Notre impact » | ✅ API (calculés depuis la base) |
| Notifications, favoris, ingrédients cochés | 💾 dans le navigateur (localStorage) |

Pour pouvoir tester à toute heure, l'API ne bloque pas les réservations après l'heure limite réelle.
Mettre `MODE_DEMO=false` dans `backend/.env` pour appliquer les vrais horaires.

## Documentation

- [Décisions du projet](docs/decisions.md) : tout ce qu'on a tranché ensemble.
- [Contrat d'API](docs/api-contract.md) : toutes les routes du backend.
- [Backlog](docs/backlog.md) : les tâches par étape.
- [Comment on travaille](CONTRIBUTING.md) : branches, commits, pull requests.

## Équipe

| Membre | Rôle |
|---|---|
| Taher Charfi | partie front end |
| Jesser Slimi | partie back end |

## Utilisation de l'intelligence artificielle

Conformément à la consigne, nous déclarons ici l'usage d'outils d'IA dans ce projet :

- **Claude Design** (Anthropic) : aide à la création des maquettes des pages et du logo, à partir de notre charte graphique (couleurs, ambiance, photos choisies).
- **Claude Code** (Anthropic) : assistant de programmation utilisé pour écrire une grande partie du code du frontend (Angular) et du backend (Express, Prisma), ainsi que la documentation.

Les choix fonctionnels (règles métier, parcours, pages) ont été décidés par l'équipe et sont listés dans [docs/decisions.md](docs/decisions.md). Nous avons relu, testé et corrigé le code produit.

## Crédits

Les photos viennent de Wikimedia Commons, sous licence libre. Les auteurs et les licences sont listés dans [docs/credits-photos.md](docs/credits-photos.md). Les icônes sont les Doodle Icons de Khushmeen (licence CC0). Carte © contributeurs d'OpenStreetMap.
