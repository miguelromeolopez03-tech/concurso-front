export type TipoMensaje =
  | 'HOST_UNIRSE' | 'INICIAR_PARTIDA' | 'PAUSAR_PARTIDA' | 'REANUDAR_PARTIDA' | 'ABORTAR_PARTIDA'
  | 'MARCAR_OPCION' | 'RESOLVER' | 'SIGUIENTE_PREGUNTA' | 'SUSTITUIR_PREGUNTA' | 'CONFIGURAR_COMODINES'
  | 'USAR_50_50' | 'USAR_RULETA' | 'USAR_PISTA' | 'CERRAR_PISTA' | 'INICIAR_LLAMADA' | 'FINALIZAR_LLAMADA'
  | 'SOLICITAR_ESTADO' | 'CONCURSANTE_CONECTADO'
  | 'CONCURSANTE_ONLINE' | 'CONCURSANTE_OFFLINE' | 'ESTADO_PARTIDA' | 'ERROR'
  | 'PARTIDA_INICIADA' | 'PARTIDA_PAUSADA' | 'PARTIDA_REANUDADA' | 'TIEMPO_TICK'
  | 'PREGUNTA_MOSTRADA' | 'PREGUNTA_SUSTITUIDA' | 'OPCION_MARCADA'
  | 'RESOLVER_INICIADO' | 'RESOLVER_RESULTADO' | 'SIGUIENTE_NIVEL'
  | 'COMODIN_50_50_APLICADO' | 'RULETA_INICIADA' | 'RULETA_RESULTADO'
  | 'PISTA_MOSTRADA' | 'PISTA_CERRADA' | 'LLAMADA_INICIADA' | 'LLAMADA_TICK' | 'LLAMADA_FINALIZADA'
  | 'COMODIN_USADO' | 'VICTORIA' | 'DERROTA' | 'PARTIDA_GUARDADA';

export interface WsEnvelope {
  tipo: TipoMensaje;
  partidaId: string;
  timestamp: string;
  payload: Record<string, unknown>;
}

export interface OpcionView {
  id: string;
  texto: string;
}

export interface PreguntaView {
  nivel: number;
  dificultad: string;
  enunciado: string;
  opciones: OpcionView[];
  opcionesVisibles: string[];
  comodinesRestantes: string[];
}

export interface Categoria {
  id: number;
  nombre: string;
  slug: string;
  colorHex: string;
}

export interface Concursante {
  id: number;
  nombre: string;
  alias?: string;
}

export interface PartidaCreada {
  partidaId: string;
  tokenConcursante: string;
  linkConcursante: string;
  estado: string;
  concursante: { id: number; nombre: string };
}

export interface Pregunta {
  id?: number;
  categoria: Categoria;
  enunciado: string;
  respuestaCorrecta: string;
  distractorCercano1: string;
  distractorCercano2: string;
  distractorObvio: string;
  dificultad: 'FACIL' | 'INTERMEDIA' | 'DIFICIL' | 'MUY_DIFICIL';
  activa: boolean;
  pistaHost?: string;
}

export interface RankingEntry {
  posicion: number;
  concursanteId: number;
  nombre: string;
  aciertos: number;
  tiempoActivoMs: number;
  victoria: boolean;
  partidaId: string;
}
