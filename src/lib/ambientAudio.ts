export type AmbientPreset = 'off' | 'brown' | 'rain' | 'drone';

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private stopCurrentSource: (() => void) | null = null;
  private preset: AmbientPreset = 'off';
  private volume = 0.28;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.value = this.volume;
      this.gainNode.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setTargetAtTime(
        this.volume,
        this.ctx.currentTime,
        0.05,
      );
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public getPreset(): AmbientPreset {
    return this.preset;
  }

  public setPreset(next: AmbientPreset): void {
    if (this.stopCurrentSource) {
      this.stopCurrentSource();
      this.stopCurrentSource = null;
    }
    this.preset = next;
    if (next === 'off') return;

    const ctx = this.ensureContext();
    if (!ctx || !this.gainNode) return;

    if (next === 'brown' || next === 'rain') {
      const bufferSize = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = buffer.getChannelData(0);

      if (next === 'brown') {
        let lastOut = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          output[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = output[i];
          output[i] *= 2.8;
        }
      } else {
        // Soft pink-ish rain texture
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99765 * b0 + white * 0.099046;
          b1 = 0.963 * b1 + white * 0.2965164;
          b2 = 0.57 * b2 + white * 1.0526913;
          output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.11;
        }
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = next === 'brown' ? 420 : 1200;

      source.connect(filter);
      filter.connect(this.gainNode);
      source.start();

      this.stopCurrentSource = () => {
        try {
          source.stop();
          source.disconnect();
          filter.disconnect();
        } catch {
          // ignore
        }
      };
      return;
    }

    // Warm calm sine-chord drone
    const freqs = [110, 164.81, 220];
    const oscs: OscillatorNode[] = [];
    const subGain = ctx.createGain();
    subGain.gain.value = 0.14;
    subGain.connect(this.gainNode);

    for (const f of freqs) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      osc.connect(subGain);
      osc.start();
      oscs.push(osc);
    }

    this.stopCurrentSource = () => {
      for (const osc of oscs) {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // ignore
        }
      }
      subGain.disconnect();
    };
  }

  public playSoftChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.18);
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.12, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.7);
  }
}

export const ambientAudio = new AmbientAudioEngine();
