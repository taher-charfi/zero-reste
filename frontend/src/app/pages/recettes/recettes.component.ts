import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Recette } from '../../models/recette';
import { Panier } from '../../models/panier';
import { RecetteService } from '../../services/recette.service';
import { PanierService } from '../../services/panier.service';
import { PlacardService } from '../../services/placard.service';

// Une recette avec les résultats calculés pour l'utilisateur
interface Resultat {
  recette: Recette;
  score: number;             // en %
  manquants: string[];       // ingrédients que l'utilisateur n'a pas
  paniersUtiles: PanierUtile[];
}

// Un panier qui aide à faire la recette
interface PanierUtile {
  panier: Panier;
  scoreAvec: number;         // score si on prend aussi ce panier
}

@Component({
  selector: 'app-recettes',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './recettes.component.html',
  styleUrl: './recettes.component.css'
})
export class RecettesComponent implements OnInit {
  maLat = 36.8146;
  maLng = 10.1797;

  // Ingrédients à cocher, regroupés par catégorie
  categories = [
    { nom: 'Légumes', ingredients: ['tomates', 'poivrons', 'piments', 'oignons', 'carottes', 'courgettes', 'pommes de terre', 'ail', 'persil', 'basilic'] },
    { nom: 'Fruits', ingredients: ['citrons', 'oranges', 'grenades', 'dattes'] },
    { nom: 'Pain et viennoiseries', ingredients: ['pain', 'croissants', 'feuilles de brik'] },
    { nom: 'Épicerie', ingredients: ['pâtes', 'semoule', 'pois chiches', 'harissa', 'cumin', 'sésame', 'miel', 'thon'] },
    { nom: 'Frais', ingredients: ['œufs', 'lait', 'merguez', 'viande hachée'] }
  ];

  mesIngredients: string[] = [];   // ce que l'utilisateur a coché

  // Filtres
  tempsMax = 0;          // 0 = tous
  difficulte = '';
  vegetarien = false;
  sansGluten = false;
  typePlat = '';
  origine = '';
  origines = ['Tunisienne', 'Méditerranéenne', 'Italienne', 'Française'];

  toutesLesRecettes: Recette[] = [];
  tousLesPaniers: Panier[] = [];
  resultats: Resultat[] = [];

  constructor(
    private recetteService: RecetteService,
    private panierService: PanierService,
    private placard: PlacardService
  ) {}

  ngOnInit(): void {
    // On reprend les ingrédients cochés lors de la dernière visite
    this.mesIngredients = this.placard.getIngredients();

    this.recetteService.getRecettes().subscribe((data) => {
      this.toutesLesRecettes = data;
      this.calculer();
    });

    this.panierService.getPaniers().subscribe((data) => {
      // On garde seulement les paniers encore disponibles, du plus proche au plus loin
      this.tousLesPaniers = [];
      for (let p of data) {
        if (p.restants > 0) {
          p.distance = this.calculerDistance(this.maLat, this.maLng, p.lat, p.lng);
          this.tousLesPaniers.push(p);
        }
      }
      this.tousLesPaniers.sort((a, b) => a.distance! - b.distance!);
      this.calculer();
    });
  }

  // ----- Cases à cocher -----

  estCoche(ing: string): boolean {
    return this.mesIngredients.includes(ing);
  }

  basculer(ing: string): void {
    if (this.estCoche(ing)) {
      this.mesIngredients = this.mesIngredients.filter((i) => i !== ing);
    } else {
      this.mesIngredients.push(ing);
    }
    this.placard.setIngredients(this.mesIngredients);
    this.calculer();
  }

  toutDecocher(): void {
    this.mesIngredients = [];
    this.placard.setIngredients(this.mesIngredients);
    this.calculer();
  }

  // ----- Calcul du score -----

  // Score = ingrédients disponibles ÷ ingrédients nécessaires × 100
  calculerScore(recette: Recette, ingredientsDispo: string[]): number {
    let n = 0;
    for (let ing of recette.ingredients) {
      if (ingredientsDispo.includes(ing)) {
        n++;
      }
    }
    return Math.round(n / recette.ingredients.length * 100);
  }

  passeLesFiltres(r: Recette): boolean {
    if (this.tempsMax > 0 && r.tempsMin > this.tempsMax) return false;
    if (this.difficulte !== '' && r.difficulte !== this.difficulte) return false;
    if (this.vegetarien && !r.vegetarien) return false;
    if (this.sansGluten && !r.sansGluten) return false;
    if (this.typePlat !== '' && r.type !== this.typePlat) return false;
    if (this.origine !== '' && r.origine !== this.origine) return false;
    return true;
  }

  calculer(): void {
    this.resultats = [];

    for (let r of this.toutesLesRecettes) {
      if (!this.passeLesFiltres(r)) {
        continue;
      }

      const score = this.calculerScore(r, this.mesIngredients);

      // Si l'utilisateur a coché des ingrédients, on garde les recettes qui en utilisent au moins un
      if (this.mesIngredients.length > 0 && score === 0) {
        continue;
      }

      let manquants: string[] = [];
      for (let ing of r.ingredients) {
        if (!this.mesIngredients.includes(ing)) {
          manquants.push(ing);
        }
      }

      this.resultats.push({
        recette: r,
        score: score,
        manquants: manquants,
        paniersUtiles: this.trouverPaniersUtiles(r, manquants)
      });
    }

    // Les meilleurs scores en premier, puis les plus rapides
    this.resultats.sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return a.recette.tempsMin - b.recette.tempsMin;
    });
  }

  // Les paniers (3 au maximum) qui contiennent un ingrédient manquant, les plus proches d'abord
  trouverPaniersUtiles(r: Recette, manquants: string[]): PanierUtile[] {
    let utiles: PanierUtile[] = [];

    for (let p of this.tousLesPaniers) {
      let apporteQuelqueChose = false;
      for (let ing of p.ingredients) {
        if (manquants.includes(ing)) {
          apporteQuelqueChose = true;
        }
      }

      if (apporteQuelqueChose && utiles.length < 3) {
        // Score si on ajoute les ingrédients du panier à ceux qu'on a déjà
        const avecLePanier = this.mesIngredients.concat(p.ingredients);
        utiles.push({ panier: p, scoreAvec: this.calculerScore(r, avecLePanier) });
      }
    }

    return utiles;
  }

  // Un ingrédient qu'on ne trouve dans aucun panier est "à acheter ailleurs"
  estDansUnPanier(ing: string): boolean {
    for (let p of this.tousLesPaniers) {
      if (p.ingredients.includes(ing)) {
        return true;
      }
    }
    return false;
  }

  toutEffacer(): void {
    this.tempsMax = 0;
    this.difficulte = '';
    this.vegetarien = false;
    this.sansGluten = false;
    this.typePlat = '';
    this.origine = '';
    this.calculer();
  }

  // ----- Affichage -----

  calculerDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  formatPrix(n: number): string {
    return n.toFixed(1).replace('.', ',') + ' DT';
  }

  formatDistance(km: number | undefined): string {
    if (km === undefined) return '';
    if (km < 1) {
      return Math.round(km * 10) * 100 + ' m';
    }
    return km.toFixed(1).replace('.', ',') + ' km';
  }

  texteCompte(): string {
    const n = this.resultats.length;
    return n + (n > 1 ? ' recettes' : ' recette');
  }
}
