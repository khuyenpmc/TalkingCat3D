import { audioManager } from './AudioContextManager';
import { nativeIosAudio } from './NativeIosAudio';

export type MimicState = 'IDLE' | 'LISTENING' | 'MIMICKING';

export class VoiceMimicEngine {
  private mediaStream: MediaStream | null = null;
  private processorNode: ScriptProcessorNode | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;

  private isEnabled = true;
  private isListening = false;
  private isSpeaking = false;
  private isMutedForTTS = false;
  private recordedChunks: Float32Array[] = [];
  private silenceStartTime = 0;
  private speechStartTime = 0;

  private energyThreshold = 0.032; // RMS threshold tuned for toddler voice
  private maxRecordTimeMs = 8000;  // 8.0s max buffer
  private silenceDurationMs = 1000; // 1.0s silence triggers playback

  private onStateChangeCb: ((state: MimicState) => void) | null = null;
  private onLipSyncCb: ((amplitude: number) => void) | null = null;
  private beforeMimicCheckCb: (() => Promise<boolean>) | null = null;

  constructor() {}

  public setBeforeMimicCheck(cb: () => Promise<boolean>) {
    this.beforeMimicCheckCb = cb;
  }

  public async startMicrophone(
    onStateChange: (state: MimicState) => void,
    onLipSync: (amplitude: number) => void
  ): Promise<boolean> {
    this.onStateChangeCb = onStateChange;
    this.onLipSyncCb = onLipSync;

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        console.warn('getUserMedia not supported on this device');
        return false;
      }

      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });

      const ctx = audioManager.getContext();
      this.sourceNode = ctx.createMediaStreamSource(this.mediaStream);

      // ScriptProcessor is rock-solid on iOS Safari across all versions
      this.processorNode = ctx.createScriptProcessor(2048, 1, 1);
      this.processorNode.onaudioprocess = (e) => this.handleAudioProcess(e);

      this.sourceNode.connect(this.processorNode);
      // Connect to dummy silent gain to prevent garbage collection on WebKit
      const dummyGain = ctx.createGain();
      dummyGain.gain.value = 0;
      this.processorNode.connect(dummyGain);
      dummyGain.connect(ctx.destination);

      return true;
    } catch (err) {
      console.warn('Microphone permission denied or unavailable:', err);
      return false;
    }
  }

  private handleAudioProcess(e: AudioProcessingEvent) {
    if (!this.isEnabled || this.isMutedForTTS) return;

    // 1. Anti-Feedback Guard: Ignore microphone while cat is talking/playing sounds
    if (this.isSpeaking) return;

    const inputData = e.inputBuffer.getChannelData(0);

    // 2. Compute RMS Energy
    let sumSquares = 0;
    for (let i = 0; i < inputData.length; i++) {
      sumSquares += inputData[i] * inputData[i];
    }
    const rms = Math.sqrt(sumSquares / inputData.length);

    if (this.onLipSyncCb && this.isListening) {
      this.onLipSyncCb(Math.min(1.0, rms * 5.0));
    }

    const now = performance.now();

    // 3. VAD Detection
    if (rms > this.energyThreshold) {
      if (!this.isListening) {
        // Child started talking
        this.isListening = true;
        this.speechStartTime = now;
        this.recordedChunks = [];
        if (this.onStateChangeCb) this.onStateChangeCb('LISTENING');
      }
      this.silenceStartTime = 0;
      this.recordedChunks.push(new Float32Array(inputData));
    } else {
      if (this.isListening) {
        this.recordedChunks.push(new Float32Array(inputData));
        if (this.silenceStartTime === 0) {
          this.silenceStartTime = now;
        } else if (
          now - this.silenceStartTime > this.silenceDurationMs ||
          now - this.speechStartTime > this.maxRecordTimeMs
        ) {
          // Silence detected or reached maximum duration -> Playback
          this.finishRecordingAndPlay();
        }
      }
    }
  }

  private async finishRecordingAndPlay() {
    this.isListening = false;
    const chunksSnapshot = [...this.recordedChunks];
    this.recordedChunks = [];

    const ctx = audioManager.getContext();
    const totalLength = chunksSnapshot.reduce((acc, c) => acc + c.length, 0);
    if (totalLength < ctx.sampleRate * 0.3) {
      // Too short (just a cough or tap) -> cancel
      this.isSpeaking = false;
      if (this.onStateChangeCb) this.onStateChangeCb('IDLE');
      return;
    }

    // Smart Arbitrator: wait briefly for SpeechRecognition to classify Question vs Playful Chatter
    if (this.beforeMimicCheckCb) {
      const shouldAnswerInsteadOfMimic = await this.beforeMimicCheckCb();
      if (shouldAnswerInsteadOfMimic) {
        this.isSpeaking = false;
        if (this.onLipSyncCb) this.onLipSyncCb(0);
        if (this.onStateChangeCb) this.onStateChangeCb('IDLE');
        return;
      }
    }

    if (this.isMutedForTTS) {
      this.isSpeaking = false;
      if (this.onStateChangeCb) this.onStateChangeCb('IDLE');
      return;
    }

    this.isSpeaking = true;
    if (this.onStateChangeCb) this.onStateChangeCb('MIMICKING');

    const dest = audioManager.getMasterGain();

    const audioBuffer = ctx.createBuffer(1, totalLength, ctx.sampleRate);
    const channelData = audioBuffer.getChannelData(0);
    let offset = 0;
    for (const chunk of chunksSnapshot) {
      channelData.set(chunk, offset);
      offset += chunk.length;
    }

    // Playback with Pitch/Rate shift (1.58x for cute baby/kitten voice)
    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.playbackRate.value = 1.58; // Cute baby/kitten voice pitch

    // Lip sync during playback via AnalyserNode
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);
    analyser.connect(dest);

    const checkLipSync = () => {
      if (!this.isSpeaking) return;
      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(dataArray);
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
      const avg = sum / dataArray.length;
      if (this.onLipSyncCb) this.onLipSyncCb(Math.min(1.0, avg / 80.0));
      requestAnimationFrame(checkLipSync);
    };

    source.start();
    requestAnimationFrame(checkLipSync);

    source.onended = () => {
      if (this.onLipSyncCb) this.onLipSyncCb(0);
      // Anti-feedback delay: wait 300ms before re-enabling listening
      setTimeout(() => {
        this.isSpeaking = false;
        if (this.onStateChangeCb) this.onStateChangeCb('IDLE');
      }, 300);
    };
  }

  public cancelCurrentRecording() {
    this.recordedChunks = [];
    this.isListening = false;
    this.silenceStartTime = 0;
    this.speechStartTime = 0;
    if (this.onLipSyncCb) this.onLipSyncCb(0);
    if (this.onStateChangeCb) this.onStateChangeCb('IDLE');
  }

  public setCatSpeaking(isSpeaking: boolean) {
    nativeIosAudio.setCatSpeaking(isSpeaking).catch(() => {});
    if (isSpeaking) {
      this.isMutedForTTS = true;
      this.cancelCurrentRecording();
      this.isSpeaking = true;
    } else {
      // 400ms buffer after speech stops to prevent capturing speaker/room echo
      setTimeout(() => {
        this.isSpeaking = false;
        this.isMutedForTTS = false;
        if (this.onStateChangeCb) this.onStateChangeCb('IDLE');
      }, 400);
    }
  }

  public setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
    if (!enabled) {
      nativeIosAudio.setCatSpeaking(true).catch(() => {});
    } else {
      nativeIosAudio.setCatSpeaking(false).catch(() => {});
    }
    if (!enabled && this.isListening) {
      this.isListening = false;
      if (this.onStateChangeCb) this.onStateChangeCb('IDLE');
    }
  }

  public isMicEnabled(): boolean {
    return this.isEnabled;
  }

  public stop() {
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }
    if (this.processorNode) {
      this.processorNode.disconnect();
      this.processorNode = null;
    }
    if (this.sourceNode) {
      this.sourceNode.disconnect();
      this.sourceNode = null;
    }
    this.isListening = false;
    this.isSpeaking = false;
  }
}

export const voiceMimic = new VoiceMimicEngine();
