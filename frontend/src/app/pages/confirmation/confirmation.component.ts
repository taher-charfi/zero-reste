import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import QRCode from 'qrcode';

import { Reservation } from '../../models/reservation';
import { Recette } from '../../models/recette';
import { ReservationService } from '../../services/reservation.service';
import { RecetteService } from '../../services/recette.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-confirmation',
  imports: [CommonModule, RouterLink],
  templateUrl: './confirmation.component.html',
  styleUrl: './confirmation.component.css'
})
export class ConfirmationComponent implements OnInit {
  reservation: Reservation | null = null;
  introuvable = false;
  imageQr = '';            // image du QR code (format data:image/png)
  recettes: Recette[] = [];
  confirmerAnnulation = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private reservationService: ReservationService,
    private recetteService: RecetteService,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    if (!this.auth.estConnecte()) {
      this.router.navigate(['/connexion']);
      return;
    }

    const id = Number(this.route.snapshot.paramMap.get('id'));
    // Le serveur ne renvoie que les réservations de la personne connectée
    this.reservationService.getUne(id).subscribe({
      next: (r) => this.afficher(r),
      error: () => this.introuvable = true
    });
  }

  afficher(r: Reservation): void {
    this.reservation = r;

    // Le QR code contient le code de retrait : le commerçant le scanne
    QRCode.toDataURL('ZERORESTE-' + r.code, { width: 240, margin: 1, color: { dark: '#2A2620', light: '#FFFFFF' } })
      .then((url: string) => {
        this.imageQr = url;
      });

    this.chercherRecettes();
  }

  // Recettes qui utilisent au moins un ingrédient du panier
  chercherRecettes(): void {
    this.recetteService.getRecettes().subscribe((data) => {
      this.recettes = [];
      for (let rec of data) {
        let commun = false;
        for (let ing of rec.ingredients) {
          if (this.reservation!.ingredients.includes(ing)) {
            commun = true;
          }
        }
        if (commun && this.recettes.length < 3) {
          this.recettes.push(rec);
        }
      }
    });
  }

  // Code affiché en 2 groupes pour être lu facilement : "482 915"
  codeLisible(): string {
    const c = this.reservation!.code;
    return c.substring(0, 3) + ' ' + c.substring(3);
  }

  total(): string {
    return this.formatPrix(this.reservation!.prix * this.reservation!.quantite);
  }

  formatPrix(n: number): string {
    return n.toFixed(1).replace('.', ',') + ' DT';
  }

  lienCarte(): string {
    const r = this.reservation!;
    return 'https://www.openstreetmap.org/?mlat=' + r.lat + '&mlon=' + r.lng + '#map=18/' + r.lat + '/' + r.lng;
  }

  annuler(): void {
    this.reservationService.annuler(this.reservation!.id).subscribe({
      next: (r) => {
        this.reservation = r;
        this.confirmerAnnulation = false;
      },
      error: (e) => alert(e.error && e.error.erreur ? e.error.erreur : 'Annulation impossible.')
    });
  }

  // Crée un petit fichier .ics que l'agenda du téléphone sait ouvrir
  ajouterAgenda(): void {
    const r = this.reservation!;

    // On lit l'heure de début et de fin dans le créneau, ex. "19 h 30 – 20 h 30"
    const morceaux = r.creneau.split('–');
    const debut = this.heureEnTexte(morceaux[0]);
    const fin = this.heureEnTexte(morceaux[1]);

    const parties = r.date.split('/');            // "14/11/2026"
    const jour = parties[2] + parties[1] + parties[0];   // "20261114"

    const contenu = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Zero Reste//FR',
      'BEGIN:VEVENT',
      'UID:' + r.id + '@zeroreste',
      'DTSTART:' + jour + 'T' + debut,
      'DTEND:' + jour + 'T' + fin,
      'SUMMARY:Retirer mon panier - ' + r.commerce,
      'LOCATION:' + r.adresse,
      'DESCRIPTION:Code de retrait : ' + r.code,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const fichier = new Blob([contenu], { type: 'text/calendar' });
    const lien = document.createElement('a');
    lien.href = URL.createObjectURL(fichier);
    lien.download = 'retrait-zero-reste.ics';
    lien.click();
  }

  // " 19 h 30 " -> "193000" ; " 20 h " -> "200000"
  heureEnTexte(texte: string): string {
    const nombres = texte.replace('h', ' ').trim().split(/\s+/);
    const h = nombres[0].padStart(2, '0');
    const m = nombres.length > 1 ? nombres[1].padStart(2, '0') : '00';
    return h + m + '00';
  }
}
