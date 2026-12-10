// src/controllers/Usuario.controller.ts
import type { NextFunction, Request, Response } from 'express';
import { RequestContext } from '@mikro-orm/core';
import { TipoUsuario, Usuario } from '../entities/Usuario.js';
import { hashPassword } from '../shared/utils/password.utils.js';

export const sanitizeUsuarioInput = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  req.body.sanitizedInput = {
    nombre: req.body.nombre,
    apellido: req.body.apellido,
    dni: req.body.dni,
    mailCuenta: req.body.mailCuenta,
    mailPersonal: req.body.mailPersonal,
    cuit: req.body.cuit,
    contrasena: req.body.contrasena,
    telefono: req.body.telefono,
    direccion: req.body.direccion,
    tipo: req.body.tipo,
    puedeEliminarProyecto: req.body.puedeEliminarProyecto,
    puedeEliminarInforme: req.body.puedeEliminarInforme,
    puedeEditarProyecto: req.body.puedeEditarProyecto,
    puedeEditarInforme: req.body.puedeEditarInforme,
  };
  
  Object.keys(req.body.sanitizedInput).forEach((key) => {
    if (req.body.sanitizedInput[key] === undefined) {
      delete req.body.sanitizedInput[key];
    }
  });
  next();
};

export const findAll = async (req: Request, res: Response) => {
  try {
    const em = RequestContext.getEntityManager()!;
    const usuarios = await em.find(Usuario, {}, { populate: ['proyectos'] });
    res.status(200).json({ data: usuarios });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    res.status(500).json({ message: errorMessage });
  }
};

export const getUsuarioById = async (req: Request, res: Response) => {
  try {
    const em = RequestContext.getEntityManager()!;
    const id = Number.parseInt(req.params.id as string);
    const usuario = await em.findOne(Usuario, { id }, { populate: ['proyectos'] }); 
    
    if (!usuario) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }
    
    return res.status(200).json({ data: usuario });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    return res.status(500).json({ message: errorMessage });
  }
};

// Pone en false los 4 permisos del usuario
const quitarPermisos = (usuario: Usuario) => {
  usuario.puedeEliminarProyecto = false;
  usuario.puedeEliminarInforme = false;
  usuario.puedeEditarProyecto = false;
  usuario.puedeEditarInforme = false;
};

export const add = async (req: Request, res: Response) => {
  try {
    const em = RequestContext.getEntityManager()!;
    const input = req.body.sanitizedInput;

    // Validación adaptada con las propiedades obligatorias correctas
    if (!input.mailCuenta || !input.contrasena || !input.nombre || !input.dni || !input.cuit) {
      return res.status(400).json({ 
        message: 'El mail de la cuenta, contraseña, nombre, DNI y CUIT son obligatorios' 
      });
    }

    // Cambiado 'mail' por 'mailCuenta'
    const usuarioExistente = await em.findOne(Usuario, { mailCuenta: input.mailCuenta });
    if (usuarioExistente) {
      return res.status(400).json({ message: 'Ya existe un usuario con este correo de cuenta' });
    }

    const dniExistente = await em.findOne(Usuario, { dni: input.dni });
    if (dniExistente) {
      return res.status(400).json({ message: 'Ya existe un usuario con este DNI' });
    }

    // Agregamos la verificación para el CUIT único
    const cuitExistente = await em.findOne(Usuario, { cuit: input.cuit });
    if (cuitExistente) {
      return res.status(400).json({ message: 'Ya existe un usuario con este CUIT' });
    }

    const nuevoUsuario = em.create(Usuario, input);
    // Clientes y empleados arrancan sin permisos; al empleado se los habilita el admin con update
    if (nuevoUsuario.tipo !== TipoUsuario.ADMIN) {
      quitarPermisos(nuevoUsuario);
    }
    await em.persist(nuevoUsuario).flush();
    
    res.status(201).json({ message: 'Usuario creado', data: nuevoUsuario });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    res.status(500).json({ message: errorMessage });
  }
};

export const update = async (req: Request, res: Response) => {
  try {
    const em = RequestContext.getEntityManager()!;
    const id = Number.parseInt(req.params.id as string);
    const input = req.body.sanitizedInput;
    
    const usuarioToUpdate = await em.findOne(Usuario, { id });
    if (!usuarioToUpdate) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }    
    
    em.assign(usuarioToUpdate, input);
    // El cliente nunca tiene permisos; los del empleado los define el admin desde las checkboxes
    if (usuarioToUpdate.tipo === TipoUsuario.CLIENTE) {
      quitarPermisos(usuarioToUpdate);
    }
    await em.flush();
    
    res.status(200).json({ 
      message: 'Usuario actualizado exitosamente', 
      data: usuarioToUpdate 
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    res.status(500).json({ message: errorMessage });
  }
};

export const remove = async (req: Request, res: Response) => {
  try {
    const em = RequestContext.getEntityManager()!;
    const id = Number.parseInt(req.params.id as string);
    const usuario = await em.findOne(Usuario, { id }, { populate: ['proyectos'] });
    
    if (!usuario) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }
    
    const proyectos = usuario.proyectos.getItems();
    for (const proyecto of proyectos) {
      em.assign(proyecto, { usuario: null });
    }

    await em.remove(usuario).flush();
    res.status(200).json({ message: 'Usuario eliminado con éxito' }); 
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    res.status(500).json({ message: errorMessage });
  }
};

// src/controllers/Usuario.controller.ts
export const crearCliente = async (req: Request, res: Response) => {
  try {
    const em = RequestContext.getEntityManager()!;
    const { nombre, apellido, mailCuenta, contrasena, dni, telefono, cuit, mailPersonal } = req.body;

    // 1. Validar presencia de campos requeridos
    if (!nombre || !apellido || !mailCuenta || !contrasena) {
      return res.status(400).json({ 
        message: 'Nombre, apellido, mailCuenta y contrasena son obligatorios.' 
      });
    }

    // 2. Verificar duplicados
    const existeUsuario = await em.findOne(Usuario, { mailCuenta: mailCuenta.toLowerCase().trim() });
    if (existeUsuario) {
      return res.status(409).json({ 
        message: 'Ya existe un usuario registrado con ese correo.' 
      });
    }

    // 3. Encriptar contraseña segura
    const contrasenaHash = await hashPassword(contrasena);

    // 4. Instanciar usuario asignando tipo CLIENTE y fallbacks para campos requeridos

const nuevoCliente = em.create(Usuario, {
  nombre: nombre.trim(),
  apellido: apellido.trim(),
  mailCuenta: mailCuenta.toLowerCase().trim(),
  contrasena: contrasenaHash,
  tipo: TipoUsuario.CLIENTE,
  dni: dni?.trim() || null,
  mailPersonal: mailPersonal?.toLowerCase().trim() || mailCuenta.toLowerCase().trim(),
  cuit: cuit?.trim() || null,
  telefono: telefono?.trim() || null,
} as any);

    await em.persist(nuevoCliente).flush();

    return res.status(201).json({
      message: 'Cliente creado exitosamente',
      data: {
        id: nuevoCliente.id,
        nombre: nuevoCliente.nombre,
        apellido: nuevoCliente.apellido,
        mailCuenta: nuevoCliente.mailCuenta,
        tipo: nuevoCliente.tipo,
      },
    });

  } catch (error: any) {
    // ◄ ESTE LOG MOSTRARÁ LA CAUSA REAL EN LA TERMINAL DEL BACKEND
    console.error('ERROR AL CREAR CLIENTE EN BACKEND:', error);

    return res.status(500).json({ 
      message: error.message || 'Error interno al crear el cliente.',
    });
  }
};