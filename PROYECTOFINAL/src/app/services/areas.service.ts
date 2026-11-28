import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api';

/** B-6: servicio del módulo de áreas. */
@Injectable({ providedIn: 'root' })
export class AreasService {
  constructor(private api: ApiService) {}

  listarAreasPagina(filtro: string, estado: number | null, pagina: number): Observable<any> {
    return this.api.listarAreasPagina(filtro, estado, pagina);
  }

  crearArea(nombre: string): Observable<any> {
    return this.api.crearArea(nombre);
  }

  modificarArea(coda: number, nombre: string): Observable<any> {
    return this.api.modificarArea(coda, nombre);
  }

  eliminarArea(coda: number): Observable<any> {
    return this.api.eliminarArea(coda);
  }

  habilitarArea(coda: number): Observable<any> {
    return this.api.habilitarArea(coda);
  }
}
