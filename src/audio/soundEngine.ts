/* Aesthetic Web Audio API soundscape & tactile SFX engine (zero external audio files) */

class AestheticSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private rainFilter: BiquadFilterNode | null = null;
  private padOscs: OscillatorNode[] = [];
  private noiseSource: AudioBufferSourceNode | null = null;
  private enabled = false;
  private lastHoverAt = 0;

  private ensureContext() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);

    // Ambient soundscape bus (warm architectural pad + soft filtered rain)
    const ambGain = ctx.createGain();
    ambGain.gain.value = 0.16;
    ambGain.connect(master);

    // Subtle warm harmonic chord (D2, A2, E3, F#3 — calm cinematic dusk)
    const freqs = [73.42, 110.0, 164.81, 220.0];
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 340;
    padFilter.Q.value = 0.7;
    padFilter.connect(ambGain);

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      osc.detune.value = (idx - 1.5) * 4;
      g.gain.value = idx === 0 ? 0.24 : 0.12;
      osc.connect(g);
      g.connect(padFilter);
      osc.start();
      this.padOscs.push(osc);
    });

    // Soft filtered pink/brown rain noise
    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = output[i];
      output[i] *= 2.6;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 620;
    rainFilter.Q.value = 0.55;

    const rainGain = ctx.createGain();
    rainGain.gain.value = 0.11;

    noise.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(ambGain);
    noise.start();

    this.ctx = ctx;
    this.masterGain = master;
    this.ambientGain = ambGain;
    this.rainFilter = rainFilter;
    this.noiseSource = noise;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public async toggle(): Promise<boolean> {
    return this.setEnabled(!this.enabled);
  }

  public async setEnabled(next: boolean): Promise<boolean> {
    if (next) {
      this.ensureContext();
      if (!this.ctx || !this.masterGain) return false;
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.85, now + 0.6);
      this.enabled = true;
      this.playTone(440, 0.28, 'sine', 0.08);
      this.playTone(659.25, 0.36, 'sine', 0.06, 0.06);
    } else {
      this.enabled = false;
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      }
    }
    return this.enabled;
  }

  /* Gently shifts ambient rain warmth as the user moves from Dusk Plaza -> Night Terrace */
  public updateScroll(progress: number) {
    if (!this.enabled || !this.ctx || !this.rainFilter || !this.ambientGain) return;
    const now = this.ctx.currentTime;
    // Slightly softer, warmer rain inside interior halls and night terrace
    const targetFreq = progress < 0.12 ? 720 : 480 - progress * 110;
    this.rainFilter.frequency.setTargetAtTime(Math.max(300, targetFreq), now, 0.25);
  }

  private playTone(
    freq: number,
    duration = 0.22,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0
  ) {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const start = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 3.2, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  public playHover() {
    if (!this.enabled) return;
    const now = performance.now();
    if (now - this.lastHoverAt < 95) return;
    this.lastHoverAt = now;
    this.playTone(680, 0.055, 'sine', 0.032);
  }

  public playClick() {
    if (!this.enabled) return;
    this.playTone(523.25, 0.09, 'triangle', 0.065);
  }

  public playOpen() {
    if (!this.enabled) return;
    this.playTone(392.0, 0.22, 'sine', 0.075, 0);
    this.playTone(587.33, 0.3, 'sine', 0.065, 0.055);
  }

  public playClose() {
    if (!this.enabled) return;
    this.playTone(523.25, 0.16, 'sine', 0.06, 0);
    this.playTone(349.23, 0.22, 'sine', 0.055, 0.05);
  }

  public playZoneShift(zoneIndex: number) {
    if (!this.enabled) return;
    const scale = [293.66, 329.63, 392.0, 440.0, 523.25, 587.33]; // D minor pentatonic
    const note = scale[zoneIndex % scale.length];
    this.playTone(note, 0.45, 'sine', 0.055, 0);
    this.playTone(note * 1.5, 0.52, 'sine', 0.035, 0.07);
  }

  public playSuccess() {
    if (!this.enabled) return;
    this.playTone(523.25, 0.16, 'sine', 0.075, 0);
    this.playTone(659.25, 0.22, 'sine', 0.075, 0.07);
    this.playTone(783.99, 0.34, 'sine', 0.065, 0.14);
  }

  public dispose() {
    try {
      this.padOscs.forEach((o) => o.stop());
      this.noiseSource?.stop();
      this.ctx?.close();
    } catch {
      // Ignore cleanup errors
    }
  }
}

export const soundEngine = new AestheticSoundEngine();
