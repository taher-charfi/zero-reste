import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { Utilisateur } from '../../models/utilisateur';
import { Commerce } from '../../models/commerce';
import { AuthService } from '../../services/auth.service';
import { CommerceService } from '../../services/commerce.service';
import { DonService } from '../../services/don.service';
import { ReservationService } from '../../services/reservation.service';

// Un avis avec le commerce concerné (pour la modération)
interface AvisAModerer {
  cle: string;          // identifiant : id du commerce + position de l'avis
  commerce: string;
  auteur: string;
  note: number;
  texte: string;
}

@Component({
  selector: 'app-admin',
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css'
})
export class AdminComponent implements OnInit {
  onglet = 'demandes';
  pros: Utilisateur[] = [];
  commerces: Commerce[] = [];
  avis: AvisAModerer[] = [];
  avisMasques: string[] = [];

  // Refus d'une demande
  aRefuser = '';        // e-mail du compte qu'on refuse
  motif = '';
  erreurMotif = '';
  message = '';

  motifsProposes = [
    'Le numéro officiel ne correspond pas au nom indiqué.',
    'L\'adresse est incomplète ou introuvable.',
    'Le document fourni est illisible.'
  ];

  constructor(
    public auth: AuthService,
    private commerceService: CommerceService,
    private donService: DonService,
    private reservationService: ReservationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const u = this.auth.utilisateur;
    if (u === null || u.role !== 'admin') {
      this.router.navigate(['/compte']);
      return;
    }
    this.auth.ajouterDemandesDemo();
    this.avisMasques = this.lireMasques();
    this.charger();

    this.commerceService.getCommerces().subscribe((data) => {
      this.commerces = data;
      this.avis = [];
      for (let c of data) {
        for (let i = 0; i < c.avis.length; i++) {
          const a = c.avis[i];
          this.avis.push({ cle: c.id + '-' + i, commerce: c.nom, auteur: a.auteur, note: a.note, texte: a.texte });
        }
      }
    });
  }

  charger(): void {
    this.pros = this.auth.getComptesPros();
  }

  enAttente(): Utilisateur[] {
    return this.pros.filter((p) => p.statut === 'en_attente');
  }

  // ----- Demandes -----

  valider(p: Utilisateur): void {
    this.auth.changerStatutDe(p.email, 'actif', '');
    this.message = (p.structure || p.email) + ' est validé. Le compte peut maintenant publier.';
    this.charger();
  }

  ouvrirRefus(p: Utilisateur): void {
    this.aRefuser = p.email;
    this.motif = '';
    this.erreurMotif = '';
  }

  refuser(p: Utilisateur): void {
    if (this.motif.trim() === '') {
      this.erreurMotif = 'Indiquez un motif : il sera envoyé au demandeur.';
      return;
    }
    this.auth.changerStatutDe(p.email, 'refuse', this.motif.trim());
    this.message = (p.structure || p.email) + ' est refusé. Le motif lui a été envoyé.';
    this.aRefuser = '';
    this.charger();
  }

  // ----- Avis -----

  estMasque(cle: string): boolean {
    return this.avisMasques.includes(cle);
  }

  basculerAvis(cle: string): void {
    if (this.estMasque(cle)) {
      this.avisMasques = this.avisMasques.filter((m) => m !== cle);
    } else {
      this.avisMasques.push(cle);
    }
    try {
      localStorage.setItem('avisMasques', JSON.stringify(this.avisMasques));
    } catch (e) {
      console.warn(e);
    }
  }

  lireMasques(): string[] {
    try {
      const texte = localStorage.getItem('avisMasques');
      if (texte) {
        return JSON.parse(texte);
      }
    } catch (e) {
      console.warn(e);
    }
    return [];
  }

  // ----- Statistiques -----

  paniersSauves(): number {
    let total = 0;
    for (let c of this.commerces) {
      total = total + c.paniersSauves;
    }
    return total;
  }

  kgDonnes(): string {
    let total = 0;
    for (let d of this.donService.getTous()) {
      if (d.statut === 'collecte') {
        total = total + d.kg;
      }
    }
    return String(total).replace('.', ',');
  }

  nbReservations(): number {
    return this.reservationService.getToutes().length;
  }

  texteStatut(p: Utilisateur): string {
    if (p.statut === 'actif') return 'Validé';
    if (p.statut === 'refuse') return 'Refusé';
    return 'En attente';
  }

  classeStatut(p: Utilisateur): string {
    if (p.statut === 'actif') return 'etiquette vert';
    if (p.statut === 'refuse') return 'etiquette rouge';
    return 'etiquette jaune';
  }
}
