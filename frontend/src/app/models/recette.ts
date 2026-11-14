// Une recette proposée avec les ingrédients des paniers
export interface Recette {
  id: number;
  nom: string;
  photo: string;       // nom du fichier dans public/photos/plats
  temps: string;
  difficulte: string;
  origine: string;
  enPanier: string;
  ingredients: string[];
}
