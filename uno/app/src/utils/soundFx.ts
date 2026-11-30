class SoundFxEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.12,
    delay = 0
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playTurnChime(): void {
    this.playTone(587.33, 0.14, 'triangle', 0.12, 0);
    this.playTone(880, 0.22, 'triangle', 0.14, 0.1);
  }

  public playCardSnap(): void {
    this.playTone(260, 0.07, 'triangle', 0.1, 0);
    this.playTone(390, 0.06, 'sine', 0.08, 0.02);
  }

  public playDrawSound(): void {
    this.playTone(310, 0.09, 'sine', 0.08, 0);
  }

  public playUnoShout(): void {
    this.playTone(523.25, 0.12, 'triangle', 0.14, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.14, 0.08);
    this.playTone(783.99, 0.26, 'triangle', 0.16, 0.16);
  }

  public playSequenceFanfare(): void {
    this.playTone(523.25, 0.11, 'sine', 0.12, 0);
    this.playTone(659.25, 0.11, 'sine', 0.12, 0.09);
    this.playTone(783.99, 0.11, 'sine', 0.13, 0.18);
    this.playTone(1046.5, 0.28, 'triangle', 0.16, 0.27);
  }

  public playVictoryFanfare(): void {
    this.playTone(523.25, 0.14, 'triangle', 0.14, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.14, 0.11);
    this.playTone(783.99, 0.14, 'triangle', 0.14, 0.22);
    this.playTone(1046.5, 0.42, 'triangle', 0.18, 0.34);
  }
}

export const soundFx = new SoundFxEngine();
