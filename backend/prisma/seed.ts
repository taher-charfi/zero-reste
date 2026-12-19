// Remplit la base avec les données de départ (commerces, paniers, recettes, administrateur).
// Les données viennent des mêmes fichiers JSON que le front (frontend/public/donnees).
// Lancer avec : npm run seed
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();
const dossier = path.join(__dirname, '..', '..', 'frontend', 'public', 'donnees');

function lireJson(fichier: string): any[] {
  return JSON.parse(fs.readFileSync(path.join(dossier, fichier), 'utf-8'));
}

// "18 h 30" -> 1110 minutes
function enMinutes(texte: string): number {
  const morceaux = texte.replace('h', ' ').split(' ').filter((m) => m !== '');
  const heures = Number(morceaux[0]);
  const minutes = morceaux.length > 1 ? Number(morceaux[1]) : 0;
  return heures * 60 + minutes;
}

async function main() {
  // On vide tout (ordre important à cause des liens)
  await prisma.don.deleteMany();
  await prisma.reservation.deleteMany();
  await prisma.avis.deleteMany();
  await prisma.panier.deleteMany();
  await prisma.utilisateur.deleteMany();
  await prisma.commerce.deleteMany();
  await prisma.recette.deleteMany();

  // ----- Commerces et avis -----
  for (const c of lireJson('commerces.json')) {
    await prisma.commerce.create({
      data: {
        id: c.id, nom: c.nom, type: c.type, quartier: c.quartier, adresse: c.adresse,
        lat: c.lat, lng: c.lng, photo: c.photo, horaires: c.horaires, paniersSauves: c.paniersSauves,
        avis: { create: c.avis.map((a: any) => ({ auteur: a.auteur, note: a.note, texte: a.texte })) }
      }
    });
  }

  // ----- Paniers -----
  for (const p of lireJson('paniers.json')) {
    const fin = p.creneau.split('–')[1].trim();
    await prisma.panier.create({
      data: {
        id: p.id, commerceId: p.commerceId, titre: p.titre, categorie: p.type, photo: p.photo,
        prix: p.prix, ancien: p.ancien, quantite: p.restants + 2, restants: p.restants,
        debut: p.debut, fin: enMinutes(fin), limite: enMinutes(p.limite), ingredients: p.ingredients
      }
    });
  }

  // ----- Recettes -----
  for (const r of lireJson('recettes.json')) {
    await prisma.recette.create({
      data: {
        id: r.id, nom: r.nom, photo: r.photo, temps: r.temps, tempsMin: r.tempsMin,
        difficulte: r.difficulte, origine: r.origine, type: r.type, vegetarien: r.vegetarien,
        sansGluten: r.sansGluten, enPanier: r.enPanier, ingredients: r.ingredients,
        portions: r.portions, quantites: r.quantites, etapes: r.etapes
      }
    });
  }

  // ----- Dons de départ (pour que l'espace association ne soit pas vide) -----
  // [commerceId, description, nbPaniers, collecte, statut, association]
  const dons: [number, string, number, string, string, string][] = [
    [4, 'Pains, baguettes et tabouna', 5, '20 h 30 – 21 h 30', 'disponible', ''],
    [3, 'Tomates, poivrons, oignons', 4, '20 h – 21 h', 'disponible', ''],
    [2, 'Makroudh et gâteaux du jour', 2, '21 h – 21 h 30', 'disponible', ''],
    [5, 'Pâtes, conserves et épices', 3, '20 h – 20 h 45', 'disponible', ''],
    [1, 'Pain et viennoiseries', 3, '20 h 30 – 21 h', 'collecte', 'Association Ksar El Khir'],
    [7, 'Oranges et fruits de saison', 6, '19 h 30 – 20 h 30', 'collecte', 'Association Ksar El Khir']
  ];
  for (const d of dons) {
    await prisma.don.create({
      data: { commerceId: d[0], description: d[1], nbPaniers: d[2], kg: d[2] * 1.5, collecte: d[3], statut: d[4], nomAssociation: d[5] }
    });
  }

  // Les id ont été donnés à la main : on recale les compteurs de PostgreSQL
  await prisma.$executeRawUnsafe(`SELECT setval(pg_get_serial_sequence('"Commerce"', 'id'), (SELECT MAX(id) FROM "Commerce"))`);
  await prisma.$executeRawUnsafe(`SELECT setval(pg_get_serial_sequence('"Panier"', 'id'), (SELECT MAX(id) FROM "Panier"))`);

  // ----- Compte administrateur -----
  // Pas de compte de test : seul l'administrateur est créé, avec l'e-mail et
  // le mot de passe du fichier .env (ADMIN_EMAIL et ADMIN_MOT_DE_PASSE).
  // Les clients, commerçants et associations s'inscrivent sur le site.
  const email = process.env.ADMIN_EMAIL;
  const motDePasse = process.env.ADMIN_MOT_DE_PASSE;
  if (!email || !motDePasse) {
    throw new Error('Ajoutez ADMIN_EMAIL et ADMIN_MOT_DE_PASSE dans backend/.env');
  }
  await prisma.utilisateur.create({
    data: { prenom: 'Admin', nom: 'Zéro Reste', email: email, motDePasse: await bcrypt.hash(motDePasse, 10), role: 'admin' }
  });

  console.log('Base remplie : 12 commerces, 12 paniers, 12 recettes, 6 dons, 1 administrateur.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
