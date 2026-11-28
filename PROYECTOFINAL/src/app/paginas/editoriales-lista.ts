import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EditorialesService } from '../services/editoriales.service';
import { DialogoConfirmacionComponent } from '../shared/dialogo-confirmacion';

@Component({
  selector: 'app-editoriales-lista',
  standalone: true,
  imports: [CommonModule, FormsModule, DialogoConfirmacionComponent],
  templateUrl: './editoriales-lista.html',
  styleUrls: ['./editoriales-lista.css']
})
export class EditorialesLista implements OnInit {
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
  codeActual = 0;
  form = { nombre: '' };
  formError = '';

  constructor(private api: EditorialesService) {}

  ngOnInit() {
    this.buscar();
  }

  buscar() {
    this.cargando = true;
    this.error = '';
    this.api.listarEditorialesPagina(this.filtro, this.estado, this.pagina).subscribe({
      next: (r: any) => {
        this.filas = r.datos ?? [];
        this.total = r.total ?? 0;
        this.totalPaginas = r.totalPaginas ?? 0;
        this.cargando = false;
      },
      error: () => {
        this.filas = [];
        this.error = 'No se pudo cargar el listado de editoriales';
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
    this.codeActual = 0;
    this.form = { nombre: '' };
    this.formError = '';
    this.modal = true;
  }

  modificar(f: any) {
    this.editando = true;
    this.codeActual = f.code;
    this.form = { nombre: f.nombre ?? '' };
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
    if (this.editando) {
      this.confirmar('Modificar', '¿Seguro de modificar la editorial?', () => {
        this.api.modificarEditorial(this.codeActual, nombre).subscribe({
          next: () => {
            this.modal = false;
            this.mensaje = 'Editorial modificada';
            this.buscar();
          },
          error: (e: any) => (this.formError = e?.error?.mensaje || e?.error?.error || 'No se pudo modificar la editorial')
        });
      });
    } else {
      this.confirmar('Guardar', '¿Seguro de guardar la editorial?', () => {
        this.api.crearEditorial(nombre).subscribe({
          next: () => {
            this.modal = false;
            this.mensaje = 'Editorial registrada';
            this.buscar();
          },
          error: (e: any) => (this.formError = e?.error?.mensaje || e?.error?.error || 'No se pudo guardar la editorial')
        });
      });
    }
  }

  eliminar(f: any) {
    this.confirmar('Eliminar', '¿Seguro de eliminar la editorial?', () => {
      this.api.eliminarEditorial(f.code).subscribe({
        next: () => {
          this.mensaje = 'Editorial dada de baja';
          this.buscar();
        },
        error: () => (this.error = 'No se pudo dar de baja la editorial')
      });
    });
  }

  habilitar(f: any) {
    this.confirmar('Habilitar', '¿Seguro de habilitar la editorial?', () => {
      this.api.habilitarEditorial(f.code).subscribe({
        next: () => {
          this.mensaje = 'Editorial habilitada';
          this.buscar();
        },
        error: () => (this.error = 'No se pudo habilitar la editorial')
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
