import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Ruta historica /usuarios/nuevo. El alta de personas/accesos se hace en el
 * modal validado de UsuariosLista (cedula unica y al menos un apellido).
 */
@Component({
  selector: 'app-usuarios-nuevo',
  standalone: true,
  templateUrl: './proceso.html',
  styleUrl: './paginas.css'
})
export class UsuariosNuevo implements OnInit {
  private readonly router = inject(Router);
  titulo = 'Registrar usuario';
  descripcion = 'Redirigiendo al registro validado de usuarios...';

  ngOnInit(): void {
    void this.router.navigate(['/usuarios']);
  }
}
