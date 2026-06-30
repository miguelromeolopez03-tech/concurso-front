import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Categoria,
  Concursante,
  PartidaCreada,
  Pregunta,
  RankingEntry
} from '../models/game.models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getCategorias(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(`${this.base}/categorias`);
  }

  getPreguntas(): Observable<Pregunta[]> {
    return this.http.get<Pregunta[]>(`${this.base}/preguntas`);
  }

  crearPregunta(body: Record<string, unknown>): Observable<Pregunta> {
    return this.http.post<Pregunta>(`${this.base}/preguntas`, body);
  }

  actualizarPregunta(id: number, body: Record<string, unknown>): Observable<Pregunta> {
    return this.http.put<Pregunta>(`${this.base}/preguntas/${id}`, body);
  }

  eliminarPregunta(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/preguntas/${id}`);
  }

  getConcursantes(): Observable<Concursante[]> {
    return this.http.get<Concursante[]>(`${this.base}/concursantes`);
  }

  crearConcursante(nombre: string, alias?: string): Observable<Concursante> {
    return this.http.post<Concursante>(`${this.base}/concursantes`, { nombre, alias });
  }

  getFichaConcursante(id: number): Observable<unknown> {
    return this.http.get(`${this.base}/concursantes/${id}`);
  }

  crearPartida(concursanteId: number): Observable<PartidaCreada> {
    return this.http.post<PartidaCreada>(`${this.base}/partidas`, { concursanteId });
  }

  getPartida(publicId: string): Observable<PartidaCreada> {
    return this.http.get<PartidaCreada>(`${this.base}/partidas/${publicId}`);
  }

  getRanking(): Observable<RankingEntry[]> {
    return this.http.get<RankingEntry[]>(`${this.base}/ranking`);
  }
}
