import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../services/auth.service';
import { CommercantService } from '../../services/commercant.service';

@Component({
  selector: 'app-publier',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './publier.component.html',
  styleUrl: './publier.component.css'
})
export class PublierComponent implements OnInit {
  // Champs du formulaire
  titre = '';
  categorie = 'Pain et viennoiseries';
  photo = 'baguette_01';
  ingredientsTexte = '';
  ancien: number | null = null;
  prix: number | null = null;
  quantite = 3;
  debut = '19 h';
  fin = '20 h';
  limite = '18 h 30';

  erreurs: string[] = [];
  nomCommerce = '';

  // Heures proposées dans les listes
  heures = ['17 h', '17 h 30', '18 h', '18 h 30', '19 h', '19 h 30', '20 h', '20 h 30', '21 h', '21 h 30', '22 h'];

  constructor(
    private auth: AuthService,
    public commercantService: CommercantService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const u = this.auth.utilisateur;
    if (u === null || u.role !== 'commercant' || u.statut !== 'actif') {
      this.router.navigate(['/compte']);
      return;
    }
    this.nomCommerce = u.structure || '';
  }

  // Pourcentage de réduction pour l'aperçu
  reduction(): number {
    if (this.ancien === null || this.prix === null || this.ancien <= 0) {
      return 0;
    }
    return Math.round((1 - this.prix / this.ancien) * 100);
  }

  // Prix maximum autorisé (règle : au moins -50 %)
  prixMax(): string {
    if (this.ancien === null || this.ancien <= 0) {
      return '';
    }
    return (this.ancien / 2).toFixed(1).replace('.', ',');
  }

  ingredients(): string[] {
    let liste: string[] = [];
    for (let morceau of this.ingredientsTexte.split(',')) {
      const mot = morceau.trim().toLowerCase();
      if (mot !== '') {
        liste.push(mot);
      }
    }
    return liste;
  }

  publier(): void {
    this.erreurs = [];
    if (this.titre.trim().length < 3) {
      this.erreurs.push('Donnez un titre au panier (3 caractères minimum).');
    }
    if (this.ingredients().length === 0) {
      this.erreurs.push('Indiquez au moins un produit : il sert à proposer des recettes aux clients.');
    }
    if (this.ancien === null || this.ancien <= 0) {
      this.erreurs.push('Indiquez la valeur normale du panier.');
    }
    if (this.prix === null || this.prix <= 0) {
      this.erreurs.push('Indiquez le prix réduit.');
    } else if (this.ancien !== null && this.prix > this.ancien / 2) {
      this.erreurs.push('Le prix réduit doit être au moins 50 % moins cher (' + this.prixMax() + ' DT maximum).');
    }
    if (this.quantite < 1 || this.quantite > 20) {
      this.erreurs.push('La quantité doit être entre 1 et 20 paniers.');
    }
    // Les heures sont dans l'ordre dans la liste : on compare leur position
    if (this.heures.indexOf(this.fin) <= this.heures.indexOf(this.debut)) {
      this.erreurs.push('La fin du retrait doit être après le début.');
    }
    if (this.heures.indexOf(this.limite) > this.heures.indexOf(this.debut)) {
      this.erreurs.push('L\'heure limite de réservation doit être avant le début du retrait.');
    }
    if (this.erreurs.length > 0) {
      window.scrollTo(0, 0);
      return;
    }

    this.commercantService.publier({
      id: 0,
      email: this.auth.utilisateur!.email,
      titre: this.titre.trim(),
      categorie: this.categorie,
      photo: this.photo,
      ingredients: this.ingredients(),
      prix: this.prix!,
      ancien: this.ancien!,
      quantite: this.quantite,
      restants: this.quantite,
      creneau: this.debut + ' – ' + this.fin,
      limite: this.limite,
      date: new Date().toLocaleDateString('fr-FR'),
      statut: 'en_ligne'
    });
    this.router.navigate(['/commercant']);
  }
}
