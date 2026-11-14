import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Utilisateur, Role, Statut } from '../models/utilisateur';

// Connexion avec le backend : le serveur garde un jeton dans un cookie httpOnly.
// On garde aussi une copie de l'utilisateur dans le navigateur pour savoir tout de suite
// (au chargement d'une page) si quelqu'un est connecté. Le serveur reste la référence.
@Injectable({ providedIn: 'root' })
export class AuthService {
  utilisateur: Utilisateur | null = null;

  // E-mails des comptes de démonstration (mot de passe : demo1234)
  emailsDemo = {
    client: 'client@demo.tn',
    commercant: 'commercant@demo.tn',
    association: 'association@demo.tn',
    admin: 'admin@demo.tn'
  };

  constructor(private http: HttpClient) {
    const texte = this.lire();
    if (texte) {
      this.utilisateur = JSON.parse(texte);
    }
    this.actualiser();
  }

  // Demande au serveur qui est connecté (le cookie a pu expirer)
  actualiser(): void {
    this.http.get<Utilisateur>('/api/auth/moi').subscribe({
      next: (u) => this.garder(u),
      error: () => this.oublier()
    });
  }

  estConnecte(): boolean {
    return this.utilisateur !== null;
  }

  // Client bloqué 7 jours après 3 paniers non retirés
  estBloque(): boolean {
    const u = this.utilisateur;
    return u !== null && !!u.bloqueJusquau && new Date(u.bloqueJusquau) > new Date();
  }

  // tap() : on garde l'utilisateur dès que le serveur répond
  connexion(email: string, motDePasse: string): Observable<Utilisateur> {
    return this.http.post<Utilisateur>('/api/auth/connexion', { email: email, motDePasse: motDePasse })
      .pipe(tap((u) => this.garder(u)));
  }

  connexionDemo(role: Role): Observable<Utilisateur> {
    return this.connexion(this.emailsDemo[role], 'demo1234');
  }

  inscription(u: Utilisateur, motDePasse: string): Observable<Utilisateur> {
    const donnees: any = Object.assign({}, u);
    donnees.motDePasse = motDePasse;
    return this.http.post<Utilisateur>('/api/auth/inscription', donnees)
      .pipe(tap((nouveau) => this.garder(nouveau)));
  }

  deconnexion(): void {
    this.http.post('/api/auth/deconnexion', {}).subscribe();
    this.oublier();
  }

  // Un pro refusé renvoie sa demande
  renvoyerDemande(): Observable<Utilisateur> {
    return this.http.post<Utilisateur>('/api/auth/renvoyer-demande', {})
      .pipe(tap((u) => this.garder(u)));
  }

  // ----- Profil -----

  modifierProfil(prenom: string, nom: string, telephone: string, adresse: string): Observable<Utilisateur> {
    return this.http.patch<Utilisateur>('/api/moi', { prenom: prenom, nom: nom, telephone: telephone, adresse: adresse })
      .pipe(tap((u) => this.garder(u)));
  }

  changerMotDePasse(ancien: string, nouveau: string): Observable<any> {
    return this.http.put('/api/moi/mot-de-passe', { ancien: ancien, nouveau: nouveau });
  }

  supprimerCompte(): Observable<any> {
    return this.http.delete('/api/moi').pipe(tap(() => this.oublier()));
  }

  // ----- Pour l'administrateur -----

  getComptesPros(): Observable<Utilisateur[]> {
    return this.http.get<Utilisateur[]>('/api/admin/comptes');
  }

  valider(id: number): Observable<Utilisateur> {
    return this.http.post<Utilisateur>('/api/admin/comptes/' + id + '/validation', {});
  }

  refuser(id: number, motif: string): Observable<Utilisateur> {
    return this.http.post<Utilisateur>('/api/admin/comptes/' + id + '/refus', { motif: motif });
  }

  nomDuRole(role: Role): string {
    if (role === 'client') return 'Client';
    if (role === 'commercant') return 'Commerçant';
    if (role === 'association') return 'Association';
    return 'Administrateur';
  }

  // ----- Outils -----

  garder(u: Utilisateur): void {
    this.utilisateur = u;
    try {
      localStorage.setItem('utilisateurConnecte', JSON.stringify(u));
    } catch (e) {
      console.warn(e);
    }
  }

  private oublier(): void {
    this.utilisateur = null;
    try {
      localStorage.removeItem('utilisateurConnecte');
    } catch (e) {
      console.warn(e);
    }
  }

  private lire(): string | null {
    try {
      return localStorage.getItem('utilisateurConnecte');
    } catch (e) {
      return null;
    }
  }
}

// Message à afficher quand un appel à l'API échoue
export function messageErreur(e: any): string {
  if (e && e.error && e.error.erreur) {
    return e.error.erreur;
  }
  return "Le serveur ne répond pas. Vérifiez que le backend est lancé (npm start dans backend/).";
}

// Statut est réexporté pour les pages qui l'utilisaient avec ce service
export type { Statut };
