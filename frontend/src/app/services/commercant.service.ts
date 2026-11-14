import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PanierPublie } from '../models/panier-publie';
import { Commerce } from '../models/commerce';

// Espace commerçant : les paniers du commerce de la personne connectée (API)
@Injectable({ providedIn: 'root' })
export class CommercantService {

  // Les catégories et photos proposées dans le formulaire
  categories = ['Pain et viennoiseries', 'Pâtisseries', 'Fruits et légumes', 'Épicerie'];
  photos = [
    { fichier: 'baguette_01', nom: 'Baguettes' },
    { fichier: 'croissant_02', nom: 'Croissants' },
    { fichier: 'tabouna_01', nom: 'Tabouna' },
    { fichier: 'makroudh_01', nom: 'Makroudh' },
    { fichier: 'baklawa_01', nom: 'Baklawa' },
    { fichier: 'mkharek_02', nom: 'Mkharek' },
    { fichier: 'tomate_03', nom: 'Tomates' },
    { fichier: 'poivron_piment_03', nom: 'Poivrons et piments' },
    { fichier: 'orange_01', nom: 'Oranges' },
    { fichier: 'datte_01', nom: 'Dattes' },
    { fichier: 'pates_02', nom: 'Pâtes' },
    { fichier: 'epices_02', nom: 'Épices' }
  ];

  constructor(private http: HttpClient) {}

  getMonCommerce(): Observable<Commerce> {
    return this.http.get<Commerce>('/api/commercant/commerce');
  }

  getMesPaniers(): Observable<PanierPublie[]> {
    return this.http.get<PanierPublie[]>('/api/commercant/paniers');
  }

  // Les heures sont envoyées comme dans le formulaire, ex. "19 h 30"
  publier(donnees: any): Observable<PanierPublie> {
    return this.http.post<PanierPublie>('/api/commercant/paniers', donnees);
  }

  changerStatut(id: number, statut: string): Observable<PanierPublie> {
    return this.http.patch<PanierPublie>('/api/commercant/paniers/' + id, { statut: statut });
  }
}
