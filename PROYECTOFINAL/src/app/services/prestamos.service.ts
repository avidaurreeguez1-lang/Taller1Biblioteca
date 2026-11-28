import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api';

/** B-12: servicio del módulo de préstamos. */
@Injectable({ providedIn: 'root' })
export class PrestamosService {
  constructor(private api: ApiService) {}

  listarPrestamosPagina(
    fechaIni = '',
    fechaFin = '',
    ci: number | null = null,
    estado: number | null = null,
    pagina = 1
  ): Observable<any> {
    return this.api.listarPrestamosPagina(fechaIni, fechaFin, ci, estado, pagina);
  }

  listarPrestamosTodos(estado: number | null): Observable<any[]> {
    return this.api.listarPrestamosTodos(estado);
  }

  /** Mis préstamos (PUBLICO): el backend filtra por la CI del usuario. */
  listarMisPrestamos(
    fechaIni = '',
    fechaFin = '',
    estado: number | null = null,
    pagina = 1
  ): Observable<any> {
    return this.api.listarMisPrestamos(fechaIni, fechaFin, estado, pagina);
  }

  detalleMiPrestamo(codp: number): Observable<any> {
    return this.api.detalleMiPrestamo(codp);
  }

  detallePrestamo(codp: number): Observable<any> {
    return this.api.detallePrestamo(codp);
  }

  crearPrestamo(datos: any): Observable<any> {
    return this.api.crearPrestamo(datos);
  }

  modificarPrestamo(codp: number, datos: any): Observable<any> {
    return this.api.modificarPrestamo(codp, datos);
  }

  eliminarPrestamo(codp: number): Observable<any> {
    return this.api.eliminarPrestamo(codp);
  }

  habilitarPrestamo(codp: number): Observable<any> {
    return this.api.habilitarPrestamo(codp);
  }

  ejemplaresDePrestamo(codp: number): Observable<any> {
    return this.api.ejemplaresDePrestamo(codp);
  }

  listarPersonasConCi(): Observable<any[]> {
    return this.api.listarPersonasConCi();
  }
}
