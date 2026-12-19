// Un don : les invendus qu'un commerçant donne à une association
export interface Don {
  id: number;
  commerce: string;
  quartier: string;
  adresse: string;
  description: string;
  nbPaniers: number;
  kg: number;
  collecte: string;      // heure de collecte, ex. "20 h 30 – 21 h 30"
  date: string;
  statut: 'disponible' | 'reserve' | 'collecte';
  association: string;   // nom de l'association qui a réservé ('' sinon)
  code: string;          // 6 chiffres, vu seulement par l'association ('' sinon)
}
