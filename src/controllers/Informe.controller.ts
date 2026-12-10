// src/controllers/Informe.controller.ts
import type { NextFunction, Request, Response } from 'express';
import { RequestContext } from '@mikro-orm/core';
import { Informe } from '../entities/Informe.js';
import { Proyecto } from '../entities/Proyecto.js';
import type { AuthRequest } from '../shared/middleware/auth.middleware.js';

export const sanitizeInformeInput = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  req.body.sanitizedInput = {
    fechaInicio: req.body.fechaInicio ? new Date(req.body.fechaInicio) : undefined,
    fechaFin: req.body.fechaFin ? new Date(req.body.fechaFin) : undefined,
    arreglos: req.body.arreglos,
    pdf: req.body.pdf, // URL de guardado en la nube
    proyecto: req.body.proyecto ? Number(req.body.proyecto) : undefined,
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
    const informes = await em.find(Informe, {}, { populate: ['proyecto', 'multimedia'] });
    res.status(200).json({ data: informes });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    res.status(500).json({ message: errorMessage });
  }
};

export const getInformeById = async (req: Request, res: Response) => {
  try {
    const em = RequestContext.getEntityManager()!;
    const id = Number.parseInt(req.params.id as string);
    const informe = await em.findOne(Informe, { id }, { populate: ['proyecto', 'multimedia'] });

    if (!informe) {
      return res.status(404).json({ message: 'Informe no encontrado' });
    }

    return res.status(200).json({ data: informe });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    return res.status(500).json({ message: errorMessage });
  }
};

export const add = async (req: AuthRequest, res: Response) => {
  try {
    const em = RequestContext.getEntityManager()!;
    const input = req.body.sanitizedInput;

    if (!input.fechaInicio || !input.fechaFin || !input.arreglos || !input.proyecto) {
      return res.status(400).json({ message: 'Campos requeridos insuficientes para estructurar el informe.' });
    }

    const obra = await em.findOne(Proyecto, { id: input.proyecto });
    if (!obra) {
      return res.status(404).json({ message: 'La obra vinculada no existe.' });
    }

    // El autor sale del token, nunca del body
    const nuevoInforme = em.create(Informe, { ...input, usuario: req.usuario!.id });
    await em.persist(nuevoInforme).flush();

    res.status(201).json({ message: 'Informe añadido correctamente', data: nuevoInforme });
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

    const informeToUpdate = await em.findOne(Informe, { id });
    if (!informeToUpdate) {
      return res.status(404).json({ message: 'Informe no encontrado' });
    }

    if (input.proyecto) {
      const obra = await em.findOne(Proyecto, { id: input.proyecto });
      if (!obra) {
        return res.status(404).json({ message: 'La obra vinculada no existe.' });
      }
    }

    em.assign(informeToUpdate, input);
    await em.flush();

    res.status(200).json({ message: 'Informe modificado con éxito', data: informeToUpdate });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    res.status(500).json({ message: errorMessage });
  }
};

export const remove = async (req: Request, res: Response) => {
  try {
    const em = RequestContext.getEntityManager()!;
    const id = Number.parseInt(req.params.id as string);

    const informe = await em.findOne(Informe, { id });
    if (!informe) {
      return res.status(404).json({ message: 'Informe no encontrado' });
    }

    await em.remove(informe).flush();
    res.status(200).json({ message: 'Informe y galerías multimedia adjuntas eliminados' });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    res.status(500).json({ message: errorMessage });
  }
};