import { Routes } from '@angular/router';
import { PaniersComponent } from './pages/paniers/paniers.component';

export const routes: Routes = [
  { path: '', redirectTo: 'paniers', pathMatch: 'full' },
  { path: 'paniers', component: PaniersComponent }
];
