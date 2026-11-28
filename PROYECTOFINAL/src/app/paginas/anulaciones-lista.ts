import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { mensajeError } from '../services/api';
import { AnulacionesService } from '../services/anulaciones.service';
import { PersonasService } from '../services/personas.service';
import { DialogoConfirmacionComponent } from '../shared/dialogo-confirmacion';

type Situacion = '' | 'PRESTADO' | 'DEVUELTO';

@Component({
  selector: 'app-anulaciones-lista',
  standalone: true,
  imports: [CommonModule, FormsModule, DialogoConfirmacionComponent],
  templateUrl: './anulaciones-lista.html',
  styleUrls: ['./anulaciones-lista.css']
})
export class AnulacionesLista implements OnInit {
  // Angular no permite invocar el global String() desde la plantilla.
  readonly String = String;

  // Los mismos filtros que B-13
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

  // Detalle de solo lectura
  readonly coddSel = signal<number | null>(null);
  readonly filaSel = signal<any | null>(null);
  readonly detalle = signal<any | null>(null);
  readonly ejemplares = signal<any[]>([]);

  // B-5
  readonly dialogoVisible = signal(false);
  readonly dialogoTitulo = signal('Confirmación');
  readonly dialogoMensaje = signal('');
  readonly dialogoAccion = signal<(() => void) | null>(null);

  constructor(private api: AnulacionesService, private personasApi: PersonasService) {}

  ngOnInit() {
    this.personasApi.listarPersonasConCi().subscribe({
      next: (r: any[]) => this.personas.set(r ?? []),
      error: (e: any) => this.error.set(mensajeError(e, 'No se pudo cargar el público'))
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

  cambiarCodinv(v: string) {
    this.codinv.set(v === '' ? null : Number(v));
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

  irA(p: number) {
    if (p < 1 || p > this.totalPaginas() || p === this.pagina()) return;
    this.pagina.set(p);
    this.buscar();
  }

  seleccionar(f: any) {
    this.coddSel.set(f.codd);
    this.filaSel.set(f);
    this.detalle.set(null);
    this.ejemplares.set([]);
    this.api.detalleDevolucion(f.codd).subscribe({
      next: (d: any) => {
        this.detalle.set(d);
        const lista = Array.isArray(d?.ejemplares) ? d.ejemplares : Array.isArray(d) ? d : [];
        this.ejemplares.set(lista);
      },
      error: (e: any) => this.error.set(mensajeError(e, 'No se pudo cargar el detalle de la devolución'))
    });
  }

  esDevuelto(e: any): boolean {
    return e?.devuelto === 1 || e?.devuelto === true;
  }

  anular(f: any) {
    this.confirmar('Anular', '¿Seguro de anular la devolución?', () => {
      this.cargando.set(true);
      this.api.anularDevolucion(f.codd).subscribe({
        next: (resp: any) => {
          this.cargando.set(false);
          this.mensaje.set(String(resp?.mensaje ?? 'Devolución anulada'));
          if (this.coddSel() === f.codd) {
            this.coddSel.set(null);
            this.filaSel.set(null);
            this.detalle.set(null);
            this.ejemplares.set([]);
          }
          this.buscar();
        },
        error: (e: any) => {
          this.cargando.set(false);
          this.error.set(mensajeError(e, 'No se pudo anular la devolución'));
        }
      });
    });
  }

  anularSel() {
    const f = this.filaSel();
    if (f) this.anular(f);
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
