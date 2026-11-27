// Web Speech Recognition for Vietnamese Toddler Commands

// Type declarations for WebKit Speech Recognition
interface IWindow extends Window {
  SpeechRecognition?: any;
  webkitSpeechRecognition?: any;
}

export class SpeechRecognitionManager {
  private recognition: any = null;
  private isListening = false;
  private isMuted = false;
  private onCommandCallback: ((text: string) => void) | null = null;
  private lastInterimText = '';
  private lastFinalText = '';
  private lastResultAt = 0;
  private handledCurrentUtterance = false;

  constructor() {
    const win = window as unknown as IWindow;
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (SpeechRec) {
      try {
        this.recognition = new SpeechRec();
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = 'vi-VN';

        this.recognition.onresult = (event: any) => {
          if (this.isMuted) return;
          let interim = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0]?.transcript || '';
            if (event.results[i].isFinal) {
              this.lastFinalText = transcript.trim();
              this.lastInterimText = '';
              this.lastResultAt = performance.now();
              if (this.onCommandCallback && this.lastFinalText && !this.isMuted) {
                this.handledCurrentUtterance = true;
                this.onCommandCallback(this.lastFinalText);
              }
            } else {
              interim += transcript;
            }
          }
          if (interim.trim()) {
            this.lastInterimText = interim.trim();
            this.lastResultAt = performance.now();
            this.handledCurrentUtterance = false;
          }
        };

        this.recognition.onerror = (e: any) => {
          // Ignore network / no-speech errors gracefully
          if (e.error !== 'no-speech') {
            console.warn('Speech recognition status:', e.error);
          }
        };

        this.recognition.onend = () => {
          if (this.isListening) {
            try {
              this.recognition.start();
            } catch {
              // Ignore restart error
            }
          }
        };
      } catch (err) {
        console.warn('Speech recognition initialization warning:', err);
      }
    }
  }

  public start(onCommand: (text: string) => void) {
    this.onCommandCallback = onCommand;
    this.isListening = true;
    if (this.recognition) {
      try {
        this.recognition.start();
      } catch {
        // Already started
      }
    }
  }

  public stop() {
    this.isListening = false;
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // Ignore
      }
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted) {
      this.lastInterimText = '';
      this.lastFinalText = '';
    }
  }

  public getRecentTranscript(maxAgeMs = 3500): { text: string; alreadyHandled: boolean } {
    const age = performance.now() - this.lastResultAt;
    if (age > maxAgeMs) {
      return { text: '', alreadyHandled: false };
    }
    const text = this.lastFinalText || this.lastInterimText;
    return { text, alreadyHandled: this.handledCurrentUtterance };
  }

  public clearRecentTranscript() {
    this.lastInterimText = '';
    this.lastFinalText = '';
    this.handledCurrentUtterance = false;
  }

  public isAvailable(): boolean {
    return !!this.recognition;
  }
}

export const speechRecManager = new SpeechRecognitionManager();
