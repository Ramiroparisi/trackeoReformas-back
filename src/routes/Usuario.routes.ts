// src/routes/Usuario.routes.ts
import { Router } from 'express';
import { 
  findAll, 
  getUsuarioById, 
  add, 
  update, 
  remove, 
  sanitizeUsuarioInput, 
  crearCliente 
} from '../controllers/Usuario.controller.js';
import { checkAuth, checkAdmin } from '../shared/middleware/auth.middleware.js';

export const usuarioRouter = Router();


usuarioRouter.use(checkAuth);

usuarioRouter.post('/cliente', checkAdmin, crearCliente);

usuarioRouter.get('/', checkAdmin, findAll);
usuarioRouter.get('/:id', checkAdmin, getUsuarioById);
usuarioRouter.post('/', checkAdmin, sanitizeUsuarioInput, add);
usuarioRouter.put('/:id', checkAdmin, sanitizeUsuarioInput, update); 
usuarioRouter.delete('/:id', checkAdmin, remove);

// El cliente puede modificar sus propios datos, el Admin puede modificar cualquiera
usuarioRouter.put('/:id', sanitizeUsuarioInput, (req, res) => {
  const currentUser = (req as any).usuario; // Viene del checkAuth decodificado
  const { id } = req.params;

  if (currentUser.tipo !== 'admin' && currentUser.id !== Number(id)) {
    return res.status(403).json({ message: 'No tenés permisos para modificar los datos de otra cuenta.' });
  }
  
  return update(req, res);
});