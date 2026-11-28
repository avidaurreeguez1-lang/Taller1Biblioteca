import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService, PaginaResultado, ProcesoModel } from './api';

/** B-17/B-18/B-19: servicio del módulo de asignaciones. */
@Injectable({ providedIn: 'root' })
export class AsignacionesService {
  constructor(private api: ApiService) {}

  listarProcesos(): Observable<ProcesoModel[]> {
    return this.api.listarProcesos();
  }

  listarProcesosAsignados(codm: number, filtro = '', asignado = '', pagina = 1): Observable<PaginaResultado> {
    return this.api.listarProcesosAsignados(codm, filtro, asignado, pagina);
  }

  cambiarProcesoMenu(codm: number, codp: number, asignado: boolean): Observable<any> {
    return this.api.cambiarProcesoMenu(codm, codp, asignado);
  }

  listarMenusAsignados(codr: number, filtro = '', asignado = '', pagina = 1): Observable<PaginaResultado> {
    return this.api.listarMenusAsignados(codr, filtro, asignado, pagina);
  }

  cambiarMenuRol(codr: number, codm: number, asignado: boolean): Observable<any> {
    return this.api.cambiarMenuRol(codr, codm, asignado);
  }

  listarUsuariosAsignables(filtro = '', pagina = 1): Observable<PaginaResultado> {
    return this.api.listarUsuariosAsignables(filtro, pagina);
  }

  listarRolesAsignados(login: string, filtro = '', asignado = '', pagina = 1): Observable<PaginaResultado> {
    return this.api.listarRolesAsignados(login, filtro, asignado, pagina);
  }

  cambiarRolUsuario(login: string, codr: number, asignado: boolean): Observable<any> {
    return this.api.cambiarRolUsuario(login, codr, asignado);
  }
}
