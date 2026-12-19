import { Router } from 'express';
import { prisma } from '../prisma';
import { attraper, ErreurApi, exiger, idConnecte, donJson, codeSixChiffres } from '../outils';

// Espace association : trouver des dons et réserver leur collecte
export const routesAssociation = Router();

routesAssociation.use('/association', exiger('association'));

// Renvoie l'association connectée, si elle est validée
async function monAssociation(utilisateurId: number) {
  const u = await prisma.utilisateur.findUnique({ where: { id: utilisateurId } });
  if (u === null || u.statut !== 'actif') {
    throw new ErreurApi(403, "Votre compte n'est pas encore validé.");
  }
  return u;
}

// Les dons que personne n'a encore réservés (filtre facultatif ?quartier=)
routesAssociation.get('/association/dons/disponibles', attraper(async (req, res) => {
  await monAssociation(idConnecte(req));
  const where: any = { statut: 'disponible' };
  if (req.query.quartier) {
    where.commerce = { quartier: String(req.query.quartier) };
  }
  const dons = await prisma.don.findMany({ where: where, include: { commerce: true }, orderBy: { creeLe: 'desc' } });
  res.json(dons.map((d) => donJson(d, false)));
}));

// Les dons de l'association : à collecter et déjà collectés, avec le code
routesAssociation.get('/association/dons', attraper(async (req, res) => {
  const u = await monAssociation(idConnecte(req));
  const dons = await prisma.don.findMany({ where: { associationId: u.id }, include: { commerce: true }, orderBy: { creeLe: 'desc' } });
  res.json(dons.map((d) => donJson(d, true)));
}));

routesAssociation.post('/association/dons/:id/reservation', attraper(async (req, res) => {
  const u = await monAssociation(idConnecte(req));
  const id = Number(req.params.id);
  // On ne réserve que si le don est encore disponible : si deux associations
  // cliquent en même temps, une seule réussit (comme le stock des paniers).
  const resultat = await prisma.don.updateMany({
    where: { id: id, statut: 'disponible' },
    data: { statut: 'reserve', associationId: u.id, nomAssociation: u.structure || u.prenom + ' ' + u.nom, code: codeSixChiffres() }
  });
  if (resultat.count === 0) {
    throw new ErreurApi(409, "Ce don vient d'être réservé par une autre association.");
  }
  const d = await prisma.don.findUnique({ where: { id: id }, include: { commerce: true } });
  res.json(donJson(d, true));
}));

// L'association renonce : le don est de nouveau proposé aux autres
routesAssociation.delete('/association/dons/:id/reservation', attraper(async (req, res) => {
  const u = await monAssociation(idConnecte(req));
  const d = await prisma.don.findUnique({ where: { id: Number(req.params.id) } });
  if (d === null || d.associationId !== u.id || d.statut !== 'reserve') {
    throw new ErreurApi(404, 'Cette collecte est introuvable.');
  }
  const maj = await prisma.don.update({
    where: { id: d.id },
    data: { statut: 'disponible', associationId: null, nomAssociation: '', code: '' },
    include: { commerce: true }
  });
  res.json(donJson(maj, false));
}));
