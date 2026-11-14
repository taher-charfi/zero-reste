// Un panier publié par le commerçant connecté (espace commerçant)
export interface PanierPublie {
  id: number;
  email: string;        // e-mail du commerçant qui l'a publié
  titre: string;
  categorie: string;
  photo: string;
  ingredients: string[];
  prix: number;         // prix réduit en DT
  ancien: number;       // prix normal en DT
  quantite: number;     // nombre de paniers mis en vente
  restants: number;
  creneau: string;      // ex. "19 h – 20 h"
  limite: string;       // heure limite pour réserver
  date: string;
  statut: 'en_ligne' | 'hors_ligne' | 'donne';
}
