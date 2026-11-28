import { Component, computed, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { mensajeError } from '../services/api';
import { RolesService } from '../services/roles.service';
import { DialogoConfirmacionComponent } from '../shared/dialogo-confirmacion';

/** B-15: catálogo de roles. Toda transacción pasa por la confirmación B-5. */
@Component({
  selector: 'app-roles-lista',
  standalone: true,
  imports: [FormsModule, DialogoConfirmacionComponent],
  templateUrl: './roles-lista.html',
  styleUrls: ['./admin.css', './roles-lista.css']
})
export class RolesLista implements OnInit {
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

  readonly modal = signal(false);
  readonly editando = signal(false);
  readonly codrActual = signal(0);
  readonly formNombre = signal('');
  readonly formError = signal('');

  constructor(private api: RolesService) {}

  ngOnInit(): void {
    this.buscar();
  }

  buscar(): void {
    this.cargando.set(true);
    this.error.set('');
    this.api.listarRolesPagina(this.filtro(), this.estado(), this.pagina()).subscribe({
      next: (r) => {
        this.filas.set(r?.datos ?? []);
        this.total.set(r?.total ?? 0);
        this.totalPaginas.set(r?.totalPaginas ?? 0);
        this.cargando.set(false);
      },
      error: (e) => {
        this.filas.set([]);
        this.error.set(mensajeError(e, 'No se pudo cargar el listado de roles'));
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

  /** ADMINISTRADOR (CODR 1) no se puede modificar ni dar de baja. */
  esProtegido(f: any): boolean {
    return Number(f?.codr) === 1 ||
      String(f?.nombre ?? '').toUpperCase() === 'ADMINISTRADOR';
  }

  nuevo(): void {
    this.editando.set(false);
    this.codrActual.set(0);
    this.formNombre.set('');
    this.formError.set('');
    this.modal.set(true);
  }

  modificar(f: any): void {
    if (this.esProtegido(f)) return;
    this.editando.set(true);
    this.codrActual.set(Number(f.codr));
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
      this.confirmar('Modificar', '¿Seguro de modificar el rol?', () => {
        this.api.modificarRol(this.codrActual(), nombre).subscribe({
          next: () => {
            this.modal.set(false);
            this.mensaje.set('Rol modificado');
            this.buscar();
          },
          error: (e) => this.error.set(mensajeError(e, 'No se pudo modificar el rol'))
        });
      });
    } else {
      this.confirmar('Guardar', '¿Seguro de guardar el rol?', () => {
        this.api.crearRol(nombre).subscribe({
          next: () => {
            this.modal.set(false);
            this.mensaje.set('Rol registrado');
            this.buscar();
          },
          error: (e) => this.error.set(mensajeError(e, 'No se pudo guardar el rol'))
        });
      });
    }
  }

  eliminar(f: any): void {
    if (this.esProtegido(f)) return;
    this.confirmar('Eliminar', '¿Seguro de dar de baja el rol?', () => {
      this.api.eliminarRol(Number(f.codr)).subscribe({
        next: () => {
          this.mensaje.set('Rol dado de baja');
          this.buscar();
        },
        error: (e) => this.error.set(mensajeError(e, 'No se pudo dar de baja el rol'))
      });
    });
  }

  habilitar(f: any): void {
    if (this.esProtegido(f)) return;
    this.confirmar('Habilitar', '¿Seguro de habilitar el rol?', () => {
      this.api.habilitarRol(Number(f.codr)).subscribe({
        next: () => {
          this.mensaje.set('Rol habilitado');
          this.buscar();
        },
        error: (e) => this.error.set(mensajeError(e, 'No se pudo habilitar el rol'))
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
