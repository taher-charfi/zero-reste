import { Router } from 'express';
import { prisma } from '../prisma';
import { attraper, ErreurApi, exiger, idConnecte, reservationJson, panierPublieJson, commerceJson, avecTout, enMinutes, heureTexte, donJson } from '../outils';

// Espace commerçant : toujours sur le commerce de la personne connectée
export const routesCommercant = Router();

routesCommercant.use('/commercant', exiger('commercant'));

// Renvoie l'id du commerce du commerçant validé
async function monCommerce(utilisateurId: number): Promise<number> {
  const u = await prisma.utilisateur.findUnique({ where: { id: utilisateurId } });
  if (u === null || u.statut !== 'actif' || u.commerceId === null) {
    throw new ErreurApi(403, "Votre compte n'est pas encore validé.");
  }
  return u.commerceId;
}

routesCommercant.get('/commercant/commerce', attraper(async (req, res) => {
  const id = await monCommerce(idConnecte(req));
  const c = await prisma.commerce.findUnique({ where: { id: id }, include: { avis: { orderBy: { creeLe: 'desc' } } } });
  res.json(commerceJson(c));
}));

routesCommercant.get('/commercant/paniers', attraper(async (req, res) => {
  const id = await monCommerce(idConnecte(req));
  const paniers = await prisma.panier.findMany({ where: { commerceId: id }, orderBy: { creeLe: 'desc' } });
  res.json(paniers.map(panierPublieJson));
}));

routesCommercant.post('/commercant/paniers', attraper(async (req, res) => {
  const id = await monCommerce(idConnecte(req));
  const b = req.body;
  const debut = enMinutes(b.debut);
  const fin = enMinutes(b.fin);
  const limite = enMinutes(b.limite);
  const ingredients: string[] = Array.isArray(b.ingredients) ? b.ingredients : [];

  if (!b.titre || String(b.titre).trim().length < 3) {
    throw new ErreurApi(400, 'Donnez un titre au panier (3 caractères minimum).');
  }
  if (ingredients.length === 0) {
    throw new ErreurApi(400, 'Indiquez au moins un produit : il sert à proposer des recettes aux clients.');
  }
  if (!(b.ancien > 0)) {
    throw new ErreurApi(400, 'Indiquez la valeur normale du panier.');
  }
  if (!(b.prix > 0) || b.prix > b.ancien / 2) {
    throw new ErreurApi(400, 'Le prix réduit doit être au moins 50 % moins cher (' + (b.ancien / 2) + ' DT maximum).');
  }
  if (!(b.quantite >= 1 && b.quantite <= 20)) {
    throw new ErreurApi(400, 'La quantité doit être entre 1 et 20 paniers.');
  }
  if (fin <= debut) {
    throw new ErreurApi(400, 'La fin du retrait doit être après le début.');
  }
  if (limite > debut) {
    throw new ErreurApi(400, "L'heure limite de réservation doit être avant le début du retrait.");
  }

  const p = await prisma.panier.create({
    data: {
      commerceId: id, titre: String(b.titre).trim(), categorie: b.categorie || '', photo: b.photo,
      prix: b.prix, ancien: b.ancien, quantite: b.quantite, restants: b.quantite,
      debut: debut, fin: fin, limite: limite, ingredients: ingredients, poidsKg: b.poidsKg || 1.5
    }
  });
  res.status(201).json(panierPublieJson(p));
}));

// Mettre en ligne / hors ligne, ou marquer « donné »
routesCommercant.patch('/commercant/paniers/:id', attraper(async (req, res) => {
  const id = await monCommerce(idConnecte(req));
  const p = await prisma.panier.findUnique({ where: { id: Number(req.params.id) } });
  if (p === null || p.commerceId !== id) {
    throw new ErreurApi(404, 'Ce panier est introuvable.');
  }
  if (!['en_ligne', 'hors_ligne'].includes(req.body.statut)) {
    throw new ErreurApi(400, 'Statut inconnu.');
  }
  const maj = await prisma.panier.update({ where: { id: p.id }, data: { statut: req.body.statut } });
  res.json(panierPublieJson(maj));
}));

// ---------- Dons aux associations ----------

// Les paniers restants deviennent un don : le panier passe « donné »
routesCommercant.post('/commercant/paniers/:id/don', attraper(async (req, res) => {
  const id = await monCommerce(idConnecte(req));
  const p = await prisma.panier.findUnique({ where: { id: Number(req.params.id) } });
  if (p === null || p.commerceId !== id) {
    throw new ErreurApi(404, 'Ce panier est introuvable.');
  }
  if (p.restants === 0 || p.statut === 'donne') {
    throw new ErreurApi(409, 'Il ne reste aucun panier à donner.');
  }
  // Les deux écritures réussissent ensemble ou pas du tout
  const [don] = await prisma.$transaction([
    prisma.don.create({
      data: {
        commerceId: id,
        description: p.titre,
        nbPaniers: p.restants,
        kg: p.restants * p.poidsKg,
        collecte: heureTexte(p.fin) + ' – ' + heureTexte(p.fin + 60)
      },
      include: { commerce: true }
    }),
    prisma.panier.update({ where: { id: p.id }, data: { statut: 'donne', restants: 0 } })
  ]);
  res.status(201).json(donJson(don, false));
}));

routesCommercant.get('/commercant/dons', attraper(async (req, res) => {
  const id = await monCommerce(idConnecte(req));
  const dons = await prisma.don.findMany({ where: { commerceId: id }, include: { commerce: true }, orderBy: { creeLe: 'desc' } });
  res.json(dons.map((d) => donJson(d, false)));
}));

// L'association donne son code au commerçant, qui le saisit pour confirmer la collecte
routesCommercant.post('/commercant/dons/:id/collecte', attraper(async (req, res) => {
  const id = await monCommerce(idConnecte(req));
  const d = await prisma.don.findUnique({ where: { id: Number(req.params.id) } });
  if (d === null || d.commerceId !== id || d.statut !== 'reserve') {
    throw new ErreurApi(404, 'Ce don est introuvable.');
  }
  const code = String(req.body.code || '').split(' ').join('');
  if (code !== d.code) {
    throw new ErreurApi(400, 'Code de collecte incorrect.');
  }
  const maj = await prisma.don.update({ where: { id: d.id }, data: { statut: 'collecte' }, include: { commerce: true } });
  res.json(donJson(maj, false));
}));

routesCommercant.get('/commercant/reservations', attraper(async (req, res) => {
  const id = await monCommerce(idConnecte(req));
  const liste = await prisma.reservation.findMany({
    where: { panier: { commerceId: id } },
    include: avecTout,
    orderBy: { creeLe: 'desc' }
  });
  res.json(liste.map((r) => reservationJson(r, true)));
}));

// Le commerçant tape le code à 6 chiffres du client
routesCommercant.post('/commercant/retraits', attraper(async (req, res) => {
  const id = await monCommerce(idConnecte(req));
  const code = String(req.body.code || '').split(' ').join('');
  if (code.length !== 6 || isNaN(Number(code))) {
    throw new ErreurApi(400, 'Le code doit contenir 6 chiffres.');
  }
  const r = await prisma.reservation.findFirst({
    where: { code: code, statut: 'en_cours', panier: { commerceId: id } }
  });
  if (r === null) {
    throw new ErreurApi(404, 'Code inconnu ou déjà utilisé. Vérifiez avec le client.');
  }
  const maj = await prisma.reservation.update({ where: { id: r.id }, data: { statut: 'retire' }, include: avecTout });
  await prisma.commerce.update({ where: { id: id }, data: { paniersSauves: { increment: r.quantite } } });
  res.json(reservationJson(maj, true));
}));

// Client non venu : après 3 oublis, son compte est bloqué 7 jours
routesCommercant.post('/commercant/reservations/:id/non-retire', attraper(async (req, res) => {
  const id = await monCommerce(idConnecte(req));
  const r = await prisma.reservation.findUnique({ where: { id: Number(req.params.id) }, include: { panier: true } });
  if (r === null || r.panier.commerceId !== id || r.statut !== 'en_cours') {
    throw new ErreurApi(404, 'Cette réservation est introuvable.');
  }
  await prisma.reservation.update({ where: { id: r.id }, data: { statut: 'non_retire' } });
  const oublis = await prisma.reservation.count({ where: { utilisateurId: r.utilisateurId, statut: 'non_retire' } });
  if (oublis % 3 === 0) {
    const fin = new Date();
    fin.setDate(fin.getDate() + 7);
    await prisma.utilisateur.update({ where: { id: r.utilisateurId }, data: { bloqueJusquau: fin } });
  }
  res.json({});
}));
