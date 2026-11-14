import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { PanierPublie } from '../../models/panier-publie';
import { Reservation } from '../../models/reservation';
import { Commerce } from '../../models/commerce';
import { Don } from '../../models/don';
import { AuthService, messageErreur } from '../../services/auth.service';
import { CommercantService } from '../../services/commercant.service';
import { ReservationService } from '../../services/reservation.service';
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
  dons: Don[] = [];   // les dons restent simulés dans le navigateur pour l'instant

  // Validation d'un retrait
  codeSaisi = '';
  messageCode = '';
  codeOk = false;

  aDonner: number | null = null;   // panier dont on confirme le don

  constructor(
    private auth: AuthService,
    private commercantService: CommercantService,
    private reservationService: ReservationService,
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
    this.charger();
  }

  charger(): void {
    this.commercantService.getMonCommerce().subscribe((c) => {
      this.commerce = c;
      this.nomCommerce = c.nom;
      this.dons = this.donService.getDuCommerce(c.nom);
    });
    this.commercantService.getMesPaniers().subscribe((liste) => this.paniers = liste);
    this.reservationService.getDuCommerce().subscribe((liste) => this.reservations = liste);
  }

  // ----- Chiffres du tableau de bord -----

  nbEnLigne(): number {
    return this.paniers.filter((p) => p.statut === 'en_ligne').length;
  }

  aRetirer(): Reservation[] {
    return this.reservations.filter((r) => r.statut === 'en_cours');
  }

  // ----- Valider un retrait -----

  validerCode(): void {
    this.codeOk = false;
    const code = this.codeSaisi.split(' ').join('');
    if (code.length !== 6 || isNaN(Number(code))) {
      this.messageCode = 'Le code doit contenir 6 chiffres.';
      return;
    }
    this.reservationService.validerCode(code).subscribe({
      next: (r) => {
        this.codeOk = true;
        this.messageCode = 'Retrait validé : ' + r.quantite + ' × ' + r.titre + '. À encaisser : '
          + (r.prix * r.quantite).toFixed(1).replace('.', ',') + ' DT.';
        this.codeSaisi = '';
        this.charger();
      },
      error: (e) => this.messageCode = messageErreur(e)
    });
  }

  nonRetire(id: number): void {
    this.reservationService.marquerNonRetire(id).subscribe(() => this.charger());
  }

  client(r: Reservation): string {
    return r.client || '';
  }

  // ----- Paniers -----

  basculerEnLigne(p: PanierPublie): void {
    const statut = p.statut === 'en_ligne' ? 'hors_ligne' : 'en_ligne';
    this.commercantService.changerStatut(p.id, statut).subscribe(() => this.charger());
  }

  // Les paniers non vendus deviennent un don pour les associations
  donner(p: PanierPublie): void {
    let quartier = '';
    let adresse = '';
    if (this.commerce !== null) {
      quartier = this.commerce.quartier;
      adresse = this.commerce.adresse;
    }
    this.donService.creerDon(this.nomCommerce, quartier, adresse, p.titre, p.restants);
    this.aDonner = null;
    this.commercantService.changerStatut(p.id, 'donne').subscribe(() => this.charger());
  }

  confirmerCollecte(id: number): void {
    this.donService.marquerCollecte(id);
    this.dons = this.donService.getDuCommerce(this.nomCommerce);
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
