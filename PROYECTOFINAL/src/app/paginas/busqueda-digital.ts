import { Component, OnInit, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { BusquedaDigitalFiltros, mensajeError } from '../services/api';
import { BusquedaService } from '../services/busqueda.service';

@Component({
  selector: 'app-busqueda-digital',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './busqueda-digital.html',
  styleUrls: ['./admin.css', './busqueda-digital.css']
})
export class BusquedaDigital implements OnInit {
  readonly titulo = signal('');
  readonly autor = signal('');
  readonly area = signal('');
  readonly editorial = signal('');
  readonly tipo = signal('');
  readonly filtros = signal<BusquedaDigitalFiltros>({ areas: [], editoriales: [], tipos: [] });
  readonly cargandoFiltros = signal(true);
  readonly errorFiltros = signal('');

  readonly pagina = signal(1);
  readonly resultados = signal<any[]>([]);
  readonly total = signal(0);
  readonly totalPaginas = signal(0);
  readonly cargando = signal(false);
  readonly mensaje = signal('');
  readonly error = signal('');

  // B-20.1 embebido: el visor se muestra dentro de esta misma pestaña.
  readonly codigoAbierto = signal(0);
  readonly detalle = signal<any | null>(null);
  readonly urlSegura = signal<SafeResourceUrl | null>(null);
  readonly cargandoDoc = signal(false);
  readonly errorDoc = signal('');
  readonly paginas = computed(() =>
    Array.from({ length: this.totalPaginas() }, (_, i) => i + 1)
  );

  constructor(
    private api: BusquedaService,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    this.api.filtrosDigitales().subscribe({
      next: (filtros) => {
        this.filtros.set(filtros);
        this.cargandoFiltros.set(false);
      },
      error: () => {
        this.errorFiltros.set('No se pudieron cargar las áreas, editoriales y tipos de documento.');
        this.cargandoFiltros.set(false);
      }
    });
  }

  buscar(): void {
    this.pagina.set(1);
    this.cargarResultados();
  }

  private cargarResultados(): void {
    this.mensaje.set('');
    this.error.set('');
    this.cargando.set(true);
    this.api.buscarDigital({
      titulo: this.titulo(),
      autor: this.autor(),
      area: this.area(),
      editorial: this.editorial(),
      tipo: this.tipo()
    }, this.pagina()).subscribe({
      next: (r) => {
        this.resultados.set(r?.datos ?? []);
        this.total.set(r?.total ?? 0);
        this.totalPaginas.set(r?.totalPaginas ?? 0);
        this.cargando.set(false);
        if ((r?.datos ?? []).length === 0) {
          this.mensaje.set('No se encontraron ejemplares.');
        }
      },
      error: (e) => {
        this.resultados.set([]);
        this.error.set(mensajeError(e, 'No se pudo realizar la búsqueda'));
        this.cargando.set(false);
      }
    });
  }

  irA(p: number): void {
    if (p < 1 || p > this.totalPaginas() || p === this.pagina()) return;
    this.pagina.set(p);
    this.cargarResultados();
  }

  /** Abre el documento en un panel de esta misma pantalla, sin cambiar de ruta. */
  verDocumento(codinv: number): void {
    this.codigoAbierto.set(codinv);
    this.detalle.set(null);
    this.urlSegura.set(null);
    this.errorDoc.set('');
    this.cargandoDoc.set(true);

    this.api.detalleDigital(codinv).subscribe({
      next: (d) => {
        this.detalle.set(d);
        const url = this.api.urlDocumento(d?.docum ?? null);
        this.urlSegura.set(
          url ? this.sanitizer.bypassSecurityTrustResourceUrl(url) : null
        );
        this.cargandoDoc.set(false);
      },
      error: (e) => {
        this.detalle.set(null);
        this.urlSegura.set(null);
        this.errorDoc.set(mensajeError(e, 'No se pudo cargar el documento'));
        this.cargandoDoc.set(false);
      }
    });
  }

  cerrarDocumento(): void {
    this.codigoAbierto.set(0);
    this.detalle.set(null);
    this.urlSegura.set(null);
    this.errorDoc.set('');
    this.cargandoDoc.set(false);
  }

  autores(f: any): string {
    const autores = f?.autores;
    if (Array.isArray(autores)) {
      return autores
        .map((a: any) =>
          typeof a === 'string' ? a : [a?.ap, a?.am, a?.nombre].filter(Boolean).join(' ')
        )
        .filter(Boolean)
        .join('; ');
    }
    return String(autores ?? '');
  }
}
