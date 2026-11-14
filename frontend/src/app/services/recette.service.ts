import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Recette } from '../models/recette';

@Injectable({ providedIn: 'root' })
export class RecetteService {
  private url = 'donnees/recettes.json';

  constructor(private http: HttpClient) {}

  getRecettes(): Observable<Recette[]> {
    return this.http.get<Recette[]>(this.url);
  }
}
