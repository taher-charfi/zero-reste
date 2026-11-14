import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import * as L from 'leaflet';

import { Panier } from '../../models/panier';
import { PanierService } from '../../services/panier.service';

@Component({
  selector: 'app-paniers',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './paniers.component.html',
  styleUrl: './paniers.component.css'
})
export class PaniersComponent implements OnInit {
  // Position de l'utilisateur (Lafayette, Tunis) pour calculer les distances
  maLat = 36.8146;
  maLng = 10.1797;

  // Toutes les données reçues
  tousLesPaniers: Panier[] = [];

  // Résultats après filtres
  paniersDispo: Panier[] = [];
  paniersEpuises: Panier[] = [];

  // Listes pour les filtres
  quartiers = ['Lafayette', 'El Menzah', 'Ennasr', 'La Marsa', 'Bab Bhar', 'Mutuelleville', 'Le Bardo'];
  types = ['Boulangerie', 'Pâtisserie', 'Primeur', 'Épicerie'];
  heures = [
    { code: '', nom: 'Toutes' },
    { code: 'avant19', nom: 'Avant 19 h' },
    { code: '19-20', nom: '19 h – 20 h' },
    { code: 'apres20', nom: 'Après 20 h' }
  ];
  ingredientsConnus: string[] = [];

  // Valeurs des filtres
  quartier = '';
  heure = '';
  typesChoisis: string[] = [];
  prixMax = 10;
  distMax = 20;
  ingredient = '';
  tri = 'proches';

  // Affichage
  vue = 'liste';             // 'liste' ou 'carte'
  filtresOuverts = false;    // panneau des filtres sur téléphone
  panierChoisi: Panier | null = null;

  // Carte Leaflet
  carte: L.Map | null = null;
  marqueurs: L.Marker[] = [];

  constructor(private panierService: PanierService, private route: ActivatedRoute) {}

  ngOnInit(): void {
    // Si on arrive depuis l'accueil avec ?quartier=Ennasr, on pré-remplit le filtre
    const q = this.route.snapshot.queryParamMap.get('quartier');
    if (q) {
      for (let nom of this.quartiers) {
        if (nom.toLowerCase() === q.trim().toLowerCase()) {
          this.quartier = nom;
        }
      }
    }

    this.panierService.getPaniers().subscribe((data) => {
      this.tousLesPaniers = data;

      // On calcule la distance de chaque panier
      for (let p of this.tousLesPaniers) {
        p.distance = this.calculerDistance(this.maLat, this.maLng, p.lat, p.lng);
      }

      this.remplirIngredients();
      this.appliquerFiltres();
    });
  }

  // Distance en km entre deux points (formule de Haversine)
  calculerDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  // Liste des ingrédients pour les suggestions du champ texte
  remplirIngredients(): void {
    this.ingredientsConnus = [];
    for (let p of this.tousLesPaniers) {
      for (let ing of p.ingredients) {
        if (!this.ingredientsConnus.includes(ing)) {
          this.ingredientsConnus.push(ing);
        }
      }
    }
    this.ingredientsConnus.sort();
  }

  // Est-ce que le panier passe tous les filtres ?
  panierCorrespond(p: Panier): boolean {
    if (this.quartier !== '' && p.quartier !== this.quartier) {
      return false;
    }
    if (this.heure === 'avant19' && p.debut >= 1140) {
      return false;
    }
    if (this.heure === '19-20' && (p.debut < 1140 || p.debut >= 1200)) {
      return false;
    }
    if (this.heure === 'apres20' && p.debut < 1200) {
      return false;
    }
    if (this.typesChoisis.length > 0 && !this.typesChoisis.includes(p.type)) {
      return false;
    }
    if (p.prix > this.prixMax) {
      return false;
    }
    if (this.distMax < 20 && p.distance! > this.distMax) {
      return false;
    }
    if (this.ingredient.trim() !== '') {
      const recherche = this.ingredient.trim().toLowerCase();
      let trouve = false;
      for (let ing of p.ingredients) {
        if (ing.toLowerCase().includes(recherche)) {
          trouve = true;
        }
      }
      if (!trouve) {
        return false;
      }
    }
    return true;
  }

  // Appelée à chaque changement de filtre ou de tri
  appliquerFiltres(): void {
    let resultat: Panier[] = [];
    for (let p of this.tousLesPaniers) {
      if (this.panierCorrespond(p)) {
        resultat.push(p);
      }
    }

    // Tri
    if (this.tri === 'proches') {
      resultat.sort((a, b) => a.distance! - b.distance!);
    } else if (this.tri === 'prix') {
      resultat.sort((a, b) => a.prix - b.prix);
    } else if (this.tri === 'heure') {
      resultat.sort((a, b) => a.debut - b.debut);
    }

    // On sépare les paniers disponibles et épuisés
    this.paniersDispo = [];
    this.paniersEpuises = [];
    for (let p of resultat) {
      if (p.restants > 0) {
        this.paniersDispo.push(p);
      } else {
        this.paniersEpuises.push(p);
      }
    }

    if (this.carte) {
      this.afficherMarqueurs();
    }
  }

  // ----- Boutons des filtres -----

  choisirHeure(code: string): void {
    this.heure = code;
    this.appliquerFiltres();
  }

  changerType(type: string): void {
    if (this.typesChoisis.includes(type)) {
      this.typesChoisis = this.typesChoisis.filter((t) => t !== type);
    } else {
      this.typesChoisis.push(type);
    }
    this.appliquerFiltres();
  }

  nombreParType(type: string): number {
    let n = 0;
    for (let p of this.tousLesPaniers) {
      if (p.type === type) {
        n++;
      }
    }
    return n;
  }

  toutEffacer(): void {
    this.quartier = '';
    this.heure = '';
    this.typesChoisis = [];
    this.prixMax = 10;
    this.distMax = 20;
    this.ingredient = '';
    this.appliquerFiltres();
  }

  // Nombre de filtres actifs (pour la pastille du bouton "Filtres")
  nombreFiltres(): number {
    let n = this.typesChoisis.length;
    if (this.quartier !== '') n++;
    if (this.heure !== '') n++;
    if (this.prixMax < 10) n++;
    if (this.distMax < 20) n++;
    if (this.ingredient.trim() !== '') n++;
    return n;
  }

  nomHeure(code: string): string {
    for (let h of this.heures) {
      if (h.code === code) {
        return h.nom;
      }
    }
    return '';
  }

  // ----- Petites fonctions d'affichage -----

  formatPrix(n: number): string {
    return n.toFixed(1).replace('.', ',') + ' DT';
  }

  formatDistance(km: number | undefined): string {
    if (km === undefined) return '';
    if (km < 1) {
      return Math.round(km * 10) * 100 + ' m';
    }
    return km.toFixed(1).replace('.', ',') + ' km';
  }

  remise(p: Panier): string {
    return '−' + Math.round((1 - p.prix / p.ancien) * 100) + ' %';
  }

  texteRestants(p: Panier): string {
    if (p.restants > 1) {
      return p.restants + ' restants';
    }
    return p.restants + ' restant';
  }

  texteCompte(): string {
    const n = this.paniersDispo.length;
    let texte = n + (n > 1 ? ' paniers disponibles' : ' panier disponible');
    const e = this.paniersEpuises.length;
    if (e > 0) {
      texte += ' · ' + e + (e > 1 ? ' épuisés' : ' épuisé');
    }
    return texte;
  }

  // ----- Liste / Carte -----

  voirListe(): void {
    this.vue = 'liste';
    if (this.carte) {
      this.carte.remove();
      this.carte = null;
    }
  }

  voirCarte(): void {
    this.vue = 'carte';
    // On attend que la div #carte soit affichée avant de créer la carte
    setTimeout(() => this.creerCarte(), 0);
  }

  creerCarte(): void {
    this.carte = L.map('carte').setView([this.maLat, this.maLng], 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© contributeurs d\'OpenStreetMap'
    }).addTo(this.carte);

    // Point bleu = position de l'utilisateur
    L.circleMarker([this.maLat, this.maLng], {
      radius: 8,
      color: '#FFFFFF',
      weight: 3,
      fillColor: '#1E5AA0',
      fillOpacity: 1
    }).addTo(this.carte);

    this.afficherMarqueurs();
  }

  afficherMarqueurs(): void {
    // On enlève les anciens marqueurs
    for (let m of this.marqueurs) {
      m.remove();
    }
    this.marqueurs = [];

    const tous = this.paniersDispo.concat(this.paniersEpuises);
    for (let p of tous) {
      let classe = 'pin';
      if (p.restants === 0) {
        classe += ' pin-epuise';
      }
      if (this.panierChoisi && this.panierChoisi.id === p.id) {
        classe += ' pin-choisi';
      }

      const icone = L.divIcon({
        className: classe,
        html: '<span>' + this.formatPrix(p.prix) + '</span>',
        iconSize: [70, 30],
        iconAnchor: [35, 30]
      });

      const marqueur = L.marker([p.lat, p.lng], { icon: icone, title: p.commerce });
      marqueur.on('click', () => this.choisirPanier(p));
      marqueur.addTo(this.carte!);
      this.marqueurs.push(marqueur);
    }
  }

  choisirPanier(p: Panier): void {
    this.panierChoisi = p;
    if (this.carte) {
      this.carte.panTo([p.lat, p.lng]);
      this.afficherMarqueurs();
    }
  }

  fermerChoix(): void {
    this.panierChoisi = null;
    if (this.carte) {
      this.afficherMarqueurs();
    }
  }
}
