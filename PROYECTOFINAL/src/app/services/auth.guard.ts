import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { ApiService } from './api';
import { Auth } from './auth';

export const authGuard: CanActivateFn = () => {
  const authService = inject(Auth);
  const router = inject(Router);

  if (authService.isLoggedIn()) {
    return true;
  }

  return router.createUrlTree(['/login']);
};

/**
 * Guarda por rol. Los nombres de ROLES se comparan en MAYÚSCULAS.
 * - Sin sesión o fallo al consultar la API -> /login.
 * - Con sesión pero sin el rol requerido -> / (portada pública).
 */
export const rolGuard =
  (...rolesPermitidos: string[]): CanActivateFn =>
  () => {
    const authService = inject(Auth);
    const api = inject(ApiService);
    const router = inject(Router);

    if (!authService.isLoggedIn()) {
      return router.createUrlTree(['/login']);
    }

    const login = authService.getLogin();
    if (!login) {
      return router.createUrlTree(['/']);
    }

    const permitidos = rolesPermitidos.map((rol) => rol.toUpperCase());

    return api.listarRolesDeUsuario(login).pipe(
      map((roles) => {
        const autorizado = (roles ?? []).some((rol) =>
          permitidos.includes(String(rol?.nombre ?? '').toUpperCase())
        );
        return autorizado ? true : router.createUrlTree(['/']);
      }),
      catchError(() => of(router.createUrlTree(['/login'])))
    );
  };
