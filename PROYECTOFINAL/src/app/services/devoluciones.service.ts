import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api';

/** B-13: servicio del módulo de devoluciones. */
@Injectable({ providedIn: 'root' })
export class DevolucionesService {
  constructor(private api: ApiService) {}

  listarDevolucionesPagina(
    fechaIni = '',
    fechaFin = '',
    ci: number | null = null,
    codinv: number | null = null,
    situacion = '',
    estado: number | null = null,
    pagina = 1
  ): Observable<any> {
    return this.api.listarDevolucionesPagina(fechaIni, fechaFin, ci, codinv, situacion, estado, pagina);
  }

  detalleDevolucion(codd: number): Observable<any> {
    return this.api.detalleDevolucion(codd);
  }

  crearDevolucion(datos: any): Observable<any> {
    return this.api.crearDevolucion(datos);
  }

  eliminarDevolucion(codd: number): Observable<any> {
    return this.api.eliminarDevolucion(codd);
  }

  habilitarDevolucion(codd: number): Observable<any> {
    return this.api.habilitarDevolucion(codd);
  }

  anularDevolucion(codd: number): Observable<any> {
    return this.api.anularDevolucion(codd);
  }
}
