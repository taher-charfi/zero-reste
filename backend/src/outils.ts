import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'secret-de-developpement';

// Mode démo : on ne bloque pas les réservations selon l'heure réelle,
// pour que le site soit testable à n'importe quelle heure.
export const MODE_DEMO = process.env.MODE_DEMO !== 'false';

// ---------- Erreurs ----------

// Une erreur avec un code HTTP et un message à afficher tel quel
export class ErreurApi extends Error {
  code: number;
  constructor(code: number, message: string) {
    super(message);
    this.code = code;
  }
}

// Évite d'écrire try/catch dans chaque route
export function attraper(fn: (req: Request, res: Response) => Promise<any>) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };
}

// ---------- Connexion (JWT dans un cookie) ----------

export interface Jeton {
  id: number;
  role: string;
}

export function creerCookie(res: Response, id: number, role: string): void {
  const jeton = jwt.sign({ id: id, role: role }, SECRET, { expiresIn: '7d' });
  res.cookie('zr_token', jeton, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

export function lireJeton(req: Request): Jeton | null {
  const jeton = req.cookies ? req.cookies.zr_token : undefined;
  if (!jeton) {
    return null;
  }
  try {
    return jwt.verify(jeton, SECRET) as Jeton;
  } catch (e) {
    return null;
  }
}

// Middleware : il faut être connecté (et avoir un des rôles, si on en donne)
export function exiger(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const jeton = lireJeton(req);
    if (jeton === null) {
      res.status(401).json({ erreur: 'Connectez-vous pour continuer.' });
      return;
    }
    if (roles.length > 0 && !roles.includes(jeton.role)) {
      res.status(403).json({ erreur: "Vous n'avez pas accès à cette page." });
      return;
    }
    (req as any).jeton = jeton;
    next();
  };
}

export function idConnecte(req: Request): number {
  return (req as any).jeton.id;
}

// ---------- Heures et dates ----------

// 1110 -> "18 h 30"
export function heureTexte(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (m === 0) {
    return h + ' h';
  }
  return h + ' h ' + String(m).padStart(2, '0');
}

// "18 h 30" ou "18:30" -> 1110
export function enMinutes(texte: string): number {
  const morceaux = String(texte).replace(':', ' ').replace('h', ' ').split(' ').filter((m) => m !== '');
  const heures = Number(morceaux[0]);
  const minutes = morceaux.length > 1 ? Number(morceaux[1]) : 0;
  return heures * 60 + minutes;
}

// Heure actuelle à Tunis, en minutes depuis minuit
export function maintenantMinutes(): number {
  const texte = new Date().toLocaleTimeString('en-GB', { timeZone: 'Africa/Tunis', hour: '2-digit', minute: '2-digit' });
  return enMinutes(texte);
}

export function dateTexte(d: Date): string {
  return d.toLocaleDateString('fr-FR', { timeZone: 'Africa/Tunis' });
}

// "Sana Ben Ali" -> "Sana B."
export function nomCourt(prenom: string, nom: string): string {
  return prenom + ' ' + nom.charAt(0) + '.';
}

// ---------- Mise en forme des objets (mêmes champs que les modèles du front) ----------

export function utilisateurJson(u: any) {
  return {
    id: u.id,
    prenom: u.prenom,
    nom: u.nom,
    email: u.email,
    telephone: u.telephone,
    role: u.role,
    statut: u.statut,
    structure: u.structure || undefined,
    adresse: u.adresse || undefined,
    numeroOfficiel: u.numeroOfficiel || undefined,
    motifRefus: u.motifRefus,
    commerceId: u.commerceId || undefined,
    bloqueJusquau: u.bloqueJusquau
  };
}

export function panierJson(p: any) {
  let urgence = '';
  const reste = p.limite - maintenantMinutes();
  if (p.restants > 0 && reste > 0 && reste <= 30) {
    urgence = 'Plus que ' + reste + ' min pour réserver';
  }
  return {
    id: p.id,
    commerce: p.commerce.nom,
    commerceId: p.commerceId,
    type: p.commerce.type,
    quartier: p.commerce.quartier,
    lat: p.commerce.lat,
    lng: p.commerce.lng,
    photo: p.photo,
    titre: p.titre,
    prix: p.prix,
    ancien: p.ancien,
    debut: p.debut,
    creneau: heureTexte(p.debut) + ' – ' + heureTexte(p.fin),
    limite: heureTexte(p.limite),
    adresse: p.commerce.adresse,
    restants: p.restants,
    urgence: urgence,
    ingredients: p.ingredients
  };
}

export function panierPublieJson(p: any) {
  return {
    id: p.id,
    titre: p.titre,
    categorie: p.categorie,
    photo: p.photo,
    ingredients: p.ingredients,
    prix: p.prix,
    ancien: p.ancien,
    quantite: p.quantite,
    restants: p.restants,
    creneau: heureTexte(p.debut) + ' – ' + heureTexte(p.fin),
    limite: heureTexte(p.limite),
    date: dateTexte(p.creeLe),
    statut: p.statut
  };
}

export function commerceJson(c: any) {
  const avis = c.avis.filter((a: any) => !a.masque);
  let total = 0;
  for (const a of avis) {
    total = total + a.note;
  }
  return {
    id: c.id,
    nom: c.nom,
    type: c.type,
    quartier: c.quartier,
    adresse: c.adresse,
    lat: c.lat,
    lng: c.lng,
    photo: c.photo,
    horaires: c.horaires,
    note: avis.length > 0 ? Math.round((total / avis.length) * 10) / 10 : 0,
    nbAvis: avis.length,
    paniersSauves: c.paniersSauves,
    avis: avis.slice(0, 10).map((a: any) => ({ id: a.id, auteur: a.auteur, note: a.note, texte: a.texte }))
  };
}

// La réservation avec son panier, son commerce et son client (include)
export function reservationJson(r: any, pourCommercant: boolean) {
  return {
    id: r.id,
    code: r.code,
    email: pourCommercant ? '' : r.utilisateur.email,
    client: nomCourt(r.utilisateur.prenom, r.utilisateur.nom),
    panierId: r.panierId,
    commerceId: r.panier.commerceId,
    commerce: r.panier.commerce.nom,
    titre: r.panier.titre,
    photo: r.panier.photo,
    adresse: r.panier.commerce.adresse,
    lat: r.panier.commerce.lat,
    lng: r.panier.commerce.lng,
    quantite: r.quantite,
    prix: r.prix,
    ancien: r.panier.ancien,
    creneau: heureTexte(r.panier.debut) + ' – ' + heureTexte(r.panier.fin),
    limite: heureTexte(r.panier.limite),
    date: dateTexte(r.creeLe),
    statut: r.statut,
    ingredients: r.panier.ingredients,
    avisLaisse: r.avisLaisse
  };
}

// Le don avec son commerce (include). Le code n'est montré qu'à l'association.
export function donJson(d: any, avecCode: boolean) {
  return {
    id: d.id,
    commerce: d.commerce.nom,
    quartier: d.commerce.quartier,
    adresse: d.commerce.adresse,
    description: d.description,
    nbPaniers: d.nbPaniers,
    kg: d.kg,
    collecte: d.collecte,
    date: dateTexte(d.creeLe),
    statut: d.statut,
    association: d.nomAssociation,
    code: avecCode ? d.code : ''
  };
}

// Un code à 6 chiffres (retrait d'un panier ou collecte d'un don)
export function codeSixChiffres(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

// Pour inclure tout ce qu'il faut dans une réservation
export const avecTout = { panier: { include: { commerce: true } }, utilisateur: true };
