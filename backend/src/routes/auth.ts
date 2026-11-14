import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../prisma';
import { attraper, ErreurApi, creerCookie, exiger, idConnecte, lireJeton, utilisateurJson } from '../outils';

export const routesAuth = Router();

function verifierMotDePasse(mdp: string): void {
  if (!mdp || mdp.length < 8 || !/[0-9]/.test(mdp)) {
    throw new ErreurApi(400, 'Le mot de passe doit faire 8 caractères minimum, dont un chiffre.');
  }
}

routesAuth.post('/auth/inscription', attraper(async (req, res) => {
  const b = req.body;
  if (!b.prenom || !b.nom || !b.email) {
    throw new ErreurApi(400, 'Le prénom, le nom et l\'e-mail sont obligatoires.');
  }
  if (!['client', 'commercant', 'association'].includes(b.role)) {
    throw new ErreurApi(400, 'Rôle inconnu.');
  }
  verifierMotDePasse(b.motDePasse);
  const email = String(b.email).trim().toLowerCase();
  if (await prisma.utilisateur.findUnique({ where: { email: email } })) {
    throw new ErreurApi(409, 'Un compte existe déjà avec cette adresse e-mail.');
  }
  const pro = b.role !== 'client';
  const u = await prisma.utilisateur.create({
    data: {
      prenom: b.prenom, nom: b.nom, email: email, telephone: b.telephone || '',
      motDePasse: await bcrypt.hash(b.motDePasse, 10),
      role: b.role,
      statut: pro ? 'en_attente' : 'actif',   // les pros attendent la validation de l'admin
      structure: pro ? b.structure : null,
      adresse: pro ? b.adresse : null,
      numeroOfficiel: pro ? b.numeroOfficiel : null
    }
  });
  creerCookie(res, u.id, u.role);
  res.status(201).json(utilisateurJson(u));
}));

routesAuth.post('/auth/connexion', attraper(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const u = await prisma.utilisateur.findUnique({ where: { email: email } });
  if (u === null) {
    throw new ErreurApi(401, 'Aucun compte avec cette adresse e-mail.');
  }
  if (!(await bcrypt.compare(String(req.body.motDePasse || ''), u.motDePasse))) {
    throw new ErreurApi(401, 'Mot de passe incorrect.');
  }
  creerCookie(res, u.id, u.role);
  res.json(utilisateurJson(u));
}));

routesAuth.post('/auth/deconnexion', (req, res) => {
  res.clearCookie('zr_token');
  res.status(204).end();
});

routesAuth.get('/auth/moi', attraper(async (req, res) => {
  const jeton = lireJeton(req);
  const u = jeton ? await prisma.utilisateur.findUnique({ where: { id: jeton.id } }) : null;
  if (u === null) {
    throw new ErreurApi(401, 'Connectez-vous pour continuer.');
  }
  res.json(utilisateurJson(u));
}));

// Un pro refusé corrige sa demande et la renvoie
routesAuth.post('/auth/renvoyer-demande', exiger('commercant', 'association'), attraper(async (req, res) => {
  const u = await prisma.utilisateur.update({
    where: { id: idConnecte(req) },
    data: { statut: 'en_attente', motifRefus: '' }
  });
  res.json(utilisateurJson(u));
}));

// ----- Profil -----

routesAuth.patch('/moi', exiger(), attraper(async (req, res) => {
  const b = req.body;
  if (!b.prenom || !b.nom) {
    throw new ErreurApi(400, 'Le prénom et le nom sont obligatoires.');
  }
  const u = await prisma.utilisateur.update({
    where: { id: idConnecte(req) },
    data: { prenom: b.prenom, nom: b.nom, telephone: b.telephone || '', adresse: b.adresse || null }
  });
  res.json(utilisateurJson(u));
}));

routesAuth.put('/moi/mot-de-passe', exiger(), attraper(async (req, res) => {
  const u = await prisma.utilisateur.findUnique({ where: { id: idConnecte(req) } });
  if (u === null || !(await bcrypt.compare(String(req.body.ancien || ''), u.motDePasse))) {
    throw new ErreurApi(400, 'Le mot de passe actuel est incorrect.');
  }
  verifierMotDePasse(req.body.nouveau);
  await prisma.utilisateur.update({ where: { id: u.id }, data: { motDePasse: await bcrypt.hash(req.body.nouveau, 10) } });
  res.status(204).end();
}));

routesAuth.delete('/moi', exiger(), attraper(async (req, res) => {
  const id = idConnecte(req);
  // On rend le stock des réservations en cours, puis on supprime tout
  const enCours = await prisma.reservation.findMany({ where: { utilisateurId: id, statut: 'en_cours' } });
  for (const r of enCours) {
    await prisma.panier.update({ where: { id: r.panierId }, data: { restants: { increment: r.quantite } } });
  }
  await prisma.reservation.deleteMany({ where: { utilisateurId: id } });
  await prisma.utilisateur.delete({ where: { id: id } });
  res.clearCookie('zr_token');
  res.status(204).end();
}));
