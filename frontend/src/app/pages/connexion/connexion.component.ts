import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { AuthService, messageErreur } from '../../services/auth.service';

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
}
