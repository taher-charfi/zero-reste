# Backend Zéro Reste

API REST en **Express + TypeScript**, base **PostgreSQL** (Neon) avec **Prisma**.

```bash
npm install
cp .env.example .env      # DATABASE_URL, JWT_SECRET, PORT, ADMIN_EMAIL, ADMIN_MOT_DE_PASSE
npx prisma db push        # crée les tables à partir de prisma/schema.prisma
npm run seed              # données de départ (lues dans ../frontend/public/donnees) + admin
npm start                 # http://localhost:3000/api
npm test                  # tests de l'API (l'API doit tourner)
```

| Dossier / fichier | Rôle |
|---|---|
| `prisma/schema.prisma` | les tables : Utilisateur, Commerce, Avis, Panier, Reservation, Recette |
| `prisma/seed.ts` | remplit la base (commerces, paniers, recettes, compte administrateur) |
| `tests/api.test.ts` | tests des routes principales |
| `src/index.ts` | serveur Express, gestion des erreurs `{ "erreur": "..." }` |
| `src/outils.ts` | JWT en cookie, mise en forme des objets, heures |
| `src/routes/public.ts` | paniers, commerces, recettes, impact |
| `src/routes/auth.ts` | inscription, connexion, profil |
| `src/routes/reservations.ts` | réserver, annuler, avis (client) |
| `src/routes/commercant.ts` | paniers du commerçant, validation des retraits |
| `src/routes/admin.ts` | validation des comptes pros, modération des avis |

Les routes suivent [docs/api-contract.md](../docs/api-contract.md).
