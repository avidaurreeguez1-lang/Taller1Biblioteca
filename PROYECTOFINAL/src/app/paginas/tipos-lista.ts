import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TiposService } from '../services/tipos.service';
import { DialogoConfirmacionComponent } from '../shared/dialogo-confirmacion';

@Component({
  selector: 'app-tipos-lista',
  standalone: true,
  imports: [CommonModule, FormsModule, DialogoConfirmacionComponent],
  templateUrl: './tipos-lista.html',
  styleUrls: ['./tipos-lista.css']
})
export class TiposLista implements OnInit {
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
  codtipoActual = 0;
  form = { nombre: '', conDocumento: false };
  formError = '';

  constructor(private api: TiposService) {}

  ngOnInit() {
    this.buscar();
  }

  buscar() {
    this.cargando = true;
    this.error = '';
    this.api.listarTiposPagina(this.filtro, this.estado, this.pagina).subscribe({
      next: (r: any) => {
        this.filas = r.datos ?? [];
        this.total = r.total ?? 0;
        this.totalPaginas = r.totalPaginas ?? 0;
        this.cargando = false;
      },
      error: () => {
        this.filas = [];
        this.error = 'No se pudo cargar el listado de tipos';
        this.cargando = false;
      }
    });
  }

  filtrar() {
    this.pagina = 1;
    this.buscar();
  }

  cambiarEstado(valor: number | null) {
    this.estado = valor;
    this.pagina = 1;
    this.buscar();
  }

  irA(pagina: number) {
    if (pagina < 1 || pagina > this.totalPaginas || pagina === this.pagina) {
      return;
    }
    this.pagina = pagina;
    this.buscar();
  }

  get paginas(): number[] {
    return Array.from({ length: this.totalPaginas }, (_, i) => i + 1);
  }

  nuevo() {
    this.editando = false;
    this.codtipoActual = 0;
    this.form = { nombre: '', conDocumento: false };
    this.formError = '';
    this.modal = true;
  }

  modificar(f: any) {
    this.editando = true;
    this.codtipoActual = f.codtipo;
    this.form = { nombre: f.nombre ?? '', conDocumento: f.sw === 1 };
    this.formError = '';
    this.modal = true;
  }

  cerrar() {
    this.modal = false;
    this.formError = '';
  }

  guardar() {
    this.formError = '';
    const nombre = (this.form.nombre || '').trim();
    if (!nombre) {
      this.formError = 'El nombre es obligatorio';
      return;
    }
    const sw = this.form.conDocumento ? 1 : 0;
    if (this.editando) {
      this.confirmar('Modificar', '¿Seguro de modificar el tipo?', () => {
        this.api.modificarTipo(this.codtipoActual, nombre, sw).subscribe({
          next: () => {
            this.modal = false;
            this.mensaje = 'Tipo modificado';
            this.buscar();
          },
          error: (e: any) => (this.formError = e?.error?.mensaje || e?.error?.error || 'No se pudo modificar el tipo')
        });
      });
    } else {
      this.confirmar('Guardar', '¿Seguro de guardar el tipo?', () => {
        this.api.crearTipo(nombre, sw).subscribe({
          next: () => {
            this.modal = false;
            this.mensaje = 'Tipo registrado';
            this.buscar();
          },
          error: (e: any) => (this.formError = e?.error?.mensaje || e?.error?.error || 'No se pudo guardar el tipo')
        });
      });
    }
  }

  eliminar(f: any) {
    this.confirmar('Eliminar', '¿Seguro de eliminar el tipo?', () => {
      this.api.eliminarTipo(f.codtipo).subscribe({
        next: () => {
          this.mensaje = 'Tipo dado de baja';
          this.buscar();
        },
        error: () => (this.error = 'No se pudo dar de baja el tipo')
      });
    });
  }

  habilitar(f: any) {
    this.confirmar('Habilitar', '¿Seguro de habilitar el tipo?', () => {
      this.api.habilitarTipo(f.codtipo).subscribe({
        next: () => {
          this.mensaje = 'Tipo habilitado';
          this.buscar();
        },
        error: () => (this.error = 'No se pudo habilitar el tipo')
      });
    });
  }

  private confirmar(titulo: string, mensaje: string, accion: () => void) {
    this.dialogoTitulo = titulo;
    this.dialogoMensaje = mensaje;
    this.dialogoAccion = accion;
    this.dialogoVisible = true;
  }

  aceptarDialogo() {
    this.dialogoVisible = false;
    const accion = this.dialogoAccion;
    this.dialogoAccion = null;
    if (accion) {
      accion();
    }
  }

  cancelarDialogo() {
    this.dialogoVisible = false;
    this.dialogoAccion = null;
  }
}
