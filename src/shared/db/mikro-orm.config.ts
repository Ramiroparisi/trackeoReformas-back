// src/shared/db/mikro-orm.config.ts
import { defineConfig } from '@mikro-orm/postgresql';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Importamos tus 4 entidades de forma explícita
import { Usuario } from '../../entities/Usuario.js';
import { Proyecto } from '../../entities/Proyecto.js';
import { Informe } from '../../entities/Informe.js';
import { Multimedia } from '../../entities/Multimedia.js';
import { SqlHighlighter } from '@mikro-orm/sql-highlighter';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../../../.env') });

export default defineConfig({
  dbName: process.env.DB_NAME || 'novara_seguimiento',
  user: process.env.DB_USER || 'novara_user',
  password: process.env.DB_PASSWORD || 'novara_secure_password',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  
  // Al pasarle la clase directamente en un array, MikroORM las descubre instantáneamente
  entities: [Usuario, Proyecto, Informe, Multimedia],
  
  migrations: {
    path: path.join(__dirname, '../../migrations'),
  },
  seeder: {
    path: path.join(__dirname, '../../seeders'), // Guarda los seeders en src/seeders
    defaultSeeder: 'InitialSeeder',
    glob: '!(*.d).{js,ts}',
  },
  highlighter: new SqlHighlighter(),
});