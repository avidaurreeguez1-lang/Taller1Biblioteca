import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AreasService } from '../services/areas.service';
import { mensajeError } from '../services/api';
import { DialogoConfirmacionComponent } from '../shared/dialogo-confirmacion';

@Component({
  selector: 'app-areas-lista',
  standalone: true,
  imports: [CommonModule, FormsModule, DialogoConfirmacionComponent],
  templateUrl: './areas-lista.html',
  styleUrls: ['./areas-lista.css']
})
export class AreasLista implements OnInit {
  filtro = '';
  estado: number | null = 1;
  pagina = 1;
  filas: any[] = [];
  total = 0;
  totalPaginas = 0;
  cargando = false;
  mensaje = '';
  error = '';
  dialogoVisible = false;
  dialogoTitulo = 'Confirmación';
  dialogoMensaje = '';
  dialogoAccion: (() => void) | null = null;
  modal = false;
  editando = false;
  codaActual = 0;
  form = { nombre: '' };
  formError = '';

  constructor(private api: AreasService) {}

  ngOnInit() { this.buscar(); }

  buscar() {
    this.cargando = true;
    this.error = '';
    this.api.listarAreasPagina(this.filtro, this.estado, this.pagina).subscribe({
      next: (r: any) => {
        this.filas = r.datos ?? [];
        this.total = r.total ?? 0;
        this.totalPaginas = r.totalPaginas ?? 0;
        this.cargando = false;
      },
      error: () => { this.error = 'No se pudo cargar el listado de áreas'; this.cargando = false; }
    });
  }

  filtrar() { this.pagina = 1; this.buscar(); }
  cambiarEstado(v: number | null) { this.estado = v; this.pagina = 1; this.buscar(); }
  irA(p: number) { if (p < 1 || p > this.totalPaginas || p === this.pagina) return; this.pagina = p; this.buscar(); }
  get paginas(): number[] { return Array.from({ length: this.totalPaginas }, (_, i) => i + 1); }

  nuevo() { this.editando = false; this.codaActual = 0; this.form = { nombre: '' }; this.formError = ''; this.modal = true; }
  modificar(f: any) { this.editando = true; this.codaActual = f.coda; this.form = { nombre: f.nombre }; this.formError = ''; this.modal = true; }
  cerrar() { this.modal = false; this.formError = ''; }

  guardar() {
    this.formError = '';
    const nombre = (this.form.nombre || '').trim();
    if (!nombre) { this.formError = 'El nombre es obligatorio'; return; }
    if (this.editando) {
      this.confirmar('Modificar', '¿Seguro de modificar el área?', () => {
        this.api.modificarArea(this.codaActual, nombre).subscribe({
          next: () => { this.modal = false; this.mensaje = 'Área modificada'; this.buscar(); },
          error: (e) => { const m = mensajeError(e, 'No se pudo modificar el área'); this.error = m; this.formError = m; }
        });
      });
    } else {
      this.confirmar('Guardar', '¿Seguro de guardar el área?', () => {
        this.api.crearArea(nombre).subscribe({
          next: () => { this.modal = false; this.mensaje = 'Área registrada'; this.buscar(); },
          error: (e) => { const m = mensajeError(e, 'No se pudo guardar el área'); this.error = m; this.formError = m; }
        });
      });
    }
  }

  eliminar(f: any) {
    this.confirmar('Eliminar', '¿Seguro de eliminar el área?', () => {
      this.api.eliminarArea(f.coda).subscribe({
        next: () => { this.mensaje = 'Área dada de baja'; this.buscar(); },
        error: () => (this.error = 'No se pudo dar de baja el área')
      });
    });
  }

  habilitar(f: any) {
    this.confirmar('Habilitar', '¿Seguro de habilitar el área?', () => {
      this.api.habilitarArea(f.coda).subscribe({
        next: () => { this.mensaje = 'Área habilitada'; this.buscar(); },
        error: () => (this.error = 'No se pudo habilitar el área')
      });
    });
  }

  private confirmar(titulo: string, mensaje: string, accion: () => void) {
    this.dialogoTitulo = titulo; this.dialogoMensaje = mensaje; this.dialogoAccion = accion; this.dialogoVisible = true;
  }
  aceptarDialogo() { this.dialogoVisible = false; const a = this.dialogoAccion; this.dialogoAccion = null; if (a) a(); }
  cancelarDialogo() { this.dialogoVisible = false; this.dialogoAccion = null; }
}