import { CommonModule, formatDate } from '@angular/common';
import { Component, OnInit, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { mensajeError } from '../services/api';
import { PrestamosService } from '../services/prestamos.service';

/**
 * Consulta de prestamos propios para el rol PUBLICO.
 * El backend filtra por la CI vinculada al usuario del token; aqui no se
 * envia nunca una cedula ni se muestran acciones de alta/baja/modificacion.
 */
@Component({
  selector: 'app-mis-prestamos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './mis-prestamos.html',
  styleUrls: ['./prestamos-lista.css', './mis-prestamos.css']
})
export class MisPrestamos implements OnInit {
  // Angular no permite invocar el global String() desde la plantilla.
  readonly String = String;

  readonly fechaIni = signal('');
  readonly fechaFin = signal('');
  // Los prestamos del usuario pueden estar dados de baja; "Todos" evita que
  // la pantalla del publico arranque vacia. El selector mantiene las 3 opciones.
  readonly estado = signal<number | null>(null);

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

  readonly codpSel = signal<number | null>(null);
  readonly filaSel = signal<any | null>(null);
  readonly detalle = signal<any[]>([]);

  readonly comprobante = signal<any[]>([]);
  readonly modalComprobante = signal(false);
  readonly fechaImpresion = signal('');

  constructor(private api: PrestamosService) {}

  ngOnInit() {
    this.buscar();
  }

  buscar() {
    this.cargando.set(true);
    this.error.set('');
    this.api
      .listarMisPrestamos(this.fechaIni(), this.fechaFin(), this.estado(), this.pagina())
      .subscribe({
        next: (r: any) => {
          this.filas.set(r?.datos ?? []);
          this.total.set(r?.total ?? 0);
          this.totalPaginas.set(r?.totalPaginas ?? 0);
          this.cargando.set(false);
        },
        error: (e: any) => {
          this.filas.set([]);
          this.error.set(mensajeError(e, 'No se pudo cargar la lista de sus préstamos'));
          this.cargando.set(false);
        }
      });
  }

  filtrar() {
    this.pagina.set(1);
    this.buscar();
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
    this.filaSel.set(f);
    this.api.detalleMiPrestamo(f.codp).subscribe({
      next: (r: any) => this.detalle.set(this.ejemplaresDe(r)),
      error: (e: any) => this.error.set(mensajeError(e, 'No se pudo cargar el detalle del préstamo'))
    });
  }

  ver(f: any) {
    this.filaSel.set(f);
    this.codpSel.set(f.codp);
    this.api.detalleMiPrestamo(f.codp).subscribe({
      next: (r: any) => {
        this.comprobante.set(this.ejemplaresDe(r));
        this.fechaImpresion.set(
          formatDate(new Date(), 'dd-MM-yyyy', 'en-US')
        );
        this.modalComprobante.set(true);
      },
      error: (e: any) => this.error.set(mensajeError(e, 'No se pudo cargar el comprobante'))
    });
  }

  verSel() {
    const f = this.filaSel();
    if (f) this.ver(f);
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
}
