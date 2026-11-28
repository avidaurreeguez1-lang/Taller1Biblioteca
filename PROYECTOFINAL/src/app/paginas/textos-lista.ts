import { CommonModule, formatDate } from '@angular/common';
import { Component, OnInit, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { mensajeError } from '../services/api';
import { AreasService } from '../services/areas.service';
import { AutoresService } from '../services/autores.service';
import { EditorialesService } from '../services/editoriales.service';
import { TextosService } from '../services/textos.service';
import { TiposService } from '../services/tipos.service';
import { DialogoConfirmacionComponent } from '../shared/dialogo-confirmacion';

type TipoSel = {
  codtipo: number;
  nombre: string;
  sw: number;
  docum: string;
  archivo: File | null;
};

type TextoForm = {
  titulo: string;
  resumen: string;
  isbn: string;
  edicion: number | null;
  fechapub: string;
  coda: number | null;
  code: number | null;
};

@Component({
  selector: 'app-textos-lista',
  standalone: true,
  imports: [CommonModule, FormsModule, DialogoConfirmacionComponent],
  templateUrl: './textos-lista.html',
  styleUrls: ['./textos-lista.css']
})
export class TextosLista implements OnInit {
  // Angular no permite invocar los globales String()/Number() desde la plantilla.
  readonly String = String;
  readonly Number = Number;

  // Filtros (el texto se aplica al presionar Enter)
  readonly filtro = signal('');
  readonly filtroTecla = signal('');
  readonly coda = signal<number | null>(null);
  readonly code = signal<number | null>(null);
  readonly codtipo = signal<number | null>(null);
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

  // Combos
  readonly areas = signal<any[]>([]);
  readonly editoriales = signal<any[]>([]);
  readonly autores = signal<any[]>([]);
  readonly tipos = signal<any[]>([]);

  // Modal de alta / modificación
  readonly modal = signal(false);
  readonly editando = signal(false);
  readonly codtActual = signal(0);
  readonly form = signal<TextoForm>(this.formVacio());
  readonly formError = signal('');
  readonly autoresSel = signal<any[]>([]);
  readonly tiposSel = signal<TipoSel[]>([]);
  readonly autoresDisponibles = computed(() =>
    this.autores().filter((a) => !this.autoresSel().some((s) => s.coda === a.coda))
  );
  readonly tiposDisponibles = computed(() =>
    this.tipos().filter((t) => !this.tiposSel().some((s) => s.codtipo === t.codtipo))
  );

  // Ficha imprimible (columna V)
  readonly modalFicha = signal(false);
  readonly detalle = signal<any | null>(null);
  readonly fechaImpresion = signal('');

  // B-5
  readonly dialogoVisible = signal(false);
  readonly dialogoTitulo = signal('Confirmación');
  readonly dialogoMensaje = signal('');
  readonly dialogoAccion = signal<(() => void) | null>(null);

  constructor(
    private api: TextosService,
    private areasApi: AreasService,
    private editorialesApi: EditorialesService,
    private autoresApi: AutoresService,
    private tiposApi: TiposService
  ) {}

  ngOnInit() {
    this.cargarCombos();
    this.buscar();
  }

  private formVacio(): TextoForm {
    return {
      titulo: '',
      resumen: '',
      isbn: '',
      edicion: null,
      fechapub: '',
      coda: null,
      code: null
    };
  }

  cargarCombos() {
    this.areasApi.listarAreasPagina('', 1, 1).subscribe({
      next: (r: any) => this.areas.set(r?.datos ?? []),
      error: () => undefined
    });
    this.editorialesApi.listarEditorialesPagina('', 1, 1).subscribe({
      next: (r: any) => this.editoriales.set(r?.datos ?? []),
      error: () => undefined
    });
    this.autoresApi.listarAutoresPagina('', 1, 1).subscribe({
      next: (r: any) => this.autores.set(r?.datos ?? []),
      error: () => undefined
    });
    this.tiposApi.listarTiposPagina('', 1, 1).subscribe({
      next: (r: any) => this.tipos.set(r?.datos ?? []),
      error: () => undefined
    });
  }

  buscar() {
    this.cargando.set(true);
    this.error.set('');
    this.api
      .listarTextosPagina(
        this.filtro(),
        this.coda(),
        this.code(),
        this.codtipo(),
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
          this.error.set(mensajeError(e, 'No se pudo cargar el listado de textos'));
          this.cargando.set(false);
        }
      });
  }

  filtrar() {
    this.filtro.set(this.filtroTecla());
    this.pagina.set(1);
    this.buscar();
  }

  private cambioFiltro(fn: (v: number | null) => void, valor: string) {
    fn(valor === '' ? null : Number(valor));
    this.pagina.set(1);
    this.buscar();
  }

  cambiarArea(v: string) {
    this.cambioFiltro((x) => this.coda.set(x), v);
  }

  cambiarEditorial(v: string) {
    this.cambioFiltro((x) => this.code.set(x), v);
  }

  cambiarTipo(v: string) {
    this.cambioFiltro((x) => this.codtipo.set(x), v);
  }

  cambiarEstado(v: string) {
    this.cambioFiltro((x) => this.estado.set(x), v);
  }

  irA(p: number) {
    if (p < 1 || p > this.totalPaginas() || p === this.pagina()) return;
    this.pagina.set(p);
    this.buscar();
  }

  setForm<K extends keyof TextoForm>(campo: K, valor: TextoForm[K]) {
    this.form.update((f) => ({ ...f, [campo]: valor }));
  }

  esConDocumento(t: any): boolean {
    return Number(t?.sw ?? t?.SW) === 1;
  }

  nombreAutor(a: any): string {
    const ape = `${a?.ap ?? ''} ${a?.am ?? ''}`.trim();
    return ape ? `${ape}, ${a?.nombre ?? ''}` : String(a?.nombre ?? '');
  }

  urlDoc(docum: string): string {
    return this.api.urlDocumento(docum);
  }

  nuevo() {
    this.editando.set(false);
    this.codtActual.set(0);
    this.form.set(this.formVacio());
    this.autoresSel.set([]);
    this.tiposSel.set([]);
    this.formError.set('');
    this.modal.set(true);
  }

  modificar(f: any) {
    this.editando.set(true);
    this.codtActual.set(f.codt);
    this.form.set({
      titulo: f.titulo ?? '',
      resumen: f.resumen ?? '',
      isbn: f.isbn ?? '',
      edicion: f.edicion ?? null,
      fechapub: f.fechapub ? String(f.fechapub).substring(0, 10) : '',
      coda: f.coda ?? null,
      code: f.code ?? null
    });
    this.autoresSel.set([]);
    this.tiposSel.set([]);
    this.formError.set('');
    this.modal.set(true);

    this.api.detalleTexto(f.codt).subscribe({
      next: (d: any) => {
        const autores = (d?.autores ?? []).map((a: any) =>
          typeof a === 'number'
            ? { coda: a, nombre: this.autores().find((x) => x.coda === a)?.nombre ?? String(a) }
            : a
        );
        this.autoresSel.set(autores);
        this.tiposSel.set(
          (d?.tipos ?? []).map((t: any) => ({
            codtipo: Number(t.codtipo),
            nombre: t.nombre ?? '',
            sw: Number(t.sw ?? t.SW ?? 0),
            docum: t.docum ?? '',
            archivo: null
          }))
        );
      },
      error: (e: any) => this.formError.set(mensajeError(e, 'No se pudo cargar el detalle del texto'))
    });
  }

  cerrar() {
    this.modal.set(false);
    this.formError.set('');
  }

  agregarAutor(a: any) {
    if (!this.autoresSel().some((s) => s.coda === a.coda)) {
      this.autoresSel.update((lista) => [...lista, a]);
    }
  }

  quitarAutor(coda: number) {
    this.autoresSel.update((lista) => lista.filter((a) => a.coda !== coda));
  }

  agregarTipo(t: any) {
    if (!this.tiposSel().some((s) => s.codtipo === t.codtipo)) {
      this.tiposSel.update((lista) => [
        ...lista,
        {
          codtipo: Number(t.codtipo),
          nombre: t.nombre ?? '',
          sw: Number(t.sw ?? t.SW ?? 0),
          docum: '',
          archivo: null
        }
      ]);
    }
  }

  quitarTipo(codtipo: number) {
    this.tiposSel.update((lista) => lista.filter((t) => t.codtipo !== codtipo));
  }

  seleccionarArchivo(tipo: TipoSel, event: Event) {
    const input = event.target as HTMLInputElement;
    const archivo = input.files?.[0] ?? null;
    this.tiposSel.update((lista) =>
      lista.map((t) => (t.codtipo === tipo.codtipo ? { ...t, archivo } : t))
    );
  }

  guardar() {
    this.formError.set('');
    const f = this.form();
    if (!(f.titulo ?? '').trim()) {
      this.formError.set('El título es obligatorio');
      return;
    }
    if (!f.coda) {
      this.formError.set('Seleccione el área');
      return;
    }
    if (!f.code) {
      this.formError.set('Seleccione la editorial');
      return;
    }

    const datos = {
      titulo: (f.titulo ?? '').trim(),
      resumen: f.resumen || null,
      isbn: f.isbn || null,
      edicion: f.edicion,
      fechapub: f.fechapub || null,
      coda: f.coda,
      code: f.code,
      autores: this.autoresSel().map((a) => a.coda),
      tipos: this.tiposSel().map((t) => ({ codtipo: t.codtipo, docum: t.docum || null }))
    };

    this.confirmar(
      this.editando() ? 'Modificar' : 'Guardar',
      '¿Seguro de guardar el texto?',
      () => this.enviar(datos)
    );
  }

  private enviar(datos: any) {
    this.cargando.set(true);
    const peticion = this.editando()
      ? this.api.modificarTexto(this.codtActual(), datos)
      : this.api.crearTexto(datos);

    peticion.subscribe({
      next: (resp: any) => {
        const codt = Number(resp?.codt ?? this.codtActual());
        const subidas = this.tiposSel()
          .filter((t) => !!t.archivo && codt > 0)
          .map((t) => this.api.subirDocumentoTexto(codt, t.codtipo, t.archivo!));

        const terminar = (e?: any) => {
          this.cargando.set(false);
          if (e) {
            this.formError.set(mensajeError(e, 'No se pudo subir el documento'));
            return;
          }
          this.modal.set(false);
          this.mensaje.set(this.editando() ? 'Texto modificado' : 'Texto registrado');
          this.buscar();
        };

        if (subidas.length > 0) {
          forkJoin(subidas).subscribe({ next: () => terminar(), error: (e) => terminar(e) });
        } else {
          terminar();
        }
      },
      error: (e: any) => {
        this.cargando.set(false);
        this.formError.set(mensajeError(e, 'No se pudo guardar el texto'));
      }
    });
  }

  eliminar(f: any) {
    this.confirmar('Eliminar', '¿Seguro de dar de baja el texto?', () => {
      this.api.eliminarTexto(f.codt).subscribe({
        next: () => {
          this.mensaje.set('Texto dado de baja');
          this.buscar();
        },
        error: (e: any) => this.error.set(mensajeError(e, 'No se pudo dar de baja el texto'))
      });
    });
  }

  habilitar(f: any) {
    this.confirmar('Habilitar', '¿Seguro de habilitar el texto?', () => {
      this.api.habilitarTexto(f.codt).subscribe({
        next: () => {
          this.mensaje.set('Texto habilitado');
          this.buscar();
        },
        error: (e: any) => this.error.set(mensajeError(e, 'No se pudo habilitar el texto'))
      });
    });
  }

  ver(f: any) {
    this.api.detalleTexto(f.codt).subscribe({
      next: (d: any) => {
        this.detalle.set(d);
        this.fechaImpresion.set(
          formatDate(new Date(), 'dd-MM-yyyy', 'en-US')
        );
        this.modalFicha.set(true);
      },
      error: (e: any) => this.error.set(mensajeError(e, 'No se pudo cargar la ficha'))
    });
  }

  imprimir() {
    window.print();
  }

  cerrarFicha() {
    this.modalFicha.set(false);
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
