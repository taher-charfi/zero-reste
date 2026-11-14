import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../services/auth.service';
import { Role } from '../../models/utilisateur';

@Component({
  selector: 'app-connexion',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './connexion.component.html',
  styleUrl: './connexion.component.css'
})
export class ConnexionComponent {
  email = '';
  motDePasse = '';
  afficherMotDePasse = false;
  erreur = '';

  // Boutons de démonstration
  demos = [
    { role: 'client' as Role, nom: 'Client', texte: 'Réserver des paniers', classe: 'olivier' },
    { role: 'commercant' as Role, nom: 'Commerçant', texte: 'Publier des paniers', classe: 'croute' },
    { role: 'association' as Role, nom: 'Association', texte: 'Collecter des dons', classe: 'miel' },
    { role: 'admin' as Role, nom: 'Admin', texte: 'Valider les comptes', classe: 'encre' }
  ];

  constructor(private auth: AuthService, private router: Router) {}

  seConnecter(): void {
    this.erreur = '';
    if (this.email.trim() === '' || this.motDePasse === '') {
      this.erreur = 'Remplissez votre e-mail et votre mot de passe.';
      return;
    }
    this.erreur = this.auth.connexion(this.email, this.motDePasse);
    if (this.erreur === '') {
      this.router.navigate(['/compte']);
    }
  }

  connexionDemo(role: Role): void {
    this.auth.connexionDemo(role);
    this.router.navigate(['/compte']);
  }
}
