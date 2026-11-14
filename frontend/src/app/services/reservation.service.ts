import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Reservation } from '../models/reservation';

// Les réservations sont gérées par le backend (/api/reservations).
@Injectable({ providedIn: 'root' })
export class ReservationService {
  maxEnCours = 3;   // règle : 3 réservations en cours au maximum

  constructor(private http: HttpClient) {}

  // ----- Côté client -----

  // Mes réservations, les plus récentes d'abord
  getMes(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>('/api/reservations');
  }

  getUne(id: number): Observable<Reservation> {
    return this.http.get<Reservation>('/api/reservations/' + id);
  }

  reserver(panierId: number, quantite: number): Observable<Reservation> {
    return this.http.post<Reservation>('/api/reservations', { panierId: panierId, quantite: quantite });
  }

  annuler(id: number): Observable<Reservation> {
    return this.http.post<Reservation>('/api/reservations/' + id + '/annulation', {});
  }

  laisserAvis(id: number, note: number, commentaire: string): Observable<any> {
    return this.http.post('/api/reservations/' + id + '/avis', { note: note, commentaire: commentaire });
  }

  // ----- Côté commerçant -----

  getDuCommerce(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>('/api/commercant/reservations');
  }

  validerCode(code: string): Observable<Reservation> {
    return this.http.post<Reservation>('/api/commercant/retraits', { code: code });
  }

  marquerNonRetire(id: number): Observable<any> {
    return this.http.post('/api/commercant/reservations/' + id + '/non-retire', {});
  }
}
