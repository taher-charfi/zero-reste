import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { Don } from '../../models/don';
import { DonService } from '../../services/don.service';
import { AuthService, messageErreur } from '../../services/auth.service';

@Component({
  selector: 'app-association',
  imports: [CommonModule, FormsModule],
  templateUrl: './association.component.html',
  styleUrl: './association.component.css'
})
export class AssociationComponent implements OnInit {
  nomAssociation = '';
  onglet = 'disponibles';
  quartier = '';            // filtre ('' = tous)
  quartiers: string[] = [];

  disponibles: Don[] = [];
  aCollecter: Don[] = [];
  collectes: Don[] = [];

  message = '';

  constructor(
    private donService: DonService,
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const u = this.auth.utilisateur;
    // Page réservée aux associations validées
    if (u === null || u.role !== 'association' || u.statut !== 'actif') {
      this.router.navigate(['/compte']);
      return;
    }
    this.nomAssociation = u.structure || '';
    this.charger();
  }

  charger(): void {
    this.donService.getDisponibles().subscribe((liste) => {
      this.disponibles = liste;
      // Liste des quartiers pour le filtre, sans doublon
      this.quartiers = [];
      for (let d of liste) {
        if (d.quartier !== '' && !this.quartiers.includes(d.quartier)) {
          this.quartiers.push(d.quartier);
        }
      }
      this.quartiers.sort();
    });
    this.donService.getMesDons().subscribe((liste) => {
      this.aCollecter = liste.filter((d) => d.statut === 'reserve');
      this.collectes = liste.filter((d) => d.statut === 'collecte');
    });
  }

  donsFiltres(): Don[] {
    if (this.quartier === '') {
      return this.disponibles;
    }
    return this.disponibles.filter((d) => d.quartier === this.quartier);
  }

  reserver(d: Don): void {
    this.donService.reserver(d.id).subscribe({
      next: () => {
        this.message = 'Collecte réservée chez ' + d.commerce + '. Votre code est dans « Mes collectes ».';
        this.onglet = 'collectes';
        this.charger();
      },
      error: (e) => {
        this.message = messageErreur(e);
        this.charger();
      }
    });
  }

  liberer(d: Don): void {
    this.donService.liberer(d.id).subscribe({
      next: () => {
        this.message = 'Collecte annulée : le don est de nouveau proposé aux autres associations.';
        this.charger();
      },
      error: (e) => this.message = messageErreur(e)
    });
  }

  // ----- Chiffres -----

  kgCollectes(): number {
    let total = 0;
    for (let d of this.collectes) {
      total = total + d.kg;
    }
    return total;
  }

  // On compte environ 1 repas pour 0,5 kg de nourriture
  repas(): number {
    return Math.round(this.kgCollectes() * 2);
  }

  texte(n: number): string {
    return String(Math.round(n * 10) / 10).replace('.', ',');
  }
}
