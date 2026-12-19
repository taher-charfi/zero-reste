// Chiffres de la communauté, renvoyés par GET /api/impact
export interface Impact {
  commerces: number;
  associations: number;
  paniersSauves: number;
  donsCollectes: number;
  tonnesSauvees: number;
  dinarsEconomises: number;
  quartiers: { nom: string; paniers: number }[];
  repartition: { vendus: number; donnes: number; perdus: number };
}

// Un chiffre clé affiché sur l'accueil et sur la page « Notre impact »
export interface ChiffreCle {
  valeur: string;
  texte: string;
  couleur: string;
}
