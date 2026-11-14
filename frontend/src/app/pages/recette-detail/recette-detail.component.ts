import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { Recette, Quantite } from '../../models/recette';
import { Panier } from '../../models/panier';
import { RecetteService } from '../../services/recette.service';
import { PanierService } from '../../services/panier.service';
import { PlacardService } from '../../services/placard.service';

@Component({
  selector: 'app-recette-detail',
  imports: [CommonModule, RouterLink],
  templateUrl: './recette-detail.component.html',
  styleUrl: './recette-detail.component.css'
})
export class RecetteDetailComponent implements OnInit {
  maLat = 36.8146;
  maLng = 10.1797;

  recette: Recette | null = null;
  introuvable = false;

  personnes = 4;
  mesIngredients: string[] = [];
  paniers: Panier[] = [];          // paniers disponibles, du plus proche au plus loin
  paniersUtiles: Panier[] = [];    // 3 au maximum
  favori = false;

  constructor(
    private route: ActivatedRoute,
    private recetteService: RecetteService,
    private panierService: PanierService,
    private placard: PlacardService
  ) {}

  ngOnInit(): void {
    this.mesIngredients = this.placard.getIngredients();
    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.recetteService.getRecettes().subscribe((data) => {
      for (let r of data) {
        if (r.id === id) {
          this.recette = r;
        }
      }
      if (this.recette === null) {
        this.introuvable = true;
        return;
      }
      this.personnes = this.recette.portions;
      this.favori = this.placard.estFavori(this.recette.id);
      this.chargerPaniers();
    });
  }

  chargerPaniers(): void {
    this.panierService.getPaniers().subscribe((data) => {
      this.paniers = [];
      for (let p of data) {
        if (p.restants > 0) {
          p.distance = this.calculerDistance(this.maLat, this.maLng, p.lat, p.lng);
          this.paniers.push(p);
        }
      }
      this.paniers.sort((a, b) => a.distance! - b.distance!);

      // Paniers qui apportent au moins un ingrédient qui manque
      this.paniersUtiles = [];
      for (let p of this.paniers) {
        if (this.paniersUtiles.length < 3 && this.apporteUnManquant(p)) {
          this.paniersUtiles.push(p);
        }
      }
    });
  }

  apporteUnManquant(p: Panier): boolean {
    for (let ing of p.ingredients) {
      if (this.recette!.ingredients.includes(ing) && !this.mesIngredients.includes(ing)) {
        return true;
      }
    }
    return false;
  }

  // ----- Nombre de personnes -----
  moins(): void {
    if (this.personnes > 1) {
      this.personnes--;
    }
  }

  plus(): void {
    if (this.personnes < 12) {
      this.personnes++;
    }
  }

  // Quantité recalculée selon le nombre de personnes
  quantiteAffichee(q: Quantite): string {
    let valeur = q.quantite * this.personnes / this.recette!.portions;

    // Les pièces (œufs, tomates...) : on arrondit à la demi-unité
    if (q.unite === '') {
      valeur = Math.round(valeur * 2) / 2;
      if (valeur < 0.5) {
        valeur = 0.5;
      }
    } else if (q.unite === 'g' || q.unite === 'ml') {
      valeur = Math.round(valeur / 10) * 10;
    } else {
      valeur = Math.round(valeur * 2) / 2;
    }

    const texte = String(valeur).replace('.', ',');
    if (q.unite === '') {
      return texte;
    }
    return texte + ' ' + q.unite;
  }

  // ----- État de chaque ingrédient -----
  // 'jai' = je l'ai, 'panier' = dans un panier proche, 'ailleurs' = à acheter ailleurs
  etat(ing: string): string {
    if (this.mesIngredients.includes(ing)) {
      return 'jai';
    }
    for (let p of this.paniers) {
      if (p.ingredients.includes(ing)) {
        return 'panier';
      }
    }
    return 'ailleurs';
  }

  texteEtat(ing: string): string {
    const e = this.etat(ing);
    if (e === 'jai') return 'vous l\'avez';
    if (e === 'panier') return 'dans un panier proche';
    return 'à acheter ailleurs';
  }

  // Le premier panier proche qui contient cet ingrédient
  panierPour(ing: string): Panier | null {
    for (let p of this.paniers) {
      if (p.ingredients.includes(ing)) {
        return p;
      }
    }
    return null;
  }

  // ----- Score -----
  score(ingredientsDispo: string[]): number {
    let n = 0;
    for (let ing of this.recette!.ingredients) {
      if (ingredientsDispo.includes(ing)) {
        n++;
      }
    }
    return Math.round(n / this.recette!.ingredients.length * 100);
  }

  scoreActuel(): number {
    return this.score(this.mesIngredients);
  }

  scoreAvec(p: Panier): number {
    return this.score(this.mesIngredients.concat(p.ingredients));
  }

  basculerFavori(): void {
    this.placard.basculerFavori(this.recette!.id);
    this.favori = this.placard.estFavori(this.recette!.id);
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
}
