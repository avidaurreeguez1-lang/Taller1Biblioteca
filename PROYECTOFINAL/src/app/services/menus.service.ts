import { Injectable } from '@angular/core';
import { Observable, Subject, tap } from 'rxjs';
import { ApiService, MenuModel, MenuTabla, PaginaResultado } from './api';

/** B-16: servicio del módulo de menús. */
@Injectable({ providedIn: 'root' })
export class MenusService {
  private readonly estadoActualizado = new Subject<void>();
  readonly estadoActualizado$ = this.estadoActualizado.asObservable();

  constructor(private api: ApiService) {}

  listarMenusPagina(filtro = '', estado: number | null = null, pagina = 1): Observable<PaginaResultado> {
    return this.api.listarMenusPagina(filtro, estado, pagina);
  }

  listarMenus(): Observable<MenuTabla[]> {
    return this.api.listarMenus();
  }

  listarMenusDeRol(codr: number): Observable<MenuModel[]> {
    return this.api.listarMenusDeRol(codr);
  }

  listarMenusDeUsuario(login: string): Observable<MenuModel[]> {
    return this.api.listarMenusDeUsuario(login);
  }

  crearMenu(nombre: string): Observable<any> {
    return this.api.crearMenu(nombre);
  }

  modificarMenu(codm: number, nombre: string): Observable<any> {
    return this.api.modificarMenu(codm, nombre);
  }

  eliminarMenu(codm: number): Observable<any> {
    return this.api.eliminarMenu(codm).pipe(tap(() => this.estadoActualizado.next()));
  }

  habilitarMenu(codm: number): Observable<any> {
    return this.api.habilitarMenu(codm).pipe(tap(() => this.estadoActualizado.next()));
  }
}
