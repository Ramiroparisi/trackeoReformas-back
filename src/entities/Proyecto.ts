import { Collection } from '@mikro-orm/core';
import { Entity, Property, ManyToOne, OneToMany } from '@mikro-orm/decorators/legacy';
import { BaseEntity } from '../shared/db/baseEntity.entity.js';
import { Usuario } from './Usuario.js';
import { Informe } from './Informe.js';

@Entity()
export class Proyecto extends BaseEntity {

  @Property()
  tipoProyecto!: string;

  @Property({ type: 'decimal', precision: 10, scale: 2 })
  presupuesto!: number;

  @Property({ type: 'text', nullable: true })
  anadidoPresupuesto?: string;

  @Property()
  direccion!: string;

  @Property()
  ciudad!: string;

  @Property()
  pais!: string;

  @Property({ type: 'date' })
  fechaInicio!: Date;

  @Property({ type: 'date', nullable: true })
  fechaFin?: Date;

  @Property({ type: 'date' })
  fechaFinEstimada!: Date;

  @Property({ type: 'integer', default: 0 })
  porcentajeActual!: number;

  // El proyecto pertenece a un único usuario (cliente)
  @ManyToOne(() => Usuario)
  usuario!: Usuario;

  // Relación 1:N -> Un proyecto recopila n informes de avance
  @OneToMany(() => Informe, (informe) => informe.proyecto)
  informes = new Collection<Informe>(this);
}