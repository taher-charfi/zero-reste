import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-mot-de-passe',
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <main class="page-compte">
      <h1>Mot de passe oublié</h1>
      <p class="sous-titre">Indiquez votre e-mail : nous vous envoyons un lien pour choisir un nouveau mot de passe.</p>

      <div class="carte-form">
        <p class="message-erreur" *ngIf="erreur" role="alert">{{ erreur }}</p>

        <form *ngIf="!lien" (ngSubmit)="envoyer()" novalidate>
          <label for="email">E-mail</label>
          <input id="email" name="email" type="email" autocomplete="email" [(ngModel)]="email">
          <button type="submit" class="bouton-principal">Recevoir le lien</button>
        </form>

        <!-- Mode démo : le lien s'affiche ici au lieu d'être envoyé par e-mail -->
        <div *ngIf="lien" class="resultat">
          <p class="message-info">
            <strong>Mode démonstration :</strong> en vrai, ce lien serait envoyé à {{ email }}.
          </p>
          <span class="lien-demo">{{ lien }}</span>
          <p class="aide-champ">Le lien est valable 30 minutes.</p>
        </div>
      </div>

      <p class="lien-bas"><a routerLink="/connexion">Retour à la connexion</a></p>
    </main>
  `,
  styles: `
    .resultat {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .lien-demo {
      padding: 12px;
      border: 1.5px dashed var(--bleu);
      border-radius: 6px;
      background: var(--chaux);
      font-family: monospace;
      font-size: 14px;
      word-break: break-all;
    }

    .aide-champ {
      margin: 0;
      font-size: 13px;
      color: var(--gris-texte);
    }
  `
})
export class MotDePasseComponent {
  email = '';
  erreur = '';
  lien = '';

  constructor(private auth: AuthService) {}

  envoyer(): void {
    this.erreur = '';
    // On ne dit pas si le compte existe (sécurité) : on affiche toujours le lien de démo
    if (!this.email.includes('@')) {
      this.erreur = 'Indiquez une adresse e-mail valide.';
      return;
    }
    // Un faux jeton, juste pour montrer à quoi ressemble le lien
    const jeton = Math.random().toString(36).substring(2, 12);
    this.lien = 'http://localhost:4200/nouveau-mot-de-passe?jeton=' + jeton;
  }
}
