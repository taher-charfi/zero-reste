import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import cookieParser from 'cookie-parser';

import { ErreurApi } from './outils';
import { routesPubliques } from './routes/public';
import { routesAuth } from './routes/auth';
import { routesReservations } from './routes/reservations';
import { routesCommercant } from './routes/commercant';
import { routesAdmin } from './routes/admin';
import { routesAssociation } from './routes/association';

const app = express();
app.use(express.json());
app.use(cookieParser());

// Toutes les routes commencent par /api
app.use('/api', routesPubliques);
app.use('/api', routesAuth);
app.use('/api', routesReservations);
app.use('/api', routesCommercant);
app.use('/api', routesAdmin);
app.use('/api', routesAssociation);

// Route inconnue
app.use('/api', (req: Request, res: Response) => {
  res.status(404).json({ erreur: 'Route inconnue.' });
});

// Toutes les erreurs arrivent ici : on renvoie { erreur: "..." }
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof ErreurApi) {
    res.status(err.code).json({ erreur: err.message });
    return;
  }
  console.error(err);
  res.status(500).json({ erreur: 'Erreur du serveur. Réessayez plus tard.' });
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  console.log('API Zéro Reste sur http://localhost:' + port + '/api');
});
