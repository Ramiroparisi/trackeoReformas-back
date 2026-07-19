import { Router } from 'express';
import { findAll, getMultimediaById, add, update,remove, sanitizeMultimediaInput,  } from '../controllers/Multimedia.controller.js';
import { checkAuth } from '../shared/middleware/auth.middleware.js';

export const multimediaRouter = Router();

multimediaRouter.get('/', checkAuth, findAll);
multimediaRouter.get('/:id', checkAuth, getMultimediaById);
multimediaRouter.post('/', sanitizeMultimediaInput, checkAuth, add);
multimediaRouter.put('/:id', sanitizeMultimediaInput, checkAuth, update);
multimediaRouter.delete('/:id', checkAuth, remove);