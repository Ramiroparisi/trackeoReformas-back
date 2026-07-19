import type { Request, Response } from 'express';
import { RequestContext } from '@mikro-orm/core';
import jwt from 'jsonwebtoken';
import { Usuario } from '../entities/Usuario.js';
import { comparePassword } from '../shared/utils/password.utils.js';
import type { AuthRequest } from '../shared/middleware/auth.middleware.js';

export const login = async (req: Request, res: Response) => {
  try {
    const em = RequestContext.getEntityManager()!;
    const { mailCuenta, contrasena } = req.body;

    const usuario = await em.findOne(Usuario, { mailCuenta });
    if (!usuario) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const passwordValida = await comparePassword(contrasena, usuario.contrasena);
    if (!passwordValida) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const token = jwt.sign(
      { id: usuario.id, nombre: usuario.nombre, apellido: usuario.apellido }, 
      process.env.JWT_SECRET!
    );
    
    const diez_a = 10 * 365 * 24 * 60 * 60 * 1000; 
    res.cookie('token', token, {
      httpOnly: true, 
      secure: true,
      sameSite: 'none', 
      maxAge: diez_a,
      path: '/',
    });

    res.status(200).json({ 
      message: 'Login exitoso', 
      usuario: { id: usuario.id, nombre: usuario.nombre, apellido: usuario.apellido } 
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const verifyToken = (req: AuthRequest, res: Response) => {
  return res.status(200).json({ 
    valid: true, 
    user: req.usuario 
  });
};

export const logout = (req: Request, res: Response) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    path: '/'
  });
  return res.status(200).json({ message: "Sesión cerrada" })};