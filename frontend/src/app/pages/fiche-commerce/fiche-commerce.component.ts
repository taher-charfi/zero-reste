import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import * as L from 'leaflet';

import { Commerce } from '../../models/commerce';
import { Panier } from '../../models/panier';
import { CommerceService } from '../../services/commerce.service';
import { PanierService } from '../../services/panier.service';

@Component({
  selector: 'app-fiche-commerce',
  imports: [CommonModule, RouterLink],
  templateUrl: './fiche-commerce.component.html',
  styleUrl: './fiche-commerce.component.css'
})
export class FicheCommerceComponent implements OnInit, OnDestroy {
  commerce: Commerce | null = null;
  introuvable = false;
  paniersDuJour: Panier[] = [];
  suivi = false;
  carte: L.Map | null = null;

  constructor(
    private route: ActivatedRoute,
    private commerceService: CommerceService,
    private panierService: PanierService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      this.charger(Number(params.get('id')));
    });
  }

  ngOnDestroy(): void {
    if (this.carte) {
      this.carte.remove();
    }
  }

  charger(id: number): void {
    this.commerceService.getCommerces().subscribe((data) => {
      this.commerce = null;
      this.introuvable = false;
      for (let c of data) {
        if (c.id === id) {
          this.commerce = c;
        }
      }
      if (this.commerce === null) {
        this.introuvable = true;
        return;
      }
      this.suivi = this.lireSuivis().includes(id);
      setTimeout(() => this.creerCarte(), 0);
      window.scrollTo(0, 0);
    });

    this.panierService.getPaniers().subscribe((data) => {
      this.paniersDuJour = [];
      for (let p of data) {
        if (p.commerceId === id) {
          this.paniersDuJour.push(p);
        }
      }
    });
  }

  creerCarte(): void {
    if (this.carte) {
      this.carte.remove();
    }
    const c = this.commerce!;
    this.carte = L.map('carte-commerce', { scrollWheelZoom: false }).setView([c.lat, c.lng], 16);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© contributeurs d\'OpenStreetMap'
    }).addTo(this.carte);
    L.circleMarker([c.lat, c.lng], {
      radius: 10,
      color: '#FBF7EF',
      weight: 3,
      fillColor: '#2E5E45',
      fillOpacity: 1
    }).addTo(this.carte);
  }

  // ----- Suivre ce commerce (gardé dans le navigateur en attendant les comptes) -----
  // Un avis masqué par l'administrateur n'est plus affiché
  avisMasque(i: number): boolean {
    try {
      const texte = localStorage.getItem('avisMasques');
      if (texte) {
        return JSON.parse(texte).includes(this.commerce!.id + '-' + i);
      }
    } catch (e) {
      console.warn(e);
    }
    return false;
  }

  lireSuivis(): number[] {
    try {
      const texte = localStorage.getItem('commercesSuivis');
      if (texte) {
        return JSON.parse(texte);
      }
    } catch (e) {
      console.warn(e);
    }
    return [];
  }

  basculerSuivi(): void {
    let suivis = this.lireSuivis();
    const id = this.commerce!.id;
    if (suivis.includes(id)) {
      suivis = suivis.filter((s) => s !== id);
    } else {
      suivis.push(id);
    }
    try {
      localStorage.setItem('commercesSuivis', JSON.stringify(suivis));
    } catch (e) {
      console.warn(e);
    }
    this.suivi = suivis.includes(id);
  }

  // ----- Affichage -----

  // Renvoie un tableau de 5 valeurs : true = étoile pleine
  etoiles(note: number): boolean[] {
    let liste: boolean[] = [];
    for (let i = 1; i <= 5; i++) {
      liste.push(i <= Math.round(note));
    }
    return liste;
  }

  formatNote(n: number): string {
    return n.toFixed(1).replace('.', ',');
  }

  formatPrix(n: number): string {
    return n.toFixed(1).replace('.', ',') + ' DT';
  }

  remise(p: Panier): string {
    return '−' + Math.round((1 - p.prix / p.ancien) * 100) + ' %';
  }

  texteRestants(p: Panier): string {
    return p.restants + (p.restants > 1 ? ' restants' : ' restant');
  }
}
