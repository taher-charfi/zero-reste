import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

import { Utilisateur } from '../../models/utilisateur';
import { AuthService, messageErreur } from '../../services/auth.service';
import { DonService } from '../../services/don.service';

// Un avis tel que l'API de l'admin le renvoie
interface AvisAModerer {
  id: number;
  commerce: string;
  auteur: string;
  note: number;
  texte: string;
  masque: boolean;
}

@Component({
  selector: 'app-admin',
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css'
})
export class AdminComponent implements OnInit {
  onglet = 'demandes';
  pros: Utilisateur[] = [];
  avis: AvisAModerer[] = [];
  stats = { demandesEnAttente: 0, commerces: 0, paniersSauves: 0, reservations: 0 };

  // Refus d'une demande
  aRefuser = '';        // e-mail du compte qu'on refuse
  motif = '';
  erreurMotif = '';
  message = '';

  motifsProposes = [
    'Le numéro officiel ne correspond pas au nom indiqué.',
    'L\'adresse est incomplète ou introuvable.',
    'Le document fourni est illisible.'
  ];

  constructor(
    public auth: AuthService,
    private donService: DonService,
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    const u = this.auth.utilisateur;
    if (u === null || u.role !== 'admin') {
      this.router.navigate(['/compte']);
      return;
    }
    this.charger();
    this.http.get<AvisAModerer[]>('/api/admin/avis').subscribe((liste) => this.avis = liste);
  }

  charger(): void {
    this.auth.getComptesPros().subscribe({
      next: (liste) => this.pros = liste,
      error: (e) => this.message = messageErreur(e)
    });
    this.http.get<any>('/api/admin/statistiques').subscribe((s) => this.stats = s);
  }

  enAttente(): Utilisateur[] {
    return this.pros.filter((p) => p.statut === 'en_attente');
  }

  // ----- Demandes -----

  valider(p: Utilisateur): void {
    this.auth.valider(p.id!).subscribe({
      next: () => {
        this.message = (p.structure || p.email) + ' est validé. Le compte peut maintenant publier.';
        this.charger();
      },
      error: (e) => this.message = messageErreur(e)
    });
  }

  ouvrirRefus(p: Utilisateur): void {
    this.aRefuser = p.email;
    this.motif = '';
    this.erreurMotif = '';
  }

  refuser(p: Utilisateur): void {
    if (this.motif.trim() === '') {
      this.erreurMotif = 'Indiquez un motif : il sera envoyé au demandeur.';
      return;
    }
    this.auth.refuser(p.id!, this.motif.trim()).subscribe({
      next: () => {
        this.message = (p.structure || p.email) + ' est refusé. Le motif lui a été envoyé.';
        this.aRefuser = '';
        this.charger();
      },
      error: (e) => this.erreurMotif = messageErreur(e)
    });
  }

  // ----- Avis -----

  basculerAvis(a: AvisAModerer): void {
    this.http.patch('/api/admin/avis/' + a.id, { masque: !a.masque }).subscribe(() => {
      a.masque = !a.masque;
    });
  }

  // ----- Statistiques -----

  // Les dons restent simulés dans le navigateur pour l'instant
  kgDonnes(): string {
    let total = 0;
    for (let d of this.donService.getTous()) {
      if (d.statut === 'collecte') {
        total = total + d.kg;
      }
    }
    return String(total).replace('.', ',');
  }

  texteStatut(p: Utilisateur): string {
    if (p.statut === 'actif') return 'Validé';
    if (p.statut === 'refuse') return 'Refusé';
    return 'En attente';
  }

  classeStatut(p: Utilisateur): string {
    if (p.statut === 'actif') return 'etiquette vert';
    if (p.statut === 'refuse') return 'etiquette rouge';
    return 'etiquette jaune';
  }
}
