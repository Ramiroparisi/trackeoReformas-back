// src/controllers/Usuario.controller.ts
import type { NextFunction, Request, Response } from 'express';
import { RequestContext } from '@mikro-orm/core';
import { Usuario } from '../entities/Usuario.js';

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