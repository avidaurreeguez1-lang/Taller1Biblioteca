import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dialogo-confirmacion',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dialogo-confirmacion.html',
  styleUrls: ['./dialogo-confirmacion.css']
})
export class DialogoConfirmacionComponent {
  @Input() visible = false;
  @Input() titulo = 'Confirmación';
  @Input() mensaje = '¿Está seguro?';
  @Output() confirmado = new EventEmitter<void>();
  @Output() cancelado = new EventEmitter<void>();

  aceptar() { this.confirmado.emit(); }
  cancelar() { this.cancelado.emit(); }
}

