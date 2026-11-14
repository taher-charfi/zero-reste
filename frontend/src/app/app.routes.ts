import { Routes } from '@angular/router';
import { AccueilComponent } from './pages/accueil/accueil.component';
import { PaniersComponent } from './pages/paniers/paniers.component';

export const routes: Routes = [
  { path: '', component: AccueilComponent },
  { path: 'paniers', component: PaniersComponent },
  { path: '**', redirectTo: '' }
];
