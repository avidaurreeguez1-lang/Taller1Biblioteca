import { CommonModule, formatDate } from '@angular/common';
import { Component, OnInit, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { mensajeError } from '../services/api';
import { EjemplaresService } from '../services/ejemplares.service';
import { PersonasService } from '../services/personas.service';
import { PrestamosService } from '../services/prestamos.service';
import { Auth } from '../services/auth';
import { DialogoConfirmacionComponent } from '../shared/dialogo-confirmacion';

type TipoPrestamo = 'SALA' | 'DOMICILIO';
type PrestamoForm = {
  fecha: string;
  fini: string;
  ffin: string;
  tipo: TipoPrestamo;
  ci: number | null;
};

@Component({
  selector: 'app-prestamos-lista',
  standalone: true,
  imports: [CommonModule, FormsModule, DialogoConfirmacionComponent],
  templateUrl: './prestamos-lista.html',
  styleUrls: ['./prestamos-lista.css']
})
export class PrestamosLista implements OnInit {
  // Angular no permite invocar el global String() desde la plantilla.
  readonly String = String;

  // Filtros
  readonly fechaIni = signal('');
  readonly fechaFin = signal('');
  readonly ci = signal<number | null>(null);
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
  readonly personasActivas = computed(() => this.personas().filter(p => p.estado === 1));
  readonly codpSel = signal<number | null>(null);
  readonly filaSel = signal<any | null>(null);
  readonly detalle = signal<any[]>([]);

  // Comprobante imprimible
  readonly comprobante = signal<any[]>([]);
  readonly modalComprobante = signal(false);
  readonly fechaImpresion = signal('');

  // Modal de alta / modificación
  readonly modal = signal(false);
  readonly editando = signal(false);
  readonly codpActual = signal(0);
  readonly form = signal<PrestamoForm>({ fecha: '', fini: '', ffin: '', tipo: 'SALA', ci: null });
  readonly formError = signal('');
  readonly ejemplaresLibres = signal<any[]>([]);
  readonly ejemplaresEdicion = signal<any[]>([]);
  readonly filasEj = signal<Array<{ codinv: number | null }>>([{ codinv: null }]);

  // B-5
  readonly dialogoVisible = signal(false);
  readonly dialogoTitulo = signal('Confirmación');
  readonly dialogoMensaje = signal('');
  readonly dialogoAccion = signal<(() => void) | null>(null);

  constructor(
    private api: PrestamosService,
    private ejemplaresApi: EjemplaresService,
    private personasApi: PersonasService,
    private auth: Auth
  ) {}

  ngOnInit() {
    this.cargarPersonas();
    this.buscar();
  }

  private cargarPersonas() {
    this.personasApi.listarPersonasConCi().subscribe({
      next: (r: any[]) => this.personas.set(r ?? []),
      error: (e: any) => this.error.set(mensajeError(e, 'No se pudo cargar el público'))
    });
  }

  buscar() {
    this.cargando.set(true);
    this.error.set('');
    this.api
      .listarPrestamosPagina(this.fechaIni(), this.fechaFin(), this.ci(), this.estado(), this.pagina())
      .subscribe({
        next: (r: any) => {
          this.filas.set(r?.datos ?? []);
          this.total.set(r?.total ?? 0);
          this.totalPaginas.set(r?.totalPaginas ?? 0);
          this.cargando.set(false);
        },
        error: (e: any) => {
          this.filas.set([]);
          this.error.set(mensajeError(e, 'No se pudo cargar el listado de préstamos'));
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

  cambiarEstado(v: string) {
    this.estado.set(v === '' ? null : Number(v));
    this.filtrar();
  }

  irA(p: number) {
    if (p < 1 || p > this.totalPaginas() || p === this.pagina()) return;
    this.pagina.set(p);
    this.buscar();
  }

  seleccionar(f: any) {
    this.codpSel.set(f.codp);
    this.detalle.set([]);
    this.cargarDetalle(f, 'detalle');
  }

  ver(f: any) {
    this.cargarDetalle(f, 'comprobante');
  }

  /** detallePrestamo devuelve directamente el array de ejemplares. */
  private cargarDetalle(f: any, modo: 'detalle' | 'comprobante') {
    this.filaSel.set(f);
    this.api.detallePrestamo(f.codp).subscribe({
      next: (r: any) => {
        const ejemplares = this.ejemplaresDe(r);
        if (modo === 'detalle') {
          this.detalle.set(ejemplares);
        } else {
          this.comprobante.set(ejemplares);
          this.fechaImpresion.set(
            formatDate(new Date(), 'dd-MM-yyyy', 'en-US')
          );
          this.modalComprobante.set(true);
        }
      },
      error: (e: any) => this.error.set(mensajeError(e, 'No se pudo cargar el detalle del préstamo'))
    });
  }

  ejemplaresDe(d: any): any[] {
    if (Array.isArray(d)) return d;
    const ej = d?.ejemplares;
    return Array.isArray(ej) ? ej : [];
  }

  estaDevuelto(e: any): boolean {
    return e?.devuelto === 1 || e?.devuelto === true;
  }

  cerrarComprobante() {
    this.modalComprobante.set(false);
  }

  imprimir() {
    window.print();
  }

  private cargarLibres() {
    this.ejemplaresApi.listarEjemplaresTodos('L', null).subscribe({
      next: (r: any[]) => this.ejemplaresLibres.set(r ?? []),
      error: (e: any) => this.formError.set(mensajeError(e, 'No se pudo cargar los ejemplares libres'))
    });
  }

  nuevo() {
    this.personas.set([]);
    this.cargarPersonas();
    const hoy = new Date();
    const fin = new Date();
    fin.setDate(hoy.getDate() + 7);
    this.editando.set(false);
    this.codpActual.set(0);
    this.form.set({
      fecha: this.fechaISO(hoy),
      fini: this.fechaISO(hoy),
      ffin: this.fechaISO(fin),
      tipo: 'SALA',
      ci: null
    });
    this.filasEj.set([{ codinv: null }]);
    this.ejemplaresEdicion.set([]);
    this.formError.set('');
    this.cargarLibres();
    this.modal.set(true);
  }

  modificar(f: any) {
    this.editando.set(true);
    this.codpActual.set(f.codp);
    this.form.set({
      fecha: f.fecha ? String(f.fecha).substring(0, 10) : '',
      fini: f.fini ? String(f.fini).substring(0, 10) : '',
      ffin: f.ffin ? String(f.ffin).substring(0, 10) : '',
      tipo: f.tipo === 'DOMICILIO' || f.tipopres === 2 ? 'DOMICILIO' : 'SALA',
      ci: f.ci ?? null
    });
    this.formError.set('');
    this.cargarLibres();
    this.api.detallePrestamo(f.codp).subscribe({
      next: (d: any) => {
        const ej = this.ejemplaresDe(d);
        this.ejemplaresEdicion.set(ej);
        this.filasEj.set(ej.length > 0 ? ej.map((e: any) => ({ codinv: Number(e.codinv) })) : [{ codinv: null }]);
      },
      error: () => this.filasEj.set([{ codinv: null }])
    });
    this.modal.set(true);
  }

  cerrar() {
    this.modal.set(false);
    this.formError.set('');
  }

  setForm<K extends keyof PrestamoForm>(campo: K, valor: PrestamoForm[K]) {
    this.form.update((f) => ({ ...f, [campo]: valor }));
  }

  setCi(valor: string) {
    this.form.update((f) => ({ ...f, ci: valor === '' ? null : Number(valor) }));
  }

  verSel() {
    const f = this.filaSel();
    if (f) this.cargarDetalle(f, 'comprobante');
  }

  setFila(indice: number, valor: string) {
    this.filasEj.update((lista) =>
      lista.map((f, i) => (i === indice ? { codinv: valor === '' ? null : Number(valor) } : f))
    );
  }

  agregarFila() {
    this.filasEj.update((lista) => [...lista, { codinv: null }]);
  }

  quitarFila(indice: number) {
    this.filasEj.update((lista) => {
      if (lista.length === 1) return [{ codinv: null }];
      return lista.filter((_, i) => i !== indice);
    });
  }

  /** Ejemplares disponibles para una fila, sin repetir los ya elegidos. */
  opcionesPara(indice: number): any[] {
    const usados = new Set(
      this.filasEj()
        .filter((_, i) => i !== indice)
        .map((f) => f.codinv)
        .filter((v) => v !== null)
    );
    const vistos = new Set<number>();
    return [...this.ejemplaresLibres(), ...this.ejemplaresEdicion()].filter((e) => {
      const cod = Number(e.codinv);
      if (usados.has(cod) || vistos.has(cod)) return false;
      vistos.add(cod);
      return true;
    });
  }

  guardar() {
    this.formError.set('');
    const f = this.form();
    if (!f.fecha) {
      this.formError.set('La fecha es obligatoria');
      return;
    }
    if (!f.fini || !f.ffin) {
      this.formError.set('Las fechas de inicio y fin son obligatorias');
      return;
    }
    if (f.ffin < f.fini) {
      this.formError.set('La fecha fin no puede ser anterior a la fecha de inicio');
      return;
    }
    if (!f.ci) {
      this.formError.set('Seleccione el público');
      return;
    }

    const codinvs = this.filasEj().map((r) => r.codinv);
    if (codinvs.some((c) => c === null)) {
      this.formError.set('Seleccione un ejemplar en cada fila');
      return;
    }
    if (new Set(codinvs).size !== codinvs.length) {
      this.formError.set('No se puede repetir el mismo ejemplar');
      return;
    }

    const datos = {
      fecha: f.fecha,
      fini: f.fini,
      ffin: f.ffin,
      tipopres: f.tipo === 'DOMICILIO' ? 2 : 1,
      tipo: f.tipo,
      ci: f.ci,
      login: this.auth.getLogin(),
      ejemplares: codinvs as number[]
    };

    this.confirmar(
      this.editando() ? 'Modificar' : 'Guardar',
      '¿Seguro de guardar el préstamo?',
      () => this.enviar(datos)
    );
  }

  private enviar(datos: any) {
    this.cargando.set(true);
    const peticion = this.editando()
      ? this.api.modificarPrestamo(this.codpActual(), datos)
      : this.api.crearPrestamo(datos);

    peticion.subscribe({
      next: () => {
        this.cargando.set(false);
        this.modal.set(false);
        this.mensaje.set(this.editando() ? 'Préstamo modificado' : 'Préstamo registrado');
        this.buscar();
      },
      error: (e: any) => {
        this.cargando.set(false);
        this.formError.set(mensajeError(e, 'No se pudo guardar el préstamo'));
      }
    });
  }

  eliminar(f: any) {
    this.confirmar('Eliminar', '¿Seguro de dar de baja el préstamo?', () => {
      this.api.eliminarPrestamo(f.codp).subscribe({
        next: () => {
          this.mensaje.set('Préstamo dado de baja');
          this.buscar();
        },
        error: (e: any) => this.error.set(mensajeError(e, 'No se pudo dar de baja el préstamo'))
      });
    });
  }

  habilitar(f: any) {
    this.confirmar('Habilitar', '¿Seguro de habilitar el préstamo?', () => {
      this.api.habilitarPrestamo(f.codp).subscribe({
        next: () => {
          this.mensaje.set('Préstamo habilitado');
          this.buscar();
        },
        error: (e: any) => this.error.set(mensajeError(e, 'No se pudo habilitar el préstamo'))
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
