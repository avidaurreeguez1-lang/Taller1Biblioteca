import { CommonModule } from '@angular/common';
import { Component, HostListener, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs/operators';
import { Subscription } from 'rxjs';
import { Auth } from '../services/auth';
import { ApiService } from '../services/api';
import { MenusService } from '../services/menus.service';

@Component({
  selector: 'app-gestionbiblioteca',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterOutlet],
  templateUrl: './gestionbiblioteca.html',
  styleUrls: ['./gestionbiblioteca.css']
})
export class Gestionbiblioteca implements OnInit {
  ruta = inject(Router);
  authService = inject(Auth);
  apiService = inject(ApiService);

  mostrarModal = false;
  mostrarModalFoto = false;
  menuAbierto = false;
  conectado = false;
  nombreUsuario = 'Invitado';
  fotoUsuario = '';
  fechaHoy = '';
  telefonoUsuario: string | null = null;
  saludo: string = localStorage.getItem('saludo') || '';
  roles: any[] = [];
  rolSeleccionado: number | null = null;
  menus: any[] = [];
  procesoActual: any = null;
  mensajeMenu = '';
  mensajeFoto = '';
  cargandoMenu = false;
  cargandoFoto = false;
  fotoVistazo = '';
  archivoFoto: File | null = null;
  private readonly tamanoMaximoFoto = 2 * 1024 * 1024;
  private consultaMenus?: Subscription;

  constructor() {
    this.ruta.events
      .pipe(filter((evento) => evento instanceof NavigationEnd))
      .subscribe(() => {
        this.menuAbierto = false;

        if (!this.conectado && this.authService.isLoggedIn()) {
          this.aplicarSesion();
        }
      });

    // Si la sesion termina(cierre manual o token rechazado por el servidor),
    // volvemos al modo invitado en el acto, sin importar donde estemos.

    this.authService.sesionFinalizada$.subscribe(() => {
      this.reiniciarAInvitado();
    });

    inject(MenusService).estadoActualizado$.subscribe(() => {
      if (this.conectado) this.cargarMenus(false);
    });
  }

  ngOnInit() {
    const fecha = new Date().toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    this.fechaHoy = fecha.charAt(0).toUpperCase() + fecha.slice(1);

    this.saludo = localStorage.getItem('saludo') || '';

    if (this.authService.isLoggedIn()) {
      this.aplicarSesion();
    } else {

      // Modo invitado: al entrar se muestra el menu principal, pero SIN roles
      // ni menus. Para ver las opciones hay que conectarse desde el icono de usuario.
      
      this.reiniciarAInvitado();
    }
  }

  //Deja el menu principal en modo invitado (sin roles ni menus)

  private reiniciarAInvitado() {
    this.consultaMenus?.unsubscribe();
    this.conectado = false;
    this.telefonoUsuario = null;
    this.nombreUsuario = 'Invitado';
    this.fotoUsuario = '';
    this.roles = [];
    this.rolSeleccionado = null;
    this.menus = [];
    this.procesoActual = null;
    this.cargandoMenu = false;
    this.mensajeMenu = 'Conectarse para ver las opciones del sistema';
  }

  private aplicarSesion() {
    this.conectado = true;
    this.telefonoUsuario = this.authService.getTelefono();
    this.nombreUsuario = this.authService.getNombreUsuario();
    this.fotoUsuario = this.apiService.urlFoto(this.authService.getUsuario()?.codper?.foto ?? null);
    this.cargarRoles();
  }

  cargarRoles() {
    const login = this.authService.getLogin();
    if (!login) {
      this.roles = [];
      this.menus = [];
      this.cargandoMenu = false;
      this.mensajeMenu = 'El usuario no tiene roles asignados';
      return;
    }
    this.cargandoMenu = true;

   // EY 2 --> RolesController
    this.apiService.listarRolesDeUsuario(login).subscribe({
      next: (data) => {
        if (this.authService.getLogin() !== login) return;
        const administrador = data.find((rol) => rol.nombre?.trim().toUpperCase() === 'ADMINISTRADOR');
        this.roles = administrador ? [administrador, ...data.filter((rol) => rol !== administrador)] : data;
        this.cargandoMenu = false;
        if (this.roles.length > 0) {
          this.rolSeleccionado = this.roles[0].codr;
          this.cargarMenus();
        } else {
          this.rolSeleccionado = null;
          this.menus = [];
          this.mensajeMenu = 'El usuario no tiene roles activos';
        }
      },
      error: (err) => {
        console.error('Error al cargar los roles:', err);
        this.roles = [];
        this.menus = [];
        this.cargandoMenu = false;
        this.mensajeMenu = 'No se pudieron cargar los roles del usuario';
      }
    });
  }

  //EY 1 --> 
  cambiarRol(codr: number) {
    this.rolSeleccionado = codr;
    this.cargarMenus();
    this.ruta.navigate(['/']);
  }

  private cargarMenus(limpiarProceso = true) {
    this.consultaMenus?.unsubscribe();
    if (this.rolSeleccionado === null) {
      this.menus = [];
      return;
    }
    if (limpiarProceso) {
      this.menus = [];
      this.procesoActual = null;
    }
    this.cargandoMenu = true;
    this.mensajeMenu = 'Cargando opciones...';

    //EY 5 --> MenuControler
    this.consultaMenus = this.apiService.listarMenusDeRol(this.rolSeleccionado).subscribe({
      next: (data) => {
        this.menus = data;
        this.cargandoMenu = false;
        this.mensajeMenu = data.length === 0 ? 'El rol seleccionado no tiene menus asignados' : '';
      },
      error: (err) => {
        console.error('Error al cargar los menus:', err);
        this.menus = [];
        this.cargandoMenu = false;
        this.mensajeMenu = 'No se pudieron cargar las opciones del rol';
      }
    });
  }

  seleccionarProceso(proceso: any) {
    this.procesoActual = proceso;
    this.ruta.navigateByUrl(proceso.enlace);
  }

  inicialGrupo(nombre: string) {
    return nombre.trim().charAt(0).toUpperCase();
  }

  /** Grupos plegados por el usuario; por defecto todos aparecen abiertos. */

  gruposCerrados = new Set<number>();

  grupoAbierto(codm: number): boolean {
    return !this.gruposCerrados.has(codm);
  }

  toggleGrupo(codm: number) {
    if (this.gruposCerrados.has(codm)) {
      this.gruposCerrados.delete(codm);
    } else {
      this.gruposCerrados.add(codm);
    }
  }

  estaActivo(proceso: any) {
    return this.ruta.url === proceso.enlace;
  }

  toggleModal() {
    this.mostrarModal = !this.mostrarModal;
  }

  toggleMenu() {
    this.menuAbierto = !this.menuAbierto;
  }

  conectar() {
    this.mostrarModal = false;
    if (this.conectado) {

      //LOG 4 --> JwTServices
      this.apiService.cerrarSesion().subscribe({
        error: () => console.warn('El backend no responde al cierre de sesion')
      });
      this.authService.logout();
      this.reiniciarAInvitado();
      this.ruta.navigate(['/']);
    } else {
      this.ruta.navigate(['/login']);
    }
  }

//ABRE LA OPCION DE NUEVA FOTO
  abrirModalFoto() {
    if (!this.conectado) {
      return;
    }
    this.mensajeFoto = '';
    this.fotoVistazo = this.fotoUsuario;
    this.archivoFoto = null;
    this.mostrarModal = false;
    this.mostrarModalFoto = true;
  }

  cerrarModalFoto() {
    this.mostrarModalFoto = false;
    this.archivoFoto = null;
    this.fotoVistazo = '';
    this.mensajeFoto = '';
  }


  previsualizarFoto(event: any) {
    const input = event.target as HTMLInputElement;
    this.archivoFoto = null;
    this.fotoVistazo = this.fotoUsuario;
    this.mensajeFoto = '';

    if (!input.files || input.files.length === 0) {
      return;
    }
    const archivo = input.files[0];

    if (!archivo.type.startsWith('image/')) {
      this.mensajeFoto = 'El archivo debe ser una imagen';
      input.value = '';
      return;
    }
    if (archivo.size > this.tamanoMaximoFoto) {
      this.mensajeFoto = 'La imagen supera el tamano maximo de 2MB';
      input.value = '';
      return;
    }

    this.archivoFoto = archivo;

    const lector = new FileReader();
    lector.onload = () => { this.fotoVistazo = String(lector.result); };
    lector.onerror = () => {
      this.archivoFoto = null;
      this.mensajeFoto = 'No se pudo leer la imagen seleccionada';
    };
    lector.readAsDataURL(archivo);
  }

  guardarFoto() {
    if (!this.archivoFoto) {
      this.mensajeFoto = 'Seleccione una imagen';
      return;
    }
    const codper = this.authService.getUsuario()?.codper?.codper;
    if (codper === undefined) {
      this.mensajeFoto = 'Debe conectarse para cambiar la foto';
      return;
    }

    this.cargandoFoto = true;
    this.apiService.guardarFoto(codper, this.archivoFoto).subscribe({
      next: (persona: any) => {
        this.cargandoFoto = false;
        this.fotoUsuario = this.apiService.urlFoto(persona.foto ?? null);
        const usuario = this.authService.getUsuario();
        if (usuario && usuario.codper) {
          usuario.codper.foto = persona.foto ?? '';
          localStorage.setItem('jwt_user', JSON.stringify(usuario));
        }
        this.cerrarModalFoto();
        this.fotoUsuario = this.apiService.urlFoto(persona.foto ?? null);
      },
      error: (err: any) => {
        this.cargandoFoto = false;
        console.error('Error al guardar la foto:', err);
        this.mensajeFoto = err?.error?.mensaje ?? err?.error?.error ?? 'No se pudo guardar la foto';
      }
    });
  }

  //Cierra el panel del usuario al hacer clic fuera de el
  @HostListener('document:click')
  cerrarPanelSiSeClickeaFuera() {
    if (this.mostrarModal) {
      this.mostrarModal = false;
    }
  }
}
