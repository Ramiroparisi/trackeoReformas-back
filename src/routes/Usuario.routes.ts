import { Router } from 'express';
import { findAll, getUsuarioById, add, update,remove, sanitizeUsuarioInput,  } from '../controllers/Usuario.controller.js';
import { checkAuth } from '../shared/middleware/auth.middleware.js';

export const usuarioRouter = Router();

usuarioRouter.get('/', checkAuth, findAll);
usuarioRouter.get('/:id', checkAuth, getUsuarioById);
usuarioRouter.post('/', sanitizeUsuarioInput, checkAuth, add);
usuarioRouter.put('/:id', sanitizeUsuarioInput, checkAuth, update);
usuarioRouter.delete('/:id', checkAuth, remove);