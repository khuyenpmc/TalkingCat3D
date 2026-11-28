import { Capacitor, registerPlugin, PluginListenerHandle } from '@capacitor/core';

export interface NativeIosAudioPlugin {
  configureAudioSession(): Promise<{ active: boolean }>;
  speak(options: { text: string; pitch?: number; rate?: number; lang?: string }): Promise<{ spoken: boolean }>;
  stopSpeaking(): Promise<void>;
  startVoiceSession(): Promise<{ active: boolean; reason?: string }>;
  stopVoiceSession(): Promise<void>;
  setCatSpeaking(options: { speaking: boolean }): Promise<void>;
  playMimicBuffer(options: { id: number }): Promise<{ played: boolean }>;
  discardMimicBuffer(options: { id: number }): Promise<void>;
  saveBackupData(options: { data: string }): Promise<{ saved: boolean }>;
  loadBackupData(): Promise<{ data: string }>;
  addListener(
    eventName: 'mimicState',
    listenerFunc: (data: { state: 'IDLE' | 'LISTENING' | 'MIMICKING' }) => void
  ): Promise<PluginListenerHandle>;
  addListener(
    eventName: 'lipSync',
    listenerFunc: (data: { amplitude: number }) => void
  ): Promise<PluginListenerHandle>;
  addListener(
    eventName: 'voiceUtteranceReady',
    listenerFunc: (data: { id: number; transcript: string }) => void
  ): Promise<PluginListenerHandle>;
}

const NativeIosAudioBridge = registerPlugin<NativeIosAudioPlugin>('NativeIosAudio');

class NativeIosAudioManager {
  private configured = false;

  public isNativeIos(): boolean {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'ios';
  }

  public async ensureSpeakerRoute(): Promise<boolean> {
    if (!this.isNativeIos()) return false;
    try {
      const res = await NativeIosAudioBridge.configureAudioSession();
      this.configured = Boolean(res?.active);
      return this.configured;
    } catch (err) {
      console.warn('NativeIosAudio.configureAudioSession failed:', err);
      return false;
    }
  }

  public async speakVietnamese(text: string, pitch = 1.32, rate = 0.5): Promise<boolean> {
    if (!this.isNativeIos()) return false;
    try {
      await this.ensureSpeakerRoute();
      await this.setCatSpeaking(true);
      const res = await NativeIosAudioBridge.speak({
        text,
        pitch,
        rate,
        lang: 'vi-VN',
      });
      return Boolean(res?.spoken);
    } catch (err) {
      console.warn('NativeIosAudio.speak failed:', err);
      return false;
    } finally {
      await this.setCatSpeaking(false);
    }
  }

  public async stopSpeaking(): Promise<void> {
    if (!this.isNativeIos()) return;
    try {
      await NativeIosAudioBridge.stopSpeaking();
    } catch {
      // Ignore
    } finally {
      await this.setCatSpeaking(false);
    }
  }

  public async setCatSpeaking(speaking: boolean): Promise<void> {
    if (!this.isNativeIos()) return;
    try {
      await NativeIosAudioBridge.setCatSpeaking({ speaking });
    } catch {
      // Ignore
    }
  }

  public async startVoiceSession(handlers: {
    onStateChange: (state: 'IDLE' | 'LISTENING' | 'MIMICKING') => void;
    onLipSync: (amplitude: number) => void;
    onUtteranceReady: (id: number, transcript: string) => void;
  }): Promise<boolean> {
    if (!this.isNativeIos()) return false;
    try {
      await NativeIosAudioBridge.addListener('mimicState', (data) => handlers.onStateChange(data.state));
      await NativeIosAudioBridge.addListener('lipSync', (data) => handlers.onLipSync(data.amplitude));
      await NativeIosAudioBridge.addListener('voiceUtteranceReady', (data) =>
        handlers.onUtteranceReady(data.id, data.transcript || '')
      );
      const res = await NativeIosAudioBridge.startVoiceSession();
      return Boolean(res?.active);
    } catch (err) {
      console.warn('NativeIosAudio.startVoiceSession failed:', err);
      return false;
    }
  }

  public async playMimicBuffer(id: number): Promise<void> {
    if (!this.isNativeIos()) return;
    try {
      await NativeIosAudioBridge.playMimicBuffer({ id });
    } catch {
      // Ignore
    }
  }

  public async discardMimicBuffer(id: number): Promise<void> {
    if (!this.isNativeIos()) return;
    try {
      await NativeIosAudioBridge.discardMimicBuffer({ id });
    } catch {
      // Ignore
    }
  }

  public async saveBackupData(data: string): Promise<boolean> {
    if (!this.isNativeIos()) return false;
    try {
      const res = await NativeIosAudioBridge.saveBackupData({ data });
      return Boolean(res?.saved);
    } catch {
      return false;
    }
  }

  public async loadBackupData(): Promise<string> {
    if (!this.isNativeIos()) return '';
    try {
      const res = await NativeIosAudioBridge.loadBackupData();
      return res?.data || '';
    } catch {
      return '';
    }
  }
}

export const nativeIosAudio = new NativeIosAudioManager();
