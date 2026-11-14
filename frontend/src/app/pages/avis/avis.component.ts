import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Reservation } from '../../models/reservation';
import { ReservationService } from '../../services/reservation.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-avis',
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <main class="page-compte">
      <p *ngIf="introuvable">Cette réservation ne peut pas recevoir d'avis. <a routerLink="/reservations">Mes réservations</a></p>

      <ng-container *ngIf="reservation as r">
        <h1>Votre avis sur {{ r.commerce }}</h1>
        <p class="sous-titre">Panier « {{ r.titre }} » retiré le {{ r.date }}.</p>

        <div class="carte-form" *ngIf="!envoye">
          <p class="message-erreur" *ngIf="erreur" role="alert">{{ erreur }}</p>
          <form (ngSubmit)="envoyer()" novalidate>
            <fieldset class="etoiles">
              <legend>Votre note</legend>
              <!-- 5 boutons radio cachés derrière des étoiles -->
              <label *ngFor="let n of [1, 2, 3, 4, 5]" [class.pleine]="n <= note">
                <input type="radio" name="note" [value]="n" [(ngModel)]="note">
                <span aria-hidden="true">★</span>
                <span class="invisible">{{ n }} sur 5</span>
              </label>
              <span class="texte-note">{{ texteNote() }}</span>
            </fieldset>

            <label for="commentaire">Commentaire (facultatif)</label>
            <textarea id="commentaire" name="commentaire" rows="5" [(ngModel)]="commentaire"
                      placeholder="Le panier était-il bien garni ? L'accueil ?"></textarea>

            <button type="submit" class="bouton-principal">Envoyer mon avis</button>
          </form>
        </div>

        <div class="carte-form merci" *ngIf="envoye" role="status">
          <h2>Merci !</h2>
          <p>Votre avis aide les autres clients et le commerçant.</p>
          <a routerLink="/reservations" class="bouton-secondaire">Retour à mes réservations</a>
        </div>
      </ng-container>
    </main>
  `,
  styles: `
    .etoiles {
      margin: 0;
      padding: 0;
      border: 0;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .etoiles legend {
      margin-bottom: 8px;
      font-weight: 700;
    }

    .etoiles label {
      margin: 0 !important;
      font-size: 40px;
      line-height: 1;
      color: #C6C0B7;
      cursor: pointer;
    }

    .etoiles label.pleine {
      color: var(--miel);
    }

    /* On cache le rond du bouton radio mais il reste utilisable au clavier */
    .etoiles input {
      position: absolute;
      opacity: 0;
      width: 1px;
      height: 1px;
    }

    .etoiles label:focus-within {
      outline: 3px solid var(--bleu);
      outline-offset: 2px;
    }

    .invisible {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
    }

    .texte-note {
      margin-left: 10px;
      font: 700 18px Kalam, cursive;
      color: var(--croute);
    }

    textarea {
      padding: 12px;
      border: 1.5px solid #8A8278;
      border-radius: 6px;
      font: inherit;
      font-size: 16px;
      resize: vertical;
    }

    .merci h2 {
      margin: 0 0 6px;
    }

    .merci p {
      margin: 0 0 16px;
    }
  `
})
export class AvisComponent implements OnInit {
  reservation: Reservation | null = null;
  introuvable = false;
  note = 0;
  commentaire = '';
  erreur = '';
  envoye = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private reservationService: ReservationService,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    if (!this.auth.estConnecte()) {
      this.router.navigate(['/connexion']);
      return;
    }
    this.reservationService.getUne(Number(this.route.snapshot.paramMap.get('id'))).subscribe({
      next: (r) => {
        // Un avis seulement après un retrait, et une seule fois
        if (r.statut !== 'retire' || r.avisLaisse) {
          this.introuvable = true;
          return;
        }
        this.reservation = r;
      },
      error: () => this.introuvable = true
    });
  }

  texteNote(): string {
    const textes = ['', 'Décevant', 'Moyen', 'Bien', 'Très bien', 'Excellent'];
    return textes[this.note];
  }

  envoyer(): void {
    if (this.note === 0) {
      this.erreur = 'Choisissez une note de 1 à 5 étoiles.';
      return;
    }
    this.reservationService.laisserAvis(this.reservation!.id, this.note, this.commentaire).subscribe({
      next: () => this.envoye = true,
      error: (e) => this.erreur = e.error && e.error.erreur ? e.error.erreur : 'Envoi impossible.'
    });
  }
}
