import { Routes } from '@angular/router';
import { AccueilComponent } from './pages/accueil/accueil.component';
import { PaniersComponent } from './pages/paniers/paniers.component';
import { FichePanierComponent } from './pages/fiche-panier/fiche-panier.component';
import { RecettesComponent } from './pages/recettes/recettes.component';
import { RecetteDetailComponent } from './pages/recette-detail/recette-detail.component';
import { FicheCommerceComponent } from './pages/fiche-commerce/fiche-commerce.component';
import { ImpactComponent } from './pages/impact/impact.component';
import { AProposComponent } from './pages/a-propos/a-propos.component';
import { IntrouvableComponent } from './pages/introuvable/introuvable.component';

export const routes: Routes = [
  { path: '', component: AccueilComponent },
  { path: 'paniers', component: PaniersComponent },
  { path: 'paniers/:id', component: FichePanierComponent },
  { path: 'recettes', component: RecettesComponent },
  { path: 'recettes/:id', component: RecetteDetailComponent },
  { path: 'commerces/:id', component: FicheCommerceComponent },
  { path: 'impact', component: ImpactComponent },
  { path: 'a-propos', component: AProposComponent },
  // Toutes les autres adresses : page 404
  { path: '**', component: IntrouvableComponent }
];
