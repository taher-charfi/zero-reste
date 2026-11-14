import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

// Crédit d'une photo utilisée sur le site
interface Credit {
  fichier: string;
  produit: string;
  titre: string;
  auteur: string;
  licence: string;
  lien: string;
}

@Component({
  selector: 'app-a-propos',
  imports: [CommonModule, FormsModule],
  templateUrl: './a-propos.component.html',
  styleUrl: './a-propos.component.css'
})
export class AProposComponent implements OnInit {
  equipe = [
    { nom: 'Taher Charfi', role: 'Développement et design' },
    { nom: 'Jesser Slimi', role: 'Développement et base de données' }
  ];

  // Formulaire de contact
  nom = '';
  email = '';
  sujet = 'question';
  message = '';
  erreurs: string[] = [];
  envoye = false;

  credits: Credit[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.http.get<Credit[]>('donnees/credits.json').subscribe((data) => {
      this.credits = data;
    });
  }

  envoyer(): void {
    // Vérification simple des champs
    this.erreurs = [];
    if (this.nom.trim() === '') {
      this.erreurs.push('Indiquez votre nom.');
    }
    if (!this.email.includes('@') || !this.email.includes('.')) {
      this.erreurs.push('Indiquez une adresse e-mail valide.');
    }
    if (this.message.trim().length < 10) {
      this.erreurs.push('Votre message doit faire au moins 10 caractères.');
    }

    if (this.erreurs.length === 0) {
      // Pas encore de backend : on affiche seulement la confirmation
      this.envoye = true;
    }
  }

  nouveauMessage(): void {
    this.nom = '';
    this.email = '';
    this.sujet = 'question';
    this.message = '';
    this.envoye = false;
  }
}
