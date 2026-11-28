import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService, BusquedaDigitalFiltros, BusquedaDigitalParams, PaginaResultado } from './api';

/** B-20: servicio del módulo de búsqueda digital pública. */
@Injectable({ providedIn: 'root' })
export class BusquedaService {
  constructor(private api: ApiService) {}

  filtrosDigitales(): Observable<BusquedaDigitalFiltros> {
    return this.api.filtrosDigitales();
  }

  buscarDigital(params: BusquedaDigitalParams, pagina = 1): Observable<PaginaResultado> {
    return this.api.buscarDigital(params, pagina);
  }

  detalleDigital(codinv: number): Observable<any> {
    return this.api.detalleDigital(codinv);
  }

  urlDocumento(docum?: string | null): string {
    return this.api.urlDocumento(docum);
  }
}
