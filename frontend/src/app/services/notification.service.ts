import { Injectable } from '@angular/core';
import { ReservationService } from './reservation.service';

export interface Notification {
  id: string;
  titre: string;
  texte: string;
  lien: string;
  date: string;
  type: string;   // 'vente', 'avis', 'alerte' ou 'info' (pour la couleur)
  lue: boolean;
}

// ATTENTION : version de démonstration.
// Les notifications sont fabriquées à partir des réservations du client.
// Seule la liste des notifications déjà lues est gardée dans le navigateur.
@Injectable({ providedIn: 'root' })
export class NotificationService {
  constructor(private reservationService: ReservationService) {}

  getPour(email: string): Notification[] {
    const lues = this.getLues();
    let liste: Notification[] = [];

    for (let r of this.reservationService.getPour(email)) {
      if (r.statut === 'en_cours') {
        liste.push({
          id: 'resa-' + r.id,
          titre: 'Réservation confirmée',
          texte: r.titre + ' chez ' + r.commerce + ', à retirer aujourd\'hui ' + r.creneau + '.',
          lien: '/reservations/' + r.id,
          date: r.date,
          type: 'vente',
          lue: false
        });
      }
      if (r.statut === 'retire' && !r.avisLaisse) {
        liste.push({
          id: 'avis-' + r.id,
          titre: 'Comment était votre panier ?',
          texte: 'Donnez une note à ' + r.commerce + ' pour aider les autres clients.',
          lien: '/avis/' + r.id,
          date: r.date,
          type: 'avis',
          lue: false
        });
      }
      if (r.statut === 'non_retire') {
        liste.push({
          id: 'non-' + r.id,
          titre: 'Panier non retiré',
          texte: 'Votre panier chez ' + r.commerce + ' n\'a pas été retiré. Après 3 oublis, le compte est bloqué 7 jours.',
          lien: '/reservations',
          date: r.date,
          type: 'alerte',
          lue: false
        });
      }
    }

    liste.push({
      id: 'bienvenue',
      titre: 'Bienvenue sur Zéro Reste',
      texte: 'Suivez vos commerces préférés pour savoir quand ils publient un panier.',
      lien: '/paniers',
      date: '',
      type: 'info',
      lue: false
    });

    for (let n of liste) {
      n.lue = lues.includes(n.id);
    }
    return liste;
  }

  nbNonLues(email: string): number {
    let n = 0;
    for (let notif of this.getPour(email)) {
      if (!notif.lue) {
        n++;
      }
    }
    return n;
  }

  marquerLue(id: string): void {
    const lues = this.getLues();
    if (!lues.includes(id)) {
      lues.push(id);
      this.enregistrer(lues);
    }
  }

  toutMarquerLu(email: string): void {
    const lues = this.getLues();
    for (let n of this.getPour(email)) {
      if (!lues.includes(n.id)) {
        lues.push(n.id);
      }
    }
    this.enregistrer(lues);
  }

  private getLues(): string[] {
    try {
      const texte = localStorage.getItem('notificationsLues');
      if (texte) {
        return JSON.parse(texte);
      }
    } catch (e) {
      console.warn(e);
    }
    return [];
  }

  private enregistrer(lues: string[]): void {
    try {
      localStorage.setItem('notificationsLues', JSON.stringify(lues));
    } catch (e) {
      console.warn(e);
    }
  }
}
