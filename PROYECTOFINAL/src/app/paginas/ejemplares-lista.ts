import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { mensajeError } from '../services/api';
import { EjemplaresService } from '../services/ejemplares.service';
import { TextosService } from '../services/textos.service';
import { Auth } from '../services/auth';
import { DialogoConfirmacionComponent } from '../shared/dialogo-confirmacion';

@Component({
  selector: 'app-ejemplares-lista',
  standalone: true,
  imports: [CommonModule, FormsModule, DialogoConfirmacionComponent],
  templateUrl: './ejemplares-lista.html',
  styleUrls: ['./ejemplares-lista.css']
})
export class EjemplaresLista implements OnInit {
  // Angular no permite invocar el global String() desde la plantilla.
  readonly String = String;

  // Listado superior de textos (10 por página, radio para elegir)
  readonly filtroTexto = signal('');
  readonly textos = signal<any[]>([]);
  readonly paginaTextos = signal(1);
  readonly totalTextos = signal(0);
  readonly totalPaginasTextos = signal(0);
  readonly paginasTextos = computed(() =>
    Array.from({ length: this.totalPaginasTextos() }, (_, i) => i + 1)
  );
  readonly textoSel = signal<any | null>(null);

  // Listado inferior de ejemplares del texto elegido (10 por página)
  readonly estado = signal<number | null>(1);
  readonly pagina = signal(1);
  readonly filas = signal<any[]>([]);
  readonly total = signal(0);
  readonly totalPaginas = signal(0);
  readonly paginas = computed(() =>
    Array.from({ length: this.totalPaginas() }, (_, i) => i + 1)
  );
  readonly cargando = signal(false);
  readonly mensaje = signal('');
  readonly error = signal('');

  // Modal
  readonly modal = signal(false);
  readonly editando = signal(false);
  readonly codinvActual = signal(0);
  readonly form = signal<{ codinv: number | null }>({ codinv: null });
  readonly formError = signal('');

  // B-5
  readonly dialogoVisible = signal(false);
  readonly dialogoTitulo = signal('Confirmación');
  readonly dialogoMensaje = signal('');
  readonly dialogoAccion = signal<(() => void) | null>(null);

  constructor(
    private api: EjemplaresService,
    private textosApi: TextosService,
    private auth: Auth
  ) {}

  ngOnInit() {
    this.buscarTextos();
  }

  buscarTextos() {
    this.textosApi
      .listarTextosPagina(this.filtroTexto(), null, null, null, 1, this.paginaTextos())
      .subscribe({
        next: (r: any) => {
          const datos: any[] = r?.datos ?? [];
          this.textos.set(datos);
          this.totalTextos.set(r?.total ?? 0);
          this.totalPaginasTextos.set(r?.totalPaginas ?? 0);
          // El alta requiere un texto elegido. Se selecciona el primero para
          // que el boton "+ Nuevo Ejemplar" no aparezca muerto al entrar.
          const actual = this.textoSel();
          if (!actual || !datos.some((t) => t.codt === actual.codt)) {
            if (datos.length > 0) {
              this.seleccionarTexto(datos[0]);
            } else {
              this.textoSel.set(null);
              this.buscar();
            }
          }
        },
        error: (e: any) => this.error.set(mensajeError(e, 'No se pudo cargar el listado de textos'))
      });
  }

  filtrarTextos() {
    this.paginaTextos.set(1);
    this.buscarTextos();
  }

  irATexto(p: number) {
    if (p < 1 || p > this.totalPaginasTextos() || p === this.paginaTextos()) return;
    this.paginaTextos.set(p);
    this.buscarTextos();
  }

  seleccionarTexto(t: any) {
    this.textoSel.set(t);
    this.pagina.set(1);
    this.estado.set(1);
    this.buscar();
  }

  buscar() {
    const t = this.textoSel();
    if (!t) {
      this.filas.set([]);
      this.total.set(0);
      this.totalPaginas.set(0);
      return;
    }
    this.cargando.set(true);
    this.error.set('');
    this.api
      .listarEjemplaresPagina('', t.codt, null, this.estado(), this.pagina())
      .subscribe({
        next: (r: any) => {
          this.filas.set(r?.datos ?? []);
          this.total.set(r?.total ?? 0);
          this.totalPaginas.set(r?.totalPaginas ?? 0);
          this.cargando.set(false);
        },
        error: (e: any) => {
          this.filas.set([]);
          this.error.set(mensajeError(e, 'No se pudo cargar el listado de ejemplares'));
          this.cargando.set(false);
        }
      });
  }

  cambiarEstado(v: string) {
    this.estado.set(v === '' ? null : Number(v));
    this.pagina.set(1);
    this.buscar();
  }

  irA(p: number) {
    if (p < 1 || p > this.totalPaginas() || p === this.pagina()) return;
    this.pagina.set(p);
    this.buscar();
  }

  nuevo() {
    if (!this.textoSel()) {
      this.error.set('Seleccione primero un texto del listado superior');
      return;
    }
    this.editando.set(false);
    this.codinvActual.set(0);
    this.form.set({ codinv: null });
    this.formError.set('');
    this.modal.set(true);
  }

  modificar(f: any) {
    this.editando.set(true);
    this.codinvActual.set(f.codinv);
    this.form.set({ codinv: f.codinv });
    this.formError.set('');
    this.modal.set(true);
  }

  cerrar() {
    this.modal.set(false);
    this.formError.set('');
  }

  setCodinv(valor: string) {
    this.form.set({ codinv: valor === '' ? null : Number(valor) });
  }

  guardar() {
    this.formError.set('');
    const codinv = this.form().codinv;
    if (!codinv || codinv <= 0) {
      this.formError.set('El Nro. de inventario es obligatorio');
      return;
    }
    const texto = this.textoSel();
    if (!texto) {
      this.formError.set('Seleccione el texto');
      return;
    }

    // Antes de confirmar se verifica si el número ya está registrado.
    this.api.existeEjemplar(codinv, this.editando() ? this.codinvActual() : 0).subscribe({
      next: (r: any) => {
        if (r === true || r?.existe === true) {
          this.formError.set('El Nro. de inventario ya está registrado');
          return;
        }
        this.confirmar(
          this.editando() ? 'Modificar' : 'Guardar',
          '¿Seguro de guardar el ejemplar?',
          () => this.enviar(codinv, texto.codt)
        );
      },
      error: (e: any) => this.formError.set(mensajeError(e, 'No se pudo validar el inventario'))
    });
  }

  private enviar(codinv: number, codt: number) {
    const datos = { codinv, codt, login: this.auth.getLogin() };
    this.cargando.set(true);
    const peticion = this.editando()
      ? this.api.modificarEjemplar(this.codinvActual(), datos)
      : this.api.crearEjemplar(datos);

    peticion.subscribe({
      next: () => {
        this.cargando.set(false);
        this.modal.set(false);
        this.mensaje.set(this.editando() ? 'Ejemplar modificado' : 'Ejemplar registrado');
        this.buscar();
      },
      error: (e: any) => {
        this.cargando.set(false);
        this.formError.set(mensajeError(e, 'No se pudo guardar el ejemplar'));
      }
    });
  }

  eliminar(f: any) {
    this.confirmar('Eliminar', '¿Seguro de dar de baja el ejemplar?', () => {
      this.api.eliminarEjemplar(f.codinv, this.auth.getLogin()).subscribe({
        next: () => {
          this.mensaje.set('Ejemplar dado de baja');
          this.buscar();
        },
        error: (e: any) => this.error.set(mensajeError(e, 'No se pudo dar de baja el ejemplar'))
      });
    });
  }

  habilitar(f: any) {
    this.confirmar('Habilitar', '¿Seguro de habilitar el ejemplar?', () => {
      this.api.habilitarEjemplar(f.codinv).subscribe({
        next: () => {
          this.mensaje.set('Ejemplar habilitado');
          this.buscar();
        },
        error: (e: any) => this.error.set(mensajeError(e, 'No se pudo habilitar el ejemplar'))
      });
    });
  }

  private confirmar(titulo: string, mensaje: string, accion: () => void) {
    this.dialogoTitulo.set(titulo);
    this.dialogoMensaje.set(mensaje);
    this.dialogoAccion.set(accion);
    this.dialogoVisible.set(true);
  }

  aceptarDialogo() {
    this.dialogoVisible.set(false);
    const accion = this.dialogoAccion();
    this.dialogoAccion.set(null);
    if (accion) accion();
  }

  cancelarDialogo() {
    this.dialogoVisible.set(false);
    this.dialogoAccion.set(null);
  }
}
