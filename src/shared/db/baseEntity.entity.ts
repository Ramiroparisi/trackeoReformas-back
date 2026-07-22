// src/shared/db/baseEntity.entity.ts
import { Entity, PrimaryKey, Property } from '@mikro-orm/decorators/legacy';

@Entity({ abstract: true })
export abstract class BaseEntity {
  // Le indicamos explícitamente el tipo a MikroORM para solucionar el error de metadata
  @PrimaryKey({ type: 'integer' }) 
  id!: number;

  @Property({ type: 'datetime' })
  fechaCreacion = new Date();

  @Property({ type: 'datetime', onUpdate: () => new Date() })
  fechaActualizacion = new Date();
}