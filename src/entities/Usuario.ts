// src/entities/Usuario.ts
import { Collection } from '@mikro-orm/core';
import { Entity, Property, OneToMany } from '@mikro-orm/decorators/legacy';
import { Proyecto } from './Proyecto.js';
import { BaseEntity } from '../shared/db/baseEntity.entity.js';

@Entity()
export class Usuario extends BaseEntity {

  @Property()
  nombre!: string;

  @Property()
  apellido!: string;

  @Property({ unique: true })
  dni!: string;

  @Property({ unique: true })
  mailCuenta!: string;

  @Property()
  mailPersonal!: string;

  @Property({ unique: true })
  cuit!: string;

  @Property()
  contrasena!: string;

  @Property()
  telefono!: string;

  @Property()
  direccion!: string;

  @OneToMany(() => Proyecto, (proyecto: Proyecto) => proyecto.usuario)
  proyectos = new Collection<Proyecto>(this);
}