import { Component, computed, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { mensajeError } from '../services/api';
import { MenusService } from '../services/menus.service';
import { DialogoConfirmacionComponent } from '../shared/dialogo-confirmacion';

/** B-16: catálogo de menús. Toda transacción pasa por la confirmación B-5. */
@Component({
  selector: 'app-menus-lista',
  standalone: true,
  imports: [FormsModule, DialogoConfirmacionComponent],
  templateUrl: './menus-lista.html',
  styleUrls: ['./admin.css', './menus-lista.css']
})
export class MenusLista implements OnInit {
  readonly filtro = signal('');
  readonly estado = signal<number | null>(1);
  readonly pagina = signal(1);
  readonly filas = signal<any[]>([]);
  readonly total = signal(0);
  readonly totalPaginas = signal(0);
  readonly cargando = signal(false);
  readonly mensaje = signal('');
  readonly error = signal('');
  readonly paginas = computed(() =>
    Array.from({ length: this.totalPaginas() }, (_, i) => i + 1)
  );

  readonly dialogoVisible = signal(false);
  readonly dialogoTitulo = signal('Confirmación');
  readonly dialogoMensaje = signal('');
  private accionPendiente: (() => void) | null = null;
  private consultaLista?: Subscription;

  readonly modal = signal(false);
  readonly editando = signal(false);
  readonly codmActual = signal(0);
  readonly formNombre = signal('');
  readonly formError = signal('');

  constructor(private api: MenusService) {}

  ngOnInit(): void {
    this.buscar();
  }

  buscar(): void {
    this.consultaLista?.unsubscribe();
    this.cargando.set(true);
    this.error.set('');
    this.consultaLista = this.api.listarMenusPagina(this.filtro(), this.estado(), this.pagina()).subscribe({
      next: (r) => {
        const ultimaPagina = r?.totalPaginas ?? 1;
        if (this.pagina() > ultimaPagina && ultimaPagina > 0) {
          this.pagina.set(ultimaPagina);
          this.buscar();
          return;
        }
        this.filas.set(r?.datos ?? []);
        this.total.set(r?.total ?? 0);
        this.totalPaginas.set(r?.totalPaginas ?? 0);
        this.cargando.set(false);
      },
      error: (e) => {
        this.filas.set([]);
        this.total.set(0);
        this.totalPaginas.set(0);
        this.error.set(mensajeError(e, 'No se pudo cargar el listado de menús'));
        this.cargando.set(false);
      }
    });
  }

  filtrar(): void {
    this.pagina.set(1);
    this.buscar();
  }

  cambiarEstado(valor: number | null): void {
    this.estado.set(valor);
    this.pagina.set(1);
    this.buscar();
  }

  irA(p: number): void {
    if (p < 1 || p > this.totalPaginas() || p === this.pagina()) return;
    this.pagina.set(p);
    this.buscar();
  }

  nuevo(): void {
    this.editando.set(false);
    this.codmActual.set(0);
    this.formNombre.set('');
    this.formError.set('');
    this.modal.set(true);
  }

  modificar(f: any): void {
    this.editando.set(true);
    this.codmActual.set(Number(f.codm));
    this.formNombre.set(String(f.nombre ?? ''));
    this.formError.set('');
    this.modal.set(true);
  }

  cerrar(): void {
    this.modal.set(false);
    this.formError.set('');
  }

  guardar(): void {
    const nombre = this.formNombre().trim();
    if (!nombre) {
      this.formError.set('El nombre es obligatorio');
      return;
    }
    if (this.editando()) {
      this.confirmar('Modificar', '¿Seguro de modificar el menú?', () => {
        this.api.modificarMenu(this.codmActual(), nombre).subscribe({
          next: () => {
            this.modal.set(false);
            this.mensaje.set('Menú modificado');
            this.buscar();
          },
          error: (e) => this.error.set(mensajeError(e, 'No se pudo modificar el menú'))
        });
      });
    } else {
      this.confirmar('Guardar', '¿Seguro de guardar el menú?', () => {
        this.api.crearMenu(nombre).subscribe({
          next: () => {
            this.modal.set(false);
            this.mensaje.set('Menú registrado');
            this.buscar();
          },
          error: (e) => this.error.set(mensajeError(e, 'No se pudo guardar el menú'))
        });
      });
    }
  }

  eliminar(f: any): void {
    this.confirmar('Dar de baja', '¿Seguro de dar de baja el menú?', () => {
      this.mensaje.set('');
      this.error.set('');
      this.api.eliminarMenu(Number(f.codm)).subscribe({
        next: () => {
          this.mensaje.set('Menú dado de baja');
          this.buscar();
        },
        error: (e) => this.error.set(mensajeError(e, 'No se pudo dar de baja el menú'))
      });
    });
  }

  habilitar(f: any): void {
    this.confirmar('Habilitar', '¿Seguro de habilitar el menú?', () => {
      this.mensaje.set('');
      this.error.set('');
      this.api.habilitarMenu(Number(f.codm)).subscribe({
        next: () => {
          this.mensaje.set('Menú habilitado');
          this.buscar();
        },
        error: (e) => this.error.set(mensajeError(e, 'No se pudo habilitar el menú'))
      });
    });
  }

  private confirmar(titulo: string, mensaje: string, accion: () => void): void {
    this.dialogoTitulo.set(titulo);
    this.dialogoMensaje.set(mensaje);
    this.accionPendiente = accion;
    this.dialogoVisible.set(true);
  }

  aceptarDialogo(): void {
    this.dialogoVisible.set(false);
    const accion = this.accionPendiente;
    this.accionPendiente = null;
    if (accion) accion();
  }

  cancelarDialogo(): void {
    this.dialogoVisible.set(false);
    this.accionPendiente = null;
  }
}
