import { Router } from 'express';
import { login, logout, verifyToken } from './auth.controller.js';
import { checkAuth } from '..//shared/middleware/auth.middleware.js';
/* 
import { RequestContext } from '@mikro-orm/core';
import { Usuario, TipoUsuario } from '../entities/Usuario.js';
import { hashPassword } from '../shared/utils/password.utils.js';
*/
export const authRouter = Router();

authRouter.post('/login', login);
authRouter.post('/logout', logout);
authRouter.get('/verify-token', checkAuth, verifyToken);

/*
authRouter.post('/seed-admin', async (req, res) => {
  try {
    const em = RequestContext.getEntityManager()!;
    
    // Verificamos si ya existe el admin
    const adminExiste = await em.findOne(Usuario, { tipo: TipoUsuario.ADMIN });
    if (adminExiste) {
      return res.status(400).json({ message: 'El administrador ya existe en la base de datos.' });
    }

    // Encriptamos la contraseña
    const contrasenaEncriptada = await hashPassword('AdminNovara2026!');

    // Creamos el admin esquivando la validación estricta de tipos con 'as any'
    const admin = em.create(Usuario, {
      nombre: 'Ramiro',
      apellido: 'Parisi',
      dni: '12345678',
      cuit: '20123456789',
      mailCuenta: 'admin@novara.com',
      mailPersonal: 'ramiro@novara.com',
      contrasena: contrasenaEncriptada,
      telefono: '3410000000',
      direccion: 'Rosario, Santa Fe',
      tipo: TipoUsuario.ADMIN,
    } as any);

    em.persist(admin);
    await em.flush();

    return res.status(201).json({ message: '¡Usuario Administrador creado con éxito desde Postman!' });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
}); */