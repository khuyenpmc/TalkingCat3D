import { audioManager } from './AudioContextManager';

export class SoundSynthesizer {
  // 1. Cute Cat "Meow" (Bandpass formant sweep + triangle wave)
  public playMeow(duration = 0.55, pitch = 480) {
    const ctx = audioManager.getContext();
    const dest = audioManager.getMasterGain();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.4, now + duration * 0.35);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.85, now + duration);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 4.5;
    filter.frequency.setValueAtTime(800, now);
    filter.frequency.exponentialRampToValueAtTime(1700, now + duration * 0.35);
    filter.frequency.exponentialRampToValueAtTime(650, now + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.35, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(filter).connect(gain).connect(dest);
    osc.start(now);
    osc.stop(now + duration);
  }

  // 2. Cat "Purr" (~24Hz amplitude modulation on low tone)
  public playPurr(duration = 2.2) {
    const ctx = audioManager.getContext();
    const dest = audioManager.getMasterGain();
    const now = ctx.currentTime;

    const carrier = ctx.createOscillator();
    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(65, now);

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(24, now); // 24Hz purr rate

    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(0.4, now);

    const mainGain = ctx.createGain();
    mainGain.gain.setValueAtTime(0.2, now);
    mainGain.gain.exponentialRampToValueAtTime(0.01, now + duration);

    lfo.connect(lfoGain);
    lfoGain.connect(mainGain.gain);
    carrier.connect(mainGain).connect(dest);

    carrier.start(now);
    lfo.start(now);
    carrier.stop(now + duration);
    lfo.stop(now + duration);
  }

  // 3. Eating Crunch (High-pass filtered noise burst)
  public playCrunch() {
    const ctx = audioManager.getContext();
    const dest = audioManager.getMasterGain();
    const sampleRate = ctx.sampleRate;
    const bufferSize = Math.floor(sampleRate * 0.12);
    const buffer = ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleRate * 0.02));
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2400;
    source.connect(filter).connect(dest);
    source.start();
  }

  // 4. Drinking Slurp (Milk)
  public playSlurp() {
    const ctx = audioManager.getContext();
    const dest = audioManager.getMasterGain();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(350, now);
    osc.frequency.exponentialRampToValueAtTime(800, now + 0.15);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.25, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain).connect(dest);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  // 5. Fire Breath (Spicy Chili explosive hiss)
  public playFireBreath(duration = 1.6) {
    const ctx = audioManager.getContext();
    const dest = audioManager.getMasterGain();
    const sampleRate = ctx.sampleRate;
    const bufferSize = Math.floor(sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      const envelope = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * envelope;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 2.0;
    filter.frequency.setValueAtTime(400, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(2800, ctx.currentTime + 0.5);
    filter.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.4, ctx.currentTime);

    source.connect(filter).connect(gain).connect(dest);
    source.start();
  }

  // 6. Cold Shiver (Teeth chattering pulses)
  public playShiver(duration = 2.0) {
    const ctx = audioManager.getContext();
    const count = 12;
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1400 + Math.random() * 200, now);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

        osc.connect(gain).connect(audioManager.getMasterGain());
        osc.start(now);
        osc.stop(now + 0.04);
      }, (i * duration * 1000) / count);
    }
  }

  // 7. Dizziness Wobble (Spinning sound)
  public playDizzyWobble() {
    const ctx = audioManager.getContext();
    const dest = audioManager.getMasterGain();
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sine';
    osc2.type = 'sine';

    osc1.frequency.setValueAtTime(260, now);
    osc1.frequency.exponentialRampToValueAtTime(750, now + 1.2);
    osc2.frequency.setValueAtTime(266, now);
    osc2.frequency.exponentialRampToValueAtTime(756, now + 1.2);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 1.4);

    osc1.connect(gain).connect(dest);
    osc2.connect(gain).connect(dest);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1.4);
    osc2.stop(now + 1.4);
  }

  // 8. Soap Bubble Pop
  public playBubblePop() {
    const ctx = audioManager.getContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(900, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.06);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(gain).connect(audioManager.getMasterGain());
    osc.start(now);
    osc.stop(now + 0.07);
  }

  // 9. Shower Water
  public playShowerWater(duration = 2.0) {
    const ctx = audioManager.getContext();
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1400;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    source.connect(filter).connect(gain).connect(audioManager.getMasterGain());
    source.start();
  }

  // 10. Toilet Flush
  public playToiletFlush() {
    const ctx = audioManager.getContext();
    const duration = 2.8;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 1.5));
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, ctx.currentTime);
    filter.frequency.linearRampToValueAtTime(250, ctx.currentTime + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.35, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    source.connect(filter).connect(gain).connect(audioManager.getMasterGain());
    source.start();
  }

  // 11. Playful Giggle (Belly poke)
  public playGiggle() {
    const ctx = audioManager.getContext();
    const freqs = [520, 680, 840, 720, 920];
    freqs.forEach((freq, idx) => {
      setTimeout(() => {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

        osc.connect(gain).connect(audioManager.getMasterGain());
        osc.start(now);
        osc.stop(now + 0.11);
      }, idx * 90);
    });
  }

  // 12. Gentle Snoring "Zzz"
  public playSnore() {
    const ctx = audioManager.getContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(90, now);
    osc.frequency.linearRampToValueAtTime(140, now + 0.8);
    osc.frequency.linearRampToValueAtTime(80, now + 1.8);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.8);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 2.0);

    osc.connect(gain).connect(audioManager.getMasterGain());
    osc.start(now);
    osc.stop(now + 2.1);
  }

  // 13. Swallowing Gulp "Ực!" (Liquid downward bend + throat resonance)
  public playGulp() {
    const ctx = audioManager.getContext();
    const dest = audioManager.getMasterGain();
    const now = ctx.currentTime;

    // Pitch bends down sharply to simulate swallowing gulp
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(130, now + 0.16);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, now);
    filter.frequency.exponentialRampToValueAtTime(260, now + 0.18);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.4, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(filter).connect(gain).connect(dest);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  // 14. Chewing & Munching Sounds ("Nhai rộp rộp")
  public playMunch() {
    const ctx = audioManager.getContext();
    const dest = audioManager.getMasterGain();

    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220 + Math.random() * 80, now);
        osc.frequency.exponentialRampToValueAtTime(90, now + 0.08);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

        osc.connect(gain).connect(dest);
        osc.start(now);
        osc.stop(now + 0.1);
      }, i * 110);
    }
  }

  // 15. Toothbrush Scrubbing Sound (Rhythmic bristling foam sounds)
  public playBrushTeeth(duration = 2.4) {
    const ctx = audioManager.getContext();
    const dest = audioManager.getMasterGain();
    const count = Math.floor(duration * 4); // 4 brush strokes per second

    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const now = ctx.currentTime;
        const bufferSize = Math.floor(ctx.sampleRate * 0.15);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);

        for (let j = 0; j < bufferSize; j++) {
          data[j] = (Math.random() * 2 - 1) * Math.sin((j / bufferSize) * Math.PI);
        }

        const source = ctx.createBufferSource();
        source.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1800 + (i % 2 === 0 ? 300 : -200), now);
        filter.Q.value = 3.0;

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

        source.connect(filter).connect(gain).connect(dest);
        source.start(now);
      }, i * 250);
    }
  }

  // 16. Sparkling Teeth Chime "Ting! ✨" (High magical arpeggio)
  public playSparkle() {
    const ctx = audioManager.getContext();
    const dest = audioManager.getMasterGain();
    const notes = [1046.5, 1318.5, 1567.98, 2093.0]; // C6, E6, G6, C7

    notes.forEach((freq, idx) => {
      setTimeout(() => {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

        osc.connect(gain).connect(dest);
        osc.start(now);
        osc.stop(now + 0.38);
      }, idx * 75);
    });
  }

  // 17. Bedside Night Lamp Switch Click "Tách!"
  public playLampSwitch() {
    const ctx = audioManager.getContext();
    const dest = audioManager.getMasterGain();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.03);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

    osc.connect(gain).connect(dest);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  // 18. Soft Towel Friction Wiping Sound
  public playTowelRub(_duration = 1.8) {
    const ctx = audioManager.getContext();
    const dest = audioManager.getMasterGain();
    const wipes = 3;

    for (let i = 0; i < wipes; i++) {
      setTimeout(() => {
        const now = ctx.currentTime;
        const bufferSize = Math.floor(ctx.sampleRate * 0.35);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);

        for (let j = 0; j < bufferSize; j++) {
          data[j] = (Math.random() * 2 - 1) * Math.sin((j / bufferSize) * Math.PI);
        }

        const source = ctx.createBufferSource();
        source.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(750, now);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

        source.connect(filter).connect(gain).connect(dest);
        source.start(now);
      }, i * 500);
    }
  }

  // 19. Stomach Rumble "Ọc... ọc... ọc..." (Hungry tummy sound)
  public playStomachRumble() {
    const ctx = audioManager.getContext();
    const dest = audioManager.getMasterGain();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(80, now);
    osc.frequency.linearRampToValueAtTime(140, now + 0.3);
    osc.frequency.linearRampToValueAtTime(75, now + 0.6);
    osc.frequency.linearRampToValueAtTime(110, now + 0.9);
    osc.frequency.linearRampToValueAtTime(60, now + 1.2);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, now);
    filter.frequency.linearRampToValueAtTime(500, now + 0.4);
    filter.frequency.linearRampToValueAtTime(220, now + 1.2);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.3, now + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.3);

    osc.connect(filter).connect(gain).connect(dest);
    osc.start(now);
    osc.stop(now + 1.35);
  }

  // 20. Talking Tom Comedic Fall & Thud "Uỵch! Boing!" (Slip / Dizzy Knockout)
  public playFallThud() {
    const ctx = audioManager.getContext();
    const dest = audioManager.getMasterGain();
    const now = ctx.currentTime;

    // Cartoon spring boing
    const oscBoing = ctx.createOscillator();
    oscBoing.type = 'sine';
    oscBoing.frequency.setValueAtTime(680, now);
    oscBoing.frequency.exponentialRampToValueAtTime(140, now + 0.28);

    const gainBoing = ctx.createGain();
    gainBoing.gain.setValueAtTime(0.3, now);
    gainBoing.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    oscBoing.connect(gainBoing).connect(dest);
    oscBoing.start(now);
    oscBoing.stop(now + 0.3);

    // Heavy cartoon rubbery thud "Uỵch!"
    setTimeout(() => {
      const thudTime = ctx.currentTime;
      const oscThud = ctx.createOscillator();
      oscThud.type = 'triangle';
      oscThud.frequency.setValueAtTime(160, thudTime);
      oscThud.frequency.exponentialRampToValueAtTime(45, thudTime + 0.25);

      const gainThud = ctx.createGain();
      gainThud.gain.setValueAtTime(0.45, thudTime);
      gainThud.gain.exponentialRampToValueAtTime(0.001, thudTime + 0.25);

      oscThud.connect(gainThud).connect(dest);
      oscThud.start(thudTime);
      oscThud.stop(thudTime + 0.28);
    }, 240);
  }

  // 21. Talking Tom Cartoon Yawn & Whistle Snore (Đi ngủ)
  public playGoToSleep() {
    const ctx = audioManager.getContext();
    const dest = audioManager.getMasterGain();
    const now = ctx.currentTime;

    // Exaggerated cartoon yawn formant "Ooo-aaah"
    const oscYawn = ctx.createOscillator();
    oscYawn.type = 'sine';
    oscYawn.frequency.setValueAtTime(260, now);
    oscYawn.frequency.exponentialRampToValueAtTime(560, now + 0.6);
    oscYawn.frequency.exponentialRampToValueAtTime(170, now + 1.4);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(600, now);
    filter.frequency.exponentialRampToValueAtTime(1400, now + 0.6);
    filter.frequency.exponentialRampToValueAtTime(450, now + 1.4);

    const gainYawn = ctx.createGain();
    gainYawn.gain.setValueAtTime(0.01, now);
    gainYawn.gain.linearRampToValueAtTime(0.32, now + 0.4);
    gainYawn.gain.exponentialRampToValueAtTime(0.001, now + 1.45);

    oscYawn.connect(filter).connect(gainYawn).connect(dest);
    oscYawn.start(now);
    oscYawn.stop(now + 1.5);

    // Followed by cute cartoon whistle-snore
    setTimeout(() => {
      this.playSnore();
      // Whistle pitch
      const whistleTime = ctx.currentTime;
      const oscWhistle = ctx.createOscillator();
      oscWhistle.type = 'sine';
      oscWhistle.frequency.setValueAtTime(1850, whistleTime);
      oscWhistle.frequency.exponentialRampToValueAtTime(2200, whistleTime + 0.35);

      const gainWhistle = ctx.createGain();
      gainWhistle.gain.setValueAtTime(0.001, whistleTime);
      gainWhistle.gain.linearRampToValueAtTime(0.08, whistleTime + 0.15);
      gainWhistle.gain.exponentialRampToValueAtTime(0.001, whistleTime + 0.4);

      oscWhistle.connect(gainWhistle).connect(dest);
      oscWhistle.start(whistleTime);
      oscWhistle.stop(whistleTime + 0.42);
    }, 1500);
  }

  // 22. Cheerful Wake-up Chime & Squeaky Stretch (Thức dậy)
  public playWakeUp() {
    const ctx = audioManager.getContext();
    const dest = audioManager.getMasterGain();

    // Morning fanfare arpeggio (C5 -> E5 -> G5 -> C6)
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      setTimeout(() => {
        const noteTime = ctx.currentTime;
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, noteTime);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.25, noteTime);
        gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.35);

        osc.connect(gain).connect(dest);
        osc.start(noteTime);
        osc.stop(noteTime + 0.38);
      }, i * 90);
    });

    // Squeaky happy stretch chirp
    setTimeout(() => {
      this.playMeow(0.4, 620);
    }, 420);
  }

  // 23. Comical Toilet Routine (Funny cute toot + relief sigh + flush)
  public playToiletRoutine() {
    const ctx = audioManager.getContext();
    const dest = audioManager.getMasterGain();
    const now = ctx.currentTime;

    // Cute funny cartoon toot "Bọt-toot!"
    const oscToot = ctx.createOscillator();
    oscToot.type = 'sawtooth';
    oscToot.frequency.setValueAtTime(110, now);
    oscToot.frequency.linearRampToValueAtTime(180, now + 0.12);
    oscToot.frequency.linearRampToValueAtTime(85, now + 0.3);

    const filterToot = ctx.createBiquadFilter();
    filterToot.type = 'lowpass';
    filterToot.frequency.setValueAtTime(450, now);

    const gainToot = ctx.createGain();
    gainToot.gain.setValueAtTime(0.28, now);
    gainToot.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

    oscToot.connect(filterToot).connect(gainToot).connect(dest);
    oscToot.start(now);
    oscToot.stop(now + 0.35);

    // Relief sigh "Phù..." and flush
    setTimeout(() => {
      this.playToiletFlush();
    }, 450);
  }

  // 24. Comical Mouth Open Pop "Pop! Aaam!" (Há miệng đón ăn)
  public playMouthOpenPop() {
    const ctx = audioManager.getContext();
    const dest = audioManager.getMasterGain();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(740, now + 0.08);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain).connect(dest);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  // 25. Sad Whimpering Meow (Khi bị dơ / buồn)
  public playSadWhimper() {
    const ctx = audioManager.getContext();
    const dest = audioManager.getMasterGain();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(460, now);
    osc.frequency.linearRampToValueAtTime(390, now + 0.35);
    osc.frequency.linearRampToValueAtTime(320, now + 0.7);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.linearRampToValueAtTime(650, now + 0.7);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);

    osc.connect(filter).connect(gain).connect(dest);
    osc.start(now);
    osc.stop(now + 0.8);
  }

  // 26. Ecstatic Happy Celebration (Sau khi được tắm sạch thơm tho)
  public playHappyCheer() {
    this.playSparkle();
    setTimeout(() => {
      this.playMeow(0.45, 640);
      this.playPurr(1.5);
    }, 280);
  }

  // 27. Squeaky Soap Lathering Sound (Chà xà phòng bọt bong bóng)
  public playSoapLather() {
    this.playBubblePop();
    const ctx = audioManager.getContext();
    const dest = audioManager.getMasterGain();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1100, now);
    osc.frequency.exponentialRampToValueAtTime(450, now + 0.05);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    osc.connect(gain).connect(dest);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  // 28. 100% Self-Managed Procedural Kitten Speech (Independent of iOS speechSynthesis!)
  private activeSpeechTimers: ReturnType<typeof setTimeout>[] = [];

  public stopCatSpeech() {
    for (const t of this.activeSpeechTimers) clearTimeout(t);
    this.activeSpeechTimers = [];
    audioManager.stopManagedAudio();
  }

  public playCatSpeech(
    text: string,
    onLipSync?: (amp: number) => void,
    onEnd?: () => void
  ) {
    this.stopCatSpeech();

    const words = text
      .replace(/[.,!?;:"'()…]/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    const syllableCount = Math.max(3, Math.min(12, words.length));
    const isQuestion = text.includes('?');
    const isSleepy = /ngủ|khò|mệt|ngáp/i.test(text);

    const sampleRate = 22050;
    const stepSec = isSleepy ? 0.165 : 0.125;
    const noteDurSec = isSleepy ? 0.14 : 0.105;
    const totalSamples = Math.ceil((syllableCount * stepSec + 0.08) * sampleRate);
    const pcm = new Float32Array(totalSamples);

    for (let i = 0; i < syllableCount; i++) {
      const startSample = Math.floor(i * stepSec * sampleRate);
      const len = Math.floor(noteDurSec * sampleRate);
      const progress = i / Math.max(1, syllableCount - 1);

      let basePitch = isSleepy ? 460 - progress * 70 : 580 + Math.sin(i * 1.7) * 95;
      if (isQuestion && i >= syllableCount - 2) {
        basePitch += 140;
      }

      let phase1 = 0;
      let phase2 = 0;
      for (let j = 0; j < len && startSample + j < totalSamples; j++) {
        const u = j / len;
        const env = u < 0.18 ? u / 0.18 : Math.max(0, 1 - (u - 0.18) / 0.82);
        const freq = basePitch * (u < 0.5 ? 1 + u * 0.24 : 1.12 - (u - 0.5) * 0.3);
        phase1 += (2 * Math.PI * freq) / sampleRate;
        phase2 += (2 * Math.PI * freq * 2.0) / sampleRate;
        const sample = (Math.sin(phase1) * 0.65 + Math.sin(phase2) * 0.22) * env * 0.65;
        pcm[startSample + j] += sample;
      }

      const lipTimer = setTimeout(() => {
        onLipSync?.(0.45 + ((i * 37) % 50) / 100);
      }, i * stepSec * 1000);
      this.activeSpeechTimers.push(lipTimer);
    }

    audioManager.encodeWavAndPlay(pcm, sampleRate, () => {
      onLipSync?.(0);
      onEnd?.();
    });
  }

  // 29. Cheerful Children's Singing Melody via Self-Managed WAV
  public playSingingSong(
    onLipSync?: (amp: number) => void,
    onEnd?: () => void,
    customNotes?: [number, number][]
  ) {
    this.stopCatSpeech();

    const notes: [number, number][] = customNotes && customNotes.length > 0 ? customNotes : [
      [523.25, 220],
      [523.25, 220],
      [659.25, 280],
      [587.33, 220],
      [523.25, 220],
      [659.25, 220],
      [783.99, 420],
      [659.25, 220],
      [783.99, 220],
      [880.0, 260],
      [783.99, 240],
      [659.25, 220],
      [587.33, 220],
      [523.25, 450]
    ];

    const sampleRate = 22050;
    const totalMs = notes.reduce((acc, n) => acc + n[1], 0) + 100;
    const pcm = new Float32Array(Math.ceil((totalMs / 1000) * sampleRate));

    let elapsedMs = 0;
    notes.forEach(([freq, durMs], idx) => {
      const startSample = Math.floor((elapsedMs / 1000) * sampleRate);
      const len = Math.floor(((durMs * 0.92) / 1000) * sampleRate);
      let phase1 = 0;
      let phase2 = 0;
      for (let j = 0; j < len && startSample + j < pcm.length; j++) {
        const u = j / len;
        const env = u < 0.12 ? u / 0.12 : Math.max(0, 1 - (u - 0.12) / 0.88);
        const f = freq * (1 + Math.sin(u * Math.PI) * 0.03);
        phase1 += (2 * Math.PI * f) / sampleRate;
        phase2 += (2 * Math.PI * f * 2) / sampleRate;
        pcm[startSample + j] += (Math.sin(phase1) * 0.65 + Math.sin(phase2) * 0.22) * env * 0.65;
      }

      const t = setTimeout(() => {
        onLipSync?.(idx % 2 === 0 ? 0.85 : 0.55);
      }, elapsedMs);
      this.activeSpeechTimers.push(t);
      elapsedMs += durMs;
    });

    audioManager.encodeWavAndPlay(pcm, sampleRate, () => {
      onLipSync?.(0);
      onEnd?.();
    });
  }
}

export const soundSynth = new SoundSynthesizer();
