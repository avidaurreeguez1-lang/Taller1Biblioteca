import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { mensajeError } from '../services/api';
import { DevolucionesService } from '../services/devoluciones.service';
import { PersonasService } from '../services/personas.service';
import { PrestamosService } from '../services/prestamos.service';
import { Auth } from '../services/auth';
import { DialogoConfirmacionComponent } from '../shared/dialogo-confirmacion';

type Situacion = '' | 'PRESTADO' | 'DEVUELTO';

@Component({
  selector: 'app-devoluciones-lista',
  standalone: true,
  imports: [CommonModule, FormsModule, DialogoConfirmacionComponent],
  templateUrl: './devoluciones-lista.html',
  styleUrls: ['./devoluciones-lista.css']
})
export class DevolucionesLista implements OnInit {
  // Angular no permite invocar el global String() desde la plantilla.
  readonly String = String;

  // Filtros
  readonly fechaIni = signal('');
  readonly fechaFin = signal('');
  readonly ci = signal<number | null>(null);
  readonly codinv = signal<number | null>(null);
  readonly situacion = signal<Situacion>('');
  readonly estado = signal<number | null>(1);

  // Paginación en servidor (15 por página)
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

  readonly personas = signal<any[]>([]);
  readonly prestamos = signal<any[]>([]);

  // Detalle de la devolución seleccionada
  readonly coddSel = signal<number | null>(null);
  readonly detalle = signal<any | null>(null);

  // Modal de nueva devolución
  readonly modal = signal(false);
  readonly form = signal<{ fecha: string; codp: number | null }>({ fecha: '', codp: null });
  readonly formError = signal('');
  readonly ejemplaresModal = signal<any[]>([]);
  readonly marcadosModal = signal<Record<number, boolean>>({});
  readonly cargandoEjemplares = signal(false);
  readonly guardando = signal(false);
  readonly haySeleccion = computed(() => Object.values(this.marcadosModal()).some(Boolean));
  private consultaEjemplares?: Subscription;

  // B-5
  readonly dialogoVisible = signal(false);
  readonly dialogoTitulo = signal('Confirmación');
  readonly dialogoMensaje = signal('');
  readonly dialogoAccion = signal<(() => void) | null>(null);

  constructor(
    private api: DevolucionesService,
    private prestamosApi: PrestamosService,
    private personasApi: PersonasService,
    private auth: Auth
  ) {}

  ngOnInit() {
    this.personasApi.listarPersonasConCi().subscribe({
      next: (r: any[]) => this.personas.set(r ?? []),
      error: (e: any) => this.error.set(mensajeError(e, 'No se pudo cargar el público'))
    });
    this.prestamosApi.listarPrestamosTodos(1).subscribe({
      next: (r: any[]) => this.prestamos.set(r ?? []),
      error: () => undefined
    });
    this.buscar();
  }

  buscar() {
    this.cargando.set(true);
    this.error.set('');
    this.api
      .listarDevolucionesPagina(
        this.fechaIni(),
        this.fechaFin(),
        this.ci(),
        this.codinv(),
        this.situacion(),
        this.estado(),
        this.pagina()
      )
      .subscribe({
        next: (r: any) => {
          this.filas.set(r?.datos ?? []);
          this.total.set(r?.total ?? 0);
          this.totalPaginas.set(r?.totalPaginas ?? 0);
          this.cargando.set(false);
        },
        error: (e: any) => {
          this.filas.set([]);
          this.error.set(mensajeError(e, 'No se pudo cargar el listado de devoluciones'));
          this.cargando.set(false);
        }
      });
  }

  filtrar() {
    this.pagina.set(1);
    this.buscar();
  }

  cambiarCi(v: string) {
    this.ci.set(v === '' ? null : Number(v));
    this.filtrar();
  }

  cambiarSituacion(v: string) {
    this.situacion.set(v as Situacion);
    this.filtrar();
  }

  cambiarEstado(v: string) {
    this.estado.set(v === '' ? null : Number(v));
    this.filtrar();
  }

  cambiarCodinv(v: string) {
    this.codinv.set(v === '' ? null : Number(v));
    this.filtrar();
  }

  irA(p: number) {
    if (p < 1 || p > this.totalPaginas() || p === this.pagina()) return;
    this.pagina.set(p);
    this.buscar();
  }

  seleccionar(f: any) {
    this.coddSel.set(f.codd);
    this.detalle.set(null);
    this.api.detalleDevolucion(f.codd).subscribe({
      next: (d: any) => {
        if (this.coddSel() === f.codd) this.detalle.set(d);
      },
      error: (e: any) => this.error.set(mensajeError(e, 'No se pudo cargar el detalle de la devolución'))
    });
  }

  private cargarPrestamo(codp: number) {
    this.cargandoEjemplares.set(true);
    this.consultaEjemplares = this.prestamosApi.detallePrestamo(codp).subscribe({
      next: (d: any) => {
        const lista: any[] = Array.isArray(d) ? d : d?.ejemplares ?? [];
        const pendientes = lista.filter((e) => e.devuelto === 0 || e.devuelto === false);
        const marcados: Record<number, boolean> = {};
        pendientes.forEach((e) => {
          marcados[Number(e.codinv)] = true;
        });
        this.ejemplaresModal.set(pendientes);
        this.marcadosModal.set(marcados);
        this.cargandoEjemplares.set(false);
      },
      error: (e: any) => {
        this.formError.set(mensajeError(e, 'No se pudo cargar los ejemplares del préstamo'));
        this.cargandoEjemplares.set(false);
      }
    });
  }

  esDevuelto(e: any): boolean {
    return e?.devuelto === 1 || e?.devuelto === true;
  }

  toggle(codinv: number, checked: boolean) {
    this.marcadosModal.update((m) => ({ ...m, [codinv]: checked }));
  }

  nuevo() {
    this.form.set({ fecha: this.fechaISO(new Date()), codp: null });
    this.formError.set('');
    this.ejemplaresModal.set([]);
    this.marcadosModal.set({});
    this.prestamosApi.listarPrestamosTodos(1).subscribe({
      next: (r: any[]) => this.prestamos.set(r ?? []),
      error: () => undefined
    });
    this.modal.set(true);
  }

  setFecha(v: string) {
    this.form.update((f) => ({ ...f, fecha: v }));
  }

  cambiarPrestamo(v: string) {
    this.consultaEjemplares?.unsubscribe();
    this.cargandoEjemplares.set(false);
    this.formError.set('');
    const codp = v === '' ? null : Number(v);
    this.form.update((f) => ({ ...f, codp }));
    this.ejemplaresModal.set([]);
    this.marcadosModal.set({});
    if (codp) this.cargarPrestamo(codp);
  }

  cerrar() {
    if (this.guardando()) return;
    this.consultaEjemplares?.unsubscribe();
    this.cargandoEjemplares.set(false);
    this.modal.set(false);
    this.formError.set('');
  }

  guardar() {
    if (this.guardando() || this.cargandoEjemplares() || this.dialogoVisible()) return;
    this.formError.set('');
    const f = this.form();
    if (!f.codp) {
      this.formError.set('Seleccione el préstamo');
      return;
    }
    const sel = this.ejemplaresModal()
      .map((e) => Number(e.codinv))
      .filter((codinv) => this.marcadosModal()[codinv]);
    if (sel.length === 0) {
      this.formError.set('Seleccione al menos un ejemplar a devolver');
      return;
    }
    this.confirmarGuardar({
      fecha: f.fecha || this.fechaISO(new Date()),
      login: this.auth.getLogin(),
      codp: f.codp,
      ejemplares: sel
    });
  }

  private confirmarGuardar(datos: any) {
    this.confirmar('Guardar', '¿Seguro de registrar la devolución?', () => {
      this.guardando.set(true);
      this.api.crearDevolucion(datos).subscribe({
        next: () => {
          this.guardando.set(false);
          this.cerrar();
          this.mensaje.set('Devolución registrada');
          this.limpiarSeleccion();
          this.buscar();
        },
        error: (e: any) => {
          this.guardando.set(false);
          const mensaje = mensajeError(e, 'No se pudo registrar la devolución');
          this.formError.set(mensaje);
          this.error.set(mensaje);
        }
      });
    });
  }

  private limpiarSeleccion() {
    this.coddSel.set(null);
    this.detalle.set(null);
  }

  eliminar(f: any) {
    this.confirmar('Eliminar', '¿Seguro de dar de baja la devolución?', () => {
      this.api.eliminarDevolucion(f.codd).subscribe({
        next: () => {
          this.mensaje.set('Devolución dada de baja');
          this.buscar();
        },
        error: (e: any) => this.error.set(mensajeError(e, 'No se pudo dar de baja la devolución'))
      });
    });
  }

  habilitar(f: any) {
    this.confirmar('Habilitar', '¿Seguro de habilitar la devolución?', () => {
      this.api.habilitarDevolucion(f.codd).subscribe({
        next: () => {
          this.mensaje.set('Devolución habilitada');
          this.buscar();
        },
        error: (e: any) => this.error.set(mensajeError(e, 'No se pudo habilitar la devolución'))
      });
    });
  }

  private fechaISO(d: Date): string {
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${m}-${dia}`;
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
