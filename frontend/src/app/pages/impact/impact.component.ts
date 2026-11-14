import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-impact',
  imports: [CommonModule, RouterLink],
  templateUrl: './impact.component.html',
  styleUrl: './impact.component.css'
})
export class ImpactComponent {
  // Chiffres de la communauté (fictifs en attendant la base de données)
  chiffres = [
    { valeur: '12 480', texte: 'paniers sauvés par les clients', couleur: '#2E5E45' },
    { valeur: '3 260', texte: 'dons collectés par les associations', couleur: '#E8A43C' },
    { valeur: '18,4', texte: "tonnes d'aliments sauvées", couleur: '#A45A1C' },
    { valeur: '93 600', texte: 'dinars économisés par les clients', couleur: '#2A2620' }
  ];

  // Paniers sauvés par quartier (pour les barres)
  quartiers = [
    { nom: 'Lafayette', paniers: 2840 },
    { nom: 'El Menzah', paniers: 2310 },
    { nom: 'Ennasr', paniers: 2050 },
    { nom: 'La Marsa', paniers: 1780 },
    { nom: 'Bab Bhar', paniers: 1460 },
    { nom: 'Mutuelleville', paniers: 1120 },
    { nom: 'Le Bardo', paniers: 920 }
  ];

  // Ce que deviennent les paniers publiés (en %)
  repartition = [
    { nom: 'Réservés et retirés par des clients', pourcentage: 74, classe: 'vente' },
    { nom: 'Donnés à des associations', pourcentage: 19, classe: 'don' },
    { nom: 'Non retirés ou perdus', pourcentage: 7, classe: 'perdu' }
  ];

  // Largeur de la barre : le plus grand quartier = 100 %
  largeur(n: number): number {
    let max = 0;
    for (let q of this.quartiers) {
      if (q.paniers > max) {
        max = q.paniers;
      }
    }
    return Math.round(n / max * 100);
  }

  formatNombre(n: number): string {
    // 2840 -> "2 840"
    return n.toLocaleString('fr-FR');
  }
}
