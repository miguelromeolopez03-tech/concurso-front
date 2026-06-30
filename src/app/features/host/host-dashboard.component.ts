import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { Concursante } from '../../core/models/game.models';

@Component({
  selector: 'app-host-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './host-dashboard.component.html',
  styleUrl: './host-dashboard.component.scss'
})
export class HostDashboardComponent implements OnInit {
  concursantes: Concursante[] = [];
  selectedId: number | null = null;
  nuevoNombre = '';
  nuevoAlias = '';
  loading = false;
  error = '';

  constructor(private api: ApiService, private router: Router) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.api.getConcursantes().subscribe({
      next: list => (this.concursantes = list),
      error: () => (this.error = 'No se pudo cargar concursantes')
    });
  }

  crearConcursante(): void {
    if (!this.nuevoNombre.trim()) return;
    this.api.crearConcursante(this.nuevoNombre.trim(), this.nuevoAlias.trim() || undefined).subscribe({
      next: c => {
        this.concursantes.push(c);
        this.selectedId = c.id;
        this.nuevoNombre = '';
        this.nuevoAlias = '';
      }
    });
  }

  iniciarPartida(): void {
    if (!this.selectedId) return;
    this.loading = true;
    this.api.crearPartida(this.selectedId).subscribe({
      next: p => {
        this.loading = false;
        this.router.navigate(['/host/partida', p.partidaId]);
      },
      error: () => {
        this.loading = false;
        this.error = 'Error al crear partida';
      }
    });
  }
}
