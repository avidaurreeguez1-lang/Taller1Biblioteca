
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { PersonasModel, UsuariosModel } from './auth';

/** Extrae el mensaje del backend (ApiError o formato legado). */
export function mensajeError(e: any, fallback: string): string {
  return e?.error?.mensaje || e?.error?.error || fallback;
}

/** Respuesta paginada estandar del contrato B-10 ... B-20. */
export interface PaginaResultado<T = any> {
  datos: T[];
  total: number;
  totalPaginas: number;
}

/** Criterios de la busqueda digital publica (B-20). */
export interface BusquedaDigitalFiltros {
  areas: string[];
  editoriales: string[];
  tipos: string[];
}

export interface BusquedaDigitalParams {
  titulo?: string;
  autor?: string;
  area?: string;
  editorial?: string;
  tipo?: string;
}

export interface PersonaFila {
  codper: number;
  nombre: string;
  ap: string | null;
  am: string | null;
  genero: string;
  estado: number;
  tipoper: string;
  foto: string | null;
  login: string | null;
}

export interface PersonasPagina {
  datos: PersonaFila[];
  total: number;
  pagina: number;
  porPagina: number;
  totalPaginas: number;
}

export interface PersonaForm {
  nombre: string;
  ap: string | null;
  am: string | null;
  genero: string;
  tipoper: string;
  foto: string | null;
  ci: number | null;
  telefonos: string;
}

export interface PersonaDetalle {
  codper: number;
  nombre: string;
  ap: string | null;
  am: string | null;
  genero: string;
  estado: number;
  tipoper: string;
  foto: string | null;
  ci: number | null;
  telefonos: string;
  login: string | null;
}

export interface AccesoForm {
  login: string;
  passwd: string;
  passwdRepetida: string;
}

export interface RolModel {
  codr: number;
  nombre: string;
  estado: number;
}

export interface ProcesoModel {
  codp: number;
  nombre: string;
  enlace: string;
  estado: number;
}

export interface MenuModel {
  codm: number;
  nombre: string;
  procesos: ProcesoModel[];
}

export interface MenuTabla {
  codm: number;
  nombre: string;
  estado: number;
}

export interface RolUsuModel {
  codr: number;
  login: string;
  rol?: RolModel;
  usuario?: UsuariosModel;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  /** URL base de la API, declarada en src/environments/environment*.ts. */
  private readonly baseUrl: string = environment.apiUrl;

  constructor(private http: HttpClient) {}

  listarPersonas(): Observable<PersonasModel[]> {
    return this.http.get<PersonasModel[]>(`${this.baseUrl}/personas`);
  }

  listarUsuarios(): Observable<UsuariosModel[]> {
    return this.http.get<UsuariosModel[]>(`${this.baseUrl}/usuarios`);
  }

  listarRolesDeUsuario(login: string): Observable<RolModel[]> {
    return this.http.get<RolModel[]>(`${this.baseUrl}/roles/usuario/${login}`);
  }

  listarMenusDeRol(codr: number): Observable<MenuModel[]> {
    return this.http.get<MenuModel[]>(`${this.baseUrl}/menus/rol/${codr}`);
  }

  listarMenusDeUsuario(login: string): Observable<MenuModel[]> {
    return this.http.get<MenuModel[]>(`${this.baseUrl}/menus/usuario/${login}`);
  }

  listarProcesos(): Observable<ProcesoModel[]> {
    return this.http.get<ProcesoModel[]>(`${this.baseUrl}/procesos`);
  }

  listarRoles(): Observable<RolModel[]> {
    return this.http.get<RolModel[]>(`${this.baseUrl}/roles`);
  }

  listarMenus(): Observable<MenuTabla[]> {
    return this.http.get<MenuTabla[]>(`${this.baseUrl}/menus`);
  }

  listarRolesDeUsuarios(): Observable<RolUsuModel[]> {
    return this.http.get<RolUsuModel[]>(`${this.baseUrl}/rolusu`);
  }

  asignarRol(codr: number, login: string): Observable<RolUsuModel> {
    return this.http.post<RolUsuModel>(
      `${this.baseUrl}/rolusu`,
      { codr, login }
    );
  }

  guardarFoto(codper: number, archivo: File): Observable<PersonasModel> {
    const datos = new FormData();
    datos.append('foto', archivo);

    return this.http.put<PersonasModel>(
      `${this.baseUrl}/personas/${codper}/foto`,
      datos
    );
  }

  subirFotoPersona(codper: number, archivo: File): Observable<PersonasModel> {
    const datos = new FormData();
    datos.append('foto', archivo);

    return this.http.post<PersonasModel>(
      `${this.baseUrl}/personas/${codper}/foto`,
      datos
    );
  }

  // B-4 Gestión de usuarios 

  listarPersonasPagina(
    filtro: string,
    tipoper: string | null,
    estado: number | null,
    pagina: number
  ): Observable<PersonasPagina> {
    const params = new HttpParams()
      .set('pagina', String(pagina))
      .set('filtro', filtro ?? '');

    let p = tipoper ? params.set('tipoper', tipoper) : params;

    p = estado === null || estado === undefined
      ? p
      : p.set('estado', String(estado));

    return this.http.get<PersonasPagina>(
      `${this.baseUrl}/personas/lista`,
      { params: p }
    );
  }

  crearPersona(datos: PersonaForm): Observable<{ codper: number }> {
    return this.http.post<{ codper: number }>(
      `${this.baseUrl}/personas`,
      datos
    );
  }

  actualizarPersona(
    codper: number,
    datos: PersonaForm
  ): Observable<{ mensaje: string }> {
    return this.http.put<{ mensaje: string }>(
      `${this.baseUrl}/personas/${codper}`,
      datos
    );
  }

  eliminarPersona(codper: number): Observable<{ mensaje: string }> {
    return this.http.delete<{ mensaje: string }>(
      `${this.baseUrl}/personas/${codper}`
    );
  }

  habilitarPersona(codper: number): Observable<{ mensaje: string }> {
    return this.http.put<{ mensaje: string }>(
      `${this.baseUrl}/personas/${codper}/habilitar`,
      {}
    );
  }

  detallePersona(codper: number): Observable<PersonaDetalle> {
    return this.http.get<PersonaDetalle>(
      `${this.baseUrl}/personas/${codper}/detalle`
    );
  }

  crearAcceso(
    codper: number,
    datos: AccesoForm
  ): Observable<{ mensaje: string }> {
    return this.http.post<{ mensaje: string }>(
      `${this.baseUrl}/personas/${codper}/acceso`,
      datos
    );
  }

  cambiarAcceso(
    codper: number,
    datos: AccesoForm
  ): Observable<{ mensaje: string }> {
    return this.http.put<{ mensaje: string }>(
      `${this.baseUrl}/personas/${codper}/acceso`,
      datos
    );
  }

  // B-6 Gestión Áreas 

  listarAreasPagina(
    filtro: string,
    estado: number | null,
    pagina: number
  ): Observable<any> {
    const params = new HttpParams()
      .set('pagina', String(pagina))
      .set('filtro', filtro ?? '');

    const p = estado === null || estado === undefined
      ? params
      : params.set('estado', String(estado));

    return this.http.get<any>(
      `${this.baseUrl}/areas/lista`,
      { params: p }
    );
  }

  crearArea(nombre: string): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}/areas`,
      { nombre }
    );
  }

  modificarArea(coda: number, nombre: string): Observable<any> {
    return this.http.put<any>(
      `${this.baseUrl}/areas/${coda}`,
      { nombre }
    );
  }

  eliminarArea(coda: number): Observable<any> {
    return this.http.delete<any>(
      `${this.baseUrl}/areas/${coda}`
    );
  }

  habilitarArea(coda: number): Observable<any> {
    return this.http.put<any>(
      `${this.baseUrl}/areas/${coda}/habilitar`,
      {}
    );
  }

  // B-7 Gestión Editoriales 

  listarEditorialesPagina(
    filtro: string,
    estado: number | null,
    pagina: number
  ): Observable<any> {
    const params = new HttpParams()
      .set('pagina', String(pagina))
      .set('filtro', filtro ?? '');

    const p = estado === null || estado === undefined
      ? params
      : params.set('estado', String(estado));

    return this.http.get<any>(
      `${this.baseUrl}/editoriales/lista`,
      { params: p }
    );
  }

  crearEditorial(nombre: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/editoriales`, { nombre });
  }

  modificarEditorial(code: number, nombre: string): Observable<any> {
    return this.http.put<any>(
      `${this.baseUrl}/editoriales/${code}`,
      { nombre }
    );
  }

  eliminarEditorial(code: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/editoriales/${code}`);
  }

  habilitarEditorial(code: number): Observable<any> {
    return this.http.put<any>(
      `${this.baseUrl}/editoriales/${code}/habilitar`,
      {}
    );
  }

  // B-8 Gestión Tipos 

  listarTiposPagina(
    filtro: string,
    estado: number | null,
    pagina: number
  ): Observable<any> {
    const params = new HttpParams()
      .set('pagina', String(pagina))
      .set('filtro', filtro ?? '');

    const p = estado === null || estado === undefined
      ? params
      : params.set('estado', String(estado));

    return this.http.get<any>(
      `${this.baseUrl}/tipos/lista`,
      { params: p }
    );
  }

  crearTipo(nombre: string, sw: number): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/tipos`, { nombre, sw });
  }

  modificarTipo(
    codtipo: number,
    nombre: string,
    sw: number
  ): Observable<any> {
    return this.http.put<any>(
      `${this.baseUrl}/tipos/${codtipo}`,
      { nombre, sw }
    );
  }

  eliminarTipo(codtipo: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/tipos/${codtipo}`);
  }

  habilitarTipo(codtipo: number): Observable<any> {
    return this.http.put<any>(
      `${this.baseUrl}/tipos/${codtipo}/habilitar`,
      {}
    );
  }

  // B-9 estión Autores

  listarAutoresPagina(
    filtro: string,
    estado: number | null,
    pagina: number
  ): Observable<any> {
    const params = new HttpParams()
      .set('pagina', String(pagina))
      .set('filtro', filtro ?? '');

    const p = estado === null || estado === undefined
      ? params
      : params.set('estado', String(estado));

    return this.http.get<any>(
      `${this.baseUrl}/autores/lista`,
      { params: p }
    );
  }

  crearAutor(datos: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/autores`, datos);
  }

  modificarAutor(coda: number, datos: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/autores/${coda}`, datos);
  }

  eliminarAutor(coda: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/autores/${coda}`);
  }

  habilitarAutor(coda: number): Observable<any> {
    return this.http.put<any>(
      `${this.baseUrl}/autores/${coda}/habilitar`,
      {}
    );
  }

  verAutor(coda: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/autores/${coda}/ver`);
  }

  // B-10 Gestión Textos 

  listarTextosPagina(
    filtro = '',
    coda: number | null = null,
    code: number | null = null,
    codtipo: number | null = null,
    estado: number | null = null,
    pagina = 1
  ): Observable<any> {
    let params = new HttpParams()
      .set('pagina', String(pagina ?? 1))
      .set('filtro', String(filtro ?? ''));

    if (coda !== null && coda !== undefined) {
      params = params.set('coda', String(coda));
    }
    if (code !== null && code !== undefined) {
      params = params.set('code', String(code));
    }
    if (codtipo !== null && codtipo !== undefined) {
      params = params.set('codtipo', String(codtipo));
    }
    if (estado !== null && estado !== undefined) {
      params = params.set('estado', String(estado));
    }

    return this.http.get<any>(
      `${this.baseUrl}/textos/lista`,
      { params }
    );
  }

  habilitarTexto(codt: number): Observable<any> {
    return this.http.put<any>(
      `${this.baseUrl}/textos/${codt}/habilitar`,
      {}
    );
  }

  /** Sube el documento digital de un texto (multipart: codtipo + archivo). */
  subirDocumentoTexto(codt: number, codtipo: number, archivo: File): Observable<any> {
    const datos = new FormData();
    datos.append('codtipo', String(codtipo));
    datos.append('archivo', archivo);

    return this.http.post<any>(
      `${this.baseUrl}/textos/${codt}/documento`,
      datos
    );
  }

  crearTexto(datos: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/textos`, datos);
  }

  modificarTexto(codt: number, datos: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/textos/${codt}`, datos);
  }

  eliminarTexto(codt: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/textos/${codt}`);
  }

  detalleTexto(codt: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/textos/${codt}`);
  }

  listarTextosTodos(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/textos/todos`);
  }

  // B-11 Gestión Ejemplares 

  listarEjemplaresPagina(
    filtro = '',
    codt: number | null = null,
    disponible: string | null = null,
    estado: number | null = null,
    pagina = 1
  ): Observable<any> {
    let params = new HttpParams()
      .set('pagina', String(pagina ?? 1))
      .set('filtro', String(filtro ?? ''));

    if (codt !== null && codt !== undefined) {
      params = params.set('codt', String(codt));
    }
    if (disponible !== null && disponible !== undefined && disponible !== '') {
      params = params.set('disponible', disponible);
    }
    if (estado !== null && estado !== undefined) {
      params = params.set('estado', String(estado));
    }

    return this.http.get<any>(
      `${this.baseUrl}/ejemplares/lista`,
      { params }
    );
  }

  crearEjemplar(datos: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/ejemplares`, datos);
  }

  modificarEjemplar(codinv: number, datos: any): Observable<any> {
    return this.http.put<any>(
      `${this.baseUrl}/ejemplares/${codinv}`,
      datos
    );
  }

  eliminarEjemplar(
    codinv: number,
    login: string | null
  ): Observable<any> {
    let params = new HttpParams();

    if (login) {
      params = params.set('login', login);
    }

    return this.http.delete<any>(
      `${this.baseUrl}/ejemplares/${codinv}`,
      { params }
    );
  }

  habilitarEjemplar(codinv: number): Observable<any> {
    return this.http.put<any>(
      `${this.baseUrl}/ejemplares/${codinv}/habilitar`,
      {}
    );
  }

  listarEjemplaresTodos(
    disponible: string | null = null,
    codt: number | null = null
  ): Observable<any[]> {
    let params = new HttpParams();

    if (disponible !== null && disponible !== undefined && disponible !== '') {
      params = params.set('disponible', disponible);
    }
    if (codt !== null && codt !== undefined) {
      params = params.set('codt', String(codt));
    }

    return this.http.get<any[]>(
      `${this.baseUrl}/ejemplares/todos`,
      { params }
    );
  }

  existeEjemplar(codinv: number, codinvActual = 0): Observable<{ existe: boolean }> {
    const params = new HttpParams()
      .set('codinv', String(codinv ?? ''))
      .set('codinvActual', String(codinvActual ?? 0));

    return this.http.get<{ existe: boolean }>(
      `${this.baseUrl}/ejemplares/existe`,
      { params }
    );
  }

  // B-12 Gestión Préstamos 

  listarPrestamosPagina(
    fechaIni = '',
    fechaFin = '',
    ci: number | null = null,
    estado: number | null = null,
    pagina = 1
  ): Observable<any> {
    let params = new HttpParams()
      .set('pagina', String(pagina ?? 1))
      .set('fechaIni', String(fechaIni ?? ''))
      .set('fechaFin', String(fechaFin ?? ''));

    if (ci !== null && ci !== undefined) {
      params = params.set('ci', String(ci));
    }
    if (estado !== null && estado !== undefined) {
      params = params.set('estado', String(estado));
    }

    return this.http.get<any>(
      `${this.baseUrl}/prestamos/lista`,
      { params }
    );
  }

  /** Mis préstamos (PUBLICO): el backend filtra por la CI del token. */
  listarMisPrestamos(
    fechaIni = '',
    fechaFin = '',
    estado: number | null = null,
    pagina = 1
  ): Observable<any> {
    let params = new HttpParams()
      .set('pagina', String(pagina ?? 1))
      .set('fechaIni', String(fechaIni ?? ''))
      .set('fechaFin', String(fechaFin ?? ''));

    if (estado !== null && estado !== undefined) {
      params = params.set('estado', String(estado));
    }

    return this.http.get<any>(`${this.baseUrl}/prestamos/mios`, { params });
  }

  detalleMiPrestamo(codp: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/prestamos/mios/${codp}/ejemplares`);
  }

  /** Detalle de un préstamo: sus ejemplares (contrato B-12). */
  detallePrestamo(codp: number): Observable<any> {
    return this.http.get<any>(
      `${this.baseUrl}/prestamos/${codp}/ejemplares`
    );
  }

  crearPrestamo(datos: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/prestamos`, datos);
  }

  modificarPrestamo(codp: number, datos: any): Observable<any> {
    return this.http.put<any>(
      `${this.baseUrl}/prestamos/${codp}`,
      datos
    );
  }

  eliminarPrestamo(codp: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/prestamos/${codp}`);
  }

  habilitarPrestamo(codp: number): Observable<any> {
    return this.http.put<any>(
      `${this.baseUrl}/prestamos/${codp}/habilitar`,
      {}
    );
  }

  ejemplaresDePrestamo(codp: number): Observable<any> {
    return this.http.get<any>(
      `${this.baseUrl}/prestamos/${codp}/ejemplares`
    );
  }

  listarPersonasConCi(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/prestamos/personas`);
  }

  listarPrestamosTodos(estado: number | null): Observable<any[]> {
    let params = new HttpParams();

    if (estado !== null && estado !== undefined) {
      params = params.set('estado', String(estado));
    }

    return this.http.get<any[]>(
      `${this.baseUrl}/prestamos/todos`,
      { params }
    );
  }

  // Gestión Devoluciones (B-13)

  listarDevolucionesPagina(
    fechaIni = '',
    fechaFin = '',
    ci: number | null = null,
    codinv: number | null = null,
    situacion = '',
    estado: number | null = null,
    pagina = 1
  ): Observable<any> {
    let params = new HttpParams()
      .set('pagina', String(pagina ?? 1))
      .set('fechaIni', String(fechaIni ?? ''))
      .set('fechaFin', String(fechaFin ?? ''))
      .set('situacion', String(situacion ?? ''));

    if (ci !== null && ci !== undefined) {
      params = params.set('ci', String(ci));
    }
    if (codinv !== null && codinv !== undefined) {
      params = params.set('codinv', String(codinv));
    }
    if (estado !== null && estado !== undefined) {
      params = params.set('estado', String(estado));
    }

    return this.http.get<any>(
      `${this.baseUrl}/devoluciones/lista`,
      { params }
    );
  }

  detalleDevolucion(codd: number): Observable<any> {
    return this.http.get<any>(
      `${this.baseUrl}/devoluciones/${codd}/detalle`
    );
  }

  anularDevolucion(codd: number): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}/devoluciones/${codd}/anular`,
      {}
    );
  }

  crearDevolucion(datos: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/devoluciones`, datos);
  }

  eliminarDevolucion(codd: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/devoluciones/${codd}`);
  }

  habilitarDevolucion(codd: number): Observable<any> {
    return this.http.put<any>(
      `${this.baseUrl}/devoluciones/${codd}/habilitar`,
      {}
    );
  }

  urlFoto(foto?: string | null): string {
    if (!foto) {
      return '';
    }

    if (foto.startsWith('http') || foto.startsWith('data:')) {
      return foto;
    }

    return `${this.baseUrl}/fotos/${foto}`;
  }

  cerrarSesion(): Observable<{ mensaje: string }> {
    return this.http.post<{ mensaje: string }>(
      `${this.baseUrl}/usuarios/logout`,
      {}
    );
  }

  // ------------------------------------------------------------------
  // B-15 Gestión de roles
  // ------------------------------------------------------------------

  listarRolesPagina(
    filtro = '',
    estado: number | null = null,
    pagina = 1
  ): Observable<PaginaResultado> {
    let params = new HttpParams()
      .set('pagina', String(pagina ?? 1))
      .set('filtro', String(filtro ?? ''));

    if (estado !== null && estado !== undefined) {
      params = params.set('estado', String(estado));
    }

    return this.http.get<PaginaResultado>(
      `${this.baseUrl}/roles/lista`,
      { params }
    );
  }

  crearRol(nombre: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/roles`, { nombre });
  }

  modificarRol(codr: number, nombre: string): Observable<any> {
    return this.http.put<any>(
      `${this.baseUrl}/roles/${codr}`,
      { nombre }
    );
  }

  eliminarRol(codr: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/roles/${codr}`);
  }

  habilitarRol(codr: number): Observable<any> {
    return this.http.put<any>(
      `${this.baseUrl}/roles/${codr}/habilitar`,
      {}
    );
  }

  // ------------------------------------------------------------------
  // B-16 Gestión de menús
  // ------------------------------------------------------------------

  listarMenusPagina(
    filtro = '',
    estado: number | null = null,
    pagina = 1
  ): Observable<PaginaResultado> {
    let params = new HttpParams()
      .set('pagina', String(pagina ?? 1))
      .set('filtro', String(filtro ?? ''));

    if (estado !== null && estado !== undefined) {
      params = params.set('estado', String(estado));
    }

    return this.http.get<PaginaResultado>(
      `${this.baseUrl}/menus/lista`,
      { params }
    );
  }

  crearMenu(nombre: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/menus`, { nombre });
  }

  modificarMenu(codm: number, nombre: string): Observable<any> {
    return this.http.put<any>(
      `${this.baseUrl}/menus/${codm}`,
      { nombre }
    );
  }

  eliminarMenu(codm: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/menus/${codm}`);
  }

  habilitarMenu(codm: number): Observable<any> {
    return this.http.put<any>(
      `${this.baseUrl}/menus/${codm}/habilitar`,
      {}
    );
  }

  // ------------------------------------------------------------------
  // B-17 MEPRO, B-18 ROLME, B-19 ROLUSU
  // ------------------------------------------------------------------

  listarProcesosAsignados(
    codm: number,
    filtro = '',
    asignado = '',
    pagina = 1
  ): Observable<PaginaResultado> {
    let params = new HttpParams()
      .set('codm', String(codm ?? ''))
      .set('pagina', String(pagina ?? 1))
      .set('filtro', String(filtro ?? ''));

    if (asignado) {
      params = params.set('asignado', asignado);
    }

    return this.http.get<PaginaResultado>(
      `${this.baseUrl}/mepro/lista`,
      { params }
    );
  }

  cambiarProcesoMenu(codm: number, codp: number, asignado: boolean): Observable<any> {
    return this.http.put<any>(
      `${this.baseUrl}/mepro/${codm}/${codp}`,
      { asignado }
    );
  }

  listarMenusAsignados(
    codr: number,
    filtro = '',
    asignado = '',
    pagina = 1
  ): Observable<PaginaResultado> {
    let params = new HttpParams()
      .set('codr', String(codr ?? ''))
      .set('pagina', String(pagina ?? 1))
      .set('filtro', String(filtro ?? ''));

    if (asignado) {
      params = params.set('asignado', asignado);
    }

    return this.http.get<PaginaResultado>(
      `${this.baseUrl}/rolme/lista`,
      { params }
    );
  }

  cambiarMenuRol(codr: number, codm: number, asignado: boolean): Observable<any> {
    return this.http.put<any>(
      `${this.baseUrl}/rolme/${codr}/${codm}`,
      { asignado }
    );
  }

  listarUsuariosAsignables(filtro = '', pagina = 1): Observable<PaginaResultado> {
    const params = new HttpParams()
      .set('pagina', String(pagina ?? 1))
      .set('filtro', String(filtro ?? ''));

    return this.http.get<PaginaResultado>(
      `${this.baseUrl}/rolusu/usuarios`,
      { params }
    );
  }

  listarRolesAsignados(
    login: string,
    filtro = '',
    asignado = '',
    pagina = 1
  ): Observable<PaginaResultado> {
    let params = new HttpParams()
      .set('login', String(login ?? ''))
      .set('pagina', String(pagina ?? 1))
      .set('filtro', String(filtro ?? ''));

    if (asignado) {
      params = params.set('asignado', asignado);
    }

    return this.http.get<PaginaResultado>(
      `${this.baseUrl}/rolusu/lista`,
      { params }
    );
  }

  cambiarRolUsuario(login: string, codr: number, asignado: boolean): Observable<any> {
    return this.http.put<any>(
      `${this.baseUrl}/rolusu/${login}/${codr}`,
      { asignado }
    );
  }

  // ------------------------------------------------------------------
  // B-20 Búsqueda digital pública
  // ------------------------------------------------------------------

  buscarDigital(params: BusquedaDigitalParams, pagina = 1): Observable<PaginaResultado> {
    let query = new HttpParams().set('pagina', String(pagina ?? 1));
    const claves: (keyof BusquedaDigitalParams)[] = ['titulo', 'autor', 'area', 'editorial', 'tipo'];

    for (const clave of claves) {
      const valor = params?.[clave];
      if (valor !== null && valor !== undefined && String(valor) !== '') {
        query = query.set(clave, String(valor));
      }
    }

    return this.http.get<PaginaResultado>(
      `${this.baseUrl}/busqueda/digital`,
      { params: query }
    );
  }

  detalleDigital(codinv: number): Observable<any> {
    return this.http.get<any>(
      `${this.baseUrl}/busqueda/digital/${codinv}`
    );
  }

  filtrosDigitales(): Observable<BusquedaDigitalFiltros> {
    return this.http.get<BusquedaDigitalFiltros>(`${this.baseUrl}/busqueda/digital/filtros`);
  }

  urlDocumento(docum?: string | null): string {
    if (!docum) {
      return '';
    }
    const nombre = docum.replace(/^\/+/, '').replace(/^documentos\//, '');
    return `${this.baseUrl}/documentos/${nombre}`;
  }
}
