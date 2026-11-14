import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../services/auth.service';
import { messageErreur } from '../../services/auth.service';
import { Role, Utilisateur } from '../../models/utilisateur';

@Component({
  selector: 'app-inscription',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './inscription.component.html',
  styleUrl: './inscription.component.css'
})
export class InscriptionComponent {
  etape = 1;
  role: Role = 'client';

  roles = [
    {
      role: 'client' as Role, nom: 'Client', icone: 'basket', classe: 'olivier',
      texte: 'Vous réservez des paniers près de chez vous et vous payez sur place.'
    },
    {
      role: 'commercant' as Role, nom: 'Commerçant', icone: 'shop', classe: 'croute',
      texte: 'Vous publiez vos invendus du jour. Votre compte est vérifié avec votre registre de commerce.'
    },
    {
      role: 'association' as Role, nom: 'Association', icone: 'folded-hands', classe: 'miel',
      texte: 'Vous collectez les paniers non réservés. Votre compte est vérifié avec votre numéro d\'association.'
    }
  ];

  // Champs du formulaire
  prenom = '';
  nom = '';
  email = '';
  telephone = '';
  motDePasse = '';
  confirmation = '';
  structure = '';
  adresse = '';
  numeroOfficiel = '';
  accepte = false;

  erreurs: string[] = [];

  constructor(private auth: AuthService, private router: Router) {}

  choisirRole(r: Role): void {
    this.role = r;
  }

  continuer(): void {
    this.etape = 2;
    window.scrollTo(0, 0);
  }

  retour(): void {
    this.etape = 1;
    this.erreurs = [];
  }

  estPro(): boolean {
    return this.role !== 'client';
  }

  nomDuRole(): string {
    return this.auth.nomDuRole(this.role);
  }

  creerCompte(): void {
    // Vérifications simples
    this.erreurs = [];
    if (this.prenom.trim() === '' || this.nom.trim() === '') {
      this.erreurs.push('Indiquez votre prénom et votre nom.');
    }
    if (!this.email.includes('@') || !this.email.includes('.')) {
      this.erreurs.push('Indiquez une adresse e-mail valide.');
    }
    if (this.telephone.replace(/ /g, '').length !== 8) {
      this.erreurs.push('Le numéro de téléphone doit avoir 8 chiffres.');
    }
    if (this.motDePasse.length < 8 || !/[0-9]/.test(this.motDePasse)) {
      this.erreurs.push('Le mot de passe doit faire au moins 8 caractères, dont un chiffre.');
    }
    if (this.motDePasse !== this.confirmation) {
      this.erreurs.push('Les deux mots de passe ne sont pas identiques.');
    }
    if (this.estPro()) {
      if (this.structure.trim() === '') {
        this.erreurs.push('Indiquez le nom de votre ' + (this.role === 'commercant' ? 'commerce.' : 'association.'));
      }
      if (this.adresse.trim() === '') {
        this.erreurs.push('Indiquez l\'adresse.');
      }
      if (this.numeroOfficiel.trim() === '') {
        this.erreurs.push('Indiquez le numéro officiel.');
      }
    }
    if (!this.accepte) {
      this.erreurs.push('Acceptez les conditions d\'utilisation.');
    }

    if (this.erreurs.length > 0) {
      window.scrollTo(0, 0);
      return;
    }

    const u: Utilisateur = {
      prenom: this.prenom.trim(),
      nom: this.nom.trim(),
      email: this.email.trim(),
      telephone: this.telephone.trim(),
      role: this.role,
      statut: 'actif'
    };
    if (this.estPro()) {
      u.structure = this.structure.trim();
      u.adresse = this.adresse.trim();
      u.numeroOfficiel = this.numeroOfficiel.trim();
    }

    this.auth.inscription(u, this.motDePasse).subscribe({
      next: () => this.router.navigate(['/compte']),
      error: (e) => {
        this.erreurs.push(messageErreur(e));
        window.scrollTo(0, 0);
      }
    });
  }
}
