// src/routes/index.routes.ts
import { Router } from 'express';
import { usuarioRouter } from './Usuario.routes.js';
import { proyectoRouter } from './Proyecto.routes.js';
import { informeRouter } from './Informe.routes.js';
import { multimediaRouter } from './Multimedia.routes.js';
// Aquí irás importando proyectoRouter, informeRouter, etc.

export const appRouter = Router();

// Vinculamos el sub-enrutador de usuarios al prefijo /usuarios
appRouter.use('/usuarios', usuarioRouter);
// Vinculamos el sub-enrutador de proyectos al prefijo /proyectos
appRouter.use('/proyectos', proyectoRouter);
// Vinculamos el sub-enrutador de informes al prefijo /informes
appRouter.use('/informes', informeRouter);
// Vinculamos el sub-enrutador de multimedia al prefijo /multimedia
appRouter.use('/multimedia', multimediaRouter);