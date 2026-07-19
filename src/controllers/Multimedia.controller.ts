// src/controllers/Multimedia.controller.ts
import type { NextFunction, Request, Response } from 'express';
import { RequestContext } from '@mikro-orm/core';
import { Multimedia } from '../entities/Multimedia.js';
import { Informe } from '../entities/Informe.js';

export const sanitizeMultimediaInput = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  req.body.sanitizedInput = {
    url: req.body.url, // URL directa de Cloudinary o YouTube
    tipo: req.body.tipo, // 'imagen' | 'video'
    informe: req.body.informe ? Number(req.body.informe) : undefined,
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
    const multimedia = await em.find(Multimedia, {}, { populate: ['informes' as any] });
    res.status(200).json({ data: multimedia });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    res.status(500).json({ message: errorMessage });
  }
};

export const getMultimediaById = async (req: Request, res: Response) => {
  try {
    const em = RequestContext.getEntityManager()!;
    const id = Number.parseInt(req.params.id as string);
    const archivo = await em.findOne(Multimedia, { id });

    if (!archivo) {
      return res.status(404).json({ message: 'Elemento multimedia no encontrado' });
    }

    return res.status(200).json({ data: archivo });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    return res.status(500).json({ message: errorMessage });
  }
};

export const add = async (req: Request, res: Response) => {
  try {
    const em = RequestContext.getEntityManager()!;
    const input = req.body.sanitizedInput;

    if (!input.url || !input.tipo || !input.informe) {
      return res.status(400).json({ message: 'URL, tipo e informe_id son obligatorios.' });
    }

    if (input.tipo !== 'imagen' && input.tipo !== 'video') {
      return res.status(400).json({ message: "El campo tipo debe ser obligatoriamente 'imagen' o 'video'." });
    }

    const informeAsociado = await em.findOne(Informe, { id: input.informe });
    if (!informeAsociado) {
      return res.status(404).json({ message: 'El informe de avance especificado no existe.' });
    }

    const nuevoRecurso = em.create(Multimedia, input);
    await em.persist(nuevoRecurso).flush();

    res.status(201).json({ message: 'Enlace multimedia guardado con éxito', data: nuevoRecurso });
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

    const recursoToUpdate = await em.findOne(Multimedia, { id });
    if (!recursoToUpdate) {
      return res.status(404).json({ message: 'Recurso multimedia no encontrado' });
    }

    if (input.tipo && input.tipo !== 'imagen' && input.tipo !== 'video') {
      return res.status(400).json({ message: "El campo tipo debe ser 'imagen' o 'video'." });
    }

    if (input.informe) {
      const informeAsociado = await em.findOne(Informe, { id: input.informe });
      if (!informeAsociado) {
        return res.status(404).json({ message: 'El informe especificado no existe.' });
      }
    }

    em.assign(recursoToUpdate, input);
    await em.flush();

    res.status(200).json({ message: 'Recurso multimedia actualizado', data: recursoToUpdate });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    res.status(500).json({ message: errorMessage });
  }
};

export const remove = async (req: Request, res: Response) => {
  try {
    const em = RequestContext.getEntityManager()!;
    const id = Number.parseInt(req.params.id as string);

    const recurso = await em.findOne(Multimedia, { id });
    if (!recurso) {
      return res.status(404).json({ message: 'Recurso multimedia no encontrado' });
    }

    await em.remove(recurso).flush();
    res.status(200).json({ message: 'Enlace de referencia multimedia eliminado' });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    res.status(500).json({ message: errorMessage });
  }
};