// Safe AudioContext Management for iOS WebKit Safari & Capacitor iOS
import { nativeIosAudio } from './NativeIosAudio';

class AudioContextManager {
  private static instance: AudioContextManager;
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isUnlocked = false;
  private listenersAttached = false;

  private constructor() {}

  public static getInstance(): AudioContextManager {
    if (!AudioContextManager.instance) {
      AudioContextManager.instance = new AudioContextManager();
    }
    return AudioContextManager.instance;
  }

  private attachGlobalUnlockListeners() {
    if (this.listenersAttached || typeof window === 'undefined') return;
    this.listenersAttached = true;

    const resumeAudio = () => {
      if (this.ctx && this.ctx.state !== 'running') {
        this.ctx.resume().catch(() => {});
        this.playSilentUnlockBuffer();
      }
    };

    window.addEventListener('touchstart', resumeAudio, { passive: true });
    window.addEventListener('touchend', resumeAudio, { passive: true });
    window.addEventListener('pointerdown', resumeAudio, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        resumeAudio();
      }
    });
  }

  private playSilentUnlockBuffer() {
    if (!this.ctx) return;
    try {
      const buffer = this.ctx.createBuffer(1, 1, 22050);
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(this.ctx.destination);
      source.start(0);
    } catch {
      // Ignore if context is not ready
    }
  }

  private unlockIOSMediaChannel() {
    nativeIosAudio.ensureSpeakerRoute().catch(() => {});
    try {
      // Tiny silent WAV in HTML5 <audio> nudges iOS Safari into active media audio output
      const audio = new Audio(
        'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA'
      );
      audio.setAttribute('playsinline', 'true');
      audio.volume = 0.01;
      audio.play().catch(() => {});
    } catch {
      // Ignore
    }
  }

  public init() {
    this.attachGlobalUnlockListeners();
    if (!this.ctx) {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtxClass();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.85, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state !== 'running') {
      this.ctx.resume().catch(() => {});
    }
    this.playSilentUnlockBuffer();
    this.unlockIOSMediaChannel();
    this.isUnlocked = true;
  }

  public getContext(): AudioContext {
    if (!this.ctx) {
      this.init();
    } else if (this.ctx.state !== 'running') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx!;
  }

  public async ensureRunning() {
    if (!this.ctx) {
      this.init();
    }
    if (this.ctx && this.ctx.state !== 'running') {
      try {
        await this.ctx.resume();
        this.playSilentUnlockBuffer();
      } catch {
        // Ignore
      }
    }
  }

  // 100% Self-Managed PCM Buffer Player via Unlocked AudioContext (Plays loudly on iPhone speaker!)
  private activeBufferSource: AudioBufferSourceNode | null = null;

  public stopManagedAudio() {
    if (this.activeBufferSource) {
      try {
        this.activeBufferSource.onended = null;
        this.activeBufferSource.stop();
        this.activeBufferSource.disconnect();
      } catch {
        // Ignore if already stopped
      }
      this.activeBufferSource = null;
    }
  }

  public encodeWavAndPlay(
    samples: Float32Array,
    sampleRate = 22050,
    onEnd?: () => void
  ): void {
    this.stopManagedAudio();
    const ctx = this.getContext();
    const dest = this.getMasterGain();

    if (ctx.state !== 'running') {
      ctx.resume().catch(() => {});
    }

    const audioBuffer = ctx.createBuffer(1, samples.length, sampleRate);
    audioBuffer.getChannelData(0).set(samples);

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(dest);
    this.activeBufferSource = source;

    source.onended = () => {
      if (this.activeBufferSource === source) {
        this.activeBufferSource = null;
      }
      onEnd?.();
    };

    try {
      source.start(0);
    } catch {
      onEnd?.();
    }
  }

  public getMasterGain(): GainNode {
    if (!this.masterGain) {
      this.init();
    }
    return this.masterGain!;
  }

  public setMasterVolume(vol: number) {
    if (this.masterGain && this.ctx) {
      const clamped = Math.max(0, Math.min(1.0, vol));
      this.masterGain.gain.setValueAtTime(clamped, this.ctx.currentTime);
    }
  }

  public getMasterVolume(): number {
    return this.masterGain ? this.masterGain.gain.value : 0.85;
  }

  public isReady(): boolean {
    return this.isUnlocked && !!this.ctx && this.ctx.state === 'running';
  }
}

export const audioManager = AudioContextManager.getInstance();
