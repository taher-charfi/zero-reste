import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { PanierPublie } from '../../models/panier-publie';
import { Reservation } from '../../models/reservation';
import { Commerce } from '../../models/commerce';
import { Don } from '../../models/don';
import { AuthService } from '../../services/auth.service';
import { CommercantService } from '../../services/commercant.service';
import { ReservationService } from '../../services/reservation.service';
import { CommerceService } from '../../services/commerce.service';
import { DonService } from '../../services/don.service';

@Component({
  selector: 'app-commercant',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './commercant.component.html',
  styleUrl: './commercant.component.css'
})
export class CommercantComponent implements OnInit {
  nomCommerce = '';
  commerce: Commerce | null = null;
  paniers: PanierPublie[] = [];
  reservations: Reservation[] = [];
  dons: Don[] = [];

  // Validation d'un retrait
  codeSaisi = '';
  messageCode = '';
  codeOk = false;

  aDonner: number | null = null;   // panier dont on confirme le don

  constructor(
    private auth: AuthService,
    private commercantService: CommercantService,
    private reservationService: ReservationService,
    private commerceService: CommerceService,
    private donService: DonService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const u = this.auth.utilisateur;
    // Page réservée aux commerçants validés
    if (u === null || u.role !== 'commercant' || u.statut !== 'actif') {
      this.router.navigate(['/compte']);
      return;
    }
    this.nomCommerce = u.structure || '';

    // Démo : la boulangerie de test a déjà des paniers et des réservations
    if (u.email === 'commercant@demo.tn') {
      this.commercantService.ajouterPaniersDemo(u.email);
      this.reservationService.ajouterReservationsCommerceDemo(this.nomCommerce);
    }

    this.commerceService.getCommerces().subscribe((data) => {
      for (let c of data) {
        if (c.nom === this.nomCommerce) {
          this.commerce = c;
        }
      }
    });
    this.charger();
  }

  charger(): void {
    this.paniers = this.commercantService.getMesPaniers(this.auth.utilisateur!.email);
    this.reservations = this.reservationService.getDuCommerce(this.nomCommerce);
    this.dons = this.donService.getDuCommerce(this.nomCommerce);
  }

  // ----- Chiffres du tableau de bord -----

  nbEnLigne(): number {
    return this.paniers.filter((p) => p.statut === 'en_ligne').length;
  }

  aRetirer(): Reservation[] {
    return this.reservations.filter((r) => r.statut === 'en_cours');
  }

  nbRetires(): number {
    let n = 0;
    for (let r of this.reservations) {
      if (r.statut === 'retire') {
        n = n + r.quantite;
      }
    }
    return n;
  }

  // Argent récupéré sur des produits qui auraient été jetés
  recette(): string {
    let total = 0;
    for (let r of this.reservations) {
      if (r.statut === 'retire') {
        total = total + r.prix * r.quantite;
      }
    }
    return total.toFixed(1).replace('.', ',');
  }

  // ----- Valider un retrait -----

  validerCode(): void {
    this.codeOk = false;
    const code = this.codeSaisi.split(' ').join('');
    if (code.length !== 6 || isNaN(Number(code))) {
      this.messageCode = 'Le code doit contenir 6 chiffres.';
      return;
    }
    const r = this.reservationService.validerCode(this.nomCommerce, code);
    if (r === null) {
      this.messageCode = 'Code inconnu ou déjà utilisé. Vérifiez avec le client.';
      return;
    }
    this.codeOk = true;
    this.messageCode = 'Retrait validé : ' + r.quantite + ' × ' + r.titre + '. À encaisser : '
      + (r.prix * r.quantite).toFixed(1).replace('.', ',') + ' DT.';
    this.codeSaisi = '';
    this.charger();
  }

  nonRetire(id: number): void {
    this.reservationService.marquerNonRetire(id);
    this.charger();
  }

  client(r: Reservation): string {
    return r.email.split('@')[0];
  }

  // ----- Paniers -----

  basculerEnLigne(p: PanierPublie): void {
    if (p.statut === 'en_ligne') {
      this.commercantService.changerStatut(p.id, 'hors_ligne');
    } else {
      this.commercantService.changerStatut(p.id, 'en_ligne');
    }
    this.charger();
  }

  // Les paniers non vendus deviennent un don pour les associations
  donner(p: PanierPublie): void {
    let quartier = '';
    let adresse = this.auth.utilisateur!.adresse || '';
    if (this.commerce !== null) {
      quartier = this.commerce.quartier;
      adresse = this.commerce.adresse;
    }
    this.donService.creerDon(this.nomCommerce, quartier, adresse, p.titre, p.restants);
    this.commercantService.changerStatut(p.id, 'donne');
    this.aDonner = null;
    this.charger();
  }

  confirmerCollecte(id: number): void {
    this.donService.marquerCollecte(id);
    this.charger();
  }

  texteStatutPanier(p: PanierPublie): string {
    if (p.statut === 'en_ligne') return 'En ligne';
    if (p.statut === 'hors_ligne') return 'Hors ligne';
    return 'Donné';
  }

  texteStatutDon(d: Don): string {
    if (d.statut === 'disponible') return 'En attente d\'une association';
    if (d.statut === 'reserve') return 'Réservé par ' + d.association;
    return 'Collecté';
  }

  etoiles(note: number): string {
    return '★★★★★'.substring(0, note) + '☆☆☆☆☆'.substring(0, 5 - note);
  }
}
