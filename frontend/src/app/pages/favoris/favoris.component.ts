import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

import { Commerce } from '../../models/commerce';
import { Recette } from '../../models/recette';
import { CommerceService } from '../../services/commerce.service';
import { RecetteService } from '../../services/recette.service';
import { PlacardService } from '../../services/placard.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-favoris',
  imports: [CommonModule, RouterLink],
  template: `
    <main class="page-espace">
      <h1>Mes favoris</h1>

      <div class="onglets" role="tablist">
        <button type="button" role="tab" [attr.aria-selected]="onglet === 'commerces'" (click)="onglet = 'commerces'">
          Commerces suivis ({{ commerces.length }})
        </button>
        <button type="button" role="tab" [attr.aria-selected]="onglet === 'recettes'" (click)="onglet = 'recettes'">
          Recettes ({{ recettes.length }})
        </button>
      </div>

      <!-- Commerces suivis -->
      <section *ngIf="onglet === 'commerces'" role="tabpanel">
        <p class="vide" *ngIf="commerces.length === 0">
          Vous ne suivez aucun commerce. Sur la fiche d'un commerce, cliquez sur « Suivre » pour être prévenu de ses paniers.
          <a routerLink="/paniers">Voir les paniers</a>
        </p>
        <div class="grille">
          <article class="fav" *ngFor="let c of commerces">
            <img [src]="'photos/paniers/' + c.photo + '.jpg'" alt="">
            <div>
              <a [routerLink]="['/commerces', c.id]"><strong>{{ c.nom }}</strong></a>
              <span>{{ c.type }} · {{ c.quartier }}</span>
              <span>★ {{ c.note }} ({{ c.nbAvis }} avis)</span>
            </div>
            <button type="button" class="bouton-petit" (click)="neplusSuivre(c.id)">Ne plus suivre</button>
          </article>
        </div>
      </section>

      <!-- Recettes favorites -->
      <section *ngIf="onglet === 'recettes'" role="tabpanel">
        <p class="vide" *ngIf="recettes.length === 0">
          Aucune recette en favori. Cliquez sur le cœur d'une recette pour la garder ici.
          <a routerLink="/recettes">Voir les recettes</a>
        </p>
        <div class="grille">
          <article class="fav recette" *ngFor="let r of recettes">
            <img [src]="'photos/plats/' + r.photo + '.jpg'" alt="">
            <div>
              <a [routerLink]="['/recettes', r.id]"><strong>{{ r.nom }}</strong></a>
              <span>{{ r.temps }} · {{ r.difficulte }}</span>
            </div>
            <button type="button" class="bouton-petit" (click)="retirerRecette(r.id)">Retirer</button>
          </article>
        </div>
      </section>
    </main>
  `,
  styles: `
    section {
      margin-top: -8px;
    }

    .grille {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 12px;
    }

    .fav {
      display: grid;
      grid-template-columns: 72px 1fr;
      gap: 12px;
      padding: 12px;
      background: var(--blanc);
      border: 1.5px solid var(--olivier);
      border-radius: 8px;
    }

    .fav.recette {
      border-color: var(--bleu);
    }

    .fav img {
      width: 72px;
      height: 72px;
      border-radius: 6px;
      object-fit: cover;
    }

    .fav div {
      display: flex;
      flex-direction: column;
      gap: 2px;
      font-size: 14px;
      color: var(--gris-texte);
    }

    .fav a {
      color: var(--encre);
    }

    .fav strong {
      font: 700 18px Besley, Georgia, serif;
    }

    .fav button {
      grid-column: 1 / -1;
      justify-self: start;
    }
  `
})
export class FavorisComponent implements OnInit {
  onglet = 'commerces';
  commerces: Commerce[] = [];
  recettes: Recette[] = [];
  tousCommerces: Commerce[] = [];
  toutesRecettes: Recette[] = [];

  constructor(
    private commerceService: CommerceService,
    private recetteService: RecetteService,
    private placard: PlacardService,
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.auth.estConnecte()) {
      this.router.navigate(['/connexion'], { queryParams: { retour: '/favoris' } });
      return;
    }
    this.commerceService.getCommerces().subscribe((data) => {
      this.tousCommerces = data;
      this.filtrerCommerces();
    });
    this.recetteService.getRecettes().subscribe((data) => {
      this.toutesRecettes = data;
      this.filtrerRecettes();
    });
  }

  filtrerCommerces(): void {
    const suivis = this.lireSuivis();
    this.commerces = this.tousCommerces.filter((c) => suivis.includes(c.id));
  }

  filtrerRecettes(): void {
    const favoris = this.placard.getFavoris();
    this.recettes = this.toutesRecettes.filter((r) => favoris.includes(r.id));
  }

  neplusSuivre(id: number): void {
    const suivis = this.lireSuivis().filter((s) => s !== id);
    try {
      localStorage.setItem('commercesSuivis', JSON.stringify(suivis));
    } catch (e) {
      console.warn(e);
    }
    this.filtrerCommerces();
  }

  retirerRecette(id: number): void {
    this.placard.basculerFavori(id);
    this.filtrerRecettes();
  }

  // Même clé que sur la fiche commerce
  lireSuivis(): number[] {
    try {
      const texte = localStorage.getItem('commercesSuivis');
      if (texte) {
        return JSON.parse(texte);
      }
    } catch (e) {
      console.warn(e);
    }
    return [];
  }
}
