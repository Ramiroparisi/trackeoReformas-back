// src/shared/express.d.ts
import * as express from 'express';

declare global {
  namespace Express {
    interface Request {
      body: {
        sanitizedInput?: {
          nombre?: string;
          apellido?: string;
          dni?: string;
          mailCuenta?: string;
          mailPersonal?: string;
          cuit?: string;
          contrasena?: string;
          telefono?: string;
          direccion?: string;
          [key: string]: any; // Permite flexibilidad para los inputs de otras entidades
        };
        [key: string]: any;
      };
    }
  }
}