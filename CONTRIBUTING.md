# Comment on travaille

## Le principe

**On ne travaille jamais directement sur `main`.** `main` contient toujours une version qui marche. Chaque tâche se fait sur sa propre branche, puis passe par une pull request relue par l'autre membre.

## Le cycle d'une tâche

1. **Choisir une tâche** dans le tableau GitHub Projects, se l'assigner et la passer en « En cours ».
2. **Mettre `main` à jour** puis **créer une branche** :
   ```bash
   git checkout main
   git pull
   git checkout -b feature/12-publier-panier
   ```
3. **Coder et faire des commits** réguliers (voir le format plus bas).
4. **Envoyer la branche** sur GitHub :
   ```bash
   git push -u origin feature/12-publier-panier
   ```
5. **Ouvrir une pull request** vers `main`. Le modèle s'affiche tout seul : le remplir et écrire `Closes #12` pour fermer la tâche.
6. **L'autre membre relit**, teste et approuve.
7. **Fusionner** (« Squash and merge »), puis supprimer la branche.

## Nommer les branches

`type/numéro-de-la-tâche-description-courte`

| Type | Quand |
|---|---|
| `feature/` | Nouvelle fonctionnalité |
| `fix/` | Correction d'un bug |
| `docs/` | Documentation |
| `chore/` | Configuration, dépendances, outils |

Exemples : `feature/12-publier-panier`, `fix/30-stock-negatif`, `docs/8-readme-lancement`.

## Écrire les commits

`type: ce que fait le commit`, en français, au présent, une seule idée par commit.

```
feat: ajoute le formulaire de publication de panier
fix: empêche un stock négatif à la réservation
docs: explique le lancement du backend
refactor: découpe le service des paniers
test: vérifie le calcul du score des recettes
chore: ajoute Prisma au backend
```

## Règles simples

- Ne jamais committer de mot de passe ni de fichier `.env` ; seul `.env.example` va sur GitHub.
- Faire un `git pull` sur `main` avant de créer une branche, pour partir de la dernière version.
- Une pull request = une tâche. Si elle devient énorme, la découper.
- Avant d'ouvrir une pull request, vérifier que le projet se lance et que les tests passent.
- En cas de conflit, ne pas forcer (`git push --force` est interdit sur `main`) : on règle le conflit ensemble.
