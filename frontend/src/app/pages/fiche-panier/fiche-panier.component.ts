import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import * as L from 'leaflet';

import { Panier } from '../../models/panier';
import { Recette } from '../../models/recette';
import { PanierService } from '../../services/panier.service';
import { RecetteService } from '../../services/recette.service';
import { AuthService } from '../../services/auth.service';
import { ReservationService } from '../../services/reservation.service';

@Component({
  selector: 'app-fiche-panier',
  imports: [CommonModule, RouterLink],
  templateUrl: './fiche-panier.component.html',
  styleUrl: './fiche-panier.component.css'
})
export class FichePanierComponent implements OnInit, OnDestroy {
  panier: Panier | null = null;
  introuvable = false;

  quantite = 1;
  quantiteMax = 3;          // règle : 3 exemplaires maximum par client
  messageReservation = '';

  recettes: Recette[] = [];  // recettes qui utilisent les ingrédients du panier
  autresPaniers: Panier[] = [];  // autres paniers du même quartier

  carte: L.Map | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private panierService: PanierService,
    private recetteService: RecetteService,
    private auth: AuthService,
    private reservationService: ReservationService
  ) {}

  ngOnInit(): void {
    // On écoute l'id dans l'URL (il change si on clique sur un autre panier)
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      this.chargerPanier(id);
    });
  }

  ngOnDestroy(): void {
    if (this.carte) {
      this.carte.remove();
    }
  }

  chargerPanier(id: number): void {
    this.panierService.getPaniers().subscribe((data) => {
      this.panier = null;
      this.introuvable = false;
      this.quantite = 1;
      this.messageReservation = '';

      for (let p of data) {
        if (p.id === id) {
          this.panier = p;
        }
      }

      if (this.panier === null) {
        this.introuvable = true;
        return;
      }

      // On ne peut pas réserver plus que le stock restant
      this.quantiteMax = Math.min(3, this.panier.restants);

      // Autres paniers disponibles dans le même quartier
      this.autresPaniers = [];
      for (let p of data) {
        if (p.id !== id && p.quartier === this.panier.quartier && p.restants > 0) {
          this.autresPaniers.push(p);
        }
      }

      this.chercherRecettes();
      setTimeout(() => this.creerCarte(), 0);
      window.scrollTo(0, 0);
    });
  }

  // Une recette est proposée si elle utilise au moins un ingrédient du panier
  chercherRecettes(): void {
    this.recetteService.getRecettes().subscribe((data) => {
      this.recettes = [];
      for (let r of data) {
        if (this.nbIngredientsCommuns(r) > 0) {
          this.recettes.push(r);
        }
      }
    });
  }

  nbIngredientsCommuns(r: Recette): number {
    let n = 0;
    for (let ing of r.ingredients) {
      if (this.panier!.ingredients.includes(ing)) {
        n++;
      }
    }
    return n;
  }

  // Texte du type "tomates, poivrons" pour une recette
  ingredientsCommuns(r: Recette): string {
    let liste: string[] = [];
    for (let ing of r.ingredients) {
      if (this.panier!.ingredients.includes(ing)) {
        liste.push(ing);
      }
    }
    return liste.join(', ');
  }

  creerCarte(): void {
    if (this.carte) {
      this.carte.remove();
    }
    const p = this.panier!;
    this.carte = L.map('mini-carte', { scrollWheelZoom: false }).setView([p.lat, p.lng], 15);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© contributeurs d\'OpenStreetMap'
    }).addTo(this.carte);
    L.circleMarker([p.lat, p.lng], {
      radius: 10,
      color: '#FBF7EF',
      weight: 3,
      fillColor: '#2E5E45',
      fillOpacity: 1
    }).addTo(this.carte);
  }

  // ----- Quantité -----
  moins(): void {
    if (this.quantite > 1) {
      this.quantite--;
    }
  }

  plus(): void {
    if (this.quantite < this.quantiteMax) {
      this.quantite++;
    }
  }

  reserver(): void {
    this.messageReservation = '';

    // 1. Il faut être connecté : on revient sur cette page après la connexion
    if (!this.auth.estConnecte()) {
      this.router.navigate(['/connexion'], { queryParams: { retour: '/paniers/' + this.panier!.id } });
      return;
    }

    const u = this.auth.utilisateur!;

    // 2. Seuls les clients réservent (les associations collectent les dons)
    if (u.role !== 'client') {
      this.messageReservation = 'Seul un compte client peut réserver un panier.';
      return;
    }

    // 3. Pas plus de 3 réservations en cours
    if (this.reservationService.estBloque(u.email)) {
      this.messageReservation = "Votre compte est bloqué 7 jours : 3 paniers réservés n'ont pas été retirés."; return;
    }
    if (this.reservationService.nbEnCours(u.email) >= this.reservationService.maxEnCours) {
      this.messageReservation = 'Vous avez déjà 3 réservations en cours. Retirez-en une avant de réserver à nouveau.';
      return;
    }

    // 4. On réserve et on affiche le code de retrait
    const id = this.reservationService.reserver(u.email, this.panier!, this.quantite);
    this.router.navigate(['/reservations', id]);
  }


  // ----- Affichage -----
  formatPrix(n: number): string {
    return n.toFixed(1).replace('.', ',') + ' DT';
  }

  remise(p: Panier): string {
    return '−' + Math.round((1 - p.prix / p.ancien) * 100) + ' %';
  }

  texteRestants(p: Panier): string {
    return p.restants + (p.restants > 1 ? ' restants' : ' restant');
  }

  total(): string {
    return this.formatPrix(this.panier!.prix * this.quantite);
  }

  economie(): string {
    return this.formatPrix((this.panier!.ancien - this.panier!.prix) * this.quantite);
  }
}
