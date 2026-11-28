import { Component, inject } from '@angular/core';
import {
  AsignacionesConfig,
  AsignacionesLista
} from './asignaciones-lista';
import { AsignacionesService } from '../services/asignaciones.service';
import { MenusService } from '../services/menus.service';

/** B-17: wrapper de AsignacionesLista (menús a la izquierda, procesos a la derecha). */
@Component({
  selector: 'app-procesos-lista',
  standalone: true,
  imports: [AsignacionesLista],
  templateUrl: './procesos-lista.html',
  styleUrls: ['./admin.css', './procesos-lista.css']
})
export class ProcesosLista {
  private readonly api = inject(AsignacionesService);
  private readonly menusApi = inject(MenusService);

  readonly config: AsignacionesConfig = {
    titulo: 'Asignar Procesos a Menús',
    izquierdaTitulo: 'Menús',
    derechaTitulo: 'Procesos del menú',
    textoIzquierda: (f) => String(f?.nombre ?? ''),
    textoDerecha: (f) =>
      String(f?.nombre ?? '') + (f?.enlace ? ` (${f.enlace})` : ''),
    codigoIzquierda: (f) => Number(f?.codm),
    numeracionIzquierdaPorPagina: 10,
    codigoDerecha: (f) => Number(f?.codp),
    listarIzquierda: (filtro, pagina) => this.menusApi.listarMenusPagina(filtro, null, pagina),
    listarDerecha: (codm, filtro, asignado, pagina) =>
      this.api.listarProcesosAsignados(Number(codm), filtro, asignado, pagina),
    guardar: (codm, codp, asignado) =>
      this.api.cambiarProcesoMenu(Number(codm), Number(codp), asignado)
  };
}
