import { Component, computed, Input, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { mensajeError, PaginaResultado } from '../services/api';

export type CodigoAsignacion = string | number;

/** Configuración que cada pantalla (B-17, B-18, B-19) inyecta en el componente común. */
export interface AsignacionesConfig {
  titulo: string;
  izquierdaTitulo: string;
  derechaTitulo: string;
  textoIzquierda: (fila: any) => string;
  textoDerecha: (fila: any) => string;
  codigoIzquierda: (fila: any) => CodigoAsignacion;
  codigoDerecha: (fila: any) => CodigoAsignacion;
  numeracionIzquierdaPorPagina?: number;
  numeracionDerechaPorPagina?: number;
  listarIzquierda: (filtro: string, pagina: number) => Observable<PaginaResultado>;
  listarDerecha: (
    codigo: CodigoAsignacion,
    filtro: string,
    asignado: string,
    pagina: number
  ) => Observable<PaginaResultado>;
  guardar: (
    codigo: CodigoAsignacion,
    codigoDerecha: CodigoAsignacion,
    asignado: boolean
  ) => Observable<any>;
}

/*
 * Componente reutilizable de asignaciones (B-17 MEPRO, B-18 ROLME, B-19 ROLUSU).
 * DECISIÓN: no se usa la confirmación B-5. El requisito indica que el cambio
 * de cada casilla "se guarda de inmediato" al marcar/desmarcar; pedir confirmación
 * en cada check duplicaría la interacción y contradiría ese comportamiento.
 * Si el backend falla, el check se revierte visualmente y se muestra el error.
 */
@Component({
  selector: 'app-asignaciones-lista',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './asignaciones-lista.html',
  styleUrls: ['./admin.css', './asignaciones-lista.css']
})
export class AsignacionesLista implements OnInit {
  @Input({ required: true }) config!: AsignacionesConfig;

  readonly izqFiltro = signal('');
  readonly izqPagina = signal(1);
  readonly izqFilas = signal<any[]>([]);
  readonly izqTotal = signal(0);
  readonly izqTotalPaginas = signal(0);
  readonly izqCargando = signal(false);
  readonly izqSeleccionado = signal<CodigoAsignacion | null>(null);
  readonly izqPaginas = computed(() =>
    Array.from({ length: this.izqTotalPaginas() }, (_, i) => i + 1)
  );

  readonly derFiltro = signal('');
  readonly derAsignado = signal('');
  readonly derPagina = signal(1);
  readonly derFilas = signal<any[]>([]);
  readonly derTotal = signal(0);
  readonly derTotalPaginas = signal(0);
  readonly derCargando = signal(false);
  readonly derPaginas = computed(() =>
    Array.from({ length: this.derTotalPaginas() }, (_, i) => i + 1)
  );

  readonly mensaje = signal('');
  readonly error = signal('');

  ngOnInit(): void {
    this.cargarIzquierda();
  }

  // ---------- Lista izquierda ----------

  cargarIzquierda(): void {
    this.izqCargando.set(true);
    this.config.listarIzquierda(this.izqFiltro(), this.izqPagina()).subscribe({
      next: (r) => {
        this.izqFilas.set(r?.datos ?? []);
        this.izqTotal.set(r?.total ?? 0);
        this.izqTotalPaginas.set(r?.totalPaginas ?? 0);
        this.izqCargando.set(false);
      },
      error: (e) => {
        this.izqFilas.set([]);
        this.error.set(mensajeError(e, 'No se pudo cargar el listado izquierdo'));
        this.izqCargando.set(false);
      }
    });
  }

  filtrarIzquierda(): void {
    this.izqPagina.set(1);
    this.cargarIzquierda();
  }

  irIzquierda(p: number): void {
    if (p < 1 || p > this.izqTotalPaginas() || p === this.izqPagina()) return;
    this.izqPagina.set(p);
    this.cargarIzquierda();
  }

  estaSeleccionado(f: any): boolean {
    return this.izqSeleccionado() === this.config.codigoIzquierda(f);
  }

  seleccionar(f: any): void {
    this.izqSeleccionado.set(this.config.codigoIzquierda(f));
    this.derFiltro.set('');
    this.derAsignado.set('');
    this.derPagina.set(1);
    this.cargarDerecha();
  }

  // ---------- Lista derecha ----------

  cargarDerecha(): void {
    const codigo = this.izqSeleccionado();
    if (codigo === null) {
      this.derFilas.set([]);
      this.derTotal.set(0);
      this.derTotalPaginas.set(0);
      return;
    }
    this.derCargando.set(true);
    this.config
      .listarDerecha(codigo, this.derFiltro(), this.derAsignado(), this.derPagina())
      .subscribe({
        next: (r) => {
          this.derFilas.set(r?.datos ?? []);
          this.derTotal.set(r?.total ?? 0);
          this.derTotalPaginas.set(r?.totalPaginas ?? 0);
          this.derCargando.set(false);
        },
        error: (e) => {
          this.derFilas.set([]);
          this.error.set(mensajeError(e, 'No se pudo cargar el listado de asignaciones'));
          this.derCargando.set(false);
        }
      });
  }

  filtrarDerecha(): void {
    this.derPagina.set(1);
    this.cargarDerecha();
  }

  cambiarFiltroAsignado(valor: string): void {
    this.derAsignado.set(valor);
    this.derPagina.set(1);
    this.cargarDerecha();
  }

  irDerecha(p: number): void {
    if (p < 1 || p > this.derTotalPaginas() || p === this.derPagina()) return;
    this.derPagina.set(p);
    this.cargarDerecha();
  }

  esAsignado(f: any): boolean {
    const valor = f?.asignado;
    return valor === true || valor === 1 || valor === 'SI' || valor === 'S';
  }

  cambiarAsignacion(f: any, evento: Event): void {
    const input = evento.target as HTMLInputElement;
    const codigo = this.izqSeleccionado();
    if (codigo === null) {
      input.checked = !input.checked;
      return;
    }

    const nuevo = input.checked;
    this.mensaje.set('');
    this.error.set('');
    this.replicar(f, nuevo);

    this.config.guardar(codigo, this.config.codigoDerecha(f), nuevo).subscribe({
      next: (r) => {
        this.mensaje.set(r?.mensaje ?? 'Asignación actualizada');
      },
      error: (e) => {
        this.replicar(f, !nuevo);
        input.checked = !nuevo;
        this.error.set(mensajeError(e, 'No se pudo actualizar la asignación'));
      }
    });
  }

  private replicar(f: any, valor: boolean): void {
    const codigo = this.config.codigoDerecha(f);
    this.derFilas.update((filas) =>
      filas.map((fila) =>
        this.config.codigoDerecha(fila) === codigo
          ? { ...fila, asignado: valor }
          : fila
      )
    );
  }
}
