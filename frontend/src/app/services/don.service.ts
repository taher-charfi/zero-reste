import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Don } from '../models/don';

// Les dons aux associations (API)
@Injectable({ providedIn: 'root' })
export class DonService {

  constructor(private http: HttpClient) {}

  // ----- Côté commerçant -----

  // Les paniers restants deviennent un don
  donnerPanier(panierId: number): Observable<Don> {
    return this.http.post<Don>('/api/commercant/paniers/' + panierId + '/don', {});
  }

  getDuCommerce(): Observable<Don[]> {
    return this.http.get<Don[]>('/api/commercant/dons');
  }

  // Le commerçant saisit le code donné par l'association
  confirmerCollecte(id: number, code: string): Observable<Don> {
    return this.http.post<Don>('/api/commercant/dons/' + id + '/collecte', { code: code });
  }

  // ----- Côté association -----

  getDisponibles(): Observable<Don[]> {
    return this.http.get<Don[]>('/api/association/dons/disponibles');
  }

  // Les dons réservés par l'association connectée (avec le code)
  getMesDons(): Observable<Don[]> {
    return this.http.get<Don[]>('/api/association/dons');
  }

  reserver(id: number): Observable<Don> {
    return this.http.post<Don>('/api/association/dons/' + id + '/reservation', {});
  }

  liberer(id: number): Observable<Don> {
    return this.http.delete<Don>('/api/association/dons/' + id + '/reservation');
  }
}
