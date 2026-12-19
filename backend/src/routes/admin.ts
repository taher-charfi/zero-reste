import { Router } from 'express';
import { prisma } from '../prisma';
import { attraper, ErreurApi, exiger, utilisateurJson } from '../outils';

export const routesAdmin = Router();

routesAdmin.use('/admin', exiger('admin'));

// Les comptes commerçants et associations
routesAdmin.get('/admin/comptes', attraper(async (req, res) => {
  const liste = await prisma.utilisateur.findMany({
    where: { role: { in: ['commercant', 'association'] } },
    orderBy: { creeLe: 'desc' }
  });
  res.json(liste.map(utilisateurJson));
}));

routesAdmin.post('/admin/comptes/:id/validation', attraper(async (req, res) => {
  const u = await prisma.utilisateur.findUnique({ where: { id: Number(req.params.id) } });
  if (u === null) {
    throw new ErreurApi(404, 'Ce compte est introuvable.');
  }
  const data: any = { statut: 'actif', motifRefus: '' };
  // Un commerçant validé reçoit sa fiche commerce
  if (u.role === 'commercant' && u.commerceId === null) {
    const c = await prisma.commerce.create({
      data: {
        nom: u.structure || u.nom, type: 'Épicerie', quartier: 'Tunis', adresse: u.adresse || 'Tunis',
        lat: 36.8065, lng: 10.1815, photo: 'epices_02', horaires: 'À compléter'
      }
    });
    data.commerceId = c.id;
  }
  const maj = await prisma.utilisateur.update({ where: { id: u.id }, data: data });
  res.json(utilisateurJson(maj));
}));

routesAdmin.post('/admin/comptes/:id/refus', attraper(async (req, res) => {
  const motif = String(req.body.motif || '').trim();
  if (motif === '') {
    throw new ErreurApi(400, 'Indiquez un motif : il sera envoyé au demandeur.');
  }
  const maj = await prisma.utilisateur.update({
    where: { id: Number(req.params.id) },
    data: { statut: 'refuse', motifRefus: motif }
  });
  res.json(utilisateurJson(maj));
}));

routesAdmin.get('/admin/avis', attraper(async (req, res) => {
  const liste = await prisma.avis.findMany({ include: { commerce: true }, orderBy: { creeLe: 'desc' } });
  res.json(liste.map((a) => ({ id: a.id, commerce: a.commerce.nom, auteur: a.auteur, note: a.note, texte: a.texte, masque: a.masque })));
}));

routesAdmin.patch('/admin/avis/:id', attraper(async (req, res) => {
  const a = await prisma.avis.update({ where: { id: Number(req.params.id) }, data: { masque: req.body.masque === true } });
  res.json({ id: a.id, masque: a.masque });
}));

routesAdmin.get('/admin/statistiques', attraper(async (req, res) => {
  const commerces = await prisma.commerce.findMany();
  let paniersSauves = 0;
  for (const c of commerces) {
    paniersSauves = paniersSauves + c.paniersSauves;
  }
  res.json({
    demandesEnAttente: await prisma.utilisateur.count({ where: { statut: 'en_attente' } }),
    commerces: commerces.length,
    paniersSauves: paniersSauves,
    kgDonnes: (await prisma.don.aggregate({ _sum: { kg: true }, where: { statut: 'collecte' } }))._sum.kg || 0,
    reservations: await prisma.reservation.count()
  });
}));
