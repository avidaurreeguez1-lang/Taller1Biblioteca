import { Component, inject } from '@angular/core';
import {
  AsignacionesConfig,
  AsignacionesLista
} from './asignaciones-lista';
import { AsignacionesService } from '../services/asignaciones.service';
import { RolesService } from '../services/roles.service';

/** B-18: wrapper de AsignacionesLista (roles a la izquierda, menús a la derecha). */
@Component({
  selector: 'app-menus-asignar',
  standalone: true,
  imports: [AsignacionesLista],
  templateUrl: './menus-asignar.html',
  styleUrls: ['./admin.css', './menus-asignar.css']
})
export class MenusAsignar {
  private readonly api = inject(AsignacionesService);
  private readonly rolesApi = inject(RolesService);

  readonly config: AsignacionesConfig = {
    titulo: 'Asignar Menús a Roles',
    izquierdaTitulo: 'Roles',
    derechaTitulo: 'Menús del rol',
    textoIzquierda: (f) => String(f?.nombre ?? ''),
    textoDerecha: (f) => String(f?.nombre ?? ''),
    codigoIzquierda: (f) => Number(f?.codr),
    codigoDerecha: (f) => Number(f?.codm),
    numeracionDerechaPorPagina: 10,
    listarIzquierda: (filtro, pagina) => this.rolesApi.listarRolesPagina(filtro, null, pagina),
    listarDerecha: (codr, filtro, asignado, pagina) =>
      this.api.listarMenusAsignados(Number(codr), filtro, asignado, pagina),
    guardar: (codr, codm, asignado) =>
      this.api.cambiarMenuRol(Number(codr), Number(codm), asignado)
  };
}
