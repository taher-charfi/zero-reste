import { Routes } from '@angular/router';
import { AccueilComponent } from './pages/accueil/accueil.component';
import { PaniersComponent } from './pages/paniers/paniers.component';
import { FichePanierComponent } from './pages/fiche-panier/fiche-panier.component';
import { RecettesComponent } from './pages/recettes/recettes.component';
import { RecetteDetailComponent } from './pages/recette-detail/recette-detail.component';
import { FicheCommerceComponent } from './pages/fiche-commerce/fiche-commerce.component';

export const routes: Routes = [
  { path: '', component: AccueilComponent },
  { path: 'paniers', component: PaniersComponent },
  { path: 'paniers/:id', component: FichePanierComponent },
  { path: 'recettes', component: RecettesComponent },
  { path: 'recettes/:id', component: RecetteDetailComponent },
  { path: 'commerces/:id', component: FicheCommerceComponent },
  { path: '**', redirectTo: '' }
];
