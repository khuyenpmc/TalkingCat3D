// Text-to-Speech Voice for Talking Cat (100% Offline via Web Speech API)
import { CatCharacter } from '../graphics/CatCharacter';
import { soundSynth } from './SoundSynthesizer';
import { StorageManager } from '../state/StorageManager';
import { audioManager } from './AudioContextManager';
import { voiceMimic } from './VoiceMimicEngine';
import { speechRecManager } from './SpeechRecognitionManager';
import { nativeIosAudio } from './NativeIosAudio';

export class CatVoiceSpeech {
  private static isSpeaking = false;

  public static async speakCatName(catName: string, cat: CatCharacter, onEnded?: () => void) {
    if (this.isSpeaking) return;
    this.isSpeaking = true;
    voiceMimic.setCatSpeaking(true);
    speechRecManager.setMuted(true);

    const cleanup = () => {
      this.isSpeaking = false;
      voiceMimic.setCatSpeaking(false);
      speechRecManager.setMuted(false);
      if (onEnded) onEnded();
    };

    // First check if there is a recorded parent voice in IndexedDB
    const parentAudio = await StorageManager.getParentGreeting();
    if (parentAudio) {
      try {
        const ctx = audioManager.getContext();
        const arrayBuffer = await parentAudio.arrayBuffer();
        const audioBuffer = await ctx.decodeAudioData(arrayBuffer);

        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.playbackRate.value = 1.45; // Tom-cat high voice
        source.connect(audioManager.getMasterGain());

        // Lip sync
        cat.setMouthOpen(0.8);
        source.onended = () => {
          cat.setMouthOpen(0);
          cleanup();
        };
        source.start();
        return;
      } catch (err) {
        console.warn('Could not decode parent greeting:', err);
      }
    }

    const childName = StorageManager.getChildName();
    const phrases = [
      `${catName} đây! Chào ${childName} nha!`,
      `${catName} yêu ${childName} nhiều ơi là nhiều!`,
      `Meo meo, tớ là bạn ${catName} đáng yêu của ${childName} nè!`,
      `Dạ ${catName} nghe nè! Mình cùng chơi vui nha ${childName}!`
    ];
    const text = phrases[Math.floor(Math.random() * phrases.length)];
    window.dispatchEvent(new CustomEvent('angela-speech', { detail: { text } }));

    if (nativeIosAudio.isNativeIos()) {
      const mouthInterval = setInterval(() => {
        cat.setMouthOpen(0.3 + Math.random() * 0.6);
      }, 100);
      const spoken = await nativeIosAudio.speakVietnamese(text, 1.65, 0.52);
      clearInterval(mouthInterval);
      if (spoken) {
        cat.setMouthOpen(0);
        cleanup();
      } else {
        soundSynth.playCatSpeech(text, (amp) => cat.setMouthOpen(amp), cleanup);
      }
      return;
    }

    const voices = 'speechSynthesis' in window ? window.speechSynthesis.getVoices() : [];
    const viVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('vi') && /linh|hoai|my|nu|female/i.test(v.name)) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('vi'));

    if (!('speechSynthesis' in window)) {
      soundSynth.playCatSpeech(text, (amp) => cat.setMouthOpen(amp), cleanup);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'vi-VN';
    if (viVoice) utterance.voice = viVoice;
    utterance.pitch = 1.6;
    utterance.rate = 1.02;
    utterance.volume = 1.0;

    let finished = false;
    let started = false;
    const mouthInterval = setInterval(() => {
      cat.setMouthOpen(0.3 + Math.random() * 0.6);
    }, 100);

    const finishSpeech = () => {
      if (finished) return;
      finished = true;
      clearInterval(mouthInterval);
      clearTimeout(watchdog);
      clearTimeout(startWatchdog);
      cat.setMouthOpen(0);
      cleanup();
    };

    const startWatchdog = setTimeout(() => {
      if (!started && !finished) {
        clearInterval(mouthInterval);
        window.speechSynthesis.cancel();
        soundSynth.playCatSpeech(text, (amp) => cat.setMouthOpen(amp), finishSpeech);
      }
    }, 500);

    const watchdog = setTimeout(finishSpeech, Math.max(3000, text.length * 130));
    utterance.onstart = () => {
      started = true;
      clearTimeout(startWatchdog);
    };
    utterance.onend = finishSpeech;
    utterance.onerror = () => {
      if (!started && !finished) {
        clearInterval(mouthInterval);
        soundSynth.playCatSpeech(text, (amp) => cat.setMouthOpen(amp), finishSpeech);
      } else {
        finishSpeech();
      }
    };

    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
      setTimeout(() => {
        if (!finished) window.speechSynthesis.speak(utterance);
      }, 60);
    } else {
      window.speechSynthesis.speak(utterance);
    }
  }
}
