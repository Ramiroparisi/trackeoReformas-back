// src/entities/Usuario.ts
import { Entity, Property, OneToMany, Enum } from '@mikro-orm/decorators/legacy';
import { Collection } from '@mikro-orm/core';
import { BaseEntity } from '../shared/db/baseEntity.entity.js';
import { Proyecto } from './Proyecto.js';


 export enum TipoUsuario {
  ADMIN = 'admin',
  CLIENTE = 'cliente',
  CLIENTE_EMPRESA = 'cliente_empresa',
  CONTRATISTA = 'contratista',
  SUPERVISOR = 'supervisor',
}

@Entity()
export class Usuario extends BaseEntity {
  @Property({ type: 'string' }) 
  nombre!: string;

  @Property({ type: 'string' })
  apellido!: string;

  @Property({ type: 'string', unique: true, nullable: true })
  dni!: string;

  @Property({ type: 'string', unique: true })
  mailCuenta!: string;

  @Property({ type: 'string', nullable: true })
  mailPersonal!: string;

  @Property({ type: 'string', unique: true, nullable: true })
  cuit!: string;

  @Property({ type: 'string' })
  contrasena!: string;

  @Property({ type: 'string', nullable: true })
  telefono!: string;

  @Property({ type: 'string', nullable: true })
  direccion!: string;

  @Enum(() => TipoUsuario)
  tipo!: TipoUsuario;

  @OneToMany(() => Proyecto, (proyecto: Proyecto) => proyecto.usuario, { nullable: true })
  proyectos = new Collection<Proyecto>(this);
}