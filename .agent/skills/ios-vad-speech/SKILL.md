---
name: ios-vad-speech
description: Voice Activity Detection (VAD), iOS Safari microphone PCM Float32Array streaming, pitch-shifted mimic playback (playbackRate 1.4-1.5), anti-feedback echo cancellation, and real-time lip-sync mouth animation.
---

# iOS Safari VAD & Pitch-Shifted Mimic Skill

This skill governs microphone streaming, continuous Voice Activity Detection (VAD), audio recording, playback with pitch/speed shifting, echo prevention, and lip-syncing for iOS Safari.

## 1. iOS Safari Compatibility Guarantees
- **No MediaRecorder dependency**: `MediaRecorder` on iOS Safari frequently fails or outputs unsupported container codecs (`audio/mp4` / `audio/webm`).
- **Direct PCM Buffer Accumulation**: Capture raw samples via `AudioWorkletNode` (or legacy `ScriptProcessorNode` fallback on older Safari) into a `Float32Array[]`.
- **Sample Rate Uniformity**: Always use `ctx.sampleRate` to avoid sample rate conversion distortion.

## 2. Voice Activity Detection (Continuous Auto-VAD)
```typescript
export class VoiceMimicEngine {
  private ctx: AudioContext;
  private isListening = false;
  private isSpeaking = false;
  private recordedChunks: Float32Array[] = [];
  private silenceStartTime = 0;
  private speechStartTime = 0;
  private energyThreshold = 0.035; // Tuned for toddler voice vs ambient noise
  private maxRecordTime = 8000;    // 8 seconds max
  private silenceDuration = 1000;   // 1.0s silence triggers mimic

  constructor(ctx: AudioContext) {
    this.ctx = ctx;
  }

  // Process real-time PCM block
  public processAudioBlock(inputChannel: Float32Array, onLipSync?: (rms: number) => void) {
    // 1. Anti-Feedback Guard: Ignore microphone while cat is playing audio
    if (this.isSpeaking) return;

    // 2. Compute RMS Energy
    let sumSquares = 0;
    for (let i = 0; i < inputChannel.length; i++) {
      sumSquares += inputChannel[i] * inputChannel[i];
    }
    const rms = Math.sqrt(sumSquares / inputChannel.length);
    if (onLipSync) onLipSync(rms);

    const now = performance.now();

    // 3. VAD State Machine
    if (rms > this.energyThreshold) {
      if (!this.isListening) {
        // Child started talking
        this.isListening = true;
        this.speechStartTime = now;
        this.recordedChunks = [];
        this.onStateChange('LISTENING');
      }
      this.silenceStartTime = 0;
      this.recordedChunks.push(new Float32Array(inputChannel));
    } else {
      if (this.isListening) {
        this.recordedChunks.push(new Float32Array(inputChannel));
        if (this.silenceStartTime === 0) {
          this.silenceStartTime = now;
        } else if (now - this.silenceStartTime > this.silenceDuration || now - this.speechStartTime > this.maxRecordTime) {
          // Finished utterance -> Playback
          this.finishRecordingAndPlay();
        }
      }
    }
  }

  private finishRecordingAndPlay() {
    this.isListening = false;
    this.isSpeaking = true;
    this.onStateChange('MIMICKING');

    // Flatten chunks
    const totalLength = this.recordedChunks.reduce((acc, c) => acc + c.length, 0);
    const audioBuffer = this.ctx.createBuffer(1, totalLength, this.ctx.sampleRate);
    const channelData = audioBuffer.getChannelData(0);
    let offset = 0;
    for (const chunk of this.recordedChunks) {
      channelData.set(chunk, offset);
      offset += chunk.length;
    }

    // Playback with Pitch/Rate shift (1.45x)
    const source = this.ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.playbackRate.value = 1.45; // Cute Tom-cat voice pitch

    source.connect(this.ctx.destination);
    source.start();

    source.onended = () => {
      // Anti-feedback delay: wait 300ms before re-enabling listening
      setTimeout(() => {
        this.isSpeaking = false;
        this.onStateChange('IDLE');
      }, 300);
    };
  }

  public onStateChange(state: 'IDLE' | 'LISTENING' | 'MIMICKING') {}
}
```

## 3. Real-time Lip-Sync Synchronization
- While in `MIMICKING` state: monitor output amplitude or step through the buffer data to modulate cat's lower jaw angle:
  `jawMesh.rotation.x = baseJawAngle + currentAmplitude * 0.7`.
- When child speaks (`LISTENING`): cat tilts head, brings hand to ear, and displays a pulsating sound wave halo.
