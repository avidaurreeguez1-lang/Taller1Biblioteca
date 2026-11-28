import { CommonModule, formatDate } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AutoresService } from '../services/autores.service';
import { DialogoConfirmacionComponent } from '../shared/dialogo-confirmacion';

@Component({
  selector: 'app-autores-lista',
  standalone: true,
  imports: [CommonModule, FormsModule, DialogoConfirmacionComponent],
  templateUrl: './autores-lista.html',
  styleUrls: ['./autores-lista.css']
})
export class AutoresLista implements OnInit {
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
  modalDetalle = false;
  editando = false;
  codaActual = 0;
  form = { nombre: '', ap: '', am: '', genero: 'M' };
  formError = '';
  detalle: any = null;
  fechaImpresion = '';

  constructor(private api: AutoresService) {}

  ngOnInit() {
    this.buscar();
  }

  buscar() {
    this.cargando = true;
    this.error = '';
    this.api.listarAutoresPagina(this.filtro, this.estado, this.pagina).subscribe({
      next: (r: any) => {
        this.filas = r.datos ?? [];
        this.total = r.total ?? 0;
        this.totalPaginas = r.totalPaginas ?? 0;
        this.cargando = false;
      },
      error: () => {
        this.filas = [];
        this.error = 'No se pudo cargar el listado de autores';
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

  nombreCompleto(a: { nombre: string; ap: string | null; am: string | null }): string {
    const ape = `${a.ap ?? ''} ${a.am ?? ''}`.trim();
    return ape ? `${ape}, ${a.nombre}` : a.nombre;
  }

  nuevo() {
    this.editando = false;
    this.codaActual = 0;
    this.form = { nombre: '', ap: '', am: '', genero: 'M' };
    this.formError = '';
    this.modal = true;
  }

  modificar(a: any) {
    this.editando = true;
    this.codaActual = a.coda;
    this.form = {
      nombre: a.nombre ?? '',
      ap: a.ap ?? '',
      am: a.am ?? '',
      genero: a.genero ?? 'M'
    };
    this.formError = '';
    this.modal = true;
  }

  cerrar() {
    this.modal = false;
    this.formError = '';
  }

  cerrarDetalle() {
    this.modalDetalle = false;
    this.detalle = null;
  }

guardar() {
    this.formError = '';
    const nombre = (this.form.nombre || '').trim();
    if (!nombre) {
      this.formError = 'El nombre es obligatorio';
      return;
    }

    const apPaterno = (this.form.ap || '').trim();
    const apMaterno = (this.form.am || '').trim();
    if (!apPaterno && !apMaterno) {
      this.formError = 'Debe ingresar obligatoriamente al menos un apellido (Paterno o Materno)';
      return;
    }
  

    if (!this.form.genero) {
      this.formError = 'Seleccione el género';
      return;
    }
    const datos = {
      nombre,
      ap: apPaterno || null,
      am: apMaterno || null,
      genero: this.form.genero
    };
    if (this.editando) {
      this.confirmar('Modificar', '¿Seguro de modificar los datos del autor?', () => {
        this.api.modificarAutor(this.codaActual, datos).subscribe({
          next: () => {
            this.modal = false;
            this.mensaje = 'Autor modificado';
            this.buscar();
          },
          error: (e: any) => (this.formError = e?.error?.mensaje || e?.error?.error || 'No se pudo modificar el autor')
        });
      });
    } else {
      this.confirmar('Guardar', '¿Seguro de guardar los datos del autor?', () => {
        this.api.crearAutor(datos).subscribe({
          next: () => {
            this.modal = false;
            this.mensaje = 'Autor registrado';
            this.buscar();
          },
          error: (e: any) => (this.formError = e?.error?.mensaje || e?.error?.error || 'No se pudo guardar el autor')
        });
      });
    }
  }

  eliminar(a: any) {
    this.confirmar('Eliminar', '¿Seguro de eliminar los datos del autor?', () => {
      this.api.eliminarAutor(a.coda).subscribe({
        next: () => {
          this.mensaje = 'Autor dado de baja';
          this.buscar();
        },
        error: () => (this.error = 'No se pudo dar de baja el autor')
      });
    });
  }

  habilitar(a: any) {
    this.confirmar('Habilitar', '¿Seguro de habilitar al autor?', () => {
      this.api.habilitarAutor(a.coda).subscribe({
        next: () => {
          this.mensaje = 'Autor habilitado';
          this.buscar();
        },
        error: () => (this.error = 'No se pudo habilitar el autor')
      });
    });
  }

  ver(a: any) {
    this.api.verAutor(a.coda).subscribe({
      next: (d: any) => {
        this.detalle = d;
        this.fechaImpresion = formatDate(new Date(), 'dd-MM-yyyy', 'en-US');
        this.modalDetalle = true;
      },
      error: () => (this.error = 'No se pudieron cargar los datos del autor')
    });
  }

  imprimir() {
    window.print();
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
