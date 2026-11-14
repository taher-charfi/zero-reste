// Les 4 rôles possibles (un visiteur n'a pas de compte)
export type Role = 'client' | 'commercant' | 'association' | 'admin';

// État d'un compte professionnel (commerçant ou association)
export type Statut = 'actif' | 'en_attente' | 'refuse';

export interface Utilisateur {
  id?: number;
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  role: Role;
  statut: Statut;
  structure?: string;       // nom du commerce ou de l'association
  adresse?: string;
  numeroOfficiel?: string;  // registre de commerce ou numéro d'association
  motifRefus?: string;
  commerceId?: number;       // pour un commerçant : son commerce
  bloqueJusquau?: string | null;  // date de fin de blocage (client)
}
