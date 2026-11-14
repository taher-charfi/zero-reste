# Contrat d'API – Zéro Reste

Version 1, 14/11/2026. Ce contrat suit **exactement** les modèles du front
(`frontend/src/app/models/*.ts`). Si l'API renvoie ces objets, les pages n'ont presque rien à
changer. Toute modification du contrat se fait par PR sur ce fichier.

Sommaire : [1. Conventions](#1-conventions) · [2. Objets](#2-objets-json) ·
[3. Routes publiques](#3-routes-publiques) · [4. Authentification et profil](#4-authentification-et-profil) ·
[5. Client](#5-client) · [6. Commerçant](#6-commerçant) · [7. Association](#7-association) ·
[8. Admin](#8-admin) · [9. Tâches planifiées](#9-tâches-planifiées) · [10. Seed](#10-seed)

---

## 1. Conventions

- **Préfixe** : toutes les routes commencent par `/api`. Le serveur écoute sur le port `3000` ;
  en développement, Angular passe par un proxy (`/api` → `http://localhost:3000`).
- **Format** : JSON en entrée et en sortie, noms de champs en **français et camelCase**, comme
  dans le front.
- **Identifiants** : nombres entiers (`Int @id @default(autoincrement())`).
- **Argent** : nombre en dinars avec une décimale au plus (`6.5`). Dans Prisma : `Decimal(6,2)`,
  converti en `number` dans la réponse.
- **Heures et dates** : la base stocke des `DateTime`. L'API renvoie **en plus** les textes déjà
  formatés que le front affiche :
  - heure : `"19 h"`, `"18 h 30"` ;
  - créneau : `"19 h – 20 h"` (tiret demi-cadratin `–`) ;
  - date : `"14/11/2026"`.
  Fuseau horaire : `Africa/Tunis`.
- **Authentification** : un jeton JWT dans un cookie `zr_token` (`httpOnly`, `sameSite: 'lax'`,
  `secure` en production, durée 7 jours). Le jeton contient `{ id, role }`.
- **Erreurs** : toujours le même format, avec un **message en français prêt à afficher** :

  ```json
  { "erreur": "Vous avez déjà 3 réservations en cours. Retirez-en une avant de réserver à nouveau." }
  ```

  | Code | Quand |
  |---|---|
  | `400` | données invalides (le message dit lequel) |
  | `401` | pas connecté : `"Connectez-vous pour continuer."` |
  | `403` | mauvais rôle, compte pas validé, compte bloqué |
  | `404` | introuvable **ou** n'appartient pas à l'utilisateur (on ne dit pas lequel) |
  | `409` | conflit : stock épuisé, limite atteinte, déjà fait, e-mail déjà pris |

  Les messages indiqués dans ce document sont ceux que le front affiche déjà : merci de les
  reprendre tels quels.
- **Pages réservées** : `[client]`, `[commercant]`, `[association]`, `[admin]` = rôle exigé.
  Pour commerçant et association, il faut **aussi** `statut = "actif"`, sinon `403`
  `"Votre compte n'est pas encore validé."`.

---

## 2. Objets JSON

### Utilisateur

```json
{
  "id": 1,
  "prenom": "Sana",
  "nom": "Ben Ali",
  "email": "client@demo.tn",
  "telephone": "22 123 456",
  "role": "client",
  "statut": "actif",
  "structure": "Boulangerie Le Bon Pain",
  "adresse": "12, rue de Marseille, Lafayette",
  "numeroOfficiel": "B0123452021",
  "motifRefus": "",
  "commerceId": 1,
  "bloqueJusquau": null
}
```

- `role` : `"client" | "commercant" | "association" | "admin"`.
- `statut` : `"actif" | "en_attente" | "refuse"`. Un client est toujours `actif`.
- `structure`, `adresse`, `numeroOfficiel` : seulement pour commerçant et association.
- `commerceId` : seulement pour un commerçant (son commerce).
- `bloqueJusquau` : date ISO ou `null`. Le front affiche le bandeau « compte bloqué » si elle est
  dans le futur.
- **Jamais** de mot de passe ni de hash dans les réponses.

### Panier (catalogue public)

```json
{
  "id": 1,
  "commerce": "Boulangerie Le Bon Pain",
  "commerceId": 1,
  "type": "Boulangerie",
  "quartier": "Lafayette",
  "lat": 36.8172,
  "lng": 10.1781,
  "photo": "baguette_01",
  "titre": "Pain et viennoiseries",
  "prix": 6.5,
  "ancien": 15,
  "debut": 1140,
  "creneau": "19 h – 20 h",
  "limite": "18 h 30",
  "adresse": "12, rue de Marseille, Lafayette",
  "restants": 4,
  "urgence": "",
  "ingredients": ["pain", "croissants"]
}
```

- `type` : `"Boulangerie" | "Pâtisserie" | "Primeur" | "Épicerie"` (type du commerce).
- `photo` : nom du fichier sans extension, dans `frontend/public/photos/paniers/`.
- `debut` : début du retrait **en minutes depuis minuit** (1140 = 19 h), utilisé pour trier et
  filtrer.
- `limite` : heure limite pour réserver **et** pour annuler.
- `restants` : exemplaires encore réservables (`0` = épuisé, le panier reste dans la liste).
- `urgence` : texte court calculé, ou `""`. Règle : s'il reste moins de 30 min avant `limite`,
  `"Plus que 25 min pour réserver"`.
- `ingredients` : noms de la liste commune d'ingrédients (les mêmes que dans les recettes).

### Commerce

```json
{
  "id": 1,
  "nom": "Boulangerie Le Bon Pain",
  "type": "Boulangerie",
  "quartier": "Lafayette",
  "adresse": "12, rue de Marseille, Lafayette",
  "lat": 36.8172,
  "lng": 10.1781,
  "photo": "baguette_01",
  "horaires": "6 h – 20 h 30",
  "note": 4.7,
  "nbAvis": 12,
  "paniersSauves": 412,
  "avis": [
    { "id": 3, "auteur": "Sana B.", "note": 5, "texte": "Panier généreux, tout était frais." }
  ]
}
```

- `note` : moyenne des avis, une décimale. `paniersSauves` : nombre de paniers retirés.
- `avis` : les 10 plus récents, **sans les avis masqués** par l'admin. `auteur` = prénom +
  initiale du nom.
- **Nouveau champ** : `avis[].id` (le front utilise pour l'instant la position dans le tableau).

### Recette

Identique à `frontend/public/donnees/recettes.json` :

```json
{
  "id": 1,
  "nom": "Chakchouka",
  "photo": "chakchouka_01",
  "temps": "25 min",
  "tempsMin": 25,
  "difficulte": "Facile",
  "origine": "Tunisienne",
  "type": "Plat",
  "vegetarien": true,
  "sansGluten": true,
  "enPanier": "Tomates, poivrons et piments en panier ce soir",
  "ingredients": ["tomates", "poivrons", "piments", "oignons", "œufs"],
  "portions": 4,
  "quantites": [{ "nom": "tomates", "quantite": 4, "unite": "" }],
  "etapes": ["Faire revenir les oignons...", "..."]
}
```

Le **score** des recettes est calculé **dans le front** : l'API renvoie seulement la liste.

### Reservation

```json
{
  "id": 1731600000000,
  "code": "482915",
  "email": "client@demo.tn",
  "client": "Sana B.",
  "panierId": 1,
  "commerceId": 1,
  "commerce": "Boulangerie Le Bon Pain",
  "titre": "Pain et viennoiseries",
  "photo": "baguette_01",
  "adresse": "12, rue de Marseille, Lafayette",
  "lat": 36.8172,
  "lng": 10.1781,
  "quantite": 2,
  "prix": 6.5,
  "ancien": 15,
  "creneau": "19 h – 20 h",
  "limite": "18 h 30",
  "date": "14/11/2026",
  "statut": "en_cours",
  "ingredients": ["pain", "croissants"],
  "avisLaisse": false
}
```

- `statut` : `"en_cours"` (à retirer) · `"retire"` · `"non_retire"` · `"annule"`.
- `prix` : prix **d'un** panier au moment de la réservation (copié, il ne bouge plus).
- `code` : 6 chiffres, unique parmi les réservations `en_cours` du même commerce.
- `email` : seulement dans les routes du client lui-même. Dans les routes commerçant, on
  renvoie `client` (prénom + initiale) et **pas** l'e-mail.
- Les champs du panier (`titre`, `photo`, `adresse`...) sont recopiés depuis le panier (jointure).

### PanierPublie (espace commerçant)

```json
{
  "id": 7,
  "titre": "Tabouna du jour",
  "categorie": "Pain et viennoiseries",
  "photo": "tabouna_01",
  "ingredients": ["pain"],
  "prix": 3,
  "ancien": 7,
  "quantite": 4,
  "restants": 3,
  "creneau": "20 h – 20 h 30",
  "limite": "19 h 30",
  "date": "14/11/2026",
  "statut": "en_ligne"
}
```

- `categorie` : `"Pain et viennoiseries" | "Pâtisseries" | "Fruits et légumes" | "Épicerie"`.
- `statut` : `"en_ligne" | "hors_ligne" | "donne"`.

### Don

```json
{
  "id": 4,
  "commerce": "Le Fournil de La Marsa",
  "quartier": "La Marsa",
  "adresse": "3, rue Tahar Sfar, La Marsa",
  "description": "Pains, baguettes et tabouna",
  "nbPaniers": 5,
  "kg": 7.5,
  "collecte": "20 h 30 – 21 h 30",
  "date": "14/11/2026",
  "statut": "disponible",
  "association": "",
  "code": ""
}
```

- `statut` : `"disponible" | "reserve" | "collecte" | "expire"`.
- `association` : nom de l'association qui a réservé, `""` sinon.
- `code` : **6 chiffres** (le front en affiche 4 aujourd'hui, à corriger). Renvoyé à
  l'association qui a réservé. **Pas** au commerçant : c'est lui qui doit le saisir.
- `kg` = `nbPaniers × poidsKg` du panier d'origine (1,5 kg par défaut).

### Notification

```json
{
  "id": 12,
  "titre": "Réservation confirmée",
  "texte": "Pain et viennoiseries chez Boulangerie Le Bon Pain, à retirer aujourd'hui 19 h – 20 h.",
  "lien": "/reservations/1731600000000",
  "date": "14/11/2026",
  "type": "vente",
  "lue": false
}
```

- `type` : `"vente"` (vert) · `"avis"` (miel) · `"alerte"` (rouge) · `"info"` (bleu).
- `lien` : route du front où mène un clic.
- Le front utilise aujourd'hui des `id` texte (`"resa-12"`) : avec l'API, un nombre suffit.

---

## 3. Routes publiques

Aucune connexion nécessaire.

| Méthode | Route | Réponse |
|---|---|---|
| GET | `/api/paniers` | `200 Panier[]` |
| GET | `/api/paniers/:id` | `200 Panier` · `404` |
| GET | `/api/commerces` | `200 Commerce[]` |
| GET | `/api/commerces/:id` | `200 Commerce` · `404` |
| GET | `/api/recettes` | `200 Recette[]` |
| GET | `/api/recettes/:id` | `200 Recette` · `404` |
| GET | `/api/impact` | `200 Impact` |
| POST | `/api/contact` | `201` |

### `GET /api/paniers`

Les paniers **du jour**, `en_ligne` (pas masqués par l'admin), y compris les épuisés
(`restants = 0`). Tri : par `debut`. Le front filtre et calcule la distance lui-même : les
paramètres sont **facultatifs** (`?quartier=`, `?type=`, `?prixMax=`, `?ingredient=`).

### `GET /api/impact`

Chiffres de toute la communauté (pas de CO₂ sur cette page, cf. `decisions.md`) :

```json
{
  "paniersSauves": 12480,
  "donsCollectes": 3260,
  "tonnesSauvees": 18.4,
  "dinarsEconomises": 93600,
  "quartiers": [{ "nom": "Lafayette", "paniers": 2840 }],
  "repartition": { "vendus": 74, "donnes": 19, "perdus": 7 }
}
```

`repartition` est en pourcentages entiers (total 100). `quartiers` est trié du plus grand au
plus petit, 7 au maximum.

### `POST /api/contact`

Entrée : `{ "nom", "email", "sujet", "message" }`, avec
`sujet` ∈ `"question" | "commerce" | "association" | "probleme"`.
Erreurs `400` : `"Indiquez votre nom."`, `"Indiquez une adresse e-mail valide."`,
`"Votre message doit faire au moins 10 caractères."`. On enregistre le message en base (l'admin
le lira plus tard), sans envoyer d'e-mail.

---

## 4. Authentification et profil

| Méthode | Route | Accès | Réponse |
|---|---|---|---|
| POST | `/api/auth/inscription` | visiteur | `201 Utilisateur` + cookie |
| POST | `/api/auth/connexion` | visiteur | `200 Utilisateur` + cookie |
| POST | `/api/auth/deconnexion` | tous | `204`, cookie effacé |
| GET | `/api/auth/moi` | connecté | `200 Utilisateur` · `401` |
| POST | `/api/auth/mot-de-passe-oublie` | visiteur | `200 { lien }` |
| POST | `/api/auth/nouveau-mot-de-passe` | visiteur | `204` |
| POST | `/api/auth/renvoyer-demande` | commerçant / association refusé | `200 Utilisateur` |
| PATCH | `/api/moi` | connecté | `200 Utilisateur` |
| PUT | `/api/moi/mot-de-passe` | connecté | `204` |
| DELETE | `/api/moi` | connecté | `204`, cookie effacé |

### `POST /api/auth/inscription`

```json
{
  "prenom": "Hichem", "nom": "Jaziri", "email": "primeur.ariana@demo.tn",
  "telephone": "24 555 010", "motDePasse": "secret123", "role": "commercant",
  "structure": "Primeur Jaziri", "adresse": "Rue de la Mosquée, Ariana",
  "numeroOfficiel": "B0123452021"
}
```

- `role` ∈ `client | commercant | association` (jamais `admin`).
- Client → `statut: "actif"`. Commerçant / association → `statut: "en_attente"` (connexion
  possible, mais les routes de l'espace pro renvoient `403`).
- Pour un commerçant validé, on crée son `Commerce` au moment de la **validation** par l'admin.
- Mot de passe : 8 caractères minimum dont un chiffre, haché avec **bcrypt**.
- Erreurs : `409 "Un compte existe déjà avec cette adresse e-mail."`, `400` champ manquant ou
  téléphone qui n'a pas 8 chiffres.

### `POST /api/auth/connexion`

Entrée `{ "email", "motDePasse" }`. Erreurs `401` : `"Aucun compte avec cette adresse e-mail."`
ou `"Mot de passe incorrect."` (ce sont les messages du front ; un message unique serait plus
sûr, à décider).

### Mot de passe oublié

- `POST /api/auth/mot-de-passe-oublie` `{ "email" }` → `200 { "lien": "http://localhost:4200/nouveau-mot-de-passe?jeton=..." }`.
  Mode démo : le lien est **affiché à l'écran**, pas d'e-mail. Jeton valable 30 minutes, un seul
  usage. Si l'e-mail n'existe pas : `200 { "lien": null }`.
- `POST /api/auth/nouveau-mot-de-passe` `{ "jeton", "motDePasse" }` → `204`, ou
  `400 "Ce lien a expiré. Demandez-en un nouveau."`. La page front correspondante reste à créer.

### `POST /api/auth/renvoyer-demande`

Entrée : `{ "structure", "adresse", "numeroOfficiel" }` corrigés. Le statut repasse de
`refuse` à `en_attente`, et `motifRefus` est vidé.

### Profil

- `PATCH /api/moi` `{ "prenom", "nom", "telephone", "adresse" }`. Erreurs :
  `"Le prénom et le nom sont obligatoires."`, `"Le téléphone doit contenir 8 chiffres."`.
- `PUT /api/moi/mot-de-passe` `{ "ancien", "nouveau" }`. Erreurs :
  `400 "Le mot de passe actuel est incorrect."`,
  `400 "Le nouveau mot de passe doit faire 8 caractères minimum, dont un chiffre."`.
- `DELETE /api/moi` : on annule les réservations `en_cours` (et on rend le stock), puis on
  supprime le compte, ou on l'anonymise si on garde l'historique pour les statistiques.

---

## 5. Client

Toutes ces routes demandent `[client]`.

| Méthode | Route | Réponse |
|---|---|---|
| POST | `/api/reservations` | `201 Reservation` |
| GET | `/api/reservations` | `200 Reservation[]` (les siennes, les plus récentes d'abord) |
| GET | `/api/reservations/:id` | `200 Reservation` · `404` si elle n'est pas à lui |
| POST | `/api/reservations/:id/annulation` | `200 Reservation` |
| POST | `/api/reservations/:id/avis` | `201` |
| GET | `/api/moi/commerces-suivis` | `200 number[]` |
| PUT / DELETE | `/api/moi/commerces-suivis/:commerceId` | `204` |
| GET | `/api/moi/recettes-favorites` | `200 number[]` |
| PUT / DELETE | `/api/moi/recettes-favorites/:recetteId` | `204` |
| GET | `/api/notifications` | `200 Notification[]` (tous les rôles) |
| POST | `/api/notifications/:id/lue` | `204` (tous les rôles) |
| POST | `/api/notifications/tout-lu` | `204` (tous les rôles) |

### `POST /api/reservations`

Entrée : `{ "panierId": 1, "quantite": 2 }`. Contrôles, **dans cet ordre** :

| # | Règle | Erreur |
|---|---|---|
| 1 | connecté | `401` (le front renvoie alors vers `/connexion?retour=/paniers/1`) |
| 2 | rôle client | `403 "Seul un compte client peut réserver un panier."` |
| 3 | pas bloqué (`bloqueJusquau` passé ou null) | `403 "Votre compte est bloqué 7 jours : 3 paniers réservés n'ont pas été retirés."` |
| 4 | `quantite` entre 1 et 3 | `400 "Vous pouvez réserver 1 à 3 paniers."` |
| 5 | moins de 3 réservations `en_cours` | `409 "Vous avez déjà 3 réservations en cours. Retirez-en une avant de réserver à nouveau."` |
| 6 | panier en ligne, du jour, avant `limite` | `409 "Il est trop tard pour réserver ce panier."` |
| 7 | `restants >= quantite` | `409 "Il ne reste que N panier(s)."` ou `"Ce panier est épuisé."` |

**Stock et réservations simultanées** : faire la décrémentation dans une transaction Prisma
avec une condition, par exemple
`updateMany({ where: { id, restants: { gte: quantite } }, data: { restants: { decrement: quantite } } })`.
Si `count === 0`, renvoyer l'erreur 7. Ainsi, seul le premier client obtient le dernier
exemplaire.

Ensuite : génération du `code` à 6 chiffres, puis notification « Réservation confirmée ». Le front
redirige vers `/reservations/:id` (ticket avec QR code `ZERORESTE-<code>`).

### `POST /api/reservations/:id/annulation`

Seulement si `statut = en_cours` et avant `limite` : sinon
`409 "L'heure limite d'annulation est dépassée."`. Le statut passe à `annule` et le stock est
rendu (`restants += quantite`).

### `POST /api/reservations/:id/avis`

Entrée : `{ "note": 4, "commentaire": "..." }` (commentaire facultatif, 500 caractères maximum).
Seulement si `statut = retire` et `avisLaisse = false` : sinon
`409 "Cette réservation ne peut pas recevoir d'avis."`. `note` entre 1 et 5 : sinon
`400 "Choisissez une note de 1 à 5 étoiles."`. Ensuite, on met `avisLaisse = true` et on
recalcule `note` et `nbAvis` du commerce.

### Mon impact

Pas de route : le front calcule tout à partir de `GET /api/reservations` (paniers retirés,
1,5 kg par panier, 2,5 kg de CO₂ par kg, économies = `(ancien − prix) × quantite`).

### Notifications à créer côté serveur

| Événement | Pour | type | titre | lien |
|---|---|---|---|---|
| réservation créée | client | vente | Réservation confirmée | `/reservations/:id` |
| retrait validé | client | avis | Comment était votre panier ? | `/avis/:id` |
| non retiré | client | alerte | Panier non retiré | `/reservations` |
| compte bloqué | client | alerte | Compte bloqué 7 jours | `/reservations` |
| commerce suivi publie un panier | client | vente | Nouveau panier chez X | `/paniers/:id` |
| réservation annulée par le commerçant | client | alerte | Panier annulé (motif) | `/reservations` |
| compte validé / refusé | pro | info / alerte | Compte validé / refusé | `/compte` |
| une association réserve un don | commerçant | info | Collecte prévue | `/commercant` |
| un nouveau don est disponible | associations | info | Nouveau don disponible | `/association` |
| à l'inscription | tous | info | Bienvenue sur Zéro Reste | `/paniers` |

---

## 6. Commerçant

Toutes ces routes demandent `[commercant]` validé. Le commerce est **celui de l'utilisateur
connecté** (`commerceId` du jeton) : on ne prend jamais un id de commerce dans l'URL.

| Méthode | Route | Réponse |
|---|---|---|
| GET | `/api/commercant/commerce` | `200 Commerce` (son commerce, avec avis) |
| GET | `/api/commercant/paniers` | `200 PanierPublie[]` (plus récents d'abord) |
| POST | `/api/commercant/paniers` | `201 PanierPublie` |
| PATCH | `/api/commercant/paniers/:id` | `200 PanierPublie` |
| POST | `/api/commercant/paniers/:id/don` | `201 Don` |
| POST | `/api/commercant/paniers/:id/annulation` | `200 PanierPublie` |
| GET | `/api/commercant/reservations` | `200 Reservation[]` (avec `client`, sans `email`) |
| POST | `/api/commercant/retraits` | `200 Reservation` |
| POST | `/api/commercant/reservations/:id/non-retire` | `200 Reservation` |
| GET | `/api/commercant/dons` | `200 Don[]` (sans `code`) |
| POST | `/api/commercant/dons/:id/collecte` | `200 Don` |

### `POST /api/commercant/paniers`

```json
{
  "titre": "Tabouna du jour",
  "categorie": "Pain et viennoiseries",
  "photo": "tabouna_01",
  "ingredients": ["pain"],
  "prix": 3,
  "ancien": 7,
  "quantite": 4,
  "debut": "20:00",
  "fin": "20:30",
  "limite": "19:30",
  "poidsKg": 1.5
}
```

Les heures arrivent au format `"HH:MM"`, pour le jour même. Le front utilise aujourd'hui des
libellés (`"19 h 30"`) : il les convertira. `poidsKg` est facultatif (1,5 par défaut).

| Règle | Erreur 400 |
|---|---|
| titre ≥ 3 caractères | `"Donnez un titre au panier (3 caractères minimum)."` |
| au moins 1 ingrédient de la liste commune | `"Indiquez au moins un produit : il sert à proposer des recettes aux clients."` |
| `ancien > 0` | `"Indiquez la valeur normale du panier."` |
| `prix > 0` et `prix ≤ ancien / 2` | `"Le prix réduit doit être au moins 50 % moins cher (X DT maximum)."` |
| `quantite` entre 1 et 20 | `"La quantité doit être entre 1 et 20 paniers."` |
| `fin > debut` | `"La fin du retrait doit être après le début."` |
| `limite ≤ debut` | `"L'heure limite de réservation doit être avant le début du retrait."` |

Le panier est créé avec `statut: "en_ligne"` et `restants = quantite`. Il apparaît aussitôt dans
`GET /api/paniers`. On notifie les clients qui suivent ce commerce.
*(Plus tard : le premier panier d'un nouveau commerce attend la validation de l'admin.)*

### `PATCH /api/commercant/paniers/:id`

Entrée : `{ "statut": "en_ligne" | "hors_ligne" }` et/ou `{ "quantite": 6 }`. Après des
réservations, la quantité peut seulement **augmenter**, ou baisser du nombre d'exemplaires non
réservés (`decisions.md` §4).

### `POST /api/commercant/paniers/:id/don`

Transforme les `restants` en un `Don` (`nbPaniers = restants`, `description = titre`,
`collecte` = de la fin du créneau à +1 h). Le panier passe à `statut: "donne"` et
`restants: 0`. Erreur `409 "Il ne reste aucun panier à donner."`.

### `POST /api/commercant/paniers/:id/annulation`

Entrée : `{ "motif": "..." }`, obligatoire. Toutes les réservations `en_cours` passent à
`annule` et les clients reçoivent une notification avec le motif. *(Pas encore de page front.)*

### `POST /api/commercant/retraits`

Entrée : `{ "code": "482915" }` (les espaces sont acceptés et retirés).

- Format invalide : `400 "Le code doit contenir 6 chiffres."`.
- On cherche une réservation `en_cours` **de ce commerce**, **du jour**, avec ce code. Sinon :
  `404 "Code inconnu ou déjà utilisé. Vérifiez avec le client."`.
- Si on la trouve : `statut = "retire"`, `paniersSauves + quantite` sur le commerce, puis
  notification « avis » au client. Le front affiche
  `"Retrait validé : 2 × Pain... À encaisser : 13,0 DT."`.

### `POST /api/commercant/reservations/:id/non-retire`

Bouton « Non venu ». Seulement pour une réservation `en_cours` de son commerce. Applique la
règle des 3 oublis (voir §9).

### `POST /api/commercant/dons/:id/collecte`

Entrée : `{ "code": "123456" }` donné par l'association. Mauvais code :
`400 "Code de collecte incorrect."`. Le don passe à `statut: "collecte"`.

---

## 7. Association

Toutes ces routes demandent `[association]` validée.

| Méthode | Route | Réponse |
|---|---|---|
| GET | `/api/association/dons/disponibles?quartier=` | `200 Don[]` (statut `disponible`, du jour) |
| GET | `/api/association/dons` | `200 Don[]` (les siens : `reserve` et `collecte`, avec `code`) |
| POST | `/api/association/dons/:id/reservation` | `200 Don` (avec `code`) |
| DELETE | `/api/association/dons/:id/reservation` | `200 Don` (redevient `disponible`) |

- Réserver un don déjà pris : `409 "Ce don vient d'être réservé par une autre association."`
  (même technique de transaction que pour le stock des paniers).
- On ne peut annuler que sa propre réservation, et avant la fin de la collecte.
- Statistiques de la page : calculées par le front (somme des `kg` collectés, environ 1 repas
  pour 0,5 kg).
- *(Plus tard : recherche par rayon, `?lat=&lng=&rayonKm=5`.)*

---

## 8. Admin

Toutes ces routes demandent `[admin]`.

| Méthode | Route | Réponse |
|---|---|---|
| GET | `/api/admin/statistiques` | `200 Statistiques` |
| GET | `/api/admin/comptes?statut=&role=` | `200 Utilisateur[]` (commerçants et associations) |
| POST | `/api/admin/comptes/:id/validation` | `200 Utilisateur` |
| POST | `/api/admin/comptes/:id/refus` | `200 Utilisateur` |
| GET | `/api/admin/avis` | `200 AvisAdmin[]` |
| PATCH | `/api/admin/avis/:id` | `200 AvisAdmin` |

```json
// Statistiques
{ "demandesEnAttente": 3, "commerces": 12, "paniersSauves": 12480, "kgDonnes": 13.5, "reservations": 214 }

// AvisAdmin
{ "id": 3, "commerce": "Boulangerie Le Bon Pain", "auteur": "Sana B.", "note": 5, "texte": "...", "masque": false }
```

- **Validation** : `statut = "actif"`. Pour un commerçant, on crée aussi son `Commerce` (nom =
  `structure`, adresse, coordonnées : géocodage manuel ou valeurs par défaut au centre de Tunis).
  On envoie une notification.
- **Refus** : entrée `{ "motif": "..." }`, obligatoire, sinon
  `400 "Indiquez un motif : il sera envoyé au demandeur."`. `statut = "refuse"`,
  `motifRefus = motif`.
- **Avis** : entrée `{ "masque": true | false }`. Un avis masqué disparaît de
  `GET /api/commerces/:id` et ne compte plus dans la note.
- *(Après le MVP : suspension, gestion des recettes et ingrédients, masquer un panier, export
  CSV, horloge de démo.)*

---

## 9. Tâches planifiées

Elles tournent **chaque minute** (`setInterval` ou `node-cron`). Les mêmes règles sont aussi
appliquées **à chaque lecture**, pour que l'état soit juste même si la tâche n'a pas encore
tourné (`decisions.md` §2).

| Quand | Quoi |
|---|---|
| `limite` d'un panier passée et `restants > 0` | créer un `Don` avec les restants, panier → `donne`, notifier les associations |
| fin du créneau passée, réservation `en_cours` | → `non_retire` |
| un client atteint **3 `non_retire`** depuis son dernier blocage | `bloqueJusquau = maintenant + 7 jours`, notification |
| fin de la collecte passée, don `disponible` ou `reserve` | → `expire` (compte dans les pertes) |

Pour la démo, prévoir une variable `HEURE_DEMO` (ou la future horloge de l'admin) qui remplace
`new Date()` dans ces calculs.

---

## 10. Seed

`prisma/seed.ts` doit créer :

1. la **liste commune d'ingrédients**, à partir de tous les `ingredients` des JSON ;
2. les **12 commerces** de `frontend/public/donnees/commerces.json` (mêmes `id`, `photo`,
   coordonnées, avis) ;
3. les **12 paniers** de `paniers.json`, datés du **jour du seed** (ou recalculés chaque jour en
   mode démo) ;
4. les **12 recettes** de `recettes.json` ;
5. les comptes (mot de passe `demo1234`, haché) :
   - `client@demo.tn` : Sana Ben Ali, client, avec 3 réservations passées (retiré, non retiré,
     retiré avec avis) ;
   - `commercant@demo.tn` : Mourad Trabelsi, lié au commerce **1** (Boulangerie Le Bon Pain),
     avec 3 réservations `en_cours` du jour (codes `316507`, `904218`, `557031`) ;
   - `association@demo.tn` : Leila Gharbi, Association Ksar El Khir, avec 2 dons collectés ;
   - `admin@demo.tn` : administrateur ;
   - 3 pros `en_attente` : `primeur.ariana@demo.tn`, `patisserie.amel@demo.tn`,
     `resto.coeur@demo.tn` ;
6. **4 dons disponibles** du jour (voir `frontend/src/app/services/don.service.ts`,
   `ajouterDonsDemo`).

Les données de démo exactes sont dans les services du front (`ajouterHistoriqueDemo`,
`ajouterReservationsCommerceDemo`, `ajouterPaniersDemo`, `ajouterDemandesDemo`,
`ajouterDonsDemo`) : il suffit de les recopier.
