import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, catchError, throwError } from 'rxjs';
import { Auth } from './auth';

@Injectable({
  providedIn: 'root',
})
export class AuthInterceptor implements HttpInterceptor {

  constructor(private authService: Auth, private router: Router) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const token = this.authService.getToken();

    if (token) {
      const authReq = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
      return next.handle(authReq).pipe(catchError((error) => this.manejarError(error, request)));
    }

    return next.handle(request);
  }

  private manejarError(error: any, request: HttpRequest<unknown>): Observable<never> {
    const esLogin = request.url.includes('/usuarios/login');

    if (error?.status === 401 && !esLogin) {
      // El token no es valido (por ejemplo, vencio o el servidor se reinicio).
      // Cerramos la sesion y volvemos al inicio en modo invitado, sin forzar login.
      this.authService.logout();
      this.router.navigate(['/']);
    }

    return throwError(() => error);
  }
}
