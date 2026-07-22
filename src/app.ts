// src/app.ts
import express from 'express';
import 'reflect-metadata';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { MikroORM, RequestContext } from '@mikro-orm/core';
import config from './shared/db/mikro-orm.config.js';
import { fileURLToPath } from 'url';
import path from 'path';

// Este es el enrutador global de la app 
import { appRouter } from './routes/index.routes.js'; 
import { usuarioRouter } from './routes/Usuario.routes.js';

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function bootstrap() {
  try {
    // Inicialización de MikroORM con Postgres
    const orm = await MikroORM.init(config);
    app.locals.em = orm.em;

    // En desarrollo local, actualizar el esquema automáticamente si hay cambios menores
    if (process.env.NODE_ENV !== 'production') {
      await orm.schema.update();
    }
    console.log('Se ha realizado la conexión a la bdd de manera exitosa (Docker/Postgres)');

    // Configuración de CORS adaptada al puerto por defecto de Next.js (3000)
    app.use(cors({
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization']
    }));

    app.use(express.json());
    app.use(cookieParser());
    
    // Servidor de estáticos por si llego a guardar PDFs locales provisionalmente
    app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

    // Este MIDDLEWARE crea el contexto de MikroORM para cada petición HTTP entrante
    app.use((req, res, next) => {
      RequestContext.create(orm.em, next);
    });

    // Enrutador principal de la API de seguimiento
    app.use('/api', appRouter);
    app.use('/api/usuarios', usuarioRouter);

    // Manejo de rutas no encontradas
    app.use((_, res) => {
      res.status(404).json({ message: 'Recurso no encontrado' });
    });

    // Levantamos la API en el puerto 4000 para no chocar con el puerto 3000 de Next.js
    const PORT = process.env.PORT || 4000;
    app.listen(PORT, () => {
      console.log(`API de seguimiento corriendo en: http://localhost:${PORT}/`);
    });

  } catch (error) {
    console.error('Error crítico al iniciar la app:', error);
    process.exit(1);
  }
}

bootstrap();
export { app };