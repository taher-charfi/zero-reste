import { Router } from 'express';
import { prisma } from '../prisma';
import { attraper, ErreurApi, exiger, idConnecte, reservationJson, avecTout, maintenantMinutes, MODE_DEMO } from '../outils';

// Réservations du client connecté
export const routesReservations = Router();

const MAX_EN_COURS = 3;

// Code au hasard entre 100000 et 999999
function nouveauCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

routesReservations.post('/reservations', exiger(), attraper(async (req, res) => {
  const id = idConnecte(req);
  const u = await prisma.utilisateur.findUnique({ where: { id: id } });
  if (u === null || u.role !== 'client') {
    throw new ErreurApi(403, 'Seul un compte client peut réserver un panier.');
  }
  if (u.bloqueJusquau && u.bloqueJusquau > new Date()) {
    throw new ErreurApi(403, "Votre compte est bloqué 7 jours : 3 paniers réservés n'ont pas été retirés.");
  }
  const quantite = Number(req.body.quantite);
  if (!(quantite >= 1 && quantite <= 3)) {
    throw new ErreurApi(400, 'Vous pouvez réserver 1 à 3 paniers.');
  }
  const enCours = await prisma.reservation.count({ where: { utilisateurId: id, statut: 'en_cours' } });
  if (enCours >= MAX_EN_COURS) {
    throw new ErreurApi(409, 'Vous avez déjà 3 réservations en cours. Retirez-en une avant de réserver à nouveau.');
  }
  const panier = await prisma.panier.findUnique({ where: { id: Number(req.body.panierId) } });
  if (panier === null || panier.statut !== 'en_ligne') {
    throw new ErreurApi(404, 'Ce panier est introuvable.');
  }
  if (!MODE_DEMO && maintenantMinutes() > panier.limite) {
    throw new ErreurApi(409, 'Il est trop tard pour réserver ce panier.');
  }

  // On enlève le stock seulement s'il en reste assez : si deux clients prennent
  // le dernier panier en même temps, un seul réussit.
  const resultat = await prisma.panier.updateMany({
    where: { id: panier.id, restants: { gte: quantite } },
    data: { restants: { decrement: quantite } }
  });
  if (resultat.count === 0) {
    if (panier.restants === 0) {
      throw new ErreurApi(409, 'Ce panier est épuisé.');
    }
    throw new ErreurApi(409, 'Il ne reste que ' + panier.restants + ' panier(s).');
  }

  const r = await prisma.reservation.create({
    data: { code: nouveauCode(), utilisateurId: id, panierId: panier.id, quantite: quantite, prix: panier.prix },
    include: avecTout
  });
  res.status(201).json(reservationJson(r, false));
}));

routesReservations.get('/reservations', exiger(), attraper(async (req, res) => {
  const liste = await prisma.reservation.findMany({
    where: { utilisateurId: idConnecte(req) },
    include: avecTout,
    orderBy: { creeLe: 'desc' }
  });
  res.json(liste.map((r) => reservationJson(r, false)));
}));

// Cherche une réservation du client connecté (404 sinon)
async function maReservation(id: number, utilisateurId: number) {
  const r = await prisma.reservation.findUnique({ where: { id: id }, include: avecTout });
  if (r === null || r.utilisateurId !== utilisateurId) {
    throw new ErreurApi(404, 'Cette réservation est introuvable.');
  }
  return r;
}

routesReservations.get('/reservations/:id', exiger(), attraper(async (req, res) => {
  const r = await maReservation(Number(req.params.id), idConnecte(req));
  res.json(reservationJson(r, false));
}));

routesReservations.post('/reservations/:id/annulation', exiger(), attraper(async (req, res) => {
  const r = await maReservation(Number(req.params.id), idConnecte(req));
  if (r.statut !== 'en_cours') {
    throw new ErreurApi(409, 'Cette réservation ne peut plus être annulée.');
  }
  if (!MODE_DEMO && maintenantMinutes() > r.panier.limite) {
    throw new ErreurApi(409, "L'heure limite d'annulation est dépassée.");
  }
  // Le panier est remis en vente
  await prisma.panier.update({ where: { id: r.panierId }, data: { restants: { increment: r.quantite } } });
  const maj = await prisma.reservation.update({ where: { id: r.id }, data: { statut: 'annule' }, include: avecTout });
  res.json(reservationJson(maj, false));
}));

routesReservations.post('/reservations/:id/avis', exiger(), attraper(async (req, res) => {
  const r = await maReservation(Number(req.params.id), idConnecte(req));
  if (r.statut !== 'retire' || r.avisLaisse) {
    throw new ErreurApi(409, "Cette réservation ne peut pas recevoir d'avis.");
  }
  const note = Number(req.body.note);
  if (!(note >= 1 && note <= 5)) {
    throw new ErreurApi(400, 'Choisissez une note de 1 à 5 étoiles.');
  }
  await prisma.avis.create({
    data: {
      commerceId: r.panier.commerceId,
      auteur: r.utilisateur.prenom + ' ' + r.utilisateur.nom.charAt(0) + '.',
      note: note,
      texte: String(req.body.commentaire || '').substring(0, 500)
    }
  });
  await prisma.reservation.update({ where: { id: r.id }, data: { avisLaisse: true } });
  res.status(201).json({});
}));
