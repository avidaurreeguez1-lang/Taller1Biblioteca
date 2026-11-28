import { Component, inject } from '@angular/core';
import {
  AsignacionesConfig,
  AsignacionesLista
} from './asignaciones-lista';
import { AsignacionesService } from '../services/asignaciones.service';
import { UsuariosService } from '../services/usuarios.service';

/** B-19: wrapper de AsignacionesLista (usuarios a la izquierda, roles a la derecha). */
@Component({
  selector: 'app-roles-asignar',
  standalone: true,
  imports: [AsignacionesLista],
  templateUrl: './roles-asignar.html',
  styleUrls: ['./admin.css', './roles-asignar.css']
})
export class RolesAsignar {
  private readonly api = inject(AsignacionesService);
  private readonly usuariosApi = inject(UsuariosService);

  readonly config: AsignacionesConfig = {
    titulo: 'Asignar Roles a Usuarios',
    izquierdaTitulo: 'Usuarios',
    derechaTitulo: 'Roles del usuario',
    textoIzquierda: (f) => {
      const apellidos = [f?.ap, f?.am].filter(Boolean).join(' ');
      const nombre = [apellidos, f?.nombre].filter(Boolean).join(', ');
      return `${nombre} (${f?.login ?? ''})`;
    },
    textoDerecha: (f) => String(f?.nombre ?? ''),
    codigoIzquierda: (f) => String(f?.login ?? ''),
    codigoDerecha: (f) => Number(f?.codr),
    listarIzquierda: (filtro, pagina) =>
      this.usuariosApi.listarUsuariosAsignables(filtro, pagina),
    listarDerecha: (login, filtro, asignado, pagina) =>
      this.api.listarRolesAsignados(String(login), filtro, asignado, pagina),
    guardar: (login, codr, asignado) =>
      this.api.cambiarRolUsuario(String(login), Number(codr), asignado)
  };
}
