import { Entity, PrimaryKey, Property, ManyToOne } from '@mikro-orm/decorators/legacy';
import { BaseEntity } from '../shared/db/baseEntity.entity.js';
import { Informe } from './Informe.js';

@Entity()
export class Multimedia extends BaseEntity {

  @Property({ type: 'text' })
  url!: string; // Enlace de Cloudinary o YouTube

  @Property({ type: 'string' })
  tipo!: 'imagen' | 'video'; // Útil para discriminar renderizados dinámicos en Next.js

  // Cada registro multimedia pertenece estrictamente a una actualización o informe
  @ManyToOne(() => Informe)
  informe!: Informe;
}