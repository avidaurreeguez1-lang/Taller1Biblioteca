import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, Subject, map } from 'rxjs';
import { environment } from '../../environments/environment';

export interface PersonasModel {
  codper: number;
  nombre: string;
  ap: string;
  am: string;
  genero: string;
  estado: number;
  tipoper: string;
  foto?: string;
}

export interface UsuariosModel {
  login: string;
  estado: number;
  codper?: PersonasModel;
}

export interface AuthRequest {
  login: string;
  passwd: string;
}

export interface AuthResponse {
  token: string;
  username: string;
  fecha: string;
  telefono?: string | null;
  usuario?: UsuariosModel;
  persona?: PersonasModel;
}

@Injectable({
  providedIn: 'root',
})
export class Auth {
  /** Igual que ApiService: la URL sale de src/environments/. */
  private readonly urlApi = `${environment.apiUrl}/usuarios`;
  private tokenKey = "jwt_token";
  private userKey = "jwt_user";
  private readonly telefonoKey = "jwt_telefono";

  // Se dispara cuando la sesion termina (cierre manual o token rechazado),
  // para que la interfaz vuelva al modo invitado.
  private sesionFinalizada = new Subject<void>();
  readonly sesionFinalizada$ = this.sesionFinalizada.asObservable();

  constructor (private http : HttpClient) {}

  login(credenciales : AuthRequest) : Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.urlApi}/login`, credenciales).pipe(map((response) => {
      localStorage.setItem(this.tokenKey, response.token);
      if (response.telefono) {
        localStorage.setItem(this.telefonoKey, response.telefono);
      } else {
        localStorage.removeItem(this.telefonoKey);
      }
      if (response.usuario) {
        localStorage.setItem(this.userKey, JSON.stringify(response.usuario));
      }
      return response;
    }));
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  getTelefono(): string | null {
    return this.isLoggedIn() ? localStorage.getItem(this.telefonoKey) : null;
  }

  getUsuario(): UsuariosModel | null {
    const raw = localStorage.getItem(this.userKey);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  getLogin(): string | null {
    return this.getUsuario()?.login ?? null;
  }

  getNombreUsuario(): string {
    const u = this.getUsuario();
    if (!u) return 'Invitado';
    if (u.codper && u.codper.nombre) {
      const nombreCompleto = `${u.codper.nombre} ${u.codper.ap || ''} ${u.codper.am || ''}`.trim();
      return nombreCompleto || u.login;
    }
    return u.login;
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    localStorage.removeItem(this.telefonoKey);
    this.sesionFinalizada.next();
  }
}
