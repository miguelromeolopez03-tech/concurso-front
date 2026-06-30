import { Injectable, OnDestroy } from '@angular/core';
import { Client, IMessage } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { Subject } from 'rxjs';
import { environment } from '../../../environments/environment';
import { WsEnvelope } from '../models/game.models';

@Injectable({ providedIn: 'root' })
export class PartidaSocketService implements OnDestroy {
  private client: Client | null = null;
  private readonly messages$ = new Subject<{ channel: 'host' | 'concursante'; envelope: WsEnvelope }>();

  readonly events$ = this.messages$.asObservable();

  connect(): Promise<void> {
    if (this.client?.active) {
      return Promise.resolve();
    }
    return new Promise((resolve, reject) => {
      this.client = new Client({
        webSocketFactory: () => new SockJS(environment.wsUrl) as WebSocket,
        reconnectDelay: 4000,
        onConnect: () => resolve(),
        onStompError: frame => reject(frame.headers['message'] ?? 'STOMP error')
      });
      this.client.activate();
    });
  }

  subscribePartida(partidaId: string, role: 'host' | 'concursante'): void {
    if (!this.client?.connected) {
      throw new Error('WebSocket no conectado');
    }
    const dest = `/topic/partida/${partidaId}/${role}`;
    this.client.subscribe(dest, (msg: IMessage) => {
      const envelope = JSON.parse(msg.body) as WsEnvelope;
      this.messages$.next({ channel: role, envelope });
    });
  }

  sendHostCommand(partidaId: string, envelope: WsEnvelope): void {
    this.publish(`/app/host/${partidaId}/comando`, envelope);
  }

  sendConcursantePresente(partidaId: string, token: string): void {
    this.publish(`/app/concursante/${partidaId}/presente`, {
      tipo: 'CONCURSANTE_CONECTADO',
      partidaId,
      timestamp: new Date().toISOString(),
      payload: { token }
    });
  }

  comando(partidaId: string, tipo: WsEnvelope['tipo'], payload: Record<string, unknown> = {}): void {
    this.sendHostCommand(partidaId, {
      tipo,
      partidaId,
      timestamp: new Date().toISOString(),
      payload
    });
  }

  private publish(destination: string, body: WsEnvelope): void {
    if (!this.client?.connected) {
      throw new Error('WebSocket no conectado');
    }
    this.client.publish({ destination, body: JSON.stringify(body) });
  }

  ngOnDestroy(): void {
    this.client?.deactivate();
  }
}
