import { SoundscapeLevels } from '../types';

type SoundKey = keyof SoundscapeLevels;

interface SoundChannel {
  gain: GainNode;
  stop: () => void;
}

class CozyAudioEngine {
  private ctx: AudioContext | null = null;
  private channels: Partial<Record<SoundKey, SoundChannel>> = {};
  private levels: SoundscapeLevels = {
    brownNoise: 0,
    rain: 0,
    lofiHum: 0,
    fireplace: 0,
  };
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.applyAllVolumes();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public updateLevels(levels: SoundscapeLevels): void {
    this.levels = { ...levels };
    const anyActive = Object.values(levels).some((v) => v > 0.005);
    if (!anyActive && !this.ctx) return;

    const ctx = this.ensureContext();
    if (!ctx) return;

    (Object.keys(levels) as SoundKey[]).forEach((key) => {
      const target = this.muted ? 0 : levels[key];
      if (target > 0.005 && !this.channels[key]) {
        this.channels[key] = this.createChannel(ctx, key);
      }
      const ch = this.channels[key];
      if (ch) {
        const scaled = this.scaleGain(key, target);
        ch.gain.gain.setTargetAtTime(scaled, ctx.currentTime, 0.12);
      }
    });
  }

  private applyAllVolumes(): void {
    if (!this.ctx) return;
    (Object.keys(this.levels) as SoundKey[]).forEach((key) => {
      const ch = this.channels[key];
      if (!ch || !this.ctx) return;
      const target = this.muted ? 0 : this.levels[key];
      ch.gain.gain.setTargetAtTime(
        this.scaleGain(key, target),
        this.ctx.currentTime,
        0.1
      );
    });
  }

  private scaleGain(key: SoundKey, value: number): number {
    // Keep ambient soundscapes gentle and balanced against each other
    const ceilings: Record<SoundKey, number> = {
      brownNoise: 0.34,
      rain: 0.24,
      lofiHum: 0.14,
      fireplace: 0.32,
    };
    return Math.max(0, Math.min(1, value)) * ceilings[key];
  }

  private createChannel(ctx: AudioContext, key: SoundKey): SoundChannel {
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(ctx.destination);

    if (key === 'brownNoise') {
      const buffer = this.makeBrownNoiseBuffer(ctx, 5);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 440;
      filter.Q.value = 0.7;

      src.connect(filter);
      filter.connect(masterGain);
      src.start();
      return {
        gain: masterGain,
        stop: () => {
          src.stop();
          src.disconnect();
        },
      };
    }

    if (key === 'rain') {
      const buffer = this.makeRainBuffer(ctx, 6);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.value = 320;

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 2800;

      src.connect(highpass);
      highpass.connect(lowpass);
      lowpass.connect(masterGain);
      src.start();
      return {
        gain: masterGain,
        stop: () => {
          src.stop();
          src.disconnect();
        },
      };
    }

    if (key === 'fireplace') {
      const buffer = this.makeFireplaceBuffer(ctx, 6);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1800;

      src.connect(filter);
      filter.connect(masterGain);
      src.start();
      return {
        gain: masterGain,
        stop: () => {
          src.stop();
          src.disconnect();
        },
      };
    }

    // Cozy Lo-Fi Hum: warm Dmaj9 soft sine/triangle drone with subtle LFO movement
    const freqs = [146.83, 220.0, 277.18, 329.63]; // D3, A3, C#4, E4
    const oscs: OscillatorNode[] = [];
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.14;
    lfoGain.gain.value = 0.18;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 520;
    filter.connect(masterGain);

    const chordGain = ctx.createGain();
    chordGain.gain.value = 0.45;
    chordGain.connect(filter);

    lfo.connect(lfoGain);
    lfoGain.connect(chordGain.gain);
    lfo.start();

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      const g = ctx.createGain();
      g.gain.value = idx === 0 ? 0.35 : 0.18;
      osc.connect(g);
      g.connect(chordGain);
      osc.start();
      oscs.push(osc);
    });

    return {
      gain: masterGain,
      stop: () => {
        oscs.forEach((o) => {
          o.stop();
          o.disconnect();
        });
        lfo.stop();
        lfo.disconnect();
      },
    };
  }

  private makeBrownNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 3.2;
      }
      // Crossfade edges for seamless loop
      const fade = Math.floor(ctx.sampleRate * 0.15);
      for (let i = 0; i < fade; i++) {
        const t = i / fade;
        data[length - fade + i] =
          data[length - fade + i] * (1 - t) + data[i] * t;
      }
    }
    return buffer;
  }

  private makeRainBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let b0 = 0,
        b1 = 0,
        b2 = 0,
        b3 = 0,
        b4 = 0,
        b5 = 0,
        b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.07;
        b6 = white * 0.115926;
        // Occasional gentle raindrop pitter-patter
        const drop = Math.random() > 0.99935 ? (Math.random() * 0.32 - 0.16) : 0;
        data[i] = pink + drop;
      }
      const fade = Math.floor(ctx.sampleRate * 0.15);
      for (let i = 0; i < fade; i++) {
        const t = i / fade;
        data[length - fade + i] =
          data[length - fade + i] * (1 - t) + data[i] * t;
      }
    }
    return buffer;
  }

  private makeFireplaceBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let rumble = 0;
      let crackleEnv = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        rumble = (rumble + 0.012 * white) / 1.012;
        if (Math.random() > 0.99965) {
          crackleEnv = 0.35 + Math.random() * 0.45;
        }
        crackleEnv *= 0.985;
        const crackle = crackleEnv * (Math.random() * 2 - 1);
        data[i] = rumble * 2.4 + crackle;
      }
      const fade = Math.floor(ctx.sampleRate * 0.15);
      for (let i = 0; i < fade; i++) {
        const t = i / fade;
        data[length - fade + i] =
          data[length - fade + i] * (1 - t) + data[i] * t;
      }
    }
    return buffer;
  }

  public playStartChime(enabled: boolean): void {
    if (!enabled) return;
    this.playNotes([
      { freq: 392.0, delay: 0, dur: 0.45, vol: 0.09 }, // G4
      { freq: 523.25, delay: 0.12, dur: 0.65, vol: 0.1 }, // C5
    ]);
  }

  public playHalfwayNudge(enabled: boolean): void {
    if (!enabled) return;
    this.playNotes([{ freq: 440.0, delay: 0, dur: 0.7, vol: 0.07 }]);
  }

  public playIgnitionChime(enabled: boolean): void {
    if (!enabled) return;
    this.playNotes([
      { freq: 440.0, delay: 0, dur: 0.5, vol: 0.09 },
      { freq: 554.37, delay: 0.13, dur: 0.55, vol: 0.1 },
      { freq: 659.25, delay: 0.26, dur: 0.85, vol: 0.1 },
    ]);
  }

  public playCompleteChime(enabled: boolean): void {
    if (!enabled) return;
    this.playNotes([
      { freq: 392.0, delay: 0, dur: 0.65, vol: 0.1 }, // G4
      { freq: 493.88, delay: 0.16, dur: 0.65, vol: 0.1 }, // B4
      { freq: 587.33, delay: 0.32, dur: 0.85, vol: 0.11 }, // D5
      { freq: 783.99, delay: 0.48, dur: 1.35, vol: 0.1 }, // G5
    ]);
  }

  private playNotes(
    notes: Array<{ freq: number; delay: number; dur: number; vol: number }>
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    notes.forEach(({ freq, delay, dur, vol }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + delay);

      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.linearRampToValueAtTime(vol, now + delay + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.05);
    });
  }
}

export const audioEngine = new CozyAudioEngine();
