// src/shared/middleware/auth.middleware.ts
import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { RequestContext } from '@mikro-orm/core';
import { Usuario, TipoUsuario } from '../../entities/Usuario.js';
import type { PermisoUsuario } from '../../entities/Usuario.js';

// Extendemos la interfaz para que guarde el ID, datos y el TIPO de usuario
export interface AuthRequest extends Request {
  usuario?: { id: number; nombre: string; apellido: string; tipo: TipoUsuario };
}

export const checkAuth = (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ message: 'Acceso denegado. Se requiere iniciar sesión.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string);
    // Guardamos todo el payload decodificado en la request
    req.usuario = decoded as { id: number; nombre: string; apellido: string; tipo: TipoUsuario };
    next(); 
  } catch (error) {
    return res.status(401).json({ message: 'La sesión expiró o el token es inválido' });
  }
};

/**
 * Middleware para proteger rutas exclusivas de Administradores
 * ¡IMPORTANTE!: Siempre se debe colocar DESPUÉS de checkAuth en las rutas
 */
export const checkAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.usuario || req.usuario.tipo !== TipoUsuario.ADMIN) {
    return res.status(403).json({ 
      message: 'Acceso denegado. Se requieren permisos de administrador.' 
    });
  }
  next();
};

/**
 * Middleware que exige un permiso concreto. El admin pasa siempre;
 * un empleado pasa solo si tiene ese booleano en true; un cliente nunca.
 * Los permisos se leen de la BD en cada request (no del token), así que
 * otorgar o quitar uno tiene efecto inmediato.
 * ¡IMPORTANTE!: Siempre se debe colocar DESPUÉS de checkAuth en las rutas
 */
export const checkPermiso = (permiso: PermisoUsuario) =>
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.usuario) {
      return res.status(401).json({ message: 'Acceso denegado. Se requiere iniciar sesión.' });
    }
    if (req.usuario.tipo === TipoUsuario.ADMIN) {
      return next();
    }

    try {
      const em = RequestContext.getEntityManager()!;
      const usuario = await em.findOne(Usuario, { id: req.usuario.id });

      if (!usuario || !usuario.tienePermiso(permiso)) {
        return res.status(403).json({ message: 'No tenés permiso para realizar esta acción.' });
      }
      next();
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      res.status(500).json({ message: errorMessage });
    }
  };
