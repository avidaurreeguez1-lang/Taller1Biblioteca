import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api';

/** B-8: servicio del módulo de tipos. */
@Injectable({ providedIn: 'root' })
export class TiposService {
  constructor(private api: ApiService) {}

  listarTiposPagina(filtro: string, estado: number | null, pagina: number): Observable<any> {
    return this.api.listarTiposPagina(filtro, estado, pagina);
  }

  crearTipo(nombre: string, sw: number): Observable<any> {
    return this.api.crearTipo(nombre, sw);
  }

  modificarTipo(codtipo: number, nombre: string, sw: number): Observable<any> {
    return this.api.modificarTipo(codtipo, nombre, sw);
  }

  eliminarTipo(codtipo: number): Observable<any> {
    return this.api.eliminarTipo(codtipo);
  }

  habilitarTipo(codtipo: number): Observable<any> {
    return this.api.habilitarTipo(codtipo);
  }
}
