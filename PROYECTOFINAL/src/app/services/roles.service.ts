import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService, PaginaResultado, RolModel } from './api';

/** B-15: servicio del módulo de roles. */
@Injectable({ providedIn: 'root' })
export class RolesService {
  constructor(private api: ApiService) {}

  listarRolesPagina(filtro = '', estado: number | null = null, pagina = 1): Observable<PaginaResultado> {
    return this.api.listarRolesPagina(filtro, estado, pagina);
  }

  listarRoles(): Observable<RolModel[]> {
    return this.api.listarRoles();
  }

  listarRolesDeUsuario(login: string): Observable<RolModel[]> {
    return this.api.listarRolesDeUsuario(login);
  }

  crearRol(nombre: string): Observable<any> {
    return this.api.crearRol(nombre);
  }

  modificarRol(codr: number, nombre: string): Observable<any> {
    return this.api.modificarRol(codr, nombre);
  }

  eliminarRol(codr: number): Observable<any> {
    return this.api.eliminarRol(codr);
  }

  habilitarRol(codr: number): Observable<any> {
    return this.api.habilitarRol(codr);
  }
}
