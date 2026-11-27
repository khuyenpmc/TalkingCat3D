---
name: procedural-web-audio
description: 100% procedural sound synthesis using Web Audio API: cat meows, 25Hz purring, eating crunches, milk slurping, ice shivering, fire breathing, toilet flush, shower water, snore and purr, with iOS Safari AudioContext unlocking.
---

# Procedural Web Audio API Synthesis Skill

This skill defines the technical implementation of generating all sound effects entirely through mathematical code and Web Audio API nodes without loading external `.mp3` or `.wav` files.

## 1. iOS Safari AudioContext Unlock Protocol
Safari on iOS requires explicit user interaction to activate audio playback:
```typescript
class SoundEngine {
  private ctx: AudioContext | null = null;

  public init() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContextClass();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public getContext(): AudioContext {
    if (!this.ctx) this.init();
    return this.ctx!;
  }
}
```

## 2. Procedural Sound Recipes

### A. Cat "Meow" (Bandpass Formant Sweep)
Combines a harmonic oscillator (triangle/sawtooth) through a resonant bandpass filter that sweeps frequencies to mimic vocal tract acoustics:
```typescript
playMeow(duration = 0.6, pitch = 440) {
  const ctx = this.getContext();
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(pitch, now);
  osc.frequency.exponentialRampToValueAtTime(pitch * 1.5, now + duration * 0.3);
  osc.frequency.exponentialRampToValueAtTime(pitch * 0.9, now + duration);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 4.0;
  filter.frequency.setValueAtTime(800, now);
  filter.frequency.exponentialRampToValueAtTime(1600, now + duration * 0.3);
  filter.frequency.exponentialRampToValueAtTime(700, now + duration);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.4, now + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(filter).connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration);
}
```

### B. Cat "Purr" (Low-Frequency Amplitude Modulation)
Generates low rumble (20–28 Hz) modulating a muffled sub-bass oscillator:
```typescript
playPurr(duration = 2.0) {
  const ctx = this.getContext();
  const now = ctx.currentTime;

  const carrier = ctx.createOscillator();
  carrier.type = 'sine';
  carrier.frequency.setValueAtTime(65, now);

  const lfo = ctx.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(24, now); // ~24 Hz cat purr rate

  const lfoGain = ctx.createGain();
  lfoGain.gain.setValueAtTime(0.5, now);

  const mainGain = ctx.createGain();
  mainGain.gain.setValueAtTime(0.2, now);

  lfo.connect(lfoGain);
  lfoGain.connect(mainGain.gain);
  carrier.connect(mainGain).connect(ctx.destination);

  carrier.start(now);
  lfo.start(now);
  carrier.stop(now + duration);
  lfo.stop(now + duration);
}
```

### C. Crunching / Eating (Noise Burst with Rapid Decay)
```typescript
playCrunch() {
  const ctx = this.getContext();
  const bufferSize = ctx.sampleRate * 0.12;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.02));
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 2200;
  source.connect(filter).connect(ctx.destination);
  source.start();
}
```

### D. Toilet Flush & Water Shower (Continuous Shaped Noise)
- **Shower**: Pink/white noise passed through lowpass filter at 1200Hz, gentle volume.
- **Flush**: High volume burst of lowpass filtered noise (400Hz - 800Hz) with resonance dropping off over 3 seconds.

### E. Fire Breath (Spicy Chili)
- Heavy bandpass filtered noise swept from 300Hz up to 2500Hz with high distortion/gain, fading out with hiss.

### F. Dizziness Wobble (Spinning)
- Dual sine oscillators detuned by 6Hz with upward exponential pitch sweep (300Hz -> 800Hz) followed by pitch drop to 100Hz on fall.

### G. Gentle Snoring "Zzz"
- Slow sinusoidal breathing swell (0.2 Hz) with soft filtered white noise (breathing in) and low harmonic buzz (breathing out).
