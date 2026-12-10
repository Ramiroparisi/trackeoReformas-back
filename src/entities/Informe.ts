import {  Collection } from '@mikro-orm/core';
import {Entity, PrimaryKey, Property, ManyToOne, OneToMany} from '@mikro-orm/decorators/legacy';
import { BaseEntity } from '../shared/db/baseEntity.entity.js';
import { Proyecto } from './Proyecto.js';
import { Multimedia } from './Multimedia.js';
import { Usuario } from './Usuario.js';

@Entity()
export class Informe extends BaseEntity {

  @Property({ type: 'date' })
  fechaInicio!: Date;

  @Property({ type: 'date' })
  fechaFin!: Date;

  @Property({ type: 'text' })
  arreglos!: string;

  @Property({ type: 'string', nullable: true })
  pdf?: string; // Ruta de guardado para la documentación o el remito en PDF

  // El informe está atado a un único proyecto de reforma
  @ManyToOne(() => Proyecto)
  proyecto!: Proyecto;

  // U_I: admin/empleado que registró el informe
  @ManyToOne(() => Usuario)
  usuario!: Usuario;

  // Relación 1:N -> Un informe tiene adjuntos n elementos multimedia externos
  @OneToMany(() => Multimedia, (multimedia) => multimedia.informe)
  multimedia = new Collection<Multimedia>(this);
}