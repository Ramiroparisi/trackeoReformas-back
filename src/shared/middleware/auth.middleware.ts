// src/shared/middleware/auth.middleware.ts
import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { TipoUsuario } from '../../entities/Usuario.js';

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