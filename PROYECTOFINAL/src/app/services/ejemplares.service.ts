import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api';

/** B-11: servicio del módulo de ejemplares. */
@Injectable({ providedIn: 'root' })
export class EjemplaresService {
  constructor(private api: ApiService) {}

  listarEjemplaresPagina(
    filtro = '',
    codt: number | null = null,
    disponible: string | null = null,
    estado: number | null = null,
    pagina = 1
  ): Observable<any> {
    return this.api.listarEjemplaresPagina(filtro, codt, disponible, estado, pagina);
  }

  listarEjemplaresTodos(disponible: string | null = null, codt: number | null = null): Observable<any[]> {
    return this.api.listarEjemplaresTodos(disponible, codt);
  }

  existeEjemplar(codinv: number, codinvActual = 0): Observable<{ existe: boolean }> {
    return this.api.existeEjemplar(codinv, codinvActual);
  }

  crearEjemplar(datos: any): Observable<any> {
    return this.api.crearEjemplar(datos);
  }

  modificarEjemplar(codinv: number, datos: any): Observable<any> {
    return this.api.modificarEjemplar(codinv, datos);
  }

  eliminarEjemplar(codinv: number, login: string | null): Observable<any> {
    return this.api.eliminarEjemplar(codinv, login);
  }

  habilitarEjemplar(codinv: number): Observable<any> {
    return this.api.habilitarEjemplar(codinv);
  }
}
