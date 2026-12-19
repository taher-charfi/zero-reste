import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Impact, ChiffreCle } from '../models/impact';

// Les chiffres de la communauté, calculés par l'API depuis la base
@Injectable({ providedIn: 'root' })
export class ImpactService {

  constructor(private http: HttpClient) {}

  getImpact(): Observable<Impact> {
    return this.http.get<Impact>('/api/impact');
  }

  // Les 4 chiffres clés, prêts à afficher
  chiffresCles(i: Impact): ChiffreCle[] {
    return [
      { valeur: this.formatNombre(i.paniersSauves), texte: 'paniers sauvés par les clients', couleur: '#2E5E45' },
      { valeur: this.formatNombre(i.donsCollectes), texte: 'paniers donnés aux associations', couleur: '#E8A43C' },
      { valeur: this.formatNombre(i.tonnesSauvees), texte: "tonnes d'aliments sauvées", couleur: '#A45A1C' },
      { valeur: this.formatNombre(i.dinarsEconomises), texte: 'dinars économisés par les clients', couleur: '#2A2620' }
    ];
  }

  // 2840 -> "2 840" ; 3.8 -> "3,8"
  formatNombre(n: number): string {
    return n.toLocaleString('fr-FR');
  }
}
