import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

import { ReservationService } from '../../services/reservation.service';
import { AuthService } from '../../services/auth.service';

// Un badge à gagner
interface Badge {
  nom: string;
  description: string;
  icone: string;
  actuel: number;    // où en est le client
  objectif: number;  // ce qu'il faut atteindre
}

@Component({
  selector: 'app-mon-impact',
  imports: [CommonModule, RouterLink],
  template: `
    <main class="page-espace">
      <h1>Mon impact</h1>
      <p class="sous-titre">Ce que vos paniers ont sauvé depuis votre inscription.</p>

      <div class="stats">
        <div class="stat"><strong>{{ paniers }}</strong><span>paniers sauvés</span></div>
        <div class="stat"><strong>{{ texteNombre(kg) }} kg</strong><span>de nourriture gardée hors de la poubelle</span></div>
        <div class="stat"><strong>{{ texteNombre(co2) }} kg</strong><span>de CO₂ évités (environ)</span></div>
        <div class="stat"><strong>{{ texteNombre(economies) }} DT</strong><span>économisés</span></div>
      </div>

      <p class="vide" *ngIf="paniers === 0">
        Vous n'avez pas encore retiré de panier. <a routerLink="/paniers">Trouver un panier ce soir</a>
      </p>

      <section>
        <h2>Mes badges</h2>
        <div class="badges">
          <article *ngFor="let b of badges" class="badge" [class.gagne]="b.actuel >= b.objectif">
            <img [src]="'icones/' + b.icone + '.svg'" alt="">
            <strong>{{ b.nom }}</strong>
            <span>{{ b.description }}</span>
            <span class="etat" *ngIf="b.actuel >= b.objectif">Obtenu</span>
            <ng-container *ngIf="b.actuel < b.objectif">
              <div class="barre" role="progressbar" [attr.aria-valuenow]="b.actuel" aria-valuemin="0" [attr.aria-valuemax]="b.objectif">
                <div [style.width.%]="(b.actuel / b.objectif) * 100"></div>
              </div>
              <span class="progression">{{ b.actuel }} / {{ b.objectif }}</span>
            </ng-container>
          </article>
        </div>
      </section>

      <p class="calcul">
        Calcul : un panier pèse en moyenne 1,5 kg ; 1 kg de nourriture jetée représente environ 2,5 kg de CO₂.
        Seuls les paniers retirés comptent.
      </p>
    </main>
  `,
  styles: `
    .badges {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 12px;
    }

    .badge {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding: 18px;
      border: 1.5px dashed #C6C0B7;
      border-radius: 10px;
      background: var(--chaux);
      color: var(--gris-texte);
    }

    .badge img {
      width: 40px;
      height: 40px;
      opacity: 0.45;
    }

    .badge strong {
      font: 700 18px Besley, Georgia, serif;
      color: var(--encre);
    }

    .badge span {
      font-size: 14px;
    }

    /* Badge gagné : comme un tampon sur papier kraft */
    .badge.gagne {
      border: 2px solid var(--olivier);
      background: var(--kraft);
      color: #3F3A32;
    }

    .badge.gagne img {
      opacity: 1;
    }

    .badge .etat {
      align-self: flex-start;
      padding: 2px 10px;
      border: 2px solid var(--olivier);
      border-radius: 4px;
      font: 800 13px Besley, Georgia, serif;
      text-transform: uppercase;
      color: var(--olivier);
      transform: rotate(-4deg);
    }

    .barre {
      height: 8px;
      border-radius: 4px;
      background: var(--gris-clair);
      overflow: hidden;
    }

    .barre div {
      height: 100%;
      background: var(--croute);
    }

    .progression {
      font: 700 15px Kalam, cursive;
    }

    .calcul {
      margin: 0;
      font-size: 14px;
      color: var(--gris-texte);
    }
  `
})
export class MonImpactComponent implements OnInit {
  paniers = 0;
  kg = 0;
  co2 = 0;
  economies = 0;
  badges: Badge[] = [];

  constructor(
    private reservationService: ReservationService,
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.auth.estConnecte()) {
      this.router.navigate(['/connexion'], { queryParams: { retour: '/mon-impact' } });
      return;
    }
    const email = this.auth.utilisateur!.email;
    if (email === 'client@demo.tn') {
      this.reservationService.ajouterHistoriqueDemo(email);
    }

    let commerces: number[] = [];
    let avis = 0;
    for (let r of this.reservationService.getPour(email)) {
      if (r.statut === 'retire') {
        this.paniers = this.paniers + r.quantite;
        this.economies = this.economies + (r.ancien - r.prix) * r.quantite;
        if (!commerces.includes(r.commerceId)) {
          commerces.push(r.commerceId);
        }
        if (r.avisLaisse) {
          avis++;
        }
      }
    }
    this.kg = this.paniers * 1.5;
    this.co2 = this.kg * 2.5;

    this.badges = [
      { nom: 'Premier panier', description: 'Retirer un premier panier', icone: 'basket', actuel: this.paniers, objectif: 1 },
      { nom: 'Habitué', description: 'Sauver 10 paniers', icone: 'heart', actuel: this.paniers, objectif: 10 },
      { nom: 'Ami du quartier', description: 'Retirer chez 3 commerces différents', icone: 'shop', actuel: commerces.length, objectif: 3 },
      { nom: 'Bonne plume', description: 'Laisser 3 avis', icone: 'list', actuel: avis, objectif: 3 },
      { nom: 'Économe', description: 'Économiser 50 DT', icone: 'piggy-bank', actuel: Math.floor(this.economies), objectif: 50 },
      { nom: 'Super sauveur', description: 'Garder 50 kg de nourriture', icone: 'trend-up', actuel: Math.floor(this.kg), objectif: 50 }
    ];
  }

  // 12.5 -> "12,5"
  texteNombre(n: number): string {
    return String(Math.round(n * 10) / 10).replace('.', ',');
  }
}
