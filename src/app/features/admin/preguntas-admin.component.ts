import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { Categoria, Pregunta } from '../../core/models/game.models';

@Component({
  selector: 'app-preguntas-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './preguntas-admin.component.html',
  styleUrl: './preguntas-admin.component.scss'
})
export class PreguntasAdminComponent implements OnInit {
  categorias: Categoria[] = [];
  preguntas: Pregunta[] = [];
  form = {
    categoriaId: 0,
    enunciado: '',
    respuestaCorrecta: '',
    distractorCercano1: '',
    distractorCercano2: '',
    distractorObvio: '',
    dificultad: 'FACIL' as Pregunta['dificultad'],
    pistaHost: ''
  };
  mensaje = '';

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getCategorias().subscribe(c => {
      this.categorias = c;
      if (c.length) this.form.categoriaId = c[0].id;
    });
    this.cargar();
  }

  cargar(): void {
    this.api.getPreguntas().subscribe(p => (this.preguntas = p));
  }

  guardar(): void {
    this.api.crearPregunta({ ...this.form, activa: true }).subscribe({
      next: () => {
        this.mensaje = 'Pregunta creada';
        this.form.enunciado = '';
        this.form.respuestaCorrecta = '';
        this.form.distractorCercano1 = '';
        this.form.distractorCercano2 = '';
        this.form.distractorObvio = '';
        this.cargar();
      },
      error: () => (this.mensaje = 'Error al guardar')
    });
  }

  eliminar(id: number): void {
    if (!confirm('¿Eliminar pregunta?')) return;
    this.api.eliminarPregunta(id).subscribe(() => this.cargar());
  }
}
