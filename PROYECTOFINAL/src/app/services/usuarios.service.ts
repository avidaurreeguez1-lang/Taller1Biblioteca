import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { UsuariosModel } from './auth';
import {
  AccesoForm,
  ApiService,
  PaginaResultado,
  RolModel,
  RolUsuModel
} from './api';

/** B-4/B-19: servicio del módulo de usuarios, accesos y roles de usuario. */
@Injectable({ providedIn: 'root' })
export class UsuariosService {
  constructor(private api: ApiService) {}

  listarUsuarios(): Observable<UsuariosModel[]> {
    return this.api.listarUsuarios();
  }

  listarUsuariosAsignables(filtro = '', pagina = 1): Observable<PaginaResultado> {
    return this.api.listarUsuariosAsignables(filtro, pagina);
  }

  crearAcceso(codper: number, datos: AccesoForm): Observable<{ mensaje: string }> {
    return this.api.crearAcceso(codper, datos);
  }

  cambiarAcceso(codper: number, datos: AccesoForm): Observable<{ mensaje: string }> {
    return this.api.cambiarAcceso(codper, datos);
  }

  listarRolesDeUsuario(login: string): Observable<RolModel[]> {
    return this.api.listarRolesDeUsuario(login);
  }

  listarRolesDeUsuarios(): Observable<RolUsuModel[]> {
    return this.api.listarRolesDeUsuarios();
  }

  asignarRol(codr: number, login: string): Observable<RolUsuModel> {
    return this.api.asignarRol(codr, login);
  }

  cerrarSesion(): Observable<{ mensaje: string }> {
    return this.api.cerrarSesion();
  }
}
