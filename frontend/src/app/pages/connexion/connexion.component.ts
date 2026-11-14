import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { AuthService, messageErreur } from '../../services/auth.service';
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

  constructor(private auth: AuthService, private router: Router, private route: ActivatedRoute) {}

  // Après la connexion : la page demandée (ex. une fiche panier), sinon le compte
  allerApresConnexion(): void {
    const retour = this.route.snapshot.queryParamMap.get('retour');
    if (retour) {
      this.router.navigateByUrl(retour);
    } else {
      this.router.navigate(['/compte']);
    }
  }

  seConnecter(): void {
    this.erreur = '';
    if (this.email.trim() === '' || this.motDePasse === '') {
      this.erreur = 'Remplissez votre e-mail et votre mot de passe.';
      return;
    }
    this.auth.connexion(this.email, this.motDePasse).subscribe({
      next: () => this.allerApresConnexion(),
      error: (e) => this.erreur = messageErreur(e)
    });
  }

  connexionDemo(role: Role): void {
    this.erreur = '';
    this.auth.connexionDemo(role).subscribe({
      next: () => this.allerApresConnexion(),
      error: (e) => this.erreur = messageErreur(e)
    });
  }
}
