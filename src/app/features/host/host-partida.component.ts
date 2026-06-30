import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { PartidaSocketService } from '../../core/services/partida-socket.service';
import { Categoria, OpcionView, PartidaCreada, PreguntaView, WsEnvelope } from '../../core/models/game.models';

@Component({
  selector: 'app-host-partida',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './host-partida.component.html',
  styleUrl: './host-partida.component.scss'
})
export class HostPartidaComponent implements OnInit, OnDestroy {
  partidaId = '';
  partida: PartidaCreada | null = null;
  concursanteOnline = false;
  partidaIniciada = false;
  enPausa = false;
  pregunta: PreguntaView | null = null;
  opcionMarcada: string | null = null;
  ultimoResultado: { acierto: boolean; nivel: number } | null = null;
  categorias: Categoria[] = [];
  categoriaSustitucion: number | null = null;
  textoPista = '';
  linkCopiado = false;

  comodines = { fifty50: true, ruleta: true, pista: true, llamada: true };
  private sub?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
    private socket: PartidaSocketService
  ) {}

  async ngOnInit(): Promise<void> {
    this.partidaId = this.route.snapshot.paramMap.get('id') ?? '';
    this.api.getPartida(this.partidaId).subscribe(p => (this.partida = p));
    this.api.getCategorias().subscribe(c => (this.categorias = c));
    await this.socket.connect();
    this.socket.subscribePartida(this.partidaId, 'host');
    this.sub = this.socket.events$.subscribe(e => {
      if (e.channel === 'host') this.handle(e.envelope);
    });
    this.socket.comando(this.partidaId, 'SOLICITAR_ESTADO');
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  get opciones(): OpcionView[] {
    return this.pregunta?.opciones ?? [];
  }

  cmd(tipo: WsEnvelope['tipo'], payload: Record<string, unknown> = {}): void {
    this.socket.comando(this.partidaId, tipo, payload);
  }

  marcar(id: string): void {
    this.cmd('MARCAR_OPCION', { opcionId: id });
  }

  resolver(): void {
    this.cmd('RESOLVER');
  }

  siguiente(): void {
    this.cmd('SIGUIENTE_PREGUNTA');
    this.ultimoResultado = null;
  }

  iniciar(): void {
    this.cmd('INICIAR_PARTIDA');
  }

  pausar(): void {
    this.cmd(this.enPausa ? 'REANUDAR_PARTIDA' : 'PAUSAR_PARTIDA');
  }

  sustituir(): void {
    this.cmd('SUSTITUIR_PREGUNTA', { categoriaId: this.categoriaSustitucion });
  }

  aplicarComodines(): void {
    this.cmd('CONFIGURAR_COMODINES', { comodines: this.comodines });
  }

  usar50(): void { this.cmd('USAR_50_50'); }
  usarRuleta(): void { this.cmd('USAR_RULETA'); }
  usarPista(): void { this.cmd('USAR_PISTA', { texto: this.textoPista }); }
  cerrarPista(): void { this.cmd('CERRAR_PISTA'); }
  iniciarLlamada(): void { this.cmd('INICIAR_LLAMADA'); }
  finalizarLlamada(): void { this.cmd('FINALIZAR_LLAMADA'); }

  copiarLink(): void {
    if (!this.partida?.linkConcursante) return;
    navigator.clipboard.writeText(this.partida.linkConcursante).then(() => {
      this.linkCopiado = true;
      setTimeout(() => (this.linkCopiado = false), 2000);
    });
  }

  private handle(env: WsEnvelope): void {
    const p = env.payload;
    switch (env.tipo) {
      case 'CONCURSANTE_ONLINE':
        this.concursanteOnline = p['conectado'] as boolean;
        break;
      case 'PARTIDA_INICIADA':
        this.partidaIniciada = true;
        break;
      case 'PREGUNTA_MOSTRADA':
      case 'PREGUNTA_SUSTITUIDA':
        this.pregunta = p as unknown as PreguntaView;
        this.opcionMarcada = null;
        break;
      case 'ESTADO_PARTIDA':
        if (p['preguntaActual']) this.pregunta = p['preguntaActual'] as PreguntaView;
        this.opcionMarcada = (p['opcionMarcada'] as string) ?? null;
        this.enPausa = p['enPausa'] as boolean;
        this.partidaIniciada = p['estado'] === 'EN_JUEGO' || p['estado'] === 'PAUSADA';
        break;
      case 'OPCION_MARCADA':
        this.opcionMarcada = p['opcionId'] as string;
        break;
      case 'RESOLVER_RESULTADO':
        this.ultimoResultado = { acierto: p['acierto'] as boolean, nivel: p['nivel'] as number };
        break;
      case 'PARTIDA_PAUSADA':
        this.enPausa = true;
        break;
      case 'PARTIDA_REANUDADA':
        this.enPausa = false;
        break;
      case 'ERROR':
        alert(p['mensaje']);
        break;
    }
  }
}
