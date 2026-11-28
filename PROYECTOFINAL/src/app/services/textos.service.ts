import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api';

/** B-10: servicio del módulo de textos. */
@Injectable({ providedIn: 'root' })
export class TextosService {
  constructor(private api: ApiService) {}

  listarTextosPagina(
    filtro = '',
    coda: number | null = null,
    code: number | null = null,
    codtipo: number | null = null,
    estado: number | null = null,
    pagina = 1
  ): Observable<any> {
    return this.api.listarTextosPagina(filtro, coda, code, codtipo, estado, pagina);
  }

  listarTextosTodos(): Observable<any[]> {
    return this.api.listarTextosTodos();
  }

  detalleTexto(codt: number): Observable<any> {
    return this.api.detalleTexto(codt);
  }

  crearTexto(datos: any): Observable<any> {
    return this.api.crearTexto(datos);
  }

  modificarTexto(codt: number, datos: any): Observable<any> {
    return this.api.modificarTexto(codt, datos);
  }

  eliminarTexto(codt: number): Observable<any> {
    return this.api.eliminarTexto(codt);
  }

  habilitarTexto(codt: number): Observable<any> {
    return this.api.habilitarTexto(codt);
  }

  subirDocumentoTexto(codt: number, codtipo: number, archivo: File): Observable<any> {
    return this.api.subirDocumentoTexto(codt, codtipo, archivo);
  }

  urlDocumento(docum?: string | null): string {
    return this.api.urlDocumento(docum);
  }
}
