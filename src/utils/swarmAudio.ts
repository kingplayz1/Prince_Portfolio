/**
 * Swarm Rebuild Web Audio Synthesizer
 * Generates tactile design-tool sound effects:
 * - Crosshair box drag micro-hum
 * - Typewriter mechanical clicks
 * - Vector pen anchor placement pips
 * - Ruler guide magnetic snap
 * - Option-drag duplicate chimes
 * - Page wipe canvas reset sweep
 * Zero external audio files required.
 */

class SwarmAudioEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private lastTypeTime: number = 0;
  private lastConstructCueTime: number = 0;
  private constructAltIndex: number = 0;

  constructor() {
    // AudioContext initializes lazily and unlocks on first user gesture
    if (typeof window !== 'undefined') {
      const savedMute = localStorage.getItem('swarm_audio_muted');
      if (savedMute !== null) {
        this.isMuted = savedMute === 'true';
      }

      const unlock = () => {
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
      };
      window.addEventListener('pointerdown', unlock, { passive: true, once: true });
      window.addEventListener('keydown', unlock, { passive: true, once: true });
    }
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (typeof window !== 'undefined') {
      localStorage.setItem('swarm_audio_muted', String(muted));
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  /**
   * Sound 1: Mechanical Typewriter Click
   * Distinct, crisp keypress for letters streaming in
   */
  public playTypewriterTick() {
    if (this.isMuted) return;
    const now = performance.now();
    // Throttle slightly so rapid typing doesn't clip
    if (now - this.lastTypeTime < 35) return;
    this.lastTypeTime = now;

    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      // Sharp transient click
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(600 + Math.random() * 250, t);
      osc.frequency.exponentialRampToValueAtTime(120, t + 0.04);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, t);
      filter.Q.setValueAtTime(3, t);

      gain.gain.setValueAtTime(0.045, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t);
      osc.stop(t + 0.045);
    } catch {}
  }

  /**
   * Sound 2: Crosshair Box Drag Micro-Hum
   * Subtle tick when box marquee expands
   */
  public playBoxDragTick() {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(320 + Math.random() * 80, t);
      osc.frequency.exponentialRampToValueAtTime(180, t + 0.05);

      gain.gain.setValueAtTime(0.03, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t);
      osc.stop(t + 0.055);
    } catch {}
  }

  /**
   * Sound 3: Pen Tool Vector Anchor Point Click
   * High-precision vector vertex placement
   */
  public playPenAnchor() {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, t);
      osc.frequency.exponentialRampToValueAtTime(1760, t + 0.06);

      gain.gain.setValueAtTime(0.04, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t);
      osc.stop(t + 0.065);
    } catch {}
  }

  /**
   * Sound 4: Ruler Guide Snap Latch
   * Magnetic snap when guideline locks
   */
  public playRulerSnap() {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, t);
      osc.frequency.exponentialRampToValueAtTime(130, t + 0.07);

      gain.gain.setValueAtTime(0.07, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t);
      osc.stop(t + 0.075);
    } catch {}
  }

  /**
   * Sound 5: Option-Drag Duplicate Chime
   * Ascending two-tone copy chord (C5 -> E5)
   */
  public playOptionClone() {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const t = ctx.currentTime;

      // First tone: 523 Hz
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(523.25, t);
      gain1.gain.setValueAtTime(0.04, t);
      gain1.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(t);
      osc1.stop(t + 0.095);

      // Second tone: 659 Hz
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(659.25, t + 0.05);
      gain2.gain.setValueAtTime(0.04, t + 0.05);
      gain2.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(t + 0.05);
      osc2.stop(t + 0.145);
    } catch {}
  }

  /**
   * Sound 6: Wipe Canvas Sweep
   * Dramatic downward sweep when page fades to blank canvas
   */
  public playWipeSweep() {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(380, t);
      osc.frequency.exponentialRampToValueAtTime(60, t + 0.35);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, t);
      filter.frequency.exponentialRampToValueAtTime(100, t + 0.35);

      gain.gain.setValueAtTime(0.06, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t);
      osc.stop(t + 0.36);
    } catch {}
  }

  /**
   * Sound 7: Swarm Completion Chord
   * Soft major 7th chord when build is 100% complete
   */
  public playCompleteChord() {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const t = ctx.currentTime;
      const freqs = [440, 554.37, 659.25, 830.61]; // A major 7th chord

      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t + idx * 0.04);

        gain.gain.setValueAtTime(0.03, t + idx * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + idx * 0.04 + 0.6);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(t + idx * 0.04);
        osc.stop(t + idx * 0.04 + 0.65);
      });
    } catch {}
  }

  /**
   * Sound 8: Task Lock-in Resonant Audio Pulse
   * High-precision tactile metallic snap when an element locks into place
   */
  public playTaskLockPulse(freq = 920) {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.38, t + 0.08);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(3200, t);

      gain.gain.setValueAtTime(0.045, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t);
      osc.stop(t + 0.085);
    } catch {}
  }

  /**
   * Sound 9: Waypoint Audio Ping
   * Subtle high-frequency sonic pip when an agent hits a path inflection waypoint
   */
  public playWaypointPulse(freq = 1320) {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.85, t + 0.04);

      gain.gain.setValueAtTime(0.02, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t);
      osc.stop(t + 0.045);
    } catch {}
  }

  /**
   * Sound 10: Low-Frequency Electrical Solder Click
   * Subtle low-end electrical contact + micro-arc sizzle when a component enters 'constructing'
   */
  public playSolderClick(intensity = 1.0) {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const t = ctx.currentTime;
      const gainScale = Math.max(0.35, Math.min(1.4, intensity));

      // Low-frequency warm sub contact (122Hz -> 46Hz)
      const subOsc = ctx.createOscillator();
      const subFilter = ctx.createBiquadFilter();
      const subGain = ctx.createGain();

      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(122 + Math.random() * 14, t);
      subOsc.frequency.exponentialRampToValueAtTime(46, t + 0.068);

      subFilter.type = 'lowpass';
      subFilter.frequency.setValueAtTime(320, t);

      subGain.gain.setValueAtTime(0.055 * gainScale, t);
      subGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);

      subOsc.connect(subFilter);
      subFilter.connect(subGain);
      subGain.connect(ctx.destination);
      subOsc.start(t);
      subOsc.stop(t + 0.075);

      // Subtle micro-arc solder sizzle transient
      const bufferLen = Math.max(1, Math.floor(ctx.sampleRate * 0.045));
      const noiseBuf = ctx.createBuffer(1, bufferLen, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufferLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferLen * 0.35));
      }

      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = noiseBuf;
      const bandFilter = ctx.createBiquadFilter();
      bandFilter.type = 'bandpass';
      bandFilter.frequency.setValueAtTime(540, t);
      bandFilter.Q.setValueAtTime(2.4, t);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.018 * gainScale, t);
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);

      noiseSrc.connect(bandFilter);
      bandFilter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noiseSrc.start(t);
      noiseSrc.stop(t + 0.045);
    } catch {}
  }

  /**
   * Sound 11: Low-Frequency Mechanical Detent Click
   * Warm tactile relay/switch thump when structural or layout components begin constructing
   */
  public playMechanicalClick(pitchScale = 1.0) {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const transientOsc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      const transientGain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime((148 + Math.random() * 18) * pitchScale, t);
      osc.frequency.exponentialRampToValueAtTime(54 * pitchScale, t + 0.052);

      transientOsc.type = 'square';
      transientOsc.frequency.setValueAtTime(96 * pitchScale, t);
      transientOsc.frequency.exponentialRampToValueAtTime(42 * pitchScale, t + 0.022);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(380, t);
      filter.Q.setValueAtTime(1.4, t);

      gain.gain.setValueAtTime(0.052, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.054);

      transientGain.gain.setValueAtTime(0.022, t);
      transientGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.024);

      osc.connect(filter);
      transientOsc.connect(transientGain);
      transientGain.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t);
      osc.stop(t + 0.056);
      transientOsc.start(t);
      transientOsc.stop(t + 0.026);
    } catch {}
  }

  /**
   * Combined Entry Cue for 'constructing' State
   * Dispatches throttled low-frequency solder and mechanical clicks per reveal type
   */
  public playConstructingStateCue(revealType?: string) {
    if (this.isMuted) return;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - this.lastConstructCueTime < 38) return;
    this.lastConstructCueTime = now;

    if (
      revealType === 'button-solder' ||
      revealType === 'border-seal' ||
      revealType === 'pen-draw' ||
      revealType === 'glass-extrude'
    ) {
      this.playSolderClick(1.0);
      if (revealType === 'button-solder' || revealType === 'border-seal') {
        this.playMechanicalClick(0.92);
      }
      return;
    }

    if (this.constructAltIndex++ % 2 === 0) {
      this.playMechanicalClick(0.96 + Math.random() * 0.08);
    } else {
      this.playSolderClick(0.85);
    }
  }

  /**
   * Sound 12: Ambient Sonar Section Completion Ping
   * Soft, warm sub-resonant bloom emitted when a full page section completes construction
   */
  public playAmbientSonarPing(baseFreq = 136) {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.62, t + 0.42);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(340, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.028, t + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.44);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t);
      osc.stop(t + 0.46);
    } catch {}
  }
}

export const swarmAudio = new SwarmAudioEngine();
export const playSolderClick = (intensity?: number) => swarmAudio.playSolderClick(intensity);
export const playMechanicalClick = (pitchScale?: number) => swarmAudio.playMechanicalClick(pitchScale);
export const playConstructingStateCue = (revealType?: string) =>
  swarmAudio.playConstructingStateCue(revealType);

