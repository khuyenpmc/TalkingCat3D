import { Capacitor, registerPlugin } from '@capacitor/core';

export interface NativeIosAudioPlugin {
  configureAudioSession(): Promise<{ active: boolean }>;
  speak(options: { text: string; pitch?: number; rate?: number; lang?: string }): Promise<{ spoken: boolean }>;
  stopSpeaking(): Promise<void>;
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
    }
  }

  public async stopSpeaking(): Promise<void> {
    if (!this.isNativeIos()) return;
    try {
      await NativeIosAudioBridge.stopSpeaking();
    } catch {
      // Ignore
    }
  }
}

export const nativeIosAudio = new NativeIosAudioManager();
