import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-compte',
  imports: [CommonModule, RouterLink],
  templateUrl: './compte.component.html',
  styleUrl: './compte.component.css'
})
export class CompteComponent implements OnInit {
  constructor(public auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    // Page réservée aux personnes connectées
    if (!this.auth.estConnecte()) {
      this.router.navigate(['/connexion']);
    }
  }

  seDeconnecter(): void {
    this.auth.deconnexion();
    this.router.navigate(['/']);
  }

  // ----- Boutons de démonstration (simulent la décision de l'admin) -----
  simulerValidation(): void {
    this.auth.changerStatut('actif', '');
  }

  simulerRefus(): void {
    this.auth.changerStatut('refuse', 'Le numéro du registre de commerce ne correspond pas au nom indiqué.');
  }

  renvoyer(): void {
    this.auth.changerStatut('en_attente', '');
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
