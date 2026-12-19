import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Panier } from '../../models/panier';
import { Recette } from '../../models/recette';
import { PanierService } from '../../services/panier.service';
import { RecetteService } from '../../services/recette.service';
import { ImpactService } from '../../services/impact.service';
import { ChiffreCle } from '../../models/impact';

@Component({
  selector: 'app-accueil',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './accueil.component.html',
  styleUrl: './accueil.component.css'
})
export class AccueilComponent implements OnInit {
  // Position par défaut : Lafayette
  maLat = 36.8146;
  maLng = 10.1797;

  quartiers = ['Lafayette', 'El Menzah', 'Ennasr', 'La Marsa', 'Bab Bhar', 'Mutuelleville', 'Le Bardo'];
  raccourcis = ['Lafayette', 'El Menzah', 'Ennasr', 'La Marsa'];

  recherche = '';
  nbDispo = 0;
  paniersProches: Panier[] = [];   // les 4 plus proches
  recettes: Recette[] = [];

  // Chiffres de la section "impact" (calculés par l'API)
  chiffres: ChiffreCle[] = [];
  nbCommerces = 0;
  nbAssociations = 0;
  paniersSauves = '';

  constructor(
    private panierService: PanierService,
    private recetteService: RecetteService,
    private impactService: ImpactService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.panierService.getPaniers().subscribe((data) => {
      // On garde seulement les paniers encore disponibles
      let dispo: Panier[] = [];
      for (let p of data) {
        if (p.restants > 0) {
          p.distance = this.calculerDistance(this.maLat, this.maLng, p.lat, p.lng);
          dispo.push(p);
        }
      }
      dispo.sort((a, b) => a.distance! - b.distance!);

      this.nbDispo = dispo.length;
      this.paniersProches = dispo.slice(0, 4);
    });

    this.recetteService.getRecettes().subscribe((data) => {
      // On montre seulement les recettes mises en avant (avec une phrase)
      this.recettes = [];
      for (let r of data) {
        if (r.enPanier !== '') {
          this.recettes.push(r);
        }
      }
    });

    this.impactService.getImpact().subscribe((i) => {
      this.chiffres = this.impactService.chiffresCles(i);
      this.nbCommerces = i.commerces;
      this.nbAssociations = i.associations;
      this.paniersSauves = this.impactService.formatNombre(i.paniersSauves);
    });
  }

  // Formulaire "Où cherchez-vous un panier ?"
  chercher(): void {
    if (this.recherche.trim() !== '') {
      this.router.navigate(['/paniers'], { queryParams: { quartier: this.recherche.trim() } });
    } else {
      this.router.navigate(['/paniers']);
    }
  }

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

  remise(p: Panier): string {
    return '−' + Math.round((1 - p.prix / p.ancien) * 100) + ' %';
  }

  texteRestants(p: Panier): string {
    return p.restants + (p.restants > 1 ? ' restants' : ' restant');
  }

  // « 12 commerces et 3 associations » (sans « 0 association »)
  partenaires(): string {
    let texte = this.nbCommerces + ' commerces';
    if (this.nbAssociations === 1) {
      texte = texte + ' et 1 association';
    } else if (this.nbAssociations > 1) {
      texte = texte + ' et ' + this.nbAssociations + ' associations';
    }
    return texte;
  }
}
