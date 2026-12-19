import { Router } from 'express';
import { prisma } from '../prisma';
import { attraper, ErreurApi, panierJson, commerceJson } from '../outils';

// Routes publiques : pas besoin d'être connecté
export const routesPubliques = Router();

routesPubliques.get('/paniers', attraper(async (req, res) => {
  const paniers = await prisma.panier.findMany({
    where: { statut: 'en_ligne' },
    include: { commerce: true },
    orderBy: { debut: 'asc' }
  });
  res.json(paniers.map(panierJson));
}));

routesPubliques.get('/paniers/:id', attraper(async (req, res) => {
  const p = await prisma.panier.findUnique({ where: { id: Number(req.params.id) }, include: { commerce: true } });
  if (p === null || p.statut === 'hors_ligne') {
    throw new ErreurApi(404, 'Ce panier est introuvable.');
  }
  res.json(panierJson(p));
}));

routesPubliques.get('/commerces', attraper(async (req, res) => {
  const commerces = await prisma.commerce.findMany({ include: { avis: { orderBy: { creeLe: 'desc' } } }, orderBy: { id: 'asc' } });
  res.json(commerces.map(commerceJson));
}));

routesPubliques.get('/commerces/:id', attraper(async (req, res) => {
  const c = await prisma.commerce.findUnique({ where: { id: Number(req.params.id) }, include: { avis: { orderBy: { creeLe: 'desc' } } } });
  if (c === null) {
    throw new ErreurApi(404, 'Ce commerce est introuvable.');
  }
  res.json(commerceJson(c));
}));

routesPubliques.get('/recettes', attraper(async (req, res) => {
  res.json(await prisma.recette.findMany({ orderBy: { id: 'asc' } }));
}));

routesPubliques.get('/recettes/:id', attraper(async (req, res) => {
  const r = await prisma.recette.findUnique({ where: { id: Number(req.params.id) } });
  if (r === null) {
    throw new ErreurApi(404, 'Cette recette est introuvable.');
  }
  res.json(r);
}));

// Chiffres de la communauté, calculés depuis la base
routesPubliques.get('/impact', attraper(async (req, res) => {
  const commerces = await prisma.commerce.findMany();
  let paniersSauves = 0;
  const quartiers: { nom: string; paniers: number }[] = [];
  for (const c of commerces) {
    paniersSauves = paniersSauves + c.paniersSauves;
    const q = quartiers.find((x) => x.nom === c.quartier);
    if (q) {
      q.paniers = q.paniers + c.paniersSauves;
    } else {
      quartiers.push({ nom: c.quartier, paniers: c.paniersSauves });
    }
  }
  quartiers.sort((a, b) => b.paniers - a.paniers);

  // Dons collectés par les associations
  const dons = await prisma.don.findMany({ where: { statut: 'collecte' } });
  let donsCollectes = 0;
  let kgDons = 0;
  for (const d of dons) {
    donsCollectes = donsCollectes + d.nbPaniers;
    kgDons = kgDons + d.kg;
  }

  // Économie moyenne d'un panier (valeur normale - prix réduit)
  const paniers = await prisma.panier.findMany();
  let economie = 0;
  for (const p of paniers) {
    economie = economie + (p.ancien - p.prix);
  }
  const economieMoyenne = paniers.length > 0 ? economie / paniers.length : 0;

  // Ce que deviennent les paniers : vendus, donnés ou perdus (en %, à 0,1 près)
  const perdus = await prisma.reservation.count({ where: { statut: 'non_retire' } });
  const total = paniersSauves + donsCollectes + perdus;
  const donnes = total > 0 ? Math.round(donsCollectes / total * 1000) / 10 : 0;
  const pertes = total > 0 ? Math.round(perdus / total * 1000) / 10 : 0;

  res.json({
    commerces: commerces.length,
    associations: await prisma.utilisateur.count({ where: { role: 'association', statut: 'actif' } }),
    paniersSauves: paniersSauves,
    donsCollectes: donsCollectes,
    tonnesSauvees: Math.round((paniersSauves * 1.5 + kgDons) / 100) / 10,
    dinarsEconomises: Math.round(paniersSauves * economieMoyenne),
    quartiers: quartiers.slice(0, 7),
    repartition: { vendus: total > 0 ? Math.round((100 - donnes - pertes) * 10) / 10 : 0, donnes: donnes, perdus: pertes }
  });
}));
