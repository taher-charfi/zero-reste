// Remplit la base avec les données de démonstration.
// Les données viennent des mêmes fichiers JSON que le front (frontend/public/donnees).
// Lancer avec : npm run seed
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

  // Les id ont été donnés à la main : on recale les compteurs de PostgreSQL
  await prisma.$executeRawUnsafe(`SELECT setval(pg_get_serial_sequence('"Commerce"', 'id'), (SELECT MAX(id) FROM "Commerce"))`);
  await prisma.$executeRawUnsafe(`SELECT setval(pg_get_serial_sequence('"Panier"', 'id'), (SELECT MAX(id) FROM "Panier"))`);

  // ----- Comptes de démonstration (mot de passe : demo1234) -----
  const mdp = await bcrypt.hash('demo1234', 10);
  const client = await prisma.utilisateur.create({
    data: { prenom: 'Sana', nom: 'Ben Ali', email: 'client@demo.tn', telephone: '22 123 456', motDePasse: mdp, role: 'client' }
  });
  await prisma.utilisateur.create({
    data: { prenom: 'Mourad', nom: 'Trabelsi', email: 'commercant@demo.tn', telephone: '98 765 432', motDePasse: mdp, role: 'commercant', structure: 'Boulangerie Le Bon Pain', adresse: '12, rue de Marseille, Lafayette', numeroOfficiel: 'B0456782015', commerceId: 1 }
  });
  await prisma.utilisateur.create({
    data: { prenom: 'Leila', nom: 'Gharbi', email: 'association@demo.tn', telephone: '55 111 222', motDePasse: mdp, role: 'association', structure: 'Association Ksar El Khir', adresse: 'Rue du Pacha, Médina', numeroOfficiel: 'ASSO-2012-0133' }
  });
  await prisma.utilisateur.create({
    data: { prenom: 'Admin', nom: 'Zéro Reste', email: 'admin@demo.tn', motDePasse: mdp, role: 'admin' }
  });
  // Demandes en attente pour l'admin
  await prisma.utilisateur.create({
    data: { prenom: 'Hichem', nom: 'Jaziri', email: 'primeur.ariana@demo.tn', telephone: '24 555 010', motDePasse: mdp, role: 'commercant', statut: 'en_attente', structure: 'Primeur Jaziri', adresse: 'Rue de la Mosquée, Ariana', numeroOfficiel: 'B0123452021' }
  });
  await prisma.utilisateur.create({
    data: { prenom: 'Amel', nom: 'Sassi', email: 'patisserie.amel@demo.tn', telephone: '50 222 333', motDePasse: mdp, role: 'commercant', statut: 'en_attente', structure: 'Pâtisserie Amel', adresse: 'Avenue de Carthage, Tunis', numeroOfficiel: 'B0987652019' }
  });
  await prisma.utilisateur.create({
    data: { prenom: 'Nizar', nom: 'Ayari', email: 'resto.coeur@demo.tn', telephone: '93 444 555', motDePasse: mdp, role: 'association', statut: 'en_attente', structure: 'Les Restos du Cœur Tunis', adresse: 'Bab Souika, Tunis', numeroOfficiel: 'ASSO-2018-0457' }
  });

  // ----- Historique du client de démo -----
  await prisma.reservation.create({ data: { code: '482915', utilisateurId: client.id, panierId: 1, quantite: 2, prix: 6.5, statut: 'retire', creeLe: new Date('2026-11-08T18:00:00') } });
  await prisma.reservation.create({ data: { code: '730164', utilisateurId: client.id, panierId: 2, quantite: 1, prix: 5, statut: 'non_retire', creeLe: new Date('2026-11-10T18:00:00') } });
  await prisma.reservation.create({ data: { code: '215873', utilisateurId: client.id, panierId: 7, quantite: 1, prix: 7.5, statut: 'retire', avisLaisse: true, creeLe: new Date('2026-11-12T17:00:00') } });

  // ----- Réservations à retirer chez la boulangerie de démo -----
  const clients = [
    { prenom: 'Yassine', nom: 'Kefi', email: 'yassine.k@demo.tn', code: '316507', quantite: 1 },
    { prenom: 'Meriem', nom: 'Haddad', email: 'meriem.h@demo.tn', code: '904218', quantite: 2 },
    { prenom: 'Omar', nom: 'Belhaj', email: 'omar.b@demo.tn', code: '557031', quantite: 1 }
  ];
  for (const c of clients) {
    const u = await prisma.utilisateur.create({
      data: { prenom: c.prenom, nom: c.nom, email: c.email, motDePasse: mdp, role: 'client' }
    });
    await prisma.reservation.create({ data: { code: c.code, utilisateurId: u.id, panierId: 1, quantite: c.quantite, prix: 6.5 } });
  }

  console.log('Base remplie : 12 commerces, 12 paniers, 12 recettes, comptes de démo.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
