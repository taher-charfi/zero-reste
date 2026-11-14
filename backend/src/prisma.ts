import { PrismaClient } from '@prisma/client';

// Une seule connexion à la base pour toute l'application
export const prisma = new PrismaClient();
