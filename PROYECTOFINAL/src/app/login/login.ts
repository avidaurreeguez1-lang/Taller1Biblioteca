import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Auth, AuthRequest } from '../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private router = inject(Router);
  private authService = inject(Auth);

  credenciales: AuthRequest = {
    login: '',
    passwd: ''
  };

  errorMensaje: string = '';
  enviando: boolean = false;

  logear(): void {
    if (this.enviando) {
      return;
    }

    this.errorMensaje = '';
    this.enviando = true;

    this.authService.login(this.credenciales).subscribe({
      next: (respuesta) => {
        this.enviando = false;

        console.log('LOGIN EXITOSO - Respuesta del backend');
        console.log('fecha:', respuesta.fecha);
        console.log('usuario:', respuesta.usuario);
        console.log('persona:', respuesta.persona);
        console.log('token:', respuesta.token);
        console.log('username:', respuesta.username);

        this.router.navigate(['/']);
      },
      error: (err) => {
        this.enviando = false;

        if (err.status === 0) {
          this.errorMensaje = 'No se pudo conectar al servidor';
        } else {
          this.errorMensaje =
            err?.error?.mensaje || err?.error?.error || 'Usuario o contraseña incorrectos';
        }

        console.error('Error de autenticación:', err);
      }
    });
  }

  cancelar(): void {
    this.credenciales = {
      login: '',
      passwd: ''
    };

    this.errorMensaje = '';
    this.router.navigate(['/']);
  }
}