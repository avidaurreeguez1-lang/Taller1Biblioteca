import { Routes } from '@angular/router';
import { Gestionbiblioteca } from './gestionbiblioteca/gestionbiblioteca';
import { Login } from './login/login';
import { rolGuard } from './services/auth.guard';

import { UsuariosLista } from './paginas/usuarios-lista';
import { UsuariosNuevo } from './paginas/usuarios-nuevo';
import { RolesLista } from './paginas/roles-lista';
import { RolesAsignar } from './paginas/roles-asignar';
import { MenusLista } from './paginas/menus-lista';
import { MenusAsignar } from './paginas/menus-asignar';
import { ProcesosLista } from './paginas/procesos-lista';
import { AreasLista } from './paginas/areas-lista';
import { EditorialesLista } from './paginas/editoriales-lista';
import { TiposLista } from './paginas/tipos-lista';
import { AutoresLista } from './paginas/autores-lista';
import { TextosLista } from './paginas/textos-lista';
import { EjemplaresLista } from './paginas/ejemplares-lista';
import { PrestamosLista } from './paginas/prestamos-lista';
import { MisPrestamos } from './paginas/mis-prestamos';
import { DevolucionesLista } from './paginas/devoluciones-lista';
import { AnulacionesLista } from './paginas/anulaciones-lista';
import { BusquedaDigital } from './paginas/busqueda-digital';
import { DocumentoDigital } from './paginas/documento-digital';

// Cada proceso de la tabla PROCESOS tiene su propio componente.
// El "enlace" guardado en el backend es exactamente el path de cada ruta.
export const routes: Routes = [
  {
    path: '',
    component: Gestionbiblioteca,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'busqueda' },
      { path: 'busqueda', component: BusquedaDigital },
      { path: 'documento/:codinv', component: DocumentoDigital },
      { path: 'login', component: Login },
      { path: 'usuarios', component: UsuariosLista, canActivate: [rolGuard('ADMINISTRADOR', 'BIBLIOTECARIO')] },
      { path: 'usuarios/nuevo', component: UsuariosNuevo, canActivate: [rolGuard('ADMINISTRADOR', 'BIBLIOTECARIO')] },
      { path: 'roles/asignar', component: RolesAsignar, canActivate: [rolGuard('ADMINISTRADOR')] },
      { path: 'roles', component: RolesLista, canActivate: [rolGuard('ADMINISTRADOR')] },
      { path: 'menus/asignar', component: MenusAsignar, canActivate: [rolGuard('ADMINISTRADOR')] },
      { path: 'menus', component: MenusLista, canActivate: [rolGuard('ADMINISTRADOR')] },
      { path: 'procesos', component: ProcesosLista, canActivate: [rolGuard('ADMINISTRADOR')] },
      { path: 'areas', component: AreasLista, canActivate: [rolGuard('ADMINISTRADOR', 'BIBLIOTECARIO')] },
      { path: 'editoriales', component: EditorialesLista, canActivate: [rolGuard('ADMINISTRADOR', 'BIBLIOTECARIO')] },
      { path: 'tipos', component: TiposLista, canActivate: [rolGuard('ADMINISTRADOR', 'BIBLIOTECARIO')] },
      { path: 'autores', component: AutoresLista, canActivate: [rolGuard('ADMINISTRADOR', 'BIBLIOTECARIO')] },
      {
        path: 'textos',
        component: TextosLista,
        canActivate: [rolGuard('ADMINISTRADOR', 'BIBLIOTECARIO')]
      },
      {
        path: 'ejemplares',
        component: EjemplaresLista,
        canActivate: [rolGuard('ADMINISTRADOR', 'BIBLIOTECARIO')]
      },
      {
        path: 'prestamos',
        component: PrestamosLista,
        canActivate: [rolGuard('ADMINISTRADOR', 'BIBLIOTECARIO')]
      },
      {
        path: 'mis-prestamos',
        component: MisPrestamos,
        canActivate: [rolGuard('PUBLICO')]
      },
      {
        path: 'devoluciones',
        component: DevolucionesLista,
        canActivate: [rolGuard('ADMINISTRADOR', 'BIBLIOTECARIO')]
      },
      {
        path: 'anulaciones',
        component: AnulacionesLista,
        canActivate: [rolGuard('ADMINISTRADOR', 'BIBLIOTECARIO')]
      }
    ]
  },
  { path: '**', redirectTo: '' }
];
