import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ChiffreCle } from '../../models/impact';
import { ImpactService } from '../../services/impact.service';

@Component({
  selector: 'app-impact',
  imports: [CommonModule, RouterLink],
  templateUrl: './impact.component.html',
  styleUrl: './impact.component.css'
})
export class ImpactComponent implements OnInit {
  // Les chiffres sont calculés par l'API à partir de la base de données
  nbCommerces = 0;
  nbAssociations = 0;
  chiffres: ChiffreCle[] = [];
  quartiers: { nom: string; paniers: number }[] = [];
  repartition: { nom: string; pourcentage: number; classe: string }[] = [];
  erreur = '';

  constructor(private impactService: ImpactService) {}

  ngOnInit(): void {
    this.impactService.getImpact().subscribe({
      next: (i) => {
        this.nbCommerces = i.commerces;
        this.nbAssociations = i.associations;
        this.chiffres = this.impactService.chiffresCles(i);
        this.quartiers = i.quartiers;
        this.repartition = [
          { nom: 'Réservés et retirés par des clients', pourcentage: i.repartition.vendus, classe: 'vente' },
          { nom: 'Donnés à des associations', pourcentage: i.repartition.donnes, classe: 'don' },
          { nom: 'Non retirés ou perdus', pourcentage: i.repartition.perdus, classe: 'perdu' }
        ];
      },
      error: () => this.erreur = 'Les chiffres ne sont pas disponibles pour le moment. Réessayez plus tard.'
    });
  }

  // Largeur de la barre : le plus grand quartier = 100 %
  largeur(n: number): number {
    let max = 0;
    for (let q of this.quartiers) {
      if (q.paniers > max) {
        max = q.paniers;
      }
    }
    return max > 0 ? Math.round(n / max * 100) : 0;
  }

  formatNombre(n: number): string {
    return this.impactService.formatNombre(n);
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
