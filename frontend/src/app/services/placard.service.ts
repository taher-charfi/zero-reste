import { Injectable } from '@angular/core';

// Garde en mémoire les ingrédients cochés et les recettes favorites,
// dans le navigateur (localStorage), pour les retrouver d'une page à l'autre.
// Plus tard, avec un compte, on les enregistrera dans la base de données.
@Injectable({ providedIn: 'root' })
export class PlacardService {

  getIngredients(): string[] {
    return this.lire('mesIngredients');
  }

  setIngredients(liste: string[]): void {
    this.ecrire('mesIngredients', liste);
  }

  getFavoris(): number[] {
    return this.lire('recettesFavorites');
  }

  estFavori(id: number): boolean {
    return this.getFavoris().includes(id);
  }

  basculerFavori(id: number): void {
    let favoris = this.getFavoris();
    if (favoris.includes(id)) {
      favoris = favoris.filter((f) => f !== id);
    } else {
      favoris.push(id);
    }
    this.ecrire('recettesFavorites', favoris);
  }

  // localStorage peut être bloqué (navigation privée) : on ne doit pas planter
  private lire(cle: string): any[] {
    try {
      const texte = localStorage.getItem(cle);
      if (texte) {
        return JSON.parse(texte);
      }
    } catch (e) {
      console.warn('Lecture impossible', e);
    }
    return [];
  }

  private ecrire(cle: string, valeur: any[]): void {
    try {
      localStorage.setItem(cle, JSON.stringify(valeur));
    } catch (e) {
      console.warn('Écriture impossible', e);
    }
  }
}
