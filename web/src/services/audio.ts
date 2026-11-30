/**
 * Find 11 Background Audio & Sound Service
 * Synthesizes upbeat, gentle lo-fi game background music using Web Audio API.
 * 100% offline-ready, zero external audio asset dependencies, works on desktop and mobile Capacitor APK.
 */

class AudioService {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying = false;
  private schedulerTimer: number | null = null;
  private currentStep = 0;
  private nextNoteTime = 0;
  private tempo = 120; // BPM
  private inGameplay = false;

  // Chord progression: C - G - Am - F
  private readonly bassNotes = [130.81, 98.0, 110.0, 87.31]; // C3, G2, A2, F2
  private readonly melodyNotes = [
    523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, // C5, D5, E5, G5, A5, C6
  ];

  // 16-step rhythmic pattern for the kalimba/chime melody (indices into melodyNotes or -1 for rest)
  private readonly melodyPattern = [
    0, -1, 2, 4, -1, 2, 0, -1,
    3, -1, 1, 3, -1, 4, 2, -1,
    2, -1, 4, 5, -1, 4, 2, -1,
    1, -1, 3, 4, -1, 2, 0, -1,
  ];

  constructor() {
    // Listen for storage changes from other tabs or settings
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (e) => {
        if (e.key === 'find11_music_enabled') {
          const enabled = e.newValue !== 'false';
          if (!enabled) {
            this.stopGameplayMusic();
          } else if (this.inGameplay) {
            this.startGameplayMusic();
          }
        }
      });
    }
  }

  public isMusicEnabled(): boolean {
    if (typeof window === 'undefined') return true;
    const saved = localStorage.getItem('find11_music_enabled');
    return saved !== null ? saved === 'true' : true;
  }

  public setMusicEnabled(enabled: boolean): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('find11_music_enabled', String(enabled));
      window.dispatchEvent(new CustomEvent('find11:music_changed', { detail: { enabled } }));
    }
    if (!enabled) {
      this.pauseMusic();
    } else if (this.inGameplay) {
      this.resumeMusic();
    }
  }

  private initContext(): boolean {
    if (typeof window === 'undefined') return false;

    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
    }

    if (!this.masterGain && this.ctx) {
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.22, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }

    return true;
  }

  public startGameplayMusic(): void {
    this.inGameplay = true;
    if (!this.isMusicEnabled()) return;
    this.resumeMusic();
  }

  public stopGameplayMusic(): void {
    this.inGameplay = false;
    this.pauseMusic();
  }

  private resumeMusic(): void {
    if (!this.initContext() || !this.ctx || !this.masterGain) return;

    // Handle browser autoplay policy cleanly
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
      this.attachUserInteractionListener();
    }

    if (this.isPlaying) return;

    this.isPlaying = true;
    this.currentStep = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.05;

    // Fade in master volume smoothly
    this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.masterGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
    this.masterGain.gain.exponentialRampToValueAtTime(0.22, this.ctx.currentTime + 0.4);

    this.startScheduler();
  }

  private pauseMusic(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;

    // Smooth fade out to prevent clicking
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.001), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }

    setTimeout(() => {
      this.isPlaying = false;
    }, 220);
  }

  private attachUserInteractionListener(): void {
    const handleInteraction = () => {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('touchstart', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
    };

    window.addEventListener('click', handleInteraction, { once: true, passive: true });
    window.addEventListener('touchstart', handleInteraction, { once: true, passive: true });
    window.addEventListener('keydown', handleInteraction, { once: true, passive: true });
  }

  private startScheduler(): void {
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
    }

    // Schedule ahead every 40ms
    this.schedulerTimer = window.setInterval(() => {
      if (!this.isPlaying || !this.ctx) return;
      const lookahead = 0.15; // 150ms lookahead
      while (this.nextNoteTime < this.ctx.currentTime + lookahead) {
        this.scheduleBeat(this.currentStep, this.nextNoteTime);
        const secondsPerStep = 60 / (this.tempo * 4); // 16th notes
        this.nextNoteTime += secondsPerStep;
        this.currentStep = (this.currentStep + 1) % 32;
      }
    }, 40);
  }

  private scheduleBeat(step: number, time: number): void {
    if (!this.ctx || !this.masterGain) return;

    // 1. Bass note every 8 steps (half bar)
    if (step % 8 === 0) {
      const chordIndex = Math.floor(step / 8) % this.bassNotes.length;
      const freq = this.bassNotes[chordIndex];
      this.playBassNote(freq, time, 0.35);
    }

    // 2. Melodic Kalimba / Bell note
    const melIndex = this.melodyPattern[step];
    if (melIndex !== -1 && melIndex !== undefined) {
      const freq = this.melodyNotes[melIndex % this.melodyNotes.length];
      this.playChimeNote(freq, time, 0.22);
    }

    // 3. Subtle soft rhythm shaker on 16th steps
    if (step % 2 === 0) {
      this.playHiHat(time, step % 4 === 0 ? 0.04 : 0.02);
    }
  }

  private playBassNote(freq: number, time: number, duration: number): void {
    if (!this.ctx || !this.masterGain) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, time);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(280, time);

      gain.gain.setValueAtTime(0.24, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(time);
      osc.stop(time + duration);
    } catch {
      // Ignore scheduling on closed audio context
    }
  }

  private playChimeNote(freq: number, time: number, duration: number): void {
    if (!this.ctx || !this.masterGain) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);

      gain.gain.setValueAtTime(0.18, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(time);
      osc.stop(time + duration);
    } catch {
      // Ignore scheduling on closed audio context
    }
  }

  private playHiHat(time: number, volume: number): void {
    if (!this.ctx || !this.masterGain) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'square';
      osc.frequency.setValueAtTime(8000, time);

      filter.type = 'highpass';
      filter.frequency.setValueAtTime(6000, time);

      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.04);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(time);
      osc.stop(time + 0.045);
    } catch {
      // Ignore scheduling on closed audio context
    }
  }
}

export const audioService = new AudioService();
