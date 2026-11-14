import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Panier } from '../models/panier';

@Injectable({ providedIn: 'root' })
export class PanierService {
  // Pour l'instant on lit un fichier JSON.
  // Plus tard on remplacera l'adresse par celle du backend (ex. /api/paniers).
  private url = 'donnees/paniers.json';

  constructor(private http: HttpClient) {}

  getPaniers(): Observable<Panier[]> {
    return this.http.get<Panier[]>(this.url);
  }
}
