# Passation front-end → back-end

État au 14/11/2026. Ce document est pour Jesser, qui construit l'API.
Le contrat détaillé de chaque route est dans [`api-contract.md`](api-contract.md).

---

## 1. Où on en est

Le **front-end Angular est terminé** : toutes les pages publiques et les 4 espaces (client,
commerçant, association, admin). Il n'y a **pas encore de backend**. Le front simule tout :

- les données publiques (paniers, commerces, recettes) sont lues dans des fichiers JSON
  (`frontend/public/donnees/*.json`) ;
- les comptes, réservations, dons, favoris et notifications sont enregistrés dans le
  **localStorage** du navigateur.

Le travail du backend : fournir les routes de `api-contract.md`. Ensuite, on remplace le
contenu des services Angular (un fichier par service) par des appels `HttpClient`. **Les pages
ne changent presque pas**, parce que l'API renvoie les mêmes objets que ceux du front.

Historique Git (toutes fusionnées dans `main`) :

| PR | Contenu |
|---|---|
| #1 – #7 | Pages publiques : paniers + carte, accueil, fiche panier, recettes, recette détaillée, fiche commerce, impact, à propos, 404 |
| #8 | Connexion, inscription en 2 étapes, mot de passe oublié, Mon compte |
| #9 | Réserver un panier, ticket avec QR code, Mes réservations, Laisser un avis |
| #10 | Mon impact (badges), Favoris, Profil, Notifications, compte bloqué |
| #11 | Espace commerçant : tableau de bord, valider un retrait, publier un panier, dons |
| #12 | Espace association : dons disponibles, collectes |
| #13 | Espace admin : validation des comptes pros, modération des avis |

---

## 2. Lancer le front

```bash
cd frontend
npm install
npm start          # http://localhost:4200
```

`npm start` doit être lancé **dans `frontend/`** (pas à la racine du dépôt).

Choix techniques du front (voir `decisions.md`) : Angular 19 avec des composants standalone et
une syntaxe de base (`*ngFor`, `*ngIf`, `[(ngModel)]`), du CSS simple avec la charte en
variables (`src/styles.css`), Leaflet pour les cartes et `qrcode` pour le QR code.
Pas de Tailwind, pas de signals.

### Comptes de démonstration

Mot de passe : `demo1234` pour tous.

| E-mail | Rôle | Remarque |
|---|---|---|
| `client@demo.tn` | Client (Sana Ben Ali) | a un historique de 3 réservations |
| `commercant@demo.tn` | Commerçant (Mourad Trabelsi) | **Boulangerie Le Bon Pain**, commerce n° 1 |
| `association@demo.tn` | Association (Leila Gharbi) | **Association Ksar El Khir** |
| `admin@demo.tn` | Administrateur | |
| `primeur.ariana@demo.tn`, `patisserie.amel@demo.tn`, `resto.coeur@demo.tn` | Pros **en attente** | créés quand l'admin ouvre `/admin` |

Le **seed Prisma** doit recréer ces comptes, avec les mêmes données que les JSON du front (les
noms de photos correspondent aux fichiers dans `frontend/public/photos/`).

---

## 3. Les pages et ce qu'elles utilisent

| Route | Page (dossier `src/app/pages/`) | Accès | Routes API utilisées |
|---|---|---|---|
| `/` | accueil | tous | `GET /paniers`, `GET /recettes` |
| `/paniers` | paniers (liste + carte + filtres) | tous | `GET /paniers` |
| `/paniers/:id` | fiche-panier | tous (réserver : client) | `GET /paniers/:id`, `GET /recettes`, `POST /reservations` |
| `/recettes` | recettes (score par ingrédients) | tous | `GET /recettes`, `GET /paniers`, favoris |
| `/recettes/:id` | recette-detail | tous | `GET /recettes/:id`, `GET /paniers` |
| `/commerces/:id` | fiche-commerce | tous | `GET /commerces/:id`, `GET /paniers`, suivre |
| `/impact` | impact | tous | `GET /impact` |
| `/a-propos` | a-propos (contact + crédits) | tous | `POST /contact` (crédits = JSON statique, on le garde) |
| `/connexion` | connexion | visiteur | `POST /auth/connexion` |
| `/inscription` | inscription (2 étapes) | visiteur | `POST /auth/inscription` |
| `/mot-de-passe-oublie` | mot-de-passe | visiteur | `POST /auth/mot-de-passe-oublie` |
| `/compte` | compte (raccourcis selon le rôle) | connecté | `GET /auth/moi`, `GET /notifications` |
| `/profil` | profil | connecté | `PATCH /moi`, `PUT /moi/mot-de-passe`, `DELETE /moi` |
| `/reservations` | reservations | client | `GET /reservations`, annulation |
| `/reservations/:id` | confirmation (ticket QR) | client | `GET /reservations/:id`, annulation |
| `/avis/:id` | avis | client | `POST /reservations/:id/avis` |
| `/mon-impact` | mon-impact (badges) | client | `GET /reservations` (calcul côté front) |
| `/favoris` | favoris | client | favoris + `GET /commerces`, `GET /recettes` |
| `/notifications` | notifications | connecté | `GET /notifications`, marquer lu |
| `/commercant` | commercant (tableau de bord) | commerçant validé | `/commercant/*` |
| `/commercant/publier` | publier | commerçant validé | `POST /commercant/paniers` |
| `/association` | association | association validée | `/association/*` |
| `/admin` | admin | admin | `/admin/*` |

Les pages réservées font une simple vérification dans `ngOnInit` : si le rôle ne convient pas,
elles redirigent vers `/connexion` ou `/compte`. **Le backend doit refaire toutes les
vérifications** (rôle, propriétaire, statut) : le front ne protège rien.

---

## 4. Ce qui est simulé aujourd'hui et ce qui le remplacera

| Service front (`src/app/services/`) | Simule avec | Sera remplacé par |
|---|---|---|
| `panier.service.ts` | `donnees/paniers.json` | `GET /api/paniers` |
| `commerce.service.ts` | `donnees/commerces.json` | `GET /api/commerces` |
| `recette.service.ts` | `donnees/recettes.json` | `GET /api/recettes` |
| `auth.service.ts` | localStorage `utilisateurConnecte`, `comptesInscrits` | `/api/auth/*`, `/api/moi`, `/api/admin/comptes` |
| `reservation.service.ts` | localStorage `reservations` | `/api/reservations`, `/api/commercant/reservations`, `/api/commercant/retraits` |
| `notification.service.ts` | fabrique les notifications à partir des réservations ; localStorage `notificationsLues` | `/api/notifications` |
| `placard.service.ts` | localStorage `recettesFavorites`, `mesIngredients` | `/api/moi/recettes-favorites` (les ingrédients cochés **restent** dans le navigateur) |
| fiche-commerce + favoris | localStorage `commercesSuivis` | `/api/moi/commerces-suivis` |
| `commercant.service.ts` | localStorage `paniersPublies` | `/api/commercant/paniers` |
| `don.service.ts` | localStorage `dons` | `/api/commercant/dons`, `/api/association/dons` |
| admin | localStorage `avisMasques` | `/api/admin/avis` |

Les boutons « Démonstration » (bloquer le compte client, simuler la décision de l'admin) ne
serviront plus quand le backend sera là : on les enlèvera. On les remplacera par l'**horloge de
démo** de l'admin, prévue dans `decisions.md`.

---

## 5. Ordre de travail conseillé pour le backend

1. **Étape 0** : Express + TypeScript, Prisma connecté à Neon (`backend/.env` → `DATABASE_URL`,
   jamais commité), CORS / proxy, gestion d'erreurs `{ "erreur": "..." }`.
2. **Schéma Prisma + seed** à partir de `frontend/public/donnees/*.json` et des comptes de démo
   (section 7 de `api-contract.md`).
3. **Lecture publique** : `GET /paniers`, `/commerces`, `/recettes`, `/impact`. Le front peut
   déjà basculer ces 3 services.
4. **Authentification** : inscription, connexion, `moi`, déconnexion (cookie JWT httpOnly).
5. **Réservations client** : réserver (transaction sur le stock), annuler, avis.
6. **Commerçant** : publier, valider un code, non retiré, donner.
7. **Association** et **admin**.
8. **Tâche planifiée** chaque minute : passage en don, non-retraits, blocage 7 jours, dons
   expirés (section 6 du contrat).
9. Notifications, favoris, profil, contact.

Après chaque étape, on remplace le service front correspondant (petite PR à chaque fois).

### Brancher le front sur l'API (à faire côté front)

- Ajouter `frontend/proxy.conf.json` pour envoyer `/api` vers `http://localhost:3000`, et
  `"proxyConfig": "proxy.conf.json"` dans `angular.json` (cible `serve`). Le cookie reste alors
  sur la même origine : **pas besoin de CORS ni de `withCredentials` en développement**.
- Exemple de service une fois branché (même style simple) :

```ts
getPaniers(): Observable<Panier[]> {
  return this.http.get<Panier[]>('/api/paniers');
}
```

- Les méthodes qui renvoient aujourd'hui une valeur directement (`reserver()` renvoie un id,
  `connexion()` renvoie un message d'erreur...) renverront un `Observable`. Les pages
  s'abonneront avec `.subscribe()` et liront `erreur.error.erreur` en cas d'échec.

---

## 6. Écarts entre le front et `decisions.md` (à trancher ensemble)

| Sujet | Front actuel | `decisions.md` | Proposition |
|---|---|---|---|
| Code de collecte d'un don | 4 chiffres ; « Collecte faite » sans saisie du code | 6 chiffres saisis par le commerçant | API : **6 chiffres + saisie du code** ; ajouter un champ côté front |
| Passage en don | bouton manuel « Donner les restants » | automatique à l'heure limite **et** possible plus tôt | API : les deux (tâche planifiée + route manuelle) |
| Paniers publiés par un commerçant | n'apparaissent pas dans `/paniers` (simulation) | visibles par tous | réglé automatiquement avec l'API |
| Premier panier d'un nouveau commerce | publié directement | attend la validation admin | API : statut `a_valider` ; route admin à ajouter (phase suivante) |
| Poids du panier | 1,5 kg fixe par panier | saisi par le commerçant | API : champ `poidsKg` (1,5 par défaut) ; ajouter le champ au formulaire |
| Annulation par le commerçant (avec motif) | absente | prévue | route prévue dans le contrat, page à faire |
| Suspension d'un compte, gestion recettes / ingrédients, export CSV, horloge de démo | absents | prévus (admin) | après le MVP |
| Lien « mot de passe oublié » | affiché à l'écran, page « nouveau mot de passe » absente | lien affiché à l'écran | route prévue ; page front à ajouter |
| Le commerçant voit l'e-mail du client | oui (début de l'e-mail) | – | API : renvoyer seulement `client: "Yassine K."` |
| Recherche des dons par rayon (5 km) | filtre par quartier | rayon autour de l'association | API : `?quartier=` d'abord, rayon plus tard |

---

## 7. Règles Git (rappel)

- Une branche par fonctionnalité depuis `main` à jour (`feature/api-auth`, `feature/api-reservations`...).
- Avant la PR : `git fetch && git merge-tree --write-tree origin/main HEAD` pour vérifier
  qu'il n'y a pas de conflit.
- PR puis fusion avec **merge commit** (pas de squash), puis `git checkout main && git pull`.
- `backend/.env` contient les identifiants Neon : il est dans `.gitignore`, **ne jamais le
  commiter**. Seul `backend/.env.example` (sans vraie valeur) peut être versionné.
