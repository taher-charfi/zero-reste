// Quantité d'un ingrédient pour la recette de base
export interface Quantite {
  nom: string;
  quantite: number;
  unite: string;          // "g", "ml", "c. à soupe"... ou "" pour une pièce
}

// Une recette proposée avec les ingrédients des paniers
export interface Recette {
  id: number;
  nom: string;
  photo: string;          // nom du fichier dans public/photos/plats
  temps: string;          // texte affiché, ex. "1 h 10"
  tempsMin: number;       // même durée en minutes, pour le filtre
  difficulte: string;     // Facile ou Moyen
  origine: string;        // Tunisienne, Méditerranéenne, Italienne, Française...
  type: string;           // Entrée, Plat ou Dessert
  vegetarien: boolean;
  sansGluten: boolean;
  enPanier: string;       // petite phrase pour l'accueil (peut être vide)
  ingredients: string[];  // sans l'eau, le sel et l'huile (ils ne comptent pas)
  portions: number;       // nombre de personnes pour les quantités ci-dessous
  quantites: Quantite[];
  etapes: string[];
}
