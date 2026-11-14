import { Injectable } from '@angular/core';
import { Reservation } from '../models/reservation';
import { Panier } from '../models/panier';

// ATTENTION : version de démonstration, sans backend.
// Les réservations sont gardées dans le navigateur (localStorage).
@Injectable({ providedIn: 'root' })
export class ReservationService {
  maxEnCours = 3;   // règle : 3 réservations en cours au maximum

  getToutes(): Reservation[] {
    try {
      const texte = localStorage.getItem('reservations');
      if (texte) {
        return JSON.parse(texte);
      }
    } catch (e) {
      console.warn(e);
    }
    return [];
  }

  // Les réservations d'un client, les plus récentes d'abord
  getPour(email: string): Reservation[] {
    let liste: Reservation[] = [];
    for (let r of this.getToutes()) {
      if (r.email === email) {
        liste.push(r);
      }
    }
    liste.sort((a, b) => b.id - a.id);
    return liste;
  }

  getUne(id: number): Reservation | null {
    for (let r of this.getToutes()) {
      if (r.id === id) {
        return r;
      }
    }
    return null;
  }

  nbEnCours(email: string): number {
    let n = 0;
    for (let r of this.getPour(email)) {
      if (r.statut === 'en_cours') {
        n++;
      }
    }
    return n;
  }

  nbNonRetires(email: string): number {
    let n = 0;
    for (let r of this.getPour(email)) {
      if (r.statut === 'non_retire') {
        n++;
      }
    }
    return n;
  }

  // Règle : après 3 paniers non retirés, le compte est bloqué 7 jours
  estBloque(email: string): boolean {
    return this.nbNonRetires(email) >= 3;
  }

  // Démo : ajoute des non-retraits pour voir l'état « compte bloqué »
  simulerBlocage(email: string): void {
    const liste = this.getToutes();
    let n = this.nbNonRetires(email);
    while (n < 3) {
      liste.push({
        id: Date.now() + n, code: '000000', email: email, panierId: 4, commerceId: 4,
        commerce: 'Épicerie du Passage', titre: 'Panier épicerie', photo: 'tomate_03',
        adresse: 'Passage, Tunis', lat: 36.81, lng: 10.18, quantite: 1, prix: 6, ancien: 14,
        creneau: '19 h – 20 h', limite: '18 h 30', date: '13/11/2026', statut: 'non_retire',
        ingredients: [], avisLaisse: false
      });
      n++;
    }
    this.enregistrer(liste);
  }

  // Démo : efface les non-retraits pour débloquer le compte
  debloquer(email: string): void {
    const liste = this.getToutes().filter((r) => !(r.email === email && r.statut === 'non_retire'));
    this.enregistrer(liste);
  }

  // Crée la réservation et renvoie son id
  reserver(email: string, p: Panier, quantite: number): number {
    const liste = this.getToutes();
    const r: Reservation = {
      id: Date.now(),
      code: this.nouveauCode(),
      email: email,
      panierId: p.id,
      commerceId: p.commerceId,
      commerce: p.commerce,
      titre: p.titre,
      photo: p.photo,
      adresse: p.adresse,
      lat: p.lat,
      lng: p.lng,
      quantite: quantite,
      prix: p.prix,
      ancien: p.ancien,
      creneau: p.creneau,
      limite: p.limite,
      date: new Date().toLocaleDateString('fr-FR'),
      statut: 'en_cours',
      ingredients: p.ingredients,
      avisLaisse: false
    };
    liste.push(r);
    this.enregistrer(liste);
    return r.id;
  }

  annuler(id: number): void {
    const liste = this.getToutes();
    for (let r of liste) {
      if (r.id === id) {
        r.statut = 'annule';
      }
    }
    this.enregistrer(liste);
  }

  marquerAvis(id: number): void {
    const liste = this.getToutes();
    for (let r of liste) {
      if (r.id === id) {
        r.avisLaisse = true;
      }
    }
    this.enregistrer(liste);
  }

  // Pour la démo : ajoute un petit historique au client de test s'il n'en a pas
  ajouterHistoriqueDemo(email: string): void {
    if (this.getPour(email).length > 0) {
      return;
    }
    const liste = this.getToutes();
    liste.push({
      id: 1, code: '482915', email: email, panierId: 1, commerceId: 1,
      commerce: 'Boulangerie Le Bon Pain', titre: 'Pain et viennoiseries', photo: 'baguette_01',
      adresse: '12, rue de Marseille, Lafayette', lat: 36.8172, lng: 10.1781,
      quantite: 2, prix: 6.5, ancien: 15, creneau: '19 h – 20 h', limite: '18 h 30',
      date: '08/11/2026', statut: 'retire', ingredients: ['pain', 'croissants'], avisLaisse: false
    });
    liste.push({
      id: 2, code: '730164', email: email, panierId: 2, commerceId: 2,
      commerce: 'Pâtisserie Yasmine', titre: 'Makroudh et gâteaux du jour', photo: 'makroudh_01',
      adresse: '5, avenue Hédi Nouira, El Menzah 6', lat: 36.8402, lng: 10.1667,
      quantite: 1, prix: 5, ancien: 12, creneau: '20 h – 21 h', limite: '19 h 30',
      date: '10/11/2026', statut: 'non_retire', ingredients: ['dattes', 'semoule', 'miel'], avisLaisse: false
    });
    liste.push({
      id: 3, code: '215873', email: email, panierId: 7, commerceId: 7,
      commerce: 'Les Vergers du Bardo', titre: 'Oranges maltaises et fruits de saison', photo: 'orange_01',
      adresse: '22, avenue Habib Bourguiba, Le Bardo', lat: 36.8094, lng: 10.1342,
      quantite: 1, prix: 7.5, ancien: 18, creneau: '18 h – 19 h 30', limite: '17 h 30',
      date: '12/11/2026', statut: 'retire', ingredients: ['oranges', 'citrons', 'grenades'], avisLaisse: true
    });
    this.enregistrer(liste);
  }

  // ----- Côté commerçant -----

  // Les réservations reçues par un commerce (par son nom)
  getDuCommerce(commerce: string): Reservation[] {
    let liste: Reservation[] = [];
    for (let r of this.getToutes()) {
      if (r.commerce === commerce) {
        liste.push(r);
      }
    }
    liste.sort((a, b) => b.id - a.id);
    return liste;
  }

  // Le commerçant tape le code du client : on cherche une réservation en cours
  // Renvoie la réservation validée, ou null si le code n'est pas bon
  validerCode(commerce: string, code: string): Reservation | null {
    const liste = this.getToutes();
    let trouvee: Reservation | null = null;
    for (let r of liste) {
      if (r.commerce === commerce && r.code === code && r.statut === 'en_cours') {
        r.statut = 'retire';
        trouvee = r;
      }
    }
    this.enregistrer(liste);
    return trouvee;
  }

  marquerNonRetire(id: number): void {
    const liste = this.getToutes();
    for (let r of liste) {
      if (r.id === id) {
        r.statut = 'non_retire';
      }
    }
    this.enregistrer(liste);
  }

  // Démo : des réservations de clients pour la boulangerie de test
  ajouterReservationsCommerceDemo(commerce: string): void {
    if (this.getDuCommerce(commerce).length > 0) {
      return;
    }
    const aujourdhui = new Date().toLocaleDateString('fr-FR');
    const clients = ['yassine.k@demo.tn', 'meriem.h@demo.tn', 'omar.b@demo.tn'];
    const codes = ['316507', '904218', '557031'];
    const liste = this.getToutes();
    for (let i = 0; i < clients.length; i++) {
      liste.push({
        id: 100 + i, code: codes[i], email: clients[i], panierId: 1, commerceId: 1,
        commerce: commerce, titre: 'Pain et viennoiseries', photo: 'baguette_01',
        adresse: '12, rue de Marseille, Lafayette', lat: 36.8172, lng: 10.1781,
        quantite: i === 1 ? 2 : 1, prix: 6.5, ancien: 15, creneau: '19 h – 20 h', limite: '18 h 30',
        date: aujourdhui, statut: 'en_cours', ingredients: ['pain', 'croissants'], avisLaisse: false
      });
    }
    this.enregistrer(liste);
  }

  // Code au hasard entre 100000 et 999999
  private nouveauCode(): string {
    return String(Math.floor(100000 + Math.random() * 900000));
  }

  private enregistrer(liste: Reservation[]): void {
    try {
      localStorage.setItem('reservations', JSON.stringify(liste));
    } catch (e) {
      console.warn(e);
    }
  }
}
