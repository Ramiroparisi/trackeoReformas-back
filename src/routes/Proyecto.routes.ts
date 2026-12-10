import { Router } from 'express';
import { findAll, getProyectoById, add, update,remove, sanitizeProyectoInput,  } from '../controllers/Proyecto.controller.js';
import { checkAuth, checkPermiso } from '../shared/middleware/auth.middleware.js';

export const proyectoRouter = Router();

proyectoRouter.get('/', checkAuth, findAll);
proyectoRouter.get('/:id', checkAuth, getProyectoById);
proyectoRouter.post('/', sanitizeProyectoInput, checkAuth, add);
proyectoRouter.put('/:id', sanitizeProyectoInput, checkAuth, update);
proyectoRouter.delete('/:id', checkAuth, checkPermiso('puedeEliminarProyecto'), remove);