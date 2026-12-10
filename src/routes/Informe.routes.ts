import { Router } from 'express';
import { findAll, getInformeById, add, update,remove, sanitizeInformeInput,  } from '../controllers/Informe.controller.js';
import { checkAuth, checkPermiso } from '../shared/middleware/auth.middleware.js';

export const informeRouter = Router();

informeRouter.get('/', checkAuth, findAll);
informeRouter.get('/:id', checkAuth, getInformeById);
informeRouter.post('/', sanitizeInformeInput, checkAuth, add);
informeRouter.put('/:id', sanitizeInformeInput, checkAuth, update);
informeRouter.delete('/:id', checkAuth, checkPermiso('puedeEliminarInforme'), remove);