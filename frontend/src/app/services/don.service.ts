import { Injectable } from '@angular/core';
import { Don } from '../models/don';

// ATTENTION : version de démonstration, sans backend.
// Les dons sont gardés dans le navigateur (localStorage).
@Injectable({ providedIn: 'root' })
export class DonService {

  getTous(): Don[] {
    this.ajouterDonsDemo();
    try {
      const texte = localStorage.getItem('dons');
      if (texte) {
        return JSON.parse(texte);
      }
    } catch (e) {
      console.warn(e);
    }
    return [];
  }

  // Les dons d'un commerce
  getDuCommerce(commerce: string): Don[] {
    return this.getTous().filter((d) => d.commerce === commerce);
  }

  // Les dons réservés par une association
  getDeAssociation(association: string): Don[] {
    return this.getTous().filter((d) => d.association === association);
  }

  getDisponibles(): Don[] {
    return this.getTous().filter((d) => d.statut === 'disponible');
  }

  // Le commerçant donne ses invendus
  creerDon(commerce: string, quartier: string, adresse: string, description: string, nbPaniers: number): void {
    const liste = this.getTous();
    liste.push({
      id: Date.now(),
      commerce: commerce,
      quartier: quartier,
      adresse: adresse,
      description: description,
      nbPaniers: nbPaniers,
      kg: nbPaniers * 1.5,
      collecte: '20 h 30 – 21 h 30',
      date: new Date().toLocaleDateString('fr-FR'),
      statut: 'disponible',
      association: '',
      code: ''
    });
    this.enregistrer(liste);
  }

  // L'association réserve la collecte : elle reçoit un code
  reserver(id: number, association: string): void {
    const liste = this.getTous();
    for (let d of liste) {
      if (d.id === id && d.statut === 'disponible') {
        d.statut = 'reserve';
        d.association = association;
        d.code = String(Math.floor(1000 + Math.random() * 9000));
      }
    }
    this.enregistrer(liste);
  }

  // L'association renonce : le don redevient disponible
  liberer(id: number): void {
    const liste = this.getTous();
    for (let d of liste) {
      if (d.id === id) {
        d.statut = 'disponible';
        d.association = '';
        d.code = '';
      }
    }
    this.enregistrer(liste);
  }

  // Le commerçant confirme que l'association est passée
  marquerCollecte(id: number): void {
    const liste = this.getTous();
    for (let d of liste) {
      if (d.id === id) {
        d.statut = 'collecte';
      }
    }
    this.enregistrer(liste);
  }

  // Démo : quelques dons pour que la page association ne soit pas vide
  private ajouterDonsDemo(): void {
    try {
      if (localStorage.getItem('dons')) {
        return;
      }
    } catch (e) {
      return;
    }
    const aujourdhui = new Date().toLocaleDateString('fr-FR');
    const liste: Don[] = [
      { id: 1, commerce: 'Le Fournil de La Marsa', quartier: 'La Marsa', adresse: '3, rue Tahar Sfar, La Marsa', description: 'Pains, baguettes et tabouna', nbPaniers: 5, kg: 7.5, collecte: '20 h 30 – 21 h 30', date: aujourdhui, statut: 'disponible', association: '', code: '' },
      { id: 2, commerce: 'Primeur du Coin', quartier: 'Bab Saadoun', adresse: '8, rue Bab Saadoun, Tunis', description: 'Tomates, poivrons, oignons', nbPaniers: 4, kg: 6, collecte: '20 h – 21 h', date: aujourdhui, statut: 'disponible', association: '', code: '' },
      { id: 3, commerce: 'Pâtisserie Yasmine', quartier: 'El Menzah 6', adresse: '5, avenue Hédi Nouira, El Menzah 6', description: 'Makroudh et gâteaux du jour', nbPaniers: 2, kg: 3, collecte: '21 h – 21 h 30', date: aujourdhui, statut: 'disponible', association: '', code: '' },
      { id: 4, commerce: 'Épicerie Bab Bhar', quartier: 'Bab Bhar', adresse: 'Rue de Rome, Bab Bhar', description: 'Pâtes, conserves, épices', nbPaniers: 3, kg: 4.5, collecte: '20 h – 20 h 45', date: aujourdhui, statut: 'disponible', association: '', code: '' },
      { id: 5, commerce: 'Boulangerie Le Bon Pain', quartier: 'Lafayette', adresse: '12, rue de Marseille, Lafayette', description: 'Pain et viennoiseries', nbPaniers: 3, kg: 4.5, collecte: '20 h 30 – 21 h', date: '12/11/2026', statut: 'collecte', association: 'Association Ksar El Khir', code: '4821' },
      { id: 6, commerce: 'Les Vergers du Bardo', quartier: 'Le Bardo', adresse: '22, avenue Habib Bourguiba, Le Bardo', description: 'Oranges et fruits de saison', nbPaniers: 6, kg: 9, collecte: '19 h 30 – 20 h 30', date: '10/11/2026', statut: 'collecte', association: 'Association Ksar El Khir', code: '1307' }
    ];
    this.enregistrer(liste);
  }

  private enregistrer(liste: Don[]): void {
    try {
      localStorage.setItem('dons', JSON.stringify(liste));
    } catch (e) {
      console.warn(e);
    }
  }
}
