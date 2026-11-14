import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

import { Notification, NotificationService } from '../../services/notification.service';
import { AuthService } from '../../services/auth.service';
import { ReservationService } from '../../services/reservation.service';
import { Reservation } from '../../models/reservation';

@Component({
  selector: 'app-notifications',
  imports: [CommonModule, RouterLink],
  template: `
    <main class="page-espace">
      <div class="titre-ligne">
        <h1>Notifications</h1>
        <button type="button" class="bouton-secondaire" *ngIf="nbNonLues() > 0" (click)="toutLire()">Tout marquer comme lu</button>
      </div>
      <p class="sous-titre">{{ nbNonLues() }} non lue(s)</p>

      <ul class="liste">
        <li *ngFor="let n of notifications" [class]="n.type" [class.non-lue]="!n.lue">
          <span class="point" *ngIf="!n.lue" aria-label="Non lue"></span>
          <a [routerLink]="n.lien" (click)="lire(n)">
            <strong>{{ n.titre }}</strong>
            <span>{{ n.texte }}</span>
            <small *ngIf="n.date">{{ n.date }}</small>
          </a>
        </li>
      </ul>
    </main>
  `,
  styles: `
    .titre-ligne {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .liste {
      margin: 0;
      padding: 0;
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .liste li {
      position: relative;
      background: var(--blanc);
      border: 1px solid var(--gris-bord);
      border-left: 6px solid var(--gris-bord);
      border-radius: 8px;
    }

    .liste li.vente { border-left-color: var(--olivier); }
    .liste li.avis { border-left-color: var(--miel); }
    .liste li.alerte { border-left-color: var(--harissa); }
    .liste li.info { border-left-color: var(--bleu); }

    .liste li.non-lue {
      background: #FFFDF8;
      box-shadow: 3px 3px 0 var(--kraft);
    }

    .liste a {
      display: flex;
      flex-direction: column;
      gap: 3px;
      padding: 14px 40px 14px 16px;
      color: var(--encre);
      text-decoration: none;
    }

    .liste a:hover strong {
      text-decoration: underline;
    }

    .liste strong {
      font: 700 17px Besley, Georgia, serif;
    }

    .liste small {
      color: var(--gris-texte);
    }

    .point {
      position: absolute;
      top: 18px;
      right: 16px;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: var(--harissa);
    }
  `
})
export class NotificationsComponent implements OnInit {
  notifications: Notification[] = [];
  reservations: Reservation[] = [];

  constructor(
    private notificationService: NotificationService,
    private auth: AuthService,
    private reservationService: ReservationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.auth.estConnecte()) {
      this.router.navigate(['/connexion'], { queryParams: { retour: '/notifications' } });
      return;
    }
    this.charger();
  }

  charger(): void {
    this.reservationService.getMes().subscribe({
      next: (liste) => {
        this.reservations = liste;
        this.notifications = this.notificationService.getPour(liste);
      },
      // Les pros n'ont pas de réservations : seulement le message de bienvenue
      error: () => this.notifications = this.notificationService.getPour([])
    });
  }

  nbNonLues(): number {
    let n = 0;
    for (let notif of this.notifications) {
      if (!notif.lue) {
        n++;
      }
    }
    return n;
  }

  lire(n: Notification): void {
    this.notificationService.marquerLue(n.id);
  }

  toutLire(): void {
    this.notificationService.toutMarquerLu(this.reservations);
    this.notifications = this.notificationService.getPour(this.reservations);
  }
}
