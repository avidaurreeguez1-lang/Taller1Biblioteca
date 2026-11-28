import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  AccesoForm,
  ApiService,
  PersonaDetalle,
  PersonaForm,
  PersonasPagina
} from './api';
import { PersonasModel } from './auth';

/** B-4: servicio del módulo de personas. */
@Injectable({ providedIn: 'root' })
export class PersonasService {
  constructor(private api: ApiService) {}

  listarPersonas(): Observable<PersonasModel[]> {
    return this.api.listarPersonas();
  }

  listarPersonasConCi(): Observable<any[]> {
    return this.api.listarPersonasConCi();
  }

  listarPersonasPagina(
    filtro: string,
    tipoper: string | null,
    estado: number | null,
    pagina: number
  ): Observable<PersonasPagina> {
    return this.api.listarPersonasPagina(filtro, tipoper, estado, pagina);
  }

  crearPersona(datos: PersonaForm): Observable<{ codper: number }> {
    return this.api.crearPersona(datos);
  }

  actualizarPersona(codper: number, datos: PersonaForm): Observable<{ mensaje: string }> {
    return this.api.actualizarPersona(codper, datos);
  }

  eliminarPersona(codper: number): Observable<{ mensaje: string }> {
    return this.api.eliminarPersona(codper);
  }

  habilitarPersona(codper: number): Observable<{ mensaje: string }> {
    return this.api.habilitarPersona(codper);
  }

  detallePersona(codper: number): Observable<PersonaDetalle> {
    return this.api.detallePersona(codper);
  }

  urlFoto(foto?: string | null): string {
    return this.api.urlFoto(foto);
  }

  guardarFoto(codper: number, archivo: File): Observable<PersonasModel> {
    return this.api.guardarFoto(codper, archivo);
  }

  subirFotoPersona(codper: number, archivo: File): Observable<PersonasModel> {
    return this.api.subirFotoPersona(codper, archivo);
  }

  crearAcceso(codper: number, datos: AccesoForm): Observable<{ mensaje: string }> {
    return this.api.crearAcceso(codper, datos);
  }

  cambiarAcceso(codper: number, datos: AccesoForm): Observable<{ mensaje: string }> {
    return this.api.cambiarAcceso(codper, datos);
  }
}
