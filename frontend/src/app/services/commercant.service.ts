import { Injectable } from '@angular/core';
import { PanierPublie } from '../models/panier-publie';

// ATTENTION : version de démonstration, sans backend.
// Les paniers publiés par les commerçants sont gardés dans le navigateur.
@Injectable({ providedIn: 'root' })
export class CommercantService {

  // Les catégories et photos proposées dans le formulaire
  categories = ['Pain et viennoiseries', 'Pâtisseries', 'Fruits et légumes', 'Épicerie'];
  photos = [
    { fichier: 'baguette_01', nom: 'Baguettes' },
    { fichier: 'croissant_02', nom: 'Croissants' },
    { fichier: 'tabouna_01', nom: 'Tabouna' },
    { fichier: 'makroudh_01', nom: 'Makroudh' },
    { fichier: 'baklawa_01', nom: 'Baklawa' },
    { fichier: 'mkharek_02', nom: 'Mkharek' },
    { fichier: 'tomate_03', nom: 'Tomates' },
    { fichier: 'poivron_piment_03', nom: 'Poivrons et piments' },
    { fichier: 'orange_01', nom: 'Oranges' },
    { fichier: 'datte_01', nom: 'Dattes' },
    { fichier: 'pates_02', nom: 'Pâtes' },
    { fichier: 'epices_02', nom: 'Épices' }
  ];

  getMesPaniers(email: string): PanierPublie[] {
    let liste: PanierPublie[] = [];
    for (let p of this.getTous()) {
      if (p.email === email) {
        liste.push(p);
      }
    }
    liste.sort((a, b) => b.id - a.id);
    return liste;
  }

  publier(p: PanierPublie): void {
    const liste = this.getTous();
    p.id = Date.now();
    liste.push(p);
    this.enregistrer(liste);
  }

  changerStatut(id: number, statut: 'en_ligne' | 'hors_ligne' | 'donne'): void {
    const liste = this.getTous();
    for (let p of liste) {
      if (p.id === id) {
        p.statut = statut;
      }
    }
    this.enregistrer(liste);
  }

  // Démo : deux paniers déjà publiés pour la boulangerie de test
  ajouterPaniersDemo(email: string): void {
    if (this.getMesPaniers(email).length > 0) {
      return;
    }
    const aujourdhui = new Date().toLocaleDateString('fr-FR');
    const liste = this.getTous();
    liste.push({
      id: 1, email: email, titre: 'Pain et viennoiseries', categorie: 'Pain et viennoiseries', photo: 'baguette_01',
      ingredients: ['pain', 'croissants'], prix: 6.5, ancien: 15, quantite: 6, restants: 2,
      creneau: '19 h – 20 h', limite: '18 h 30', date: aujourdhui, statut: 'en_ligne'
    });
    liste.push({
      id: 2, email: email, titre: 'Tabouna du jour', categorie: 'Pain et viennoiseries', photo: 'tabouna_01',
      ingredients: ['pain'], prix: 3, ancien: 7, quantite: 4, restants: 3,
      creneau: '20 h – 20 h 30', limite: '19 h 30', date: aujourdhui, statut: 'en_ligne'
    });
    this.enregistrer(liste);
  }

  private getTous(): PanierPublie[] {
    try {
      const texte = localStorage.getItem('paniersPublies');
      if (texte) {
        return JSON.parse(texte);
      }
    } catch (e) {
      console.warn(e);
    }
    return [];
  }

  private enregistrer(liste: PanierPublie[]): void {
    try {
      localStorage.setItem('paniersPublies', JSON.stringify(liste));
    } catch (e) {
      console.warn(e);
    }
  }
}
