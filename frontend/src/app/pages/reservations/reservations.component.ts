import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

import { Reservation } from '../../models/reservation';
import { ReservationService } from '../../services/reservation.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-reservations',
  imports: [CommonModule, RouterLink],
  templateUrl: './reservations.component.html',
  styleUrl: './reservations.component.css'
})
export class ReservationsComponent implements OnInit {
  enCours: Reservation[] = [];
  historique: Reservation[] = [];
  aAnnuler: number | null = null;
  bloque = false;   // id de la réservation qu'on veut annuler

  constructor(
    private reservationService: ReservationService,
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.auth.estConnecte()) {
      this.router.navigate(['/connexion'], { queryParams: { retour: '/reservations' } });
      return;
    }
    // Le client de démo a déjà un petit historique
    if (this.auth.utilisateur!.email === 'client@demo.tn') {
      this.reservationService.ajouterHistoriqueDemo('client@demo.tn');
    }
    this.charger();
  }

  charger(): void {
    this.enCours = [];
    this.historique = [];
    this.bloque = this.reservationService.estBloque(this.auth.utilisateur!.email);
    for (let r of this.reservationService.getPour(this.auth.utilisateur!.email)) {
      if (r.statut === 'en_cours') {
        this.enCours.push(r);
      } else {
        this.historique.push(r);
      }
    }
  }

  annuler(id: number): void {
    this.reservationService.annuler(id);
    this.aAnnuler = null;
    this.charger();
  }

  texteStatut(r: Reservation): string {
    if (r.statut === 'retire') return 'Retiré';
    if (r.statut === 'non_retire') return 'Non retiré';
    if (r.statut === 'annule') return 'Annulé';
    return 'À retirer';
  }

  total(r: Reservation): string {
    return (r.prix * r.quantite).toFixed(1).replace('.', ',') + ' DT';
  }

  codeLisible(r: Reservation): string {
    return r.code.substring(0, 3) + ' ' + r.code.substring(3);
  }
}
