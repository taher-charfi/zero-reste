// en_cours = à retirer, retire = récupéré, non_retire = pas venu, annule = annulée
export type StatutReservation = 'en_cours' | 'retire' | 'non_retire' | 'annule';

export interface Reservation {
  id: number;
  code: string;            // code à 6 chiffres à montrer au commerçant
  email: string;           // le client qui a réservé
  client?: string;         // "Sana B." (vu par le commerçant)
  panierId: number;
  commerceId: number;
  commerce: string;
  titre: string;
  photo: string;
  adresse: string;
  lat: number;
  lng: number;
  quantite: number;
  prix: number;            // prix d'un panier
  ancien: number;
  creneau: string;
  limite: string;          // heure limite d'annulation
  date: string;            // ex. "14/11/2026"
  statut: StatutReservation;
  ingredients: string[];
  avisLaisse: boolean;
}
