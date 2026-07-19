import { Router } from 'express';

import { authRouter } from './auth/auth.routes.js';
import { usuarioRouter } from './routes/Usuario.routes.js';
import { proyectoRouter } from './routes/Proyecto.routes.js';
import { informeRouter } from './routes/Informe.routes.js';
import { multimediaRouter } from './routes/Multimedia.routes.js';

export const appRouter = Router();

appRouter.use('/auth', authRouter);

appRouter.use('/usuarios', usuarioRouter);
appRouter.use('/proyectos', proyectoRouter);
appRouter.use('/informes', informeRouter);
appRouter.use('/multimedia', multimediaRouter);