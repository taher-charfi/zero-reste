# Décisions du projet

Toutes les décisions prises avant le développement : les deux tours du cahier de décisions de novembre 2026, plus les choix de design. Quand une décision change, on modifie ce fichier dans une pull request.

## 1. Cadre

- **Ambition** : prototype fonctionnel avec données fictives. Tout marche de bout en bout, mais il n'y a ni paiement réel, ni vrais commerces, ni vrais e-mails.
- **Zone** : Tunis et ses quartiers (Lafayette, El Menzah, Ennasr, La Marsa, Bab Bhar, Mutuelleville, Le Bardo…).
- **Langue** : français seulement, avec vouvoiement.
- **Prix** : en dinars avec un chiffre après la virgule, par exemple « 6,5 DT ».
- **Livrable objectif 3** : un lien GitHub ou un fichier `GroupeX_Projet_Web_Objectif3.zip`, avec un README qui donne le choix du framework, les fonctionnalités et le lancement.
- **Suivi des tâches** : GitHub Projects.

## 2. Technique

| Sujet | Décision |
|---|---|
| Frontend | Angular 19 (composants standalone, syntaxe de base : *ngFor, *ngIf, ngModel) et CSS simple avec les couleurs de la charte en variables CSS. Décision du 14/11/2026 : pas de Tailwind ni de signals, pour garder un code de niveau étudiant |
| Backend | Node.js + Express en TypeScript, API REST |
| Base | PostgreSQL + Prisma |
| Connexion | Jeton JWT stocké dans un cookie sécurisé (httpOnly) |
| Carte | Leaflet + OpenStreetMap |
| Passage en don | Vérification automatique chaque minute, et l'état est recalculé à chaque lecture |
| Stock affiché | Rafraîchi toutes les 30 secondes sur les pages concernées |
| E-mails | Aucun. Le lien « mot de passe oublié » s'affiche à l'écran (mode démo) |
| Notifications | Une cloche dans le site |
| Code | Un seul dépôt : `frontend/` + `backend/` |
| Tests | Tests automatiques sur les règles métier, plus une vérification manuelle des parcours |

## 3. Comptes et rôles

- **Rôles** : visiteur (sans compte), client, commerçant, association, administrateur. Un compte n'a qu'un seul rôle.
- **Inscription d'un client** : prénom, nom, e-mail, téléphone, mot de passe. Connexion par e-mail et mot de passe.
- **Comptes professionnels** :
  - le commerçant ou l'association saisit son numéro officiel (registre de commerce ou numéro d'association) ;
  - l'admin valide le compte à la main ;
  - en cas de refus, l'admin donne un motif ; la personne peut corriger et redemander.
- **Commerçant** : un compte peut gérer **plusieurs commerces** (phase 2).
- **Admin** : son compte est créé dans la base au démarrage, il n'y a pas d'inscription admin.
- **Profil** : on peut modifier son nom, son e-mail, son téléphone, son mot de passe et son quartier préféré, et supprimer son compte.

## 4. Paniers

- **Produits** : pain et viennoiseries, pâtisseries, fruits, légumes, épicerie sèche. Pas de plats cuisinés.
- **Contenu indicatif** : le commerçant coche les ingrédients probables dans la liste commune, avec la mention « le contenu peut varier ».
- **Stock** : un panier publié = plusieurs exemplaires identiques.
- **Réduction** : au moins **50 %**.
- **Poids estimé** : saisi par le commerçant, avec une valeur proposée selon la catégorie.
- **Retrait** : le jour même, dans un créneau choisi par le commerçant.
- **Heure limite** : choisie par le commerçant, obligatoirement avant la fin du créneau.
- **Après des réservations**, le commerçant peut seulement augmenter le stock ou retirer les exemplaires non réservés.
- **Annulation par le commerçant** : possible, avec un motif obligatoire ; les clients sont notifiés.
- **Bouton « Republier »** : recopie un ancien panier.
- **Validation par l'admin** : seul le **premier panier d'un nouveau commerce** attend l'admin. Ensuite, la publication est immédiate, et l'admin peut masquer un panier qui pose problème.

## 5. Réservation et retrait

- **Réservation** : jusqu'à **3 exemplaires** à la fois, et **3 réservations en cours** au maximum par client.
- **Annulation par le client** : possible jusqu'à l'heure limite ; le stock est alors libéré.
- **Retrait** : le client reçoit un **QR code et un code à 6 chiffres**. Un code ne sert qu'une fois, et seulement pour son commerce et son créneau.
- **Validation** : le commerçant saisit le code. Scanner le QR code est un bonus.
- **Paiement** : sur place. Le site enregistre seulement que le retrait a eu lieu.
- **Panier non retiré** à la fin du créneau : compté comme **perdu**. Après 3 oublis, le compte est bloqué 7 jours.
- **Réservation simultanée** : si deux clients prennent le dernier exemplaire en même temps, seul le premier l'obtient.
- **Page de confirmation** : QR code et code, adresse avec lien vers la carte, créneau, heure limite d'annulation, recettes possibles, bouton « Ajouter à mon agenda ».

## 6. Dons

- **Passage en don** : automatique à l'heure limite. Le commerçant peut aussi donner plus tôt.
- **Ce que voit une association** : les dons situés dans un rayon choisi, 5 km par défaut. Elle réserve un ou plusieurs exemplaires et est prévenue par la cloche.
- **Collecte** : jusqu'à la fin du créneau. Elle est confirmée par un code à 6 chiffres que saisit le commerçant.
- **Don non collecté** : il passe en **expiré** et compte dans les pertes.

## 7. Recettes

- **Source** :
  - environ 40 recettes saisies par nous, modifiables par l'admin ;
  - plus un import unique de recettes d'une API, traduites et reliées à notre liste d'ingrédients.
- **Cuisine** : surtout tunisienne et méditerranéenne, plus d'autres plats connus en Tunisie.
- **Filtre d'origine** : Tunisienne · Méditerranéenne · Internationale (Italienne, Française, Moyen-Orient, Asiatique…).
- **Saisie des ingrédients** : cases à cocher regroupées par catégorie. Les ingrédients sont mémorisés seulement pendant la visite.
- **Score** : ingrédients disponibles ÷ ingrédients nécessaires × 100.
  - L'eau, le sel et l'huile sont considérés comme toujours disponibles.
  - En cas d'égalité, la recette avec le moins d'ingrédients manquants passe devant, puis la plus rapide.
- **Résultats** : toutes les recettes qui utilisent au moins un ingrédient saisi, triées par score.
- **Quantités** : l'utilisateur choisit le nombre de personnes et les quantités se recalculent.
- **Filtres** : temps, difficulté, régime (végétarien, sans gluten), type de plat, origine.
- **Paniers utiles** : 3 au maximum, disponibles aujourd'hui, les plus proches d'abord.
  - Ordre : d'abord ceux qui contiennent un ingrédient manquant, puis ceux qui contiennent d'autres ingrédients de la recette.
  - Affichage : « 75 % → 100 % avec ce panier ».
  - Un ingrédient qu'on ne trouve dans aucun panier est marqué « à acheter ailleurs ».
- **Recettes favorites** : pour les clients connectés.

## 8. Catalogue

- **Position** : le visiteur choisit un quartier ou accepte la géolocalisation. Tri par défaut : les plus proches.
- **Filtres** : quartier, heure de retrait, type de commerce, prix maximum, distance maximale, « contient un ingrédient ».
- **Panier épuisé** : il reste visible, grisé, en bas de la liste.
- **Fiche commerce** : adresse, horaires, petite carte, paniers du jour, chiffres du commerce, avis.
- **Avis et notes** : un client peut noter un commerce après un retrait.
- **Commerces favoris** : on peut suivre un commerce et être notifié quand il publie.

## 9. Tableaux de bord

- **Page Notre impact** : chiffres de la communauté, calculés depuis la base. Pas de CO₂.
- **Commerçant** :
  - paniers vendus, donnés et perdus ;
  - argent récupéré et kg sauvés ;
  - graphiques sur 7 et 30 jours ;
  - heures où les paniers partent le mieux ;
  - export CSV.
- **Client** : argent économisé, kg sauvés, nombre de paniers, badges.
- **Admin** :
  - validation et suspension des comptes ;
  - gestion des commerces, des ingrédients et des recettes ;
  - premiers paniers à valider et masquage d'un panier ;
  - statistiques globales, export CSV ;
  - **horloge de démo**, qui permet d'avancer l'heure du site.

## 10. Design

- **Charte** :
  - fonds blanc chaux et kraft ;
  - **olivier = vente**, **miel = dons**, **bleu Sidi Bou Saïd = recettes** ;
  - croûte comme accent chaud, harissa pour les erreurs ;
  - contrastes de niveau AA.
- **Écrans** : on pense d'abord au téléphone pour les pages publiques et l'espace client, d'abord à l'ordinateur pour les espaces commerçant, association et admin.
- **Navigation sur téléphone** : barre d'onglets en bas (Paniers, Recettes, Impact, Compte).
- **Photos** : vraies photos tunisiennes sous licence libre, avec les crédits dans le pied de page.
- **Icônes** : Doodle Icons, dessinées à la main (licence CC0).
- **Pas** de mode sombre ni de pages légales.

## 11. Données de démonstration

- **Contenu** : une vingtaine de commerces fictifs et un compte par rôle, avec des boutons « Se connecter en tant que… ».
- **Au départ**, des données minimales pour tester. On décidera plus tard s'il faut ajouter un historique.

## 12. Phases

- **Phase 1** :
  - comptes et rôles ;
  - publier → réserver → retirer → don → collecte ;
  - recettes avec score et paniers utiles ;
  - tableaux de bord et admin ;
  - **avis, commerces favoris, recettes favorites, badges**.
- **Phase 2**, une fois la phase 1 terminée : export CSV et plusieurs commerces par compte.
