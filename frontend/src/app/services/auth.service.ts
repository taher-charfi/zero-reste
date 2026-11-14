import { Injectable } from '@angular/core';
import { Utilisateur, Role, Statut } from '../models/utilisateur';

// Un compte enregistré (démo) avec son mot de passe
interface Compte {
  utilisateur: Utilisateur;
  motDePasse: string;
}

// ATTENTION : version de démonstration, sans backend.
// Les comptes sont gardés dans le navigateur (localStorage) et les mots de passe
// ne sont pas protégés. Le vrai backend (Express + JWT) remplacera ce service.
@Injectable({ providedIn: 'root' })
export class AuthService {
  utilisateur: Utilisateur | null = null;

  // Comptes de démonstration, un par rôle (mot de passe : demo1234)
  comptesDemo: Compte[] = [
    {
      motDePasse: 'demo1234',
      utilisateur: { prenom: 'Sana', nom: 'Ben Ali', email: 'client@demo.tn', telephone: '22 123 456', role: 'client', statut: 'actif' }
    },
    {
      motDePasse: 'demo1234',
      utilisateur: { prenom: 'Mourad', nom: 'Trabelsi', email: 'commercant@demo.tn', telephone: '98 765 432', role: 'commercant', statut: 'actif', structure: 'Boulangerie Le Bon Pain' }
    },
    {
      motDePasse: 'demo1234',
      utilisateur: { prenom: 'Leila', nom: 'Gharbi', email: 'association@demo.tn', telephone: '55 111 222', role: 'association', statut: 'actif', structure: 'Association Ksar El Khir' }
    },
    {
      motDePasse: 'demo1234',
      utilisateur: { prenom: 'Admin', nom: 'Zéro Reste', email: 'admin@demo.tn', telephone: '', role: 'admin', statut: 'actif' }
    }
  ];

  constructor() {
    // Si quelqu'un était connecté, on le reprend
    const texte = this.lire('utilisateurConnecte');
    if (texte) {
      this.utilisateur = JSON.parse(texte);
    }
  }

  estConnecte(): boolean {
    return this.utilisateur !== null;
  }

  // Renvoie un message d'erreur, ou '' si tout va bien
  connexion(email: string, motDePasse: string): string {
    const tous = this.comptesDemo.concat(this.comptesInscrits());
    for (let c of tous) {
      if (c.utilisateur.email.toLowerCase() === email.trim().toLowerCase()) {
        if (c.motDePasse !== motDePasse) {
          return 'Mot de passe incorrect.';
        }
        this.connecter(c.utilisateur);
        return '';
      }
    }
    return 'Aucun compte avec cette adresse e-mail.';
  }

  connexionDemo(role: Role): void {
    for (let c of this.comptesDemo) {
      if (c.utilisateur.role === role) {
        this.connecter(c.utilisateur);
      }
    }
  }

  // Renvoie un message d'erreur, ou '' si tout va bien
  inscription(u: Utilisateur, motDePasse: string): string {
    const tous = this.comptesDemo.concat(this.comptesInscrits());
    for (let c of tous) {
      if (c.utilisateur.email.toLowerCase() === u.email.toLowerCase()) {
        return 'Un compte existe déjà avec cette adresse e-mail.';
      }
    }

    // Les commerçants et associations doivent être validés par l'admin
    if (u.role === 'client') {
      u.statut = 'actif';
    } else {
      u.statut = 'en_attente';
    }

    const liste = this.comptesInscrits();
    liste.push({ utilisateur: u, motDePasse: motDePasse });
    this.ecrire('comptesInscrits', JSON.stringify(liste));
    this.connecter(u);
    return '';
  }

  emailExiste(email: string): boolean {
    const tous = this.comptesDemo.concat(this.comptesInscrits());
    for (let c of tous) {
      if (c.utilisateur.email.toLowerCase() === email.trim().toLowerCase()) {
        return true;
      }
    }
    return false;
  }

  deconnexion(): void {
    this.utilisateur = null;
    try {
      localStorage.removeItem('utilisateurConnecte');
    } catch (e) {
      console.warn(e);
    }
  }

  // Démo seulement : simule la décision de l'admin sur le compte connecté
  changerStatut(statut: Statut, motif: string): void {
    if (this.utilisateur === null) {
      return;
    }
    this.utilisateur.statut = statut;
    this.utilisateur.motifRefus = motif;
    this.ecrire('utilisateurConnecte', JSON.stringify(this.utilisateur));

    // On met aussi à jour le compte enregistré
    const liste = this.comptesInscrits();
    for (let c of liste) {
      if (c.utilisateur.email === this.utilisateur.email) {
        c.utilisateur.statut = statut;
        c.utilisateur.motifRefus = motif;
      }
    }
    this.ecrire('comptesInscrits', JSON.stringify(liste));
  }

  nomDuRole(role: Role): string {
    if (role === 'client') return 'Client';
    if (role === 'commercant') return 'Commerçant';
    if (role === 'association') return 'Association';
    return 'Administrateur';
  }

  // ----- Outils -----

  private connecter(u: Utilisateur): void {
    this.utilisateur = u;
    this.ecrire('utilisateurConnecte', JSON.stringify(u));
  }

  private comptesInscrits(): Compte[] {
    const texte = this.lire('comptesInscrits');
    if (texte) {
      return JSON.parse(texte);
    }
    return [];
  }

  private lire(cle: string): string | null {
    try {
      return localStorage.getItem(cle);
    } catch (e) {
      return null;
    }
  }

  private ecrire(cle: string, valeur: string): void {
    try {
      localStorage.setItem(cle, valeur);
    } catch (e) {
      console.warn(e);
    }
  }
}
