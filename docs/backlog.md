# Backlog

Chaque ligne deviendra une tâche (issue) dans GitHub Projects. Les étapes se font dans l'ordre. Dans une même étape, les tâches peuvent être réparties entre vous deux.

## Étape 0 : mise en place

1. Créer le dépôt GitHub, inviter les membres, créer le tableau GitHub Projects.
2. Initialiser le frontend Angular avec Tailwind et les tokens de la charte.
3. Initialiser le backend Express en TypeScript avec Prisma et PostgreSQL.
4. Écrire le schéma de la base : utilisateurs, commerces, ingrédients, paniers, réservations, recettes…
5. Remplir les données de démo minimales : quartiers, ingrédients, quelques commerces, un compte par rôle.
6. Compléter la section « Lancer le projet » du README.

## Étape 1 : comptes et rôles

7. Inscription avec choix du rôle (client, commerçant, association).
8. Connexion, déconnexion, boutons de démonstration.
9. Mot de passe oublié (lien affiché à l'écran).
10. Compte professionnel en attente, puis validé ou refusé par l'admin.
11. Protection des pages selon le rôle.
12. Page Profil.

## Étape 2 : publier → réserver → retirer

13. Publication d'un panier par le commerçant, avec contrôle des −50 % et de l'heure limite.
14. Page Paniers : liste, filtres, tri par distance.
15. Vue Carte avec Leaflet.
16. Fiche panier et fiche commerce.
17. Réservation, stock et limites (3 exemplaires, 3 réservations en cours), avec gestion de la réservation simultanée.
18. Confirmation avec QR code et code à 6 chiffres.
19. Mes réservations, annulation jusqu'à l'heure limite.
20. Validation du retrait par le commerçant (saisie du code).
21. Paniers non retirés et blocage après 3 oublis.

## Étape 3 : dons

22. Passage automatique en don à l'heure limite, et don anticipé par le commerçant.
23. Dons disponibles pour l'association (rayon), réservation.
24. Confirmation de la collecte, dons expirés.
25. Horloge de démo pour l'admin.

## Étape 4 : recettes

26. Recettes et ingrédients de départ (environ 40), plus l'import unique depuis l'API.
27. Saisie des ingrédients et calcul du score.
28. Filtres, dont l'origine.
29. Recette détaillée avec le nombre de personnes.
30. Paniers utiles (« 75 % → 100 % ») et bloc « Que cuisiner avec ce panier ? ».

## Étape 5 : tableaux de bord et admin

31. Page Notre impact.
32. Tableau de bord et statistiques du commerçant.
33. Mon impact du client, badges.
34. Administration : comptes, commerces, ingrédients, recettes, premiers paniers, masquage.
35. Notifications (cloche).

## Étape 6 : le reste de la phase 1

36. Avis et notes après un retrait.
37. Commerces favoris avec notification.
38. Recettes favorites.
39. Accueil final et page À propos / Contact avec crédits photos.
40. États vides, chargement, erreurs, page 404.
41. Vérifications : plusieurs navigateurs, accessibilité, poids des images.

## Phase 2

42. Plusieurs commerces par compte commerçant.
43. Export CSV pour l'admin et les commerçants.
