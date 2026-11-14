import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../services/auth.service';
import { ReservationService } from '../../services/reservation.service';

@Component({
  selector: 'app-profil',
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <main class="page-compte">
      <p class="retour"><a routerLink="/compte">← Mon compte</a></p>
      <h1>Mon profil</h1>
      <p class="sous-titre">{{ email }}</p>

      <!-- Informations -->
      <div class="carte-form">
        <h2>Mes informations</h2>
        <p class="message-erreur" *ngIf="erreurInfos" role="alert">{{ erreurInfos }}</p>
        <p class="message-ok" *ngIf="okInfos" role="status">{{ okInfos }}</p>
        <form (ngSubmit)="enregistrerInfos()" novalidate>
          <label for="prenom">Prénom</label>
          <input id="prenom" name="prenom" [(ngModel)]="prenom" autocomplete="given-name">
          <label for="nom">Nom</label>
          <input id="nom" name="nom" [(ngModel)]="nom" autocomplete="family-name">
          <label for="telephone">Téléphone</label>
          <input id="telephone" name="telephone" type="tel" [(ngModel)]="telephone" placeholder="22 123 456" autocomplete="tel">
          <label for="adresse">Adresse (facultatif)</label>
          <input id="adresse" name="adresse" [(ngModel)]="adresse" autocomplete="street-address">
          <button type="submit" class="bouton-principal">Enregistrer</button>
        </form>
      </div>

      <!-- Mot de passe -->
      <div class="carte-form">
        <h2>Mot de passe</h2>
        <p class="message-erreur" *ngIf="erreurMdp" role="alert">{{ erreurMdp }}</p>
        <p class="message-ok" *ngIf="okMdp" role="status">{{ okMdp }}</p>
        <form (ngSubmit)="changerMdp()" novalidate>
          <label for="ancien">Mot de passe actuel</label>
          <input id="ancien" name="ancien" type="password" [(ngModel)]="ancien" autocomplete="current-password">
          <label for="nouveau">Nouveau mot de passe</label>
          <input id="nouveau" name="nouveau" type="password" [(ngModel)]="nouveau" autocomplete="new-password">
          <span class="aide-champ">8 caractères minimum, dont au moins un chiffre.</span>
          <button type="submit" class="bouton-principal">Changer le mot de passe</button>
        </form>
      </div>

      <!-- Suppression -->
      <div class="carte-form danger">
        <h2>Supprimer mon compte</h2>
        <p>Vos réservations en cours seront annulées. Cette action est définitive.</p>
        <button type="button" class="bouton-secondaire" *ngIf="!confirmerSuppression" (click)="confirmerSuppression = true">
          Supprimer mon compte
        </button>
        <div *ngIf="confirmerSuppression" role="alertdialog" class="confirmer">
          <strong>Vraiment supprimer votre compte ?</strong>
          <div class="boutons">
            <button type="button" class="bouton-danger" (click)="supprimer()">Oui, supprimer</button>
            <button type="button" class="bouton-secondaire" (click)="confirmerSuppression = false">Annuler</button>
          </div>
        </div>
      </div>
    </main>
  `,
  styles: `
    .page-compte {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .page-compte .sous-titre {
      margin: -12px 0 0;
    }

    .retour {
      margin: 0;
    }

    .retour a {
      font-weight: 700;
      color: var(--olivier);
    }

    h2 {
      margin: 0 0 14px;
      font-size: 22px;
    }

    .message-ok {
      margin: 0 0 16px;
      padding: 12px 16px;
      border-left: 4px solid var(--olivier);
      background: #E7EEE2;
      color: var(--olivier-fonce);
      font-weight: 700;
    }

    .danger {
      border-color: var(--harissa);
    }

    .danger p {
      margin: 0 0 14px;
    }

    .confirmer .boutons {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 10px;
    }
  `
})
export class ProfilComponent implements OnInit {
  email = '';
  prenom = '';
  nom = '';
  telephone = '';
  adresse = '';
  erreurInfos = '';
  okInfos = '';

  ancien = '';
  nouveau = '';
  erreurMdp = '';
  okMdp = '';

  confirmerSuppression = false;

  constructor(
    private auth: AuthService,
    private reservationService: ReservationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.auth.estConnecte()) {
      this.router.navigate(['/connexion'], { queryParams: { retour: '/profil' } });
      return;
    }
    const u = this.auth.utilisateur!;
    this.email = u.email;
    this.prenom = u.prenom;
    this.nom = u.nom;
    this.telephone = u.telephone;
    this.adresse = u.adresse || '';
  }

  enregistrerInfos(): void {
    this.erreurInfos = '';
    this.okInfos = '';
    if (this.prenom.trim() === '' || this.nom.trim() === '') {
      this.erreurInfos = 'Le prénom et le nom sont obligatoires.';
      return;
    }
    // Numéro tunisien : 8 chiffres (les espaces sont acceptés)
    const chiffres = this.telephone.split(' ').join('');
    if (chiffres !== '' && (chiffres.length !== 8 || isNaN(Number(chiffres)))) {
      this.erreurInfos = 'Le téléphone doit contenir 8 chiffres.';
      return;
    }
    this.auth.modifierProfil(this.prenom.trim(), this.nom.trim(), this.telephone.trim(), this.adresse.trim());
    this.okInfos = 'Vos informations sont enregistrées.';
  }

  changerMdp(): void {
    this.erreurMdp = '';
    this.okMdp = '';
    if (this.nouveau.length < 8 || !/[0-9]/.test(this.nouveau)) {
      this.erreurMdp = 'Le nouveau mot de passe doit faire 8 caractères minimum, dont un chiffre.';
      return;
    }
    const erreur = this.auth.changerMotDePasse(this.ancien, this.nouveau);
    if (erreur !== '') {
      this.erreurMdp = erreur;
      return;
    }
    this.ancien = '';
    this.nouveau = '';
    this.okMdp = 'Mot de passe changé.';
  }

  supprimer(): void {
    // On libère d'abord les paniers réservés
    for (let r of this.reservationService.getPour(this.email)) {
      if (r.statut === 'en_cours') {
        this.reservationService.annuler(r.id);
      }
    }
    this.auth.supprimerCompte();
    this.router.navigate(['/']);
  }
}
