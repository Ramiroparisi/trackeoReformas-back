// src/entities/Usuario.ts
import { Entity, Property, OneToMany, Enum } from '@mikro-orm/decorators/legacy';
import { Collection } from '@mikro-orm/core';
import { BaseEntity } from '../shared/db/baseEntity.entity.js';
import { Proyecto } from './Proyecto.js';
import { Informe } from './Informe.js';


export enum TipoUsuario {
  ADMIN = 'admin',
  CLIENTE = 'cliente',
  EMPLEADO = 'empleado',
}

// Permisos configurables de un empleado (el admin los tiene todos por su tipo)
export type PermisoUsuario =
  | 'puedeEliminarProyecto'
  | 'puedeEliminarInforme'
  | 'puedeEditarProyecto'
  | 'puedeEditarInforme';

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

  // U_P (1:n): proyectos de los que este usuario es el cliente
  @OneToMany(() => Proyecto, (proyecto: Proyecto) => proyecto.usuario)
  proyectos = new Collection<Proyecto>(this);

  // U_I (1:n): informes que este usuario (admin/empleado) registró
  @OneToMany(() => Informe, (informe: Informe) => informe.usuario)
  informes = new Collection<Informe>(this);

  // Permisos: solo aplican a empleados; el admin los edita
  @Property({ type: 'boolean', default: false })
  puedeEliminarProyecto: boolean = false;

  @Property({ type: 'boolean', default: false })
  puedeEliminarInforme: boolean = false;

  @Property({ type: 'boolean', default: false })
  puedeEditarProyecto: boolean = false;

  @Property({ type: 'boolean', default: false })
  puedeEditarInforme: boolean = false;

  // El admin tiene todos los permisos por su tipo; el cliente ninguno.
  tienePermiso(permiso: PermisoUsuario): boolean {
    if (this.tipo === TipoUsuario.ADMIN) return true;
    if (this.tipo !== TipoUsuario.EMPLEADO) return false;
    return this[permiso];
  }
}
