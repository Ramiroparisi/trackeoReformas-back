import { Collection } from '@mikro-orm/core';
import { Entity, Property, ManyToOne, OneToMany, Enum } from '@mikro-orm/decorators/legacy';
import { BaseEntity } from '../shared/db/baseEntity.entity.js';
import { Usuario } from './Usuario.js';
import { Informe } from './Informe.js';

export enum EstadoProyecto {
PLANIFICACION = 'planificacion',
  EN_PROGRESO = 'en_progreso',
  PAUSADO = 'pausado',
  FINALIZADO = 'finalizado'
}

export enum TipoProyecto {
  RESIDENCIAL = 'residencial',
  INTEGRAL = 'integral',
  BANO = 'bano',
  COCINA = 'cocina',
  EXTERIOR = 'exterior',
  LIVING = 'living',
  DORMITORIO = 'dormitorio',
  TERRAZA = 'terraza',
  JARDIN = 'jardin',
  PISCINA = 'piscina',
  GARAJE = 'garaje',
  OFICINA = 'oficina',
  LOCAL_COMERCIAL = 'local_comercial',
  RESTAURANTE = 'restaurante',
  REFORMA = 'reforma',
  INDUSTRIAL = 'industrial',
  INFRAESTRUCTURA = 'infraestructura',
  OTRO = 'otro',
}

@Entity()
export class Proyecto extends BaseEntity {

  @Enum(() => TipoProyecto)
  tipoProyecto!: TipoProyecto;

  @Property({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  presupuesto?: number;

  @Property({ type: 'text', nullable: true })
  anadidoPresupuesto?: string;

  @Property({ type: 'string' , nullable: true })
  titulo?: string;

  @Property({ type: 'string', nullable: true })
  direccion!: string;

  @Property({ type: 'string', nullable: true })
  ciudad?: string;

  @Property({ type: 'string', nullable: true })
  pais?: string;

  @Property({ type: 'date' })
  fechaInicio!: Date;

  @Property({ type: 'date', nullable: true })
  fechaFin?: Date;

  @Property({ type: 'date', nullable: true })
  fechaFinEstimada?: Date;

  @Property({ type: 'integer', default: 0, nullable: true })
  porcentajeActual?: number;

  @Enum(() => EstadoProyecto)
  estado!: EstadoProyecto;

  @Property({ type: 'text', nullable: true })
  observaciones?: string;
  // El proyecto pertenece a un único usuario (cliente)
  @ManyToOne(() => Usuario)
  usuario!: Usuario;

  // Relación 1:N -> Un proyecto recopila n informes de avance
  @OneToMany(() => Informe, (informe) => informe.proyecto)
  informes = new Collection<Informe>(this);
}