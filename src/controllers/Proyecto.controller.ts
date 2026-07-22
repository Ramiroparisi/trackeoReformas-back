// src/controllers/Proyecto.controller.ts
import type { NextFunction, Request, Response } from 'express';
import { RequestContext } from '@mikro-orm/core';
import { Proyecto } from '../entities/Proyecto.js';
import { Usuario } from '../entities/Usuario.js';

export const sanitizeProyectoInput = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  req.body.sanitizedInput = {
    tipoProyecto: req.body.tipoProyecto,
    presupuesto: req.body.presupuesto ? Number(req.body.presupuesto) : undefined,
    anadidoPresupuesto: req.body.anadidoPresupuesto,
    direccion: req.body.direccion,
    ciudad: req.body.ciudad,
    pais: req.body.pais,
    estado: req.body.estado,
    observaciones: req.body.observaciones,
    fechaInicio: req.body.fechaInicio ? new Date(req.body.fechaInicio) : undefined,
    fechaFin: req.body.fechaFin ? new Date(req.body.fechaFin) : undefined,
    fechaFinEstimada: req.body.fechaFinEstimada ? new Date(req.body.fechaFinEstimada) : undefined,
    porcentajeActual: req.body.porcentajeActual ? Number(req.body.porcentajeActual) : undefined,
    usuario: req.body.usuario ? Number(req.body.usuario) : undefined, // ID del clientevinculado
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
    const proyectos = await em.find(Proyecto, {}, { populate: ['usuario', 'informes'] });
    res.status(200).json({ data: proyectos });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    res.status(500).json({ message: errorMessage });
  }
};

export const getProyectoById = async (req: Request, res: Response) => {
  try {
    const em = RequestContext.getEntityManager()!;
    const id = Number.parseInt(req.params.id as string);
    const proyecto = await em.findOne(Proyecto, { id }, { populate: ['usuario', 'informes'] });

    if (!proyecto) {
      return res.status(404).json({ message: 'Proyecto no encontrado' });
    }

    return res.status(200).json({ data: proyecto });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    return res.status(500).json({ message: errorMessage });
  }
};

export const add = async (req: Request, res: Response) => {
  try {
    const em = RequestContext.getEntityManager()!;
    const input = req.body.sanitizedInput;

    // ◄ Quitamos !input.presupuesto de la validación obligatoria
    if (!input.tipoProyecto || !input.direccion || !input.fechaInicio || !input.fechaFinEstimada || !input.usuario) {
      return res.status(400).json({ message: 'Faltan campos obligatorios para el proyecto.' });
    }

    // Verificar que el usuario/cliente realmente exista
    const cliente = await em.findOne(Usuario, { id: input.usuario });
    if (!cliente) {
      return res.status(404).json({ message: 'El cliente especificado no existe.' });
    }

    const nuevoProyecto = em.create(Proyecto, input);
    await em.persist(nuevoProyecto).flush();

    res.status(201).json({ message: 'Proyecto creado exitosamente', data: nuevoProyecto });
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

    const proyectoToUpdate = await em.findOne(Proyecto, { id });
    if (!proyectoToUpdate) {
      return res.status(404).json({ message: 'Proyecto no encontrado' });
    }

    if (input.usuario) {
      const cliente = await em.findOne(Usuario, { id: input.usuario });
      if (!cliente) {
        return res.status(404).json({ message: 'El cliente especificado no existe.' });
      }
    }

    em.assign(proyectoToUpdate, input);
    await em.flush();

    res.status(200).json({ message: 'Proyecto actualizado exitosamente', data: proyectoToUpdate });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    res.status(500).json({ message: errorMessage });
  }
};

export const remove = async (req: Request, res: Response) => {
  try {
    const em = RequestContext.getEntityManager()!;
    const id = Number.parseInt(req.params.id as string);
    
    const proyecto = await em.findOne(Proyecto, { id }, { populate: ['informes'] });
    if (!proyecto) {
      return res.status(404).json({ message: 'Proyecto no encontrado' });
    }

    // Eliminación en cascada segura de los informes asociados a esta obra
    await em.remove(proyecto).flush();
    res.status(200).json({ message: 'Proyecto e informes asociados eliminados con éxito' });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    res.status(500).json({ message: errorMessage });
  }
};