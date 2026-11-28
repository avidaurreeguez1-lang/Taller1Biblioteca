import { Component, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { mensajeError } from '../services/api';
import { BusquedaService } from '../services/busqueda.service';

/** B-20.1: visor público del documento digital de un ejemplar. */
@Component({
  selector: 'app-documento-digital',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './documento-digital.html',
  styleUrls: ['./admin.css', './documento-digital.css']
})
export class DocumentoDigital {
  private readonly ruta = inject(ActivatedRoute);

  readonly codinv = toSignal(
    this.ruta.paramMap.pipe(map((p) => Number(p.get('codinv') ?? 0))),
    { initialValue: 0 }
  );

  readonly detalle = signal<any | null>(null);
  readonly urlSegura = signal<SafeResourceUrl | null>(null);
  readonly cargando = signal(false);
  readonly error = signal('');

  constructor(
    private readonly api: BusquedaService,
    private readonly sanitizer: DomSanitizer
  ) {
    effect(() => {
      const codinv = this.codinv();
      if (codinv > 0) {
        this.cargar(codinv);
      }
    });
  }

  private cargar(codinv: number): void {
    this.cargando.set(true);
    this.error.set('');
    this.api.detalleDigital(codinv).subscribe({
      next: (d) => {
        this.detalle.set(d);
        const url = this.api.urlDocumento(d?.docum ?? null);
        this.urlSegura.set(url ? this.sanitizer.bypassSecurityTrustResourceUrl(url) : null);
        this.cargando.set(false);
      },
      error: (e) => {
        this.detalle.set(null);
        this.urlSegura.set(null);
        this.error.set(mensajeError(e, 'No se pudo cargar el documento'));
        this.cargando.set(false);
      }
    });
  }

  autores(d: any): string {
    const autores = d?.autores;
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
