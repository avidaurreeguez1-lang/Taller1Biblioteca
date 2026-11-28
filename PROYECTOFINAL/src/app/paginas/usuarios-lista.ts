import { CommonModule, formatDate } from '@angular/common';
import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  AccesoForm,
  PersonaDetalle,
  PersonaFila,
  PersonaForm,
  PersonasPagina
} from '../services/api';
import { PersonasService } from '../services/personas.service';
import { UsuariosService } from '../services/usuarios.service';
import { DialogoConfirmacionComponent } from '../shared/dialogo-confirmacion';

/*
 * Gestion de usuarios (B-4).
 * El listado de personas, los filtros y la paginacion (15 por pagina) se
 * resuelven en el servidor usando procedimientos almacenados.
 */
@Component({
  selector: 'app-usuarios-lista',
  standalone: true,
  imports: [CommonModule, FormsModule, DialogoConfirmacionComponent],
  templateUrl: './usuarios-lista.html',
  styleUrls: ['./usuarios-lista.css']
})
export class UsuariosLista implements OnInit {
  @ViewChild('inputFoto') inputFoto?: ElementRef<HTMLInputElement>;

  readonly api: UsuariosService;
  private readonly personasApi: PersonasService;

  // Filtros del listado
  filtro = '';
  tipoper: string | null = null;
  estado: number | null = 1;
  pagina = 1;

  // Datos de la tabla
  filas: PersonaFila[] = [];
  total = 0;
  totalPaginas = 0;
  cargando = false;
  mensaje = '';
  error = '';

  // Confirmacion que aparece antes de completar una accion
  dialogoVisible = false;
  dialogoTitulo = 'Confirmación';
  dialogoMensaje = '';
  dialogoAccion: (() => void) | null = null;

  // Ventanas modales del modulo
  modalPersona = false;
  modalAcceso = false;
  modalDetalle = false;
  editando = false;
  codperActual = 0;
  form: PersonaForm = this.formVacio();
  formError = '';
  // En modificacion la cedula llega aparte; se impide guardar hasta que llegue.
  detalleCargando = false;
  // Foto elegida para la persona: se sube al servidor al guardar.
  archivoFoto: File | null = null;
  // Vista previa de la foto (la recien elegida o la ya guardada).
  fotoVista = '';
  // Filas de telefonos; viajan al servidor separadas por coma.
  listaTelefonos: string[] = [''];
  formAcceso: AccesoForm = { login: '', passwd: '', passwdRepetida: '' };
  accesoError = '';
  accesoEsNuevo = true;
  detalle: PersonaDetalle | null = null;
  fechaImpresion = '';

  constructor(api: UsuariosService, personasApi: PersonasService) {
    this.api = api;
    this.personasApi = personasApi;
  }

  private formVacio(): PersonaForm {
    return {
      nombre: '',
      ap: null,
      am: null,
      genero: 'M',
      tipoper: 'A',
      foto: null,
      ci: null,
      telefonos: ''
    };
  }

  ngOnInit() {
    this.buscar();
  }

  // ---------- Listado con filtros y paginacion ----------

  buscar() {
    this.cargando = true;
    this.error = '';
    this.personasApi
      .listarPersonasPagina(this.filtro, this.tipoper, this.estado, this.pagina)
      .subscribe({
        next: (r: PersonasPagina) => {
          this.filas = r.datos ?? [];
          this.total = r.total ?? 0;
          this.totalPaginas = r.totalPaginas ?? 0;
          this.cargando = false;
        },
        error: () => {
          this.filas = [];
          this.error = 'No se pudo cargar la lista de personal';
          this.cargando = false;
        }
      });
  }

  /** El filtro de texto se aplica al presionar Enter. */
  filtrar() {
    this.pagina = 1;
    this.buscar();
  }

  cambiarTipo(valor: string) {
    this.tipoper = valor === 'T' ? null : valor;
    this.pagina = 1;
    this.buscar();
  }

  cambiarEstado(valor: number | null) {
    this.estado = valor;
    this.pagina = 1;
    this.buscar();
  }

  irA(pagina: number) {
    if (pagina < 1 || pagina > this.totalPaginas || pagina === this.pagina) {
      return;
    }
    this.pagina = pagina;
    this.buscar();
  }

  get paginas(): number[] {
    return Array.from({ length: this.totalPaginas }, (_, i) => i + 1);
  }

  // ---------- Utilidades de la tabla ----------

  nombreCompleto(p: { nombre: string; ap: string | null; am: string | null }): string {
    const ape = `${p.ap ?? ''} ${p.am ?? ''}`.trim();
    return ape ? `${ape}, ${p.nombre}` : p.nombre;
  }

  tieneAcceso(p: PersonaFila): boolean {
    return !!p.login;
  }

  urlFoto(foto: string | null): string {
    return foto ? this.personasApi.urlFoto(foto) : '';
  }

  // ---------- Dialogo de confirmacion ----------

  private confirmar(titulo: string, mensaje: string, accion: () => void) {
    this.dialogoTitulo = titulo;
    this.dialogoMensaje = mensaje;
    this.dialogoAccion = accion;
    this.dialogoVisible = true;
  }

  aceptarDialogo() {
    this.dialogoVisible = false;
    const accion = this.dialogoAccion;
    this.dialogoAccion = null;
    if (accion) {
      accion();
    }
  }

  cancelarDialogo() {
    this.dialogoVisible = false;
    this.dialogoAccion = null;
  }

  // ---------- Alta y modificacion de personas ----------

  nuevo() {
    this.editando = false;
    this.codperActual = 0;
    this.form = this.formVacio();
    this.listaTelefonos = [''];
    this.formError = '';
    this.detalleCargando = false;
    this.archivoFoto = null;
    this.fotoVista = '';
    this.modalPersona = true;
  }

  async modificar(p: PersonaFila) {
    this.editando = true;
    this.codperActual = p.codper;
    this.formError = '';
    this.archivoFoto = null;
    this.fotoVista = p.foto ? this.urlFoto(p.foto) : '';
    this.form = {
      nombre: p.nombre ?? '',
      ap: p.ap,
      am: p.am,
      genero: p.genero ?? 'M',
      tipoper: p.tipoper ?? 'A',
      foto: p.foto,
      ci: null,
      telefonos: ''
    };
    this.listaTelefonos = [''];
    this.detalleCargando = true;
    this.modalPersona = true;

    // Antes de editar, trae la cedula y los telefonos actuales.
    this.personasApi.detallePersona(p.codper).subscribe({
      next: (d: PersonaDetalle) => {
        this.form.ci = d.ci;
        this.listaTelefonos = this.parsearTelefonos(d.telefonos);
        this.detalleCargando = false;
      },
      error: (e) => {
        this.detalleCargando = false;
        this.formError = 'No se pudo cargar la cédula actual';
      }
    });
  }

  /** Convierte "70111111, 70222222" en filas editables. */
  private parsearTelefonos(valor: string | null | undefined): string[] {
    const partes = (valor ?? '')
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);
    return partes.length > 0 ? partes : [''];
  }

  /** Agrega una fila mas de telefono. */
  agregarTelefono() {
    this.listaTelefonos = [...this.listaTelefonos, ''];
  }

  /** Quita una fila; siempre queda al menos una. */
  quitarTelefono(indice: number) {
    if (this.listaTelefonos.length === 1) {
      this.listaTelefonos = [''];
      return;
    }
    this.listaTelefonos = this.listaTelefonos.filter((_, i) => i !== indice);
  }

  /** Ayuda a que la casilla del telefono no pierda el foco al escribir. */
  trackByIndex(index: number): number {
    return index;
  }

  seleccionarFoto(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) {
      return;
    }
    const archivo = input.files[0];
    if (archivo.size > 2 * 1024 * 1024) {
      this.formError = 'La imagen supera el máximo de 2MB';
      return;
    }
    if (!archivo.type.startsWith('image/')) {
      this.formError = 'Debe seleccionar una imagen';
      return;
    }
    this.archivoFoto = archivo;
    this.form.foto = archivo.name;
    const lector = new FileReader();
    lector.onload = () => {
      this.fotoVista = String(lector.result);
    };
    lector.readAsDataURL(archivo);
  }

  private validarForm(): string {
    if (!this.form.nombre || !this.form.nombre.trim()) {
      return 'El nombre es obligatorio';
    }
    if (this.form.nombre.trim().length > 60) {
      return 'El nombre admite máximo 60 caracteres';
    }
    const ap = (this.form.ap ?? '').trim();
    const am = (this.form.am ?? '').trim();
    if (!ap && !am) {
      return 'Debe ingresar obligatoriamente al menos un apellido (Paterno o Materno)';
    }
    if (ap.length > 40 || am.length > 40) {
      return 'Los apellidos admiten máximo 40 caracteres';
    }
    const ci = String(this.form.ci ?? '').trim();
    if (!ci) {
      return 'La cédula es obligatoria';
    }
    if (!/^[0-9]{6,10}$/.test(ci)) {
      return 'La cédula debe tener entre 6 y 10 dígitos';
    }
    const ciNumero = Number(ci);
    if (!Number.isSafeInteger(ciNumero) || ciNumero <= 0 || ciNumero > 2147483647) {
      return 'La cédula no es válida';
    }
    if (!this.form.genero) {
      return 'Seleccione el género';
    }
    if (!this.form.tipoper) {
      return 'Seleccione el tipo de personal';
    }

    // Cada teléfono admite hasta ocho dígitos.
    const vistos = new Set<string>();
    for (const numero of this.listaTelefonos) {
      const limpio = (numero ?? '').trim();
      if (!limpio) {
        continue;
      }
      if (!/^[0-9]+$/.test(limpio)) {
        return `El teléfono "${limpio}" solo admite números`;
      }
      if (limpio.length > 8) {
        return `El teléfono "${limpio}" admite un máximo de 8 dígitos`;
      }
      if (vistos.has(limpio)) {
        return `El teléfono "${limpio}" está repetido`;
      }
      vistos.add(limpio);
    }
    return '';
  }

  /** Vuelca las filas de telefonos al campo que se envia al servidor. */
  private serializarTelefonos() {
    this.form.telefonos = this.listaTelefonos
      .map((t) => (t ?? '').trim())
      .filter((t) => t.length > 0)
      .join(', ');
  }

  guardarPersona() {
    if (this.detalleCargando) {
      this.formError = 'Espere a que termine de cargar la cédula actual';
      return;
    }
    this.formError = this.validarForm();
    if (this.formError) {
      return;
    }
    this.serializarTelefonos();

    // Si se eligio una foto nueva, su nombre viaja en la subida (POST /foto)
    // y no en el alta; asi un nombre largo no choca con PERSONAS.FOTO (VARCHAR 40).
    const cuerpo: PersonaForm = { ...this.form, foto: this.archivoFoto ? null : this.form.foto };

    if (this.editando) {
      this.confirmar(
        'Modificar',
        '¿Seguro de modificar los datos de la persona?',
        () => this.enviarPersona(this.personasApi.actualizarPersona(this.codperActual, cuerpo))
      );
    } else {
      this.confirmar(
        'Guardar',
        '¿Seguro de guardar los datos de la persona?',
        () => this.enviarPersona(this.personasApi.crearPersona(cuerpo))
      );
    }
  }

  private enviarPersona(peticion: import('rxjs').Observable<unknown>) {
    this.cargando = true;
    peticion.subscribe({
      next: (resp) => {
        const codper = this.editando
          ? this.codperActual
          : Number((resp as { codper?: number } | null)?.codper ?? this.codperActual);
        const terminar = () => {
          this.cargando = false;
          this.modalPersona = false;
          this.archivoFoto = null;
          this.fotoVista = '';
          this.mensaje = this.editando ? 'Datos actualizados' : 'Persona registrada';
          this.buscar();
        };
        if (this.archivoFoto && codper > 0) {
          this.personasApi.subirFotoPersona(codper, this.archivoFoto).subscribe({
            next: () => terminar(),
            error: () => terminar()
          });
        } else {
          terminar();
        }
      },
      error: (e) => {
        this.cargando = false;
        this.formError = e?.error?.mensaje ?? e?.error?.error ?? 'No se pudo guardar la persona';
      }
    });
  }

  // ---------- Eliminacion logica ----------

  eliminar(p: PersonaFila) {
    this.confirmar(
      'Eliminar',
      '¿Seguro de eliminar datos de la persona?',
      () => {
        this.personasApi.eliminarPersona(p.codper).subscribe({
          next: () => {
            this.mensaje = 'Persona dada de baja';
            this.buscar();
          },
          error: () => (this.error = 'No se pudo dar de baja la persona')
        });
      }
    );
  }

  // ---------- Habilitar persona ----------

  habilitar(p: PersonaFila) {
    this.confirmar(
      'Habilitar',
      '¿Seguro de habilitar a la persona?',
      () => {
        this.personasApi.habilitarPersona(p.codper).subscribe({
          next: () => {
            this.mensaje = 'Persona habilitada';
            this.buscar();
          },
          error: () => (this.error = 'No se pudo habilitar la persona')
        });
      }
    );
  }

  // ---------- Columna V: ver e imprimir la ficha ----------

  ver(p: PersonaFila) {
    this.personasApi.detallePersona(p.codper).subscribe({
      next: (d: PersonaDetalle) => {
        this.detalle = d;
        this.fechaImpresion = formatDate(new Date(), 'dd-MM-yyyy', 'en-US');
        this.modalDetalle = true;
      },
      error: () => (this.error = 'No se pudieron cargar los datos')
    });
  }

  /** Columna V: manda a imprimir la ficha de la persona. */
  imprimir() {
    window.print();
  }

  // ---------- Datos de acceso (columna K, candado) ----------

  acceso(p: PersonaFila) {
    this.codperActual = p.codper;
    this.accesoError = '';
    this.accesoEsNuevo = !p.login;
    this.formAcceso = {
      login: p.login ?? '',
      passwd: '',
      passwdRepetida: ''
    };
    this.modalAcceso = true;
  }

  guardarAcceso() {
    this.accesoError = '';
    const login = (this.formAcceso.login ?? '').trim();

    if (this.accesoEsNuevo) {
      if (!login) {
        this.accesoError = 'Ingrese el nombre de usuario';
        return;
      }
      if (login.length > 15) {
        this.accesoError = 'El usuario admite máximo 15 caracteres';
        return;
      }
    }
    if (!this.formAcceso.passwd) {
      this.accesoError = 'Ingrese la contraseña';
      return;
    }
    if (this.formAcceso.passwd.length < 4) {
      this.accesoError = 'La contraseña admite mínimo 4 caracteres';
      return;
    }
    if (this.formAcceso.passwd !== this.formAcceso.passwdRepetida) {
      this.accesoError = 'Las contraseñas no coinciden';
      return;
    }

    if (this.accesoEsNuevo) {
      this.confirmar(
        'Asignar acceso',
        '¿Seguro de asignar los datos de acceso?',
        () => this.enviarAcceso(this.personasApi.crearAcceso(this.codperActual, this.formAcceso))
      );
    } else {
      this.confirmar(
        'Modificar acceso',
        '¿Seguro de modificar la contraseña?',
        () => this.enviarAcceso(this.personasApi.cambiarAcceso(this.codperActual, this.formAcceso))
      );
    }
  }

  private enviarAcceso(peticion: import('rxjs').Observable<unknown>) {
    this.cargando = true;
    peticion.subscribe({
      next: () => {
        this.cargando = false;
        this.modalAcceso = false;
        this.mensaje = this.accesoEsNuevo
          ? 'Datos de acceso asignados'
          : 'Contraseña actualizada';
        this.buscar();
      },
      error: (e) => {
        this.cargando = false;
        this.accesoError = e?.error?.mensaje ?? e?.error?.error ?? 'No se pudo guardar los datos de acceso';
      }
    });
  }

  cerrarModal() {
    this.modalPersona = false;
    this.modalAcceso = false;
    this.modalDetalle = false;
    this.formError = '';
    this.detalleCargando = false;
    this.accesoError = '';
  }
}
