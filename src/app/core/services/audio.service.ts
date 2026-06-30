import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AudioService {
  private tense?: HTMLAudioElement;
  private victory?: HTMLAudioElement;

  constructor() {
    this.tense = new Audio('assets/audio/tense.mp3');
    this.victory = new Audio('assets/audio/victory.mp3');
    if (this.tense) {
      this.tense.loop = true;
    }
  }

  playTense(): void {
    this.safePlay(this.tense);
  }

  stopTense(): void {
    if (this.tense) {
      this.tense.pause();
      this.tense.currentTime = 0;
    }
  }

  playVictory(): void {
    this.safePlay(this.victory);
  }

  private safePlay(audio?: HTMLAudioElement): void {
    if (!audio) {
      return;
    }
    audio.play().catch(() => {
      // El navegador puede bloquear audio sin interacción previa
    });
  }
}
