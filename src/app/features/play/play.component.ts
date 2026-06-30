import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import confetti from 'canvas-confetti';
import { PartidaSocketService } from '../../core/services/partida-socket.service';
import { AudioService } from '../../core/services/audio.service';
import { OpcionView, PreguntaView, WsEnvelope } from '../../core/models/game.models';

@Component({
  selector: 'app-play',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './play.component.html',
  styleUrl: './play.component.scss'
})
export class PlayComponent implements OnInit, OnDestroy {
  partidaId = '';
  conectado = false;
  enPausa = false;
  tiempoMs = 0;
  pregunta: PreguntaView | null = null;
  opcionMarcada: string | null = null;
  opcionesVisibles = new Set<string>();
  comodinesRestantes: string[] = ['fifty50', 'ruleta', 'pista', 'llamada'];

  resolviendo = false;
  opcionCorrecta: string | null = null;
  mostrarResultado = false;
  acierto = false;

  overlayPista: string | null = null;
  overlayLlamada = false;
  llamadaSegundos = 0;
  overlayRuleta = false;
  ruletaGirando = false;
  ruletaResultado: string | null = null;
  overlayVictoria = false;

  private sub?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private socket: PartidaSocketService,
    private audio: AudioService
  ) {}

  async ngOnInit(): Promise<void> {
    this.partidaId = this.route.snapshot.paramMap.get('id') ?? '';
    const token = this.route.snapshot.queryParamMap.get('token') ?? '';
    await this.socket.connect();
    this.socket.subscribePartida(this.partidaId, 'concursante');
    this.sub = this.socket.events$.subscribe(e => {
      if (e.channel === 'concursante') {
        this.handle(e.envelope);
      }
    });
    this.socket.sendConcursantePresente(this.partidaId, token);
    this.conectado = true;
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    this.audio.stopTense();
  }

  get opciones(): OpcionView[] {
    return this.pregunta?.opciones ?? [];
  }

  opcionVisible(id: string): boolean {
    return this.opcionesVisibles.has(id);
  }

  claseOpcion(id: string): string {
    if (this.mostrarResultado) {
      if (id === this.opcionCorrecta) return 'correcta';
      if (id === this.opcionMarcada && !this.acierto) return 'incorrecta';
    }
    if (id === this.opcionMarcada) return 'marcada';
    return '';
  }

  comodinActivo(tipo: string): boolean {
    return this.comodinesRestantes.includes(tipo);
  }

  labelComodin(tipo: string): string {
    const map: Record<string, string> = {
      fifty50: '50/50',
      ruleta: 'Ruleta',
      pista: 'Pista',
      llamada: 'Llamada'
    };
    return map[tipo] ?? tipo;
  }

  formatTiempo(ms: number): string {
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    const rs = s % 60;
    return `${m.toString().padStart(2, '0')}:${rs.toString().padStart(2, '0')}`;
  }

  private handle(env: WsEnvelope): void {
    const p = env.payload;
    switch (env.tipo) {
      case 'PREGUNTA_MOSTRADA':
      case 'PREGUNTA_SUSTITUIDA':
        this.applyPregunta(p as unknown as PreguntaView);
        break;
      case 'ESTADO_PARTIDA':
        if (p['preguntaActual']) {
          this.applyPregunta(p['preguntaActual'] as PreguntaView);
        }
        if (p['opcionMarcada']) this.opcionMarcada = p['opcionMarcada'] as string;
        if (p['enPausa'] !== undefined) this.enPausa = p['enPausa'] as boolean;
        if (p['tiempoActivoMs'] !== undefined) this.tiempoMs = p['tiempoActivoMs'] as number;
        break;
      case 'OPCION_MARCADA':
        this.opcionMarcada = p['opcionId'] as string;
        this.mostrarResultado = false;
        break;
      case 'RESOLVER_INICIADO':
        this.resolviendo = true;
        this.mostrarResultado = false;
        this.audio.playTense();
        break;
      case 'RESOLVER_RESULTADO':
        this.resolviendo = false;
        this.mostrarResultado = true;
        this.acierto = p['acierto'] as boolean;
        this.opcionCorrecta = p['opcionCorrecta'] as string;
        this.audio.stopTense();
        break;
      case 'TIEMPO_TICK':
        this.tiempoMs = p['tiempoActivoMs'] as number;
        break;
      case 'PARTIDA_PAUSADA':
        this.enPausa = true;
        this.tiempoMs = p['tiempoActivoMs'] as number;
        break;
      case 'PARTIDA_REANUDADA':
        this.enPausa = false;
        break;
      case 'COMODIN_USADO':
        this.comodinesRestantes = this.comodinesRestantes.filter(c => c !== (p['tipo'] as string));
        break;
      case 'COMODIN_50_50_APLICADO':
        this.opcionesVisibles = new Set(p['opcionesVisibles'] as string[]);
        break;
      case 'PISTA_MOSTRADA':
        this.overlayPista = p['texto'] as string;
        break;
      case 'PISTA_CERRADA':
        this.overlayPista = null;
        break;
      case 'LLAMADA_INICIADA':
        this.overlayLlamada = true;
        this.llamadaSegundos = 0;
        break;
      case 'LLAMADA_TICK':
        this.llamadaSegundos = p['segundosTranscurridos'] as number;
        break;
      case 'LLAMADA_FINALIZADA':
        this.overlayLlamada = false;
        break;
      case 'RULETA_INICIADA':
        this.overlayRuleta = true;
        this.ruletaGirando = true;
        this.ruletaResultado = null;
        setTimeout(() => { this.ruletaGirando = false; }, 3000);
        break;
      case 'RULETA_RESULTADO':
        this.opcionesVisibles = new Set(p['opcionesVisibles'] as string[]);
        this.ruletaResultado = p['resultado'] as string;
        setTimeout(() => { this.overlayRuleta = false; }, 2000);
        break;
      case 'SIGUIENTE_NIVEL':
        this.resetResultado();
        break;
      case 'VICTORIA':
        this.overlayVictoria = true;
        this.audio.playVictory();
        confetti({ particleCount: 200, spread: 100, origin: { y: 0.6 } });
        break;
      case 'DERROTA':
        break;
    }
  }

  private applyPregunta(data: PreguntaView): void {
    if (!data?.enunciado) return;
    this.pregunta = data;
    this.opcionesVisibles = new Set(data.opcionesVisibles ?? data.opciones.map(o => o.id));
    this.comodinesRestantes = data.comodinesRestantes ?? this.comodinesRestantes;
    this.resetResultado();
  }

  private resetResultado(): void {
    this.opcionMarcada = null;
    this.mostrarResultado = false;
    this.opcionCorrecta = null;
    this.resolviendo = false;
  }

  ruletaLabel(resultado: string | null): string {
    const map: Record<string, string> = {
      QUITAR_0: '¡Nada! Sin suerte',
      QUITAR_1: 'Quita 1 incorrecta',
      QUITAR_2: 'Quita 2 incorrectas',
      QUITAR_3: '¡Solo la correcta!'
    };
    return resultado ? map[resultado] ?? resultado : '';
  }
}
