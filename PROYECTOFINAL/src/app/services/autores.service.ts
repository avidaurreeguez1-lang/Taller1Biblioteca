import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api';

/** B-9: servicio del módulo de autores. */
@Injectable({ providedIn: 'root' })
export class AutoresService {
  constructor(private api: ApiService) {}

  listarAutoresPagina(filtro: string, estado: number | null, pagina: number): Observable<any> {
    return this.api.listarAutoresPagina(filtro, estado, pagina);
  }

  crearAutor(datos: any): Observable<any> {
    return this.api.crearAutor(datos);
  }

  modificarAutor(coda: number, datos: any): Observable<any> {
    return this.api.modificarAutor(coda, datos);
  }

  eliminarAutor(coda: number): Observable<any> {
    return this.api.eliminarAutor(coda);
  }

  habilitarAutor(coda: number): Observable<any> {
    return this.api.habilitarAutor(coda);
  }

  verAutor(coda: number): Observable<any> {
    return this.api.verAutor(coda);
  }
}
