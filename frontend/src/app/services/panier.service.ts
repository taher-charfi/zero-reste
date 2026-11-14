import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Panier } from '../models/panier';

@Injectable({ providedIn: 'root' })
export class PanierService {
  // Les données viennent de l'API (backend Express)
  private url = '/api/paniers';

  constructor(private http: HttpClient) {}

  getPaniers(): Observable<Panier[]> {
    return this.http.get<Panier[]>(this.url);
  }
}
