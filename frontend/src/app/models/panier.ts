// Un panier publié par un commerce
export interface Panier {
  id: number;
  commerce: string;
  commerceId: number;
  type: string;        // Boulangerie, Pâtisserie, Primeur, Épicerie
  quartier: string;
  lat: number;
  lng: number;
  photo: string;       // nom du fichier dans public/photos/paniers
  titre: string;
  prix: number;        // prix réduit en DT
  ancien: number;      // prix normal en DT
  debut: number;       // heure de début du retrait en minutes (1140 = 19 h)
  creneau: string;
  limite: string;      // heure limite pour réserver
  adresse: string;
  restants: number;
  urgence: string;
  ingredients: string[];
  distance?: number;   // calculée dans la page (en km)
}
