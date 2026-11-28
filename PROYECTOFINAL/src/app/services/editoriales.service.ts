import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api';

/** B-7: servicio del módulo de editoriales. */
@Injectable({ providedIn: 'root' })
export class EditorialesService {
  constructor(private api: ApiService) {}

  listarEditorialesPagina(filtro: string, estado: number | null, pagina: number): Observable<any> {
    return this.api.listarEditorialesPagina(filtro, estado, pagina);
  }

  crearEditorial(nombre: string): Observable<any> {
    return this.api.crearEditorial(nombre);
  }

  modificarEditorial(code: number, nombre: string): Observable<any> {
    return this.api.modificarEditorial(code, nombre);
  }

  eliminarEditorial(code: number): Observable<any> {
    return this.api.eliminarEditorial(code);
  }

  habilitarEditorial(code: number): Observable<any> {
    return this.api.habilitarEditorial(code);
  }
}
