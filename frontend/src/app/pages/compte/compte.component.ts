import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../services/auth.service';
import { ReservationService } from '../../services/reservation.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-compte',
  imports: [CommonModule, RouterLink],
  templateUrl: './compte.component.html',
  styleUrl: './compte.component.css'
})
export class CompteComponent implements OnInit {
  nbNotifications = 0;
  bloque = false;

  constructor(
    public auth: AuthService,
    private reservationService: ReservationService,
    private notificationService: NotificationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Page réservée aux personnes connectées
    if (!this.auth.estConnecte()) {
      this.router.navigate(['/connexion']);
      return;
    }
    this.actualiser();
  }

  actualiser(): void {
    this.auth.actualiser();
    this.bloque = this.auth.estBloque();
    if (this.auth.utilisateur!.role === 'client') {
      this.reservationService.getMes().subscribe((liste) => {
        this.nbNotifications = this.notificationService.nbNonLues(liste);
      });
    }
  }

  seDeconnecter(): void {
    this.auth.deconnexion();
    this.router.navigate(['/']);
  }

  // Un pro refusé renvoie sa demande à l'admin
  renvoyer(): void {
    this.auth.renvoyerDemande().subscribe();
  }

  // Couleur de l'univers selon le rôle
  classeRole(): string {
    const role = this.auth.utilisateur!.role;
    if (role === 'client') return 'olivier';
    if (role === 'commercant') return 'croute';
    if (role === 'association') return 'miel';
    return 'encre';
  }
}
