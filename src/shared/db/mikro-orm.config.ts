// src/shared/db/mikro-orm.config.ts
import { defineConfig } from '@mikro-orm/postgresql';
import dotenv from 'dotenv';


dotenv.config({ path: '../../../.env' });

export default defineConfig({
  dbName: process.env.DB_NAME || 'novara_seguimiento',
  user: process.env.DB_USER || 'novara_user',
  password: process.env.DB_PASSWORD || 'novara_secure_password',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  

  entities: ['./dist/**/*.entities/*.js'],
  entitiesTs: ['./src/**/*.entities/*.ts'],
  
  migrations: {
    path: '../../migrations',
  },
});