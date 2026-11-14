// Un avis laissé par un client après un retrait
export interface Avis {
  id?: number;
  auteur: string;
  note: number;       // de 1 à 5
  texte: string;
}

// Un commerce (boulangerie, pâtisserie, primeur, épicerie)
export interface Commerce {
  id: number;
  nom: string;
  type: string;
  quartier: string;
  adresse: string;
  lat: number;
  lng: number;
  photo: string;
  horaires: string;
  note: number;           // note moyenne
  nbAvis: number;
  paniersSauves: number;
  avis: Avis[];
}
