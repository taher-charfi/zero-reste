import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

import { Reservation } from '../../models/reservation';
import { ReservationService } from '../../services/reservation.service';
import { AuthService, messageErreur } from '../../services/auth.service';

@Component({
  selector: 'app-reservations',
  imports: [CommonModule, RouterLink],
  templateUrl: './reservations.component.html',
  styleUrl: './reservations.component.css'
})
export class ReservationsComponent implements OnInit {
  enCours: Reservation[] = [];
  historique: Reservation[] = [];
  aAnnuler: number | null = null;   // id de la réservation qu'on veut annuler
  bloque = false;
  erreur = '';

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
    this.charger();
  }

  charger(): void {
    this.bloque = this.auth.estBloque();
    this.reservationService.getMes().subscribe({
      next: (liste) => {
        this.enCours = [];
        this.historique = [];
        for (let r of liste) {
          if (r.statut === 'en_cours') {
            this.enCours.push(r);
          } else {
            this.historique.push(r);
          }
        }
      },
      error: (e) => this.erreur = messageErreur(e)
    });
  }

  annuler(id: number): void {
    this.reservationService.annuler(id).subscribe({
      next: () => {
        this.aAnnuler = null;
        this.charger();
      },
      error: (e) => this.erreur = messageErreur(e)
    });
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
