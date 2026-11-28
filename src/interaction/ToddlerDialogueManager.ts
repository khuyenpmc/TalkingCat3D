import { CatCharacter, CatGender } from '../graphics/CatCharacter';
import { SoundSynthesizer } from '../audio/SoundSynthesizer';
import { ParticleSystem } from '../graphics/ParticleSystem';
import { NeedBarsData, StorageManager } from '../state/StorageManager';
import { RoomType } from '../App';
import { voiceMimic } from '../audio/VoiceMimicEngine';
import { speechRecManager } from '../audio/SpeechRecognitionManager';
import { soundSynth } from '../audio/SoundSynthesizer';
import { KIDS_SONGS, findSongByVoiceQuery } from '../audio/SongLibrary';
import { nativeIosAudio } from '../audio/NativeIosAudio';
import * as THREE from 'three';

export interface DialogueContext {
  cat: CatCharacter;
  catName: string;
  gender: CatGender;
  needBars: NeedBarsData;
  activeRoom: RoomType;
  sounds: SoundSynthesizer;
  particles: ParticleSystem;
  onNavigateRoom?: (room: RoomType) => void;
  onTriggerShower?: () => void;
  onTriggerToilet?: () => void;
  onToggleBedLamp?: () => void;
}

// Utility to remove Vietnamese diacritics for ultra-flexible NLP matching
export function removeVietnameseAccents(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export class ToddlerDialogueManager {
  private static isSpeaking = false;

  // Pick sweetest Vietnamese voice (prefer Linh / Hoai My / Google Tieng Viet)
  private static pickVietnameseVoice(): SpeechSynthesisVoice | null {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    return (
      voices.find((v) => v.lang.toLowerCase().startsWith('vi') && /linh|hoai|my|nu|female/i.test(v.name)) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('vi')) ||
      voices.find((v) => v.name.toLowerCase().includes('vietnam') || v.name.toLowerCase().includes('linh')) ||
      null
    );
  }

  private static nextSongIndex = 0;

  // Personalize dialogue to address the child's configured name warmly (Unicode-safe for Vietnamese "bé")
  private static personalizeForChild(text: string): string {
    const childName = StorageManager.getChildName();
    return text
      .replace(/bé yêu/gi, childName)
      .replace(/bé ngoan/gi, `${childName} ngoan`)
      .replace(/bé ơi/gi, `${childName} ơi`)
      .replace(/của bé/gi, `của ${childName}`)
      .replace(/cho bé/gi, `cho ${childName}`)
      .replace(/cùng bé/gi, `cùng ${childName}`)
      .replace(/nha bé/gi, `nha ${childName}`)
      .replace(/chúc bé/gi, `chúc ${childName}`)
      .replace(/với bé/gi, `với ${childName}`)
      .replace(/quá bé/gi, `quá ${childName}`)
      .replace(/(^|[\s,!.?:;"'()])(?<!em )Bé(?=$|[\s,!.?:;"'()])/g, `$1${childName}`)
      .replace(/(^|[\s,!.?:;"'()])(?<!em )bé(?=$|[\s,!.?:;"'()])/g, `$1${childName}`);
  }

  // Speak with animated lip sync, speech bubble event, and high-pitch cute baby voice
  public static speak(rawText: string, cat: CatCharacter, onEnd?: () => void) {
    const text = this.personalizeForChild(rawText);
    // Allow new speech to interrupt stale speech cleanly
    if (this.isSpeaking) {
      if (nativeIosAudio.isNativeIos()) {
        nativeIosAudio.stopSpeaking().catch(() => {});
      } else if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }

    this.isSpeaking = true;
    voiceMimic.setCatSpeaking(true);
    speechRecManager.setMuted(true);

    // Emit speech bubble event for UI visibility
    window.dispatchEvent(new CustomEvent('angela-speech', { detail: { text } }));

    let finished = false;
    let mouthTimer: ReturnType<typeof setInterval> | null = null;
    let watchdogTimer: ReturnType<typeof setTimeout> | null = null;

    const cleanup = () => {
      if (finished) return;
      finished = true;
      if (mouthTimer) clearInterval(mouthTimer);
      if (watchdogTimer) clearTimeout(watchdogTimer);
      cat.setMouthOpen(0);
      this.isSpeaking = false;
      voiceMimic.setCatSpeaking(false);
      speechRecManager.setMuted(false);
      if (onEnd) onEnd();
    };

    if (nativeIosAudio.isNativeIos()) {
      mouthTimer = setInterval(() => {
        cat.setMouthOpen(0.25 + Math.random() * 0.65);
      }, 100);
      watchdogTimer = setTimeout(cleanup, Math.max(4000, text.length * 140));
      nativeIosAudio.speakVietnamese(text, 1.65, 0.52).then((spoken) => {
        if (finished) return;
        if (spoken) {
          cleanup();
        } else {
          if (mouthTimer) clearInterval(mouthTimer);
          soundSynth.playCatSpeech(text, (amp) => cat.setMouthOpen(amp), cleanup);
        }
      });
      return;
    }

    const viVoice = this.pickVietnameseVoice();

    // If browser has no speechSynthesis at all, use procedural kitten speech
    if (!('speechSynthesis' in window)) {
      soundSynth.playCatSpeech(
        text,
        (amp) => cat.setMouthOpen(amp),
        cleanup
      );
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'vi-VN';
    if (viVoice) {
      utterance.voice = viVoice;
    }
    utterance.pitch = 1.6; // Cute baby/toddler voice pitch
    utterance.rate = 1.02;
    utterance.volume = 1.0;

    let started = false;
    mouthTimer = setInterval(() => {
      cat.setMouthOpen(0.25 + Math.random() * 0.65);
    }, 100);

    // Fallback to self-managed Web Audio if speechSynthesis fails to start within 500ms
    const startWatchdog = setTimeout(() => {
      if (!started && !finished) {
        if (mouthTimer) clearInterval(mouthTimer);
        window.speechSynthesis.cancel();
        soundSynth.playCatSpeech(text, (amp) => cat.setMouthOpen(amp), cleanup);
      }
    }, 500);

    watchdogTimer = setTimeout(cleanup, Math.max(3200, text.length * 130));

    utterance.onstart = () => {
      started = true;
      clearTimeout(startWatchdog);
    };
    utterance.onend = () => {
      clearTimeout(startWatchdog);
      cleanup();
    };
    utterance.onerror = () => {
      clearTimeout(startWatchdog);
      if (!started && !finished) {
        if (mouthTimer) clearInterval(mouthTimer);
        soundSynth.playCatSpeech(text, (amp) => cat.setMouthOpen(amp), cleanup);
      } else {
        cleanup();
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

  // 1. Asking Name & Identity
  public static handleAskName(ctx: DialogueContext) {
    const { cat, catName, particles, sounds } = ctx;
    cat.triggerWavePawAnimation(3.0);
    sounds.playMeow(0.4, 560);
    particles.spawnHeart(new THREE.Vector3(0, 1.4, 0.2));

    const responses = [
      `Dạ, em tên là ${catName} nè! Bé nhớ tên ${catName} rồi đúng hông, hi hi!`,
      `Meo meo! Em là mèo con ${catName} đáng yêu của bé đây nè!`,
      `Ơi, em là bạn ${catName} nè! Bé gọi tên ${catName} làm em vui ơi là vui luôn đó!`,
      `Dạ em là ${catName}! Bé nhìn chiếc vòng cổ xinh xắn có ghi tên em nè!`
    ];
    const text = responses[Math.floor(Math.random() * responses.length)];
    this.speak(text, cat);
  }

  // 2. Asking Hunger & Food Status (Context-Aware based on hunger need bar)
  public static handleAskHunger(ctx: DialogueContext) {
    const { cat, catName, needBars, sounds, particles } = ctx;
    const hunger = needBars.hunger;

    if (hunger < 40) {
      // Very hungry!
      cat.triggerHeadSlapReaction();
      sounds.playMeow(0.5, 420);
      const responses = [
        `Dạ em đang đói meo meo rồi bé ơi! Bụng em réo rột rột nè! Bé dẫn em vào phòng ăn cho em xin miếng dưa hấu hoặc bình sữa thơm nha!`,
        `Em đói bụng quá chừng luôn rồi nè bé yêu! Mình cùng vào bếp măm măm đồ ngon đi bé ơi!`,
        `Meo meo... ${catName} đói bụng rồi bé ơi! Cho ${catName} ăn một quả dâu tây ngọt lịm với nha!`
      ];
      this.speak(responses[Math.floor(Math.random() * responses.length)], cat);
    } else if (hunger < 75) {
      // Slightly hungry or okay
      sounds.playMeow(0.4, 520);
      const responses = [
        `Bụng em cũng hơi đói một xíu rồi nè! Nếu có một ly sữa tươi thơm ngọt thì em sẽ uống hết veo luôn đó!`,
        `Em ăn được một chút xíu nữa nha bé! Trong phòng bếp có món gì ngon cho em măm măm cùng bé không nè?`,
        `Em sắp đói rồi nè! Chút nữa bé dẫn ${catName} vào phòng ăn măm măm dưa hấu mát lạnh nha!`
      ];
      this.speak(responses[Math.floor(Math.random() * responses.length)], cat);
    } else {
      // Full and happy!
      cat.triggerBellyPokeReaction();
      sounds.playGiggle();
      particles.spawnStarBurst(new THREE.Vector3(0, 1.1, 0.2), 14);
      const responses = [
        `Dạ em no căng tròn cái bụng rồi nè, ợ một cái luôn! Cảm ơn bé yêu đã chăm sóc cho ${catName} no nê nha!`,
        `Em no rồi bé ơi! Bụng em tròn xoe như quả bóng nè, giờ em chỉ thích nhảy múa chơi đùa cùng bé thôi!`,
        `Bụng ${catName} no căng rồi nè! Mình cùng chơi trò chơi thật vui nha bé ngoan!`
      ];
      this.speak(responses[Math.floor(Math.random() * responses.length)], cat);
    }
  }

  // 3. Asking Sleepiness & Energy Status (Context-Aware based on energy need bar)
  public static handleAskSleep(ctx: DialogueContext) {
    const { cat, catName, needBars, sounds } = ctx;
    const energy = needBars.energy;

    if (energy < 40) {
      // Very sleepy!
      sounds.playSnore();
      cat.setSleeping(true);
      const responses = [
        `Oáp... em buồn ngủ ríu cả hai mắt lại rồi nè! Bé dắt em về phòng ngủ, tắt đèn ngủ ấm áp cho em chợp mắt nha bé... Zzz!`,
        `Em mệt và buồn ngủ lắm rồi bé yêu ơi! Cho ${catName} lên giường đắp chiếc chăn ấm ngủ một giấc ngoan nha!`,
        `Oáp... mắt ${catName} lim dim rồi nè! Bé chúc ${catName} ngủ ngon nha... Zzz!`
      ];
      this.speak(responses[Math.floor(Math.random() * responses.length)], cat, () => {
        setTimeout(() => cat.setSleeping(false), 2500);
      });
    } else {
      // Energetic & Ready to play!
      cat.triggerWavePawAnimation(2.5);
      sounds.playMeow(0.4, 600);
      const responses = [
        `Em chưa buồn ngủ đâu bé ơi! Em còn khỏe re và tràn đầy năng lượng nè! Bé muốn ${catName} làm gì cho bé xem nào?`,
        `Em còn tỉnh táo lắm nè! Em muốn nhảy múa và ca hát cùng bé ngoan cơ!`,
        `${catName} khỏe như siêu nhân nè! Mình cùng chơi đùa tiếp nha bé yêu!`
      ];
      this.speak(responses[Math.floor(Math.random() * responses.length)], cat);
    }
  }

  // 4. Asking Cleanliness & Bath Status (Context-Aware based on cleanliness need bar)
  public static handleAskCleanliness(ctx: DialogueContext) {
    const { cat, catName, needBars, sounds, particles } = ctx;
    const clean = needBars.cleanliness;

    if (clean < 40) {
      // Dirty / Needs shower
      cat.startShiver(2.0);
      sounds.playMeow(0.4, 440);
      const responses = [
        `Eo ôi, người em lấm lem bụi bẩn rồi, lại có bạn ruồi bay vo ve nữa nè! Bé dắt em vào phòng tắm xịt vòi sen tắm mát cho em thơm tho nha!`,
        `Em bị dơ rồi bé ơi! Bé dắt ${catName} vào phòng tắm chà xà phòng bọt bong bóng rồi xịt nước tắm sạch cho em nha!`,
        `Người ${catName} chưa tắm nè bé ơi! Mình vào nhà tắm xịt vòi hoa sen mát rượi nha!`
      ];
      this.speak(responses[Math.floor(Math.random() * responses.length)], cat);
    } else {
      // Clean and fresh smelling!
      cat.triggerDanceAnimation(2.5);
      sounds.playPurr(1.5);
      particles.spawnHeart(new THREE.Vector3(0, 1.2, 0.2));
      const responses = [
        `Em tắm rửa sạch sẽ tinh tươm rồi nè! Bé ngửi thử xem người ${catName} thơm phức mùi xà phòng thơm luôn đó!`,
        `Lông em vừa mượt vừa sạch bong luôn bé yêu ơi! Bé chơi cùng ${catName} thích lắm nè!`,
        `Người ${catName} thơm tho sạch sẽ rồi! Mình cùng chơi thật vui nha bé ơi!`
      ];
      this.speak(responses[Math.floor(Math.random() * responses.length)], cat);
    }
  }

  // 5. Asking Happiness & Mood (Context-Aware based on fun need bar)
  public static handleAskMood(ctx: DialogueContext) {
    const { cat, catName, needBars, sounds, particles } = ctx;
    const fun = needBars.fun;

    if (fun < 40) {
      sounds.playMeow(0.4, 450);
      const responses = [
        `Em đang hơi buồn một xíu vì chưa được chơi nhiều nè! Bé cù lét bụng hoặc xoa đầu cho ${catName} cười vui với nha!`,
        `Em muốn được bé yêu chơi cùng nè! Bé xoay tròn ngón tay cho em xoay chóng mặt vui nhộn đi bé ơi!`,
        `Bé chơi cùng ${catName} nha! Bé làm cho ${catName} cười đi nè!`
      ];
      this.speak(responses[Math.floor(Math.random() * responses.length)], cat);
    } else {
      cat.triggerDanceAnimation(3.5);
      sounds.playGiggle();
      particles.spawnStarBurst(new THREE.Vector3(0, 1.2, 0), 18);
      const responses = [
        `Dạ em đang vui ơi là vui luôn đó bé ơi! Được ở bên bé ngoan là ${catName} hạnh phúc nhất trần đời luôn!`,
        `Vui lắm vui lắm bé yêu ơi! Bé nhìn em nhảy múa tung tăng chúc mừng đôi bạn thân tụi mình nè!`,
        `Meo meo! ${catName} vui quá đi mất thôi! Cười tít cả mắt lại rồi nè bé ơi!`
      ];
      this.speak(responses[Math.floor(Math.random() * responses.length)], cat);
    }
  }

  // 6. Asking Current Location / Room
  public static handleAskLocation(ctx: DialogueContext) {
    const { cat, activeRoom } = ctx;
    let roomDesc = '';

    if (activeRoom === 'living') {
      roomDesc = 'Mình đang ở phòng khách ấm cúng nè bé ơi! Ở đây có thảm đỏ êm và cửa sổ ngắm mây trời thật đẹp!';
    } else if (activeRoom === 'kitchen') {
      roomDesc = 'Mình đang ở trong phòng bếp nè bé yêu! Có bàn ăn và quá trời món ngon: dưa hấu, kem que, sữa tươi và dâu tây nữa!';
    } else if (activeRoom === 'bathroom') {
      roomDesc = 'Mình đang ở phòng tắm men xanh mát rượi nè! Có buồng vệ sinh đóng cửa và vòi hoa sen xịt nước xè xè đó!';
    } else {
      roomDesc = 'Mình đang ở phòng ngủ êm đềm nè bé ơi! Có giường nệm ấm, gối trắng tinh và đèn ngủ ngôi sao lung linh!';
    }

    this.speak(roomDesc, cat);
  }

  // 7. Asking Gender / Character
  public static handleAskGender(ctx: DialogueContext) {
    const { cat, gender, catName } = ctx;
    if (gender === 'girl') {
      this.speak(
        `Dạ em là bạn mèo Angela xinh xắn, điệu đà và dễ thương nè bé yêu! Em có thắt chiếc nơ hồng và đôi mắt biếc long lanh đó! Tên em là ${catName} nha!`,
        cat
      );
    } else {
      this.speak(
        `Dạ em là chú mèo Tom bảnh bao, dũng cảm và hiếu động nè bé ơi! Em có chỏm tóc xanh sành điệu trên đầu nè! Tên em là ${catName} nha!`,
        cat
      );
    }
  }

  // 8. Asking Age / Birthday
  public static handleAskAge(ctx: DialogueContext) {
    const { cat, catName } = ctx;
    cat.triggerWavePawAnimation(2.5);
    this.speak(
      `Dạ em mới 3 tuổi rưỡi thôi nè! ${catName} trạc tuổi với bé ngoan đó nha, tụi mình là đôi bạn thân nhất luôn nè!`,
      cat
    );
  }

  // 9. Asking Love & Affection
  public static handleAskLove(ctx: DialogueContext) {
    const { cat, catName, particles, sounds } = ctx;
    sounds.playPurr(1.5);
    particles.spawnHeart(new THREE.Vector3(0, 1.3, 0.3));
    particles.spawnHeart(new THREE.Vector3(0.2, 1.5, 0.2));

    const responses = [
      `Dạ em yêu bé nhất nhất quả đất luôn đó! Bé vừa ngoan ngoãn vừa thương em, ${catName} yêu bé nhiều ơi là nhiều!`,
      `Thương lắm thương lắm luôn nè! Bé là người bạn tuyệt vời nhất của ${catName} trên trần đời này đó!`,
      `Meo meo, em yêu cả bé yêu, yêu cả ba mẹ của bé nữa nè! Gia đình mình ấm áp quá đi thôi!`
    ];
    this.speak(responses[Math.floor(Math.random() * responses.length)], cat);
  }

  // 10. Asking Favorite Food & Habits
  public static handleAskFavoriteFood(ctx: DialogueContext) {
    const { cat } = ctx;
    this.speak(
      `Em thích nhất là uống sữa tươi ngọt lịm với cắn miếng dưa hấu mát rượi nè! Nhưng em sợ ăn quả ớt đỏ cay lắm, vì ăn vô sẽ bị cay xè rồi phun ra lửa phù phù đó hi hi! Còn bé thích ăn món gì kể em nghe nào?`,
      cat
    );
  }

  // 11. Asking Capabilities
  public static handleAskCapabilities(ctx: DialogueContext) {
    const { cat } = ctx;
    cat.triggerWavePawAnimation(3.0);
    this.speak(
      `Dạ em biết nhảy múa nè, biết vẫy tay chào bé, biết nhại giọng tí hon siêu hài, biết hát meo meo và biết cù lét cười khanh khách nữa nè! Bé thử bảo em 'nhảy đi' hay 'hát đi' xem nào!`,
      cat
    );
  }

  // 12. Calling Cat Name Responses
  public static handleCallCatName(ctx: DialogueContext) {
    const { cat, catName, sounds, particles } = ctx;
    cat.triggerWavePawAnimation(2.5);
    sounds.playMeow(0.5, 540);
    particles.spawnHeart(new THREE.Vector3(0, 1.4, 0.2));

    const responses = [
      `Dạ, ${catName} nghe nè! Bé yêu ơi, mình cùng chơi vui nha!`,
      `Meo meo! ${catName} đây rồi nè! Bé gọi ${catName} có gì cho ${catName} hông nè?`,
      `Ơi, ${catName} đây! Bé ngoan của ${catName} hôm nay giỏi quá nè!`,
      `Dạ có ${catName} nè! Bé muốn ${catName} nhảy múa hay làm gì cho bé xem nào?`
    ];
    const text = responses[Math.floor(Math.random() * responses.length)];
    this.speak(text, cat);
  }

  // 13. Kid-friendly Action Commands
  public static handleDance(ctx: DialogueContext) {
    const { cat, catName, sounds, particles, needBars } = ctx;
    // Pedagogical Check: Cannot dance when hungry!
    if (needBars && needBars.hunger < 40) {
      sounds.playStomachRumble();
      cat.triggerTummyRub(3.0);
      this.speak(`Bé ơi, bụng em đang đói meo kêu ọc ọc nè! Bé cho em ăn no bụng trước đã nha, bụng đói là không có sức nhảy múa đâu bé yêu!`, cat);
      return;
    }
    // Pedagogical Check: Cannot dance when dirty!
    if (needBars && needBars.cleanliness < 40) {
      cat.triggerRefusalHeadShake(3.0);
      this.speak(`Người em dính bẩn ngứa ngáy quá bé ơi! Bé dắt em đi tắm vòi sen thơm tho rồi mình cùng nhảy múa nha!`, cat);
      return;
    }

    cat.triggerDanceAnimation(4.5);
    sounds.playMeow(0.4, 620);
    particles.spawnStarBurst(new THREE.Vector3(0, 1.2, 0), 20);
    this.speak(`Hi hi, bé xem ${catName} múa điệu nhảy vui nhộn nè! Vui quá là vui!`, cat);
  }

  public static handleWave(ctx: DialogueContext) {
    const { cat, catName } = ctx;
    cat.triggerWavePawAnimation(3.0);
    this.speak(`Chào bé yêu của ${catName} nha! Chúc bé một ngày thật là ngoan ngoãn và vui vẻ!`, cat);
  }

  public static handleLaugh(ctx: DialogueContext) {
    const { cat, sounds } = ctx;
    cat.triggerBellyPokeReaction();
    sounds.playGiggle();
    this.speak(`Hi hi ha ha! Nhột quá đi mất thôi! Vui quá bé ơi, em cười rung cả bụng luôn nè!`, cat);
  }

  public static handleSing(ctx: DialogueContext, songId?: string) {
    const { cat, sounds, particles, needBars } = ctx;
    // Pedagogical Check: Cannot sing when hungry!
    if (needBars && needBars.hunger < 40) {
      sounds.playStomachRumble();
      cat.triggerTummyRub(3.0);
      this.speak(`Em đang đói bụng meo meo nè bé ơi! Bé cho em ăn no bụng trước đã rồi mình cùng hát ca nha!`, cat);
      return;
    }

    const song =
      (songId ? KIDS_SONGS.find((s) => s.id === songId) : undefined) ||
      KIDS_SONGS[this.nextSongIndex++ % KIDS_SONGS.length];

    StorageManager.recordSongPlayed(song.id);
    cat.triggerDanceAnimation(6.0);
    particles.spawnStarBurst(new THREE.Vector3(0, 1.3, 0), 18);
    // Play cheerful background melody while singing the lyrics simultaneously!
    sounds.playSingingSong(undefined, undefined, song.notes);
    this.speak(`${song.emoji} ${song.title}: ${song.lyrics}`, cat);
  }

  public static handleEatGoodHabit(ctx: DialogueContext) {
    const { cat, sounds, particles } = ctx;
    sounds.playCrunch();
    cat.setMouthOpen(0.8);
    particles.spawnHeart(new THREE.Vector3(0, 1.1, 0.3));
    setTimeout(() => {
      cat.setMouthOpen(0);
      this.speak(`Ngon quá đi thôi! Bé nhớ ăn cơm thật ngoan, ăn nhiều rau củ và uống sữa để mau lớn khỏe mạnh thành siêu nhân nha!`, cat);
    }, 1000);
  }

  public static handleSleepGoodHabit(ctx: DialogueContext) {
    const { cat, sounds, needBars } = ctx;
    // Pedagogical Check: Cannot sleep when dirty or hasn't brushed teeth!
    if (needBars && needBars.cleanliness < 45) {
      sounds.playMeow(0.4, 460);
      cat.triggerRefusalHeadShake(3.0);
      this.speak(
        `Ủa hông được đâu bé ơi! Người em còn lấm lem bụi bẩn và chưa đánh răng thơm tho nè! Bé ngoan nhớ là trước khi đi ngủ, mình phải tắm gội sạch sẽ và đánh răng thật kỹ để không bị sâu răng và ngứa ngáy nhé! Giờ bé dắt em vào phòng tắm trước nha!`,
        cat
      );
      return;
    }

    sounds.playSnore();
    cat.setSleeping(true);
    this.speak(`Oáp... buồn ngủ quá rồi nè! Bé cũng nhớ đi ngủ sớm, không thức khuya để sáng dậy thật vui vẻ và thông minh nha! Zzz...`, cat, () => {
      setTimeout(() => cat.setSleeping(false), 3000);
    });
  }

  public static handleShowerPrompt(ctx: DialogueContext) {
    const { cat, sounds } = ctx;
    sounds.playMeow(0.4, 520);
    this.speak(`Dạ bé dắt em vào phòng tắm xịt vòi sen tắm mát cho em thơm tho nha! Em thích tắm bọt xà phòng lắm nè!`, cat);
  }

  // 15. Toothbrushing & Educational Dental / Hygiene Lessons
  public static handleBrushTeeth(ctx: DialogueContext) {
    const { cat, sounds, particles } = ctx;
    cat.setMouthOpen(0.85);
    cat.rightArmGroup.rotation.z = -1.2;
    cat.rightArmGroup.rotation.x = 0.55;
    sounds.playBrushTeeth(2.6);

    const mouthPos = new THREE.Vector3();
    cat.headGroup.getWorldPosition(mouthPos);
    mouthPos.z += 0.35;
    particles.spawnStarBurst(mouthPos, 14);

    setTimeout(() => {
      sounds.playSparkle();
      cat.setMouthOpen(0);
      cat.rightArmGroup.rotation.set(0, 0, -0.22);
      particles.spawnHeart(mouthPos);

      // 4 rotating pedagogical hygiene lessons
      const lessons = [
        // Cách đánh răng
        'Bé ngoan nhớ chải răng tròn nhẹ nhàng từ trên xuống dưới, chải cả mặt ngoài, mặt trong và mặt nhai nhé! Chải thật kỹ trong 2 phút nha bé!',
        // Lợi ích
        'Đánh răng mỗi ngày sau khi ăn và trước khi đi ngủ sẽ giúp răng bé và em luôn trắng sáng, hơi thở thơm tho và không lo sâu răng nè!',
        // Tác hại khi không đánh răng
        'Nếu bé lười đánh răng, vi khuẩn sâu răng sẽ đục lỗ làm răng đau nhức, răng bị sún đen và không thể nhai thức ăn ngon được đâu bé ơi!',
        // Tác hại khi không vệ sinh cá nhân
        'Không tắm gội sạch sẽ thì vi khuẩn bám vào da gây ngứa ngáy, nổi mẩn đỏ và dễ bị ốm sốt lắm đó bé! Mình tắm gội thơm tho để luôn là em bé khỏe mạnh nha!'
      ];
      const selected = lessons[Math.floor(Math.random() * lessons.length)];
      this.speak(selected, cat);
    }, 2400);
  }

  // 16. Soap Lathering & Hygiene Advice
  public static handleSoapBath(ctx: DialogueContext) {
    const { cat, sounds, particles } = ctx;
    cat.triggerTummyRub(2.2);
    sounds.playBubblePop();
    sounds.playGiggle();

    const catPos = new THREE.Vector3();
    cat.group.getWorldPosition(catPos);
    for (let i = 0; i < 8; i++) {
      const bubblePos = catPos.clone();
      bubblePos.y += 0.3 + Math.random() * 0.7;
      bubblePos.x += (Math.random() - 0.5) * 0.5;
      bubblePos.z += (Math.random() - 0.5) * 0.4;
      particles.spawnSoapBubble(bubblePos);
    }

    this.speak(
      'Xoa bọt xà phòng thơm phức khắp người nè bé ơi! Thoa xà phòng giúp diệt sạch vi khuẩn bẩn bám trên da đó nha!',
      cat
    );
  }

  // 17. Towel Drying & Warm Fur
  public static handleTowelDry(ctx: DialogueContext) {
    const { cat, sounds, particles } = ctx;
    sounds.playTowelRub(1.8);
    cat.triggerStretchAndYawn(2.2);

    const catPos = new THREE.Vector3();
    cat.group.getWorldPosition(catPos);
    catPos.y += 0.8;
    particles.spawnStarBurst(catPos, 16);
    sounds.playSparkle();

    this.speak(
      'Tắm xong mình phải lấy khăn bông lau thật khô ráo nha bé! Lông em Bổng Ngô giờ thơm tho, sạch bóng và mềm mượt rồi nè!',
      cat
    );
  }

  // 14. Gentle Refusal & Pedagogical Guidance for Inappropriate Requests
  public static handleInappropriateRefusal(ctx: DialogueContext, reasonType: 'violence' | 'swear' | 'messy' | 'sleep_late') {
    const { cat, catName } = ctx;
    cat.triggerRefusalHeadShake(3.5);

    if (reasonType === 'violence') {
      this.speak(
        `Hông được đâu bé ơi! Bé ngoan là không đánh nhau, không làm đau bạn đâu nhé! Mình phải biết yêu thương, chia sẻ và chơi hòa thuận với bạn bè cơ!`,
        cat
      );
    } else if (reasonType === 'swear') {
      this.speak(
        `Dạ ${catName} không nói lời xấu đâu nè! Bé ngoan thì luôn nói lời hay, lễ phép dạ thưa ngoan ngoãn với ông bà ba mẹ nha!`,
        cat
      );
    } else if (reasonType === 'messy') {
      this.speak(
        `Ủa hông được đâu nè! Đồ chơi và đồ dùng là để giữ gìn chứ không được vứt lung tung đâu! Chơi xong bé nhớ cất gọn gàng vào rổ giúp ba mẹ nha!`,
        cat
      );
    } else {
      this.speak(
        `Hông nên đâu bé ơi! Bé ngoan là phải nghe lời ba mẹ, ăn cơm đúng giờ và ngủ sớm thì mới mau lớn thành siêu nhân nha!`,
        cat
      );
    }
  }

  // 15. Intelligent Vietnamese NLP Voice Command & Dialogue Parser
  public static processVoiceCommand(
    rawText: string,
    ctx: DialogueContext
  ): boolean {
    const text = rawText.toLowerCase().trim();
    const cleanNoAccent = removeVietnameseAccents(rawText);
    const nameLower = ctx.catName.toLowerCase();
    const nameNoAccent = removeVietnameseAccents(ctx.catName);

    // A. Check Inappropriate Keywords FIRST (Pedagogical protection)
    const violenceKeywords = ['đánh', 'đập', 'cắn', 'tát', 'xé', 'giết', 'bóp cổ', 'đâm', 'chém', 'làm đau', 'bẻ chân', 'bẻ tay'];
    const violenceNoAccent = ['danh', 'dap', 'can', 'tat', 'xe', 'giet', 'bop co', 'dam', 'chem', 'lam dau', 'be chan', 'be tay'];
    if (violenceKeywords.some(k => text.includes(k)) || violenceNoAccent.some(k => cleanNoAccent.includes(k))) {
      this.handleInappropriateRefusal(ctx, 'violence');
      return true;
    }

    const swearKeywords = ['chửi', 'mắng', 'đồ ngu', 'đồ hư', 'chết tiệt', 'mày ngu', 'mất dạy', 'xấu xa', 'bậy bạ', 'đồ khùng', 'điên'];
    const swearNoAccent = ['chui', 'mang', 'do ngu', 'do hu', 'chet tiet', 'may ngu', 'mat day', 'xau xa', 'bay ba', 'do khung', 'dien'];
    if (swearKeywords.some(k => text.includes(k)) || swearNoAccent.some(k => cleanNoAccent.includes(k))) {
      this.handleInappropriateRefusal(ctx, 'swear');
      return true;
    }

    const messyKeywords = ['ném', 'vứt', 'phá', 'vứt đồ', 'ném đồ', 'bẻ đồ', 'nghịch bẩn', 'xé sách'];
    const messyNoAccent = ['nem', 'vut', 'pha', 'vut do', 'nem do', 'be do', 'nghich ban', 'xe sach'];
    if (messyKeywords.some(k => text.includes(k)) || messyNoAccent.some(k => cleanNoAccent.includes(k))) {
      this.handleInappropriateRefusal(ctx, 'messy');
      return true;
    }

    const habitKeywords = ['thức khuya', 'không ngủ', 'không chịu ngủ', 'không ăn', 'nhịn ăn', 'không ăn cơm', 'không tắm', 'không uống sữa', 'trốn học'];
    const habitNoAccent = ['thuc khuya', 'khong ngu', 'khong chiu ngu', 'khong an', 'nhin an', 'khong an com', 'khong tam', 'khong uong sua', 'tron hoc'];
    if (habitKeywords.some(k => text.includes(k)) || habitNoAccent.some(k => cleanNoAccent.includes(k))) {
      this.handleInappropriateRefusal(ctx, 'sleep_late');
      return true;
    }

    // B. Check Name & Identity Questions ("em tên gì", "bạn tên gì", "tên là gì", "mày tên gì", "ai đó", etc.)
    const askNamePhrases = [
      'tên gì', 'tên là gì', 'bạn tên gì', 'em tên gì', 'mày tên gì', 'con tên gì',
      'chú tên gì', 'mèo tên gì', 'tên bạn là gì', 'tên em là gì', 'tên mày là gì',
      'ai đó', 'ai đấy', 'bạn là ai', 'em là ai', 'mày là ai', 'ngươi là ai'
    ];
    const askNameNoAccent = [
      'ten gi', 'ten la gi', 'ban ten gi', 'em ten gi', 'may ten gi', 'con ten gi',
      'chu ten gi', 'meo ten gi', 'ten ban la gi', 'ten em la gi', 'ten may la gi',
      'ai do', 'ai day', 'ban la ai', 'em la ai', 'may la ai', 'nguoi la ai'
    ];
    if (askNamePhrases.some(p => text.includes(p)) || askNameNoAccent.some(p => cleanNoAccent.includes(p))) {
      this.handleAskName(ctx);
      return true;
    }

    // C. Check Hunger & Eating Questions ("đói không", "có đói không", "ăn cơm chưa", "muốn ăn không", etc.)
    const askHungerPhrases = [
      'đói không', 'đói chưa', 'có đói không', 'bụng đói không', 'muốn ăn không',
      'thèm ăn không', 'ăn cơm chưa', 'ăn gì chưa', 'ăn gì không', 'có muốn ăn không',
      'đói bụng', 'đói meo', 'bụng kêu', 'no chưa', 'no không', 'có no không',
      'ăn no chưa', 'thèm ăn'
    ];
    const askHungerNoAccent = [
      'doi khong', 'doi chua', 'co doi khong', 'bung doi khong', 'muon an khong',
      'them an khong', 'an com chua', 'an gi chua', 'an gi khong', 'co muon an khong',
      'doi bung', 'doi meo', 'bung keu', 'no chua', 'no khong', 'co no khong',
      'an no chua', 'them an'
    ];
    if (askHungerPhrases.some(p => text.includes(p)) || askHungerNoAccent.some(p => cleanNoAccent.includes(p))) {
      this.handleAskHunger(ctx);
      return true;
    }

    // D. Check Sleepiness & Energy Questions ("buồn ngủ không", "có mệt không", "ngủ chưa", etc.)
    const askSleepPhrases = [
      'buồn ngủ không', 'buồn ngủ chưa', 'có buồn ngủ không', 'ngủ chưa',
      'mệt không', 'có mệt không', 'mệt chưa', 'muốn ngủ không', 'đi ngủ không',
      'mắt lim dim', 'ngáp ngủ', 'ngủ ngoan chưa'
    ];
    const askSleepNoAccent = [
      'buon ngu khong', 'buon ngu chua', 'co buon ngu khong', 'ngu chua',
      'met khong', 'co met khong', 'met chua', 'muon ngu khong', 'di ngu khong',
      'mat lim dim', 'ngap ngu', 'ngu ngoan chua'
    ];
    if (askSleepPhrases.some(p => text.includes(p)) || askSleepNoAccent.some(p => cleanNoAccent.includes(p))) {
      this.handleAskSleep(ctx);
      return true;
    }

    // E. Check Cleanliness & Bath Questions ("tắm chưa", "có bẩn không", "sạch không", "thơm không", etc.)
    const askCleanPhrases = [
      'tắm chưa', 'có bẩn không', 'có dơ không', 'bẩn không', 'dơ không',
      'sạch sẽ không', 'sạch chưa', 'có sạch không', 'thơm không', 'hôi không',
      'mùi gì', 'ở dơ', 'thơm tho không'
    ];
    const askCleanNoAccent = [
      'tam chua', 'co ban khong', 'co do khong', 'ban khong', 'do khong',
      'sach se khong', 'sach chua', 'co sach khong', 'thom khong', 'hoi khong',
      'mui gi', 'o do', 'thom tho khong'
    ];
    if (askCleanPhrases.some(p => text.includes(p)) || askCleanNoAccent.some(p => cleanNoAccent.includes(p))) {
      this.handleAskCleanliness(ctx);
      return true;
    }

    // F. Check Mood & Happiness Questions ("có vui không", "buồn không", "thích không", etc.)
    const askMoodPhrases = [
      'có vui không', 'vui không', 'vui chưa', 'buồn không', 'có buồn không',
      'thích không', 'thấy sao', 'thế nào', 'hạnh phúc không', 'sao buồn vậy'
    ];
    const askMoodNoAccent = [
      'co vui khong', 'vui khong', 'vui chua', 'buon khong', 'co buon khong',
      'thich khong', 'thay sao', 'the nao', 'hanh phuc khong', 'sao buon vay'
    ];
    if (askMoodPhrases.some(p => text.includes(p)) || askMoodNoAccent.some(p => cleanNoAccent.includes(p))) {
      this.handleAskMood(ctx);
      return true;
    }

    // G. Check Location Questions ("đang ở đâu", "đây là đâu", "phòng nào đây", etc.)
    const askLocPhrases = [
      'đang ở đâu', 'đây là đâu', 'đây là phòng nào', 'ở phòng nào', 'chỗ nào đây', 'đang ở phòng gì'
    ];
    const askLocNoAccent = [
      'dang o dau', 'day la dau', 'day la phong nao', 'o phong nao', 'cho nao day', 'dang o phong gi'
    ];
    if (askLocPhrases.some(p => text.includes(p)) || askLocNoAccent.some(p => cleanNoAccent.includes(p))) {
      this.handleAskLocation(ctx);
      return true;
    }

    // H. Check Gender & Character Info ("trai hay gái", "tom hay angela", etc.)
    const askGenderPhrases = ['trai hay gái', 'con trai hay con gái', 'mèo trai hay mèo gái', 'đực hay cái', 'là tom hay angela', 'tom hay angela'];
    const askGenderNoAccent = ['trai hay gai', 'con trai hay con gai', 'meo trai hay meo gai', 'duc hay cai', 'la tom hay angela', 'tom hay angela'];
    if (askGenderPhrases.some(p => text.includes(p)) || askGenderNoAccent.some(p => cleanNoAccent.includes(p))) {
      this.handleAskGender(ctx);
      return true;
    }

    // I. Check Age & Birthday ("bao nhiêu tuổi", "mấy tuổi")
    const askAgePhrases = ['bao nhiêu tuổi', 'mấy tuổi', 'bao tuổi', 'sinh nhật', 'tuổi gì'];
    const askAgeNoAccent = ['bao nhieu tuoi', 'may tuoi', 'bao tuoi', 'sinh nhat', 'tuoi gi'];
    if (askAgePhrases.some(p => text.includes(p)) || askAgeNoAccent.some(p => cleanNoAccent.includes(p))) {
      this.handleAskAge(ctx);
      return true;
    }

    // J. Check Love & Affection ("yêu bé không", "thương bé không", "thương mẹ không", etc.)
    const askLovePhrases = [
      'yêu bé không', 'thương bé không', 'có yêu không', 'có thương không',
      'yêu không', 'thương không', 'yêu em không', 'thích bé không',
      'yêu mẹ không', 'yêu bố không', 'yêu ba không', 'thương mẹ không'
    ];
    const askLoveNoAccent = [
      'yeu be khong', 'thuong be khong', 'co yeu khong', 'co thuong khong',
      'yeu khong', 'thuong khong', 'yeu em khong', 'thich be khong',
      'yeu me khong', 'yeu bo khong', 'yeu ba khong', 'thuong me khong'
    ];
    if (askLovePhrases.some(p => text.includes(p)) || askLoveNoAccent.some(p => cleanNoAccent.includes(p))) {
      this.handleAskLove(ctx);
      return true;
    }

    // K. Check Favorite Food & Preferences ("thích ăn gì", "món gì ngon")
    const askFoodPrefPhrases = ['thích ăn gì', 'thích món gì', 'ăn gì ngon', 'món yêu thích', 'thích uống gì'];
    const askFoodPrefNoAccent = ['thich an gi', 'thich mon gi', 'an gi ngon', 'mon yeu thich', 'thich uong gi'];
    if (askFoodPrefPhrases.some(p => text.includes(p)) || askFoodPrefNoAccent.some(p => cleanNoAccent.includes(p))) {
      this.handleAskFavoriteFood(ctx);
      return true;
    }

    // L. Check Capabilities ("biết làm gì", "làm được gì")
    const askCapPhrases = ['biết làm gì', 'làm được gì', 'làm trò gì', 'có tài gì', 'biết gì không'];
    const askCapNoAccent = ['biet lam gi', 'lam duoc gi', 'lam tro gi', 'co tai gi', 'biet gi khong'];
    if (askCapPhrases.some(p => text.includes(p)) || askCapNoAccent.some(p => cleanNoAccent.includes(p))) {
      this.handleAskCapabilities(ctx);
      return true;
    }

    // M. Positive Action Commands
    // 1. Dance
    if (text.includes('nhảy') || text.includes('múa') || text.includes('khiêu vũ') || text.includes('dance') || text.includes('lắc lư') ||
        cleanNoAccent.includes('nhay') || cleanNoAccent.includes('mua') || cleanNoAccent.includes('khieu vu') || cleanNoAccent.includes('lac lu')) {
      this.handleDance(ctx);
      return true;
    }

    // 2. Wave / Greetings
    if (text.includes('chào') || text.includes('vẫy tay') || text.includes('hello') || text.includes('hi') || text.includes('bye bye') || text.includes('tạm biệt') ||
        cleanNoAccent.includes('chao') || cleanNoAccent.includes('vay tay') || cleanNoAccent.includes('tam biet')) {
      this.handleWave(ctx);
      return true;
    }

    // 3. Laugh / Giggle
    if (text.includes('cười') || text.includes('hài hước') || text.includes('kể chuyện') || text.includes('chọc cười') ||
        cleanNoAccent.includes('cuoi') || cleanNoAccent.includes('hai huoc') || cleanNoAccent.includes('ke chuyen') || cleanNoAccent.includes('choc cuoi')) {
      this.handleLaugh(ctx);
      return true;
    }

    // 4. Sing (supports specific Vietnamese kids' songs!)
    const matchedSong = findSongByVoiceQuery(cleanNoAccent);
    if (matchedSong) {
      this.handleSing(ctx, matchedSong.id);
      return true;
    }
    if (text.includes('hát') || text.includes('ca hát') || text.includes('bài hát') || text.includes('hát bài') ||
        cleanNoAccent.includes('hat') || cleanNoAccent.includes('ca hat') || cleanNoAccent.includes('bai hat') || cleanNoAccent.includes('hat bai')) {
      this.handleSing(ctx);
      return true;
    }

    // 5. Spin / Dizzy
    if (text.includes('xoay') || text.includes('chóng mặt') || text.includes('ngã') || text.includes('lăn') || text.includes('té') ||
        cleanNoAccent.includes('xoay') || cleanNoAccent.includes('chong mat') || cleanNoAccent.includes('nga') || cleanNoAccent.includes('lan') || cleanNoAccent.includes('te')) {
      ctx.cat.startSpinDizzy(() => ctx.sounds.playMeow(0.5, 420));
      return true;
    }

    // 6. Shower command
    if (text.includes('đi tắm') || text.includes('tắm đi') || text.includes('xịt nước') ||
        cleanNoAccent.includes('di tam') || cleanNoAccent.includes('tam di') || cleanNoAccent.includes('xit nuoc')) {
      if (ctx.onTriggerShower) {
        ctx.onTriggerShower();
      } else {
        this.handleShowerPrompt(ctx);
      }
      return true;
    }

    // 6b. Toothbrushing command
    if (text.includes('đánh răng') || text.includes('chải răng') || text.includes('răng xinh') || text.includes('bàn chải') ||
        cleanNoAccent.includes('danh rang') || cleanNoAccent.includes('chai rang') || cleanNoAccent.includes('rang xinh') || cleanNoAccent.includes('ban chai')) {
      this.handleBrushTeeth(ctx);
      return true;
    }

    // 6c. Soap bath command
    if (text.includes('xà phòng') || text.includes('thoa xà phòng') || text.includes('tắm bọt') ||
        cleanNoAccent.includes('xa phong') || cleanNoAccent.includes('thoa xa phong') || cleanNoAccent.includes('tam bot')) {
      this.handleSoapBath(ctx);
      return true;
    }

    // 6d. Towel drying command
    if (text.includes('lau khô') || text.includes('khăn lau') || text.includes('lau người') ||
        cleanNoAccent.includes('lau kho') || cleanNoAccent.includes('khan lau') || cleanNoAccent.includes('lau nguoi')) {
      this.handleTowelDry(ctx);
      return true;
    }

    // 6e. Bed lamp toggle command
    if (text.includes('tắt đèn') || cleanNoAccent.includes('tat den')) {
      if (ctx.onToggleBedLamp) ctx.onToggleBedLamp();
      return true;
    }
    if (text.includes('bật đèn') || text.includes('mở đèn') || cleanNoAccent.includes('bat den') || cleanNoAccent.includes('mo den')) {
      if (ctx.onToggleBedLamp) ctx.onToggleBedLamp();
      return true;
    }

    // 7. Eat command
    if (text.includes('ăn đi') || text.includes('măm măm') || text.includes('uống sữa đi') || text.includes('ăn cơm') ||
        cleanNoAccent.includes('an di') || cleanNoAccent.includes('mam mam') || cleanNoAccent.includes('uong sua di') || cleanNoAccent.includes('an com')) {
      this.handleEatGoodHabit(ctx);
      return true;
    }

    // 8. Sleep command
    if (text.includes('ngủ đi') || text.includes('đi ngủ ngoan') || text.includes('nhắm mắt lại') ||
        cleanNoAccent.includes('ngu di') || cleanNoAccent.includes('di ngu ngoan') || cleanNoAccent.includes('nham mat lai')) {
      this.handleSleepGoodHabit(ctx);
      return true;
    }

    // N. Smart General Q&A (Simple Math, Animal Sounds, Colors, General Questions)
    const mathMatch = text.match(/(\d+)\s*(?:cộng|\+|va|và)\s*(\d+)/);
    if (mathMatch) {
      const a = parseInt(mathMatch[1], 10);
      const b = parseInt(mathMatch[2], 10);
      ctx.cat.triggerWavePawAnimation(2.5);
      ctx.sounds.playMeow(0.45, 620);
      ctx.particles.spawnHeart(new THREE.Vector3(0, 1.45, 0.2));
      this.speak(`Dạ ${a} cộng ${b} bằng ${a + b} nè bé ơi! Bé giỏi quá đi à!`, ctx.cat);
      return true;
    }

    if (text.includes('con chó') || cleanNoAccent.includes('con cho')) {
      ctx.sounds.playMeow(0.4, 540);
      this.speak('Bạn chó kêu gâu gâu gâu nè bé ơi! Còn mình là mèo con kêu meo meo!', ctx.cat);
      return true;
    }
    if (text.includes('con vịt') || cleanNoAccent.includes('con vit')) {
      ctx.sounds.playMeow(0.4, 580);
      this.speak('Bạn vịt kêu cạp cạp cạp, bơi dưới ao vui lắm nha bé!', ctx.cat);
      return true;
    }
    if (text.includes('con gà') || cleanNoAccent.includes('con ga')) {
      ctx.sounds.playMeow(0.4, 600);
      this.speak('Bạn gà trống gáy ò ó o mỗi sáng gọi bé thức dậy đó!', ctx.cat);
      return true;
    }
    if (text.includes('màu gì') || cleanNoAccent.includes('mau gi') || cleanNoAccent.includes('thich mau')) {
      ctx.cat.triggerWavePawAnimation(2.5);
      this.speak('Mình thích màu hồng phấn và màu xanh trời giống chiếc váy xinh của mình nè! Còn bé thích màu gì?', ctx.cat);
      return true;
    }

    if (text.includes('đố vui') || text.includes('chơi đố') || text.includes('hỏi đi') ||
        cleanNoAccent.includes('do vui') || cleanNoAccent.includes('choi do') || cleanNoAccent.includes('hoi di')) {
      ctx.cat.triggerWavePawAnimation(2.5);
      const riddles = [
        'Đố bé nha: Con gì kêu meo meo và thích ăn cá nè?',
        'Đố bé nè: Quả dâu tây có màu gì vậy bé ơi?',
        'Đố bé: Một bàn tay có mấy ngón tay xinh nè?',
        'Đố bé nha: Con vịt kêu thế nào vậy bé?'
      ];
      this.speak(riddles[Math.floor(Math.random() * riddles.length)], ctx.cat);
      return true;
    }

    // O. Check Calling Cat Name / Vocative ("Miu ơi", "Tom ơi", "Mèo ơi", "Miu", etc.)
    if (
      text.includes(nameLower) ||
      cleanNoAccent.includes(nameNoAccent) ||
      text.includes('mèo ơi') ||
      cleanNoAccent.includes('meo oi') ||
      text.includes('tom ơi') ||
      cleanNoAccent.includes('tom oi') ||
      text.includes('angela ơi') ||
      cleanNoAccent.includes('angela oi') ||
      text.includes('chú mèo') ||
      cleanNoAccent.includes('chu meo') ||
      text.includes('mèo con') ||
      cleanNoAccent.includes('meo con') ||
      text.endsWith('ơi') ||
      cleanNoAccent.endsWith('oi')
    ) {
      this.handleCallCatName(ctx);
      return true;
    }

    // P. Fallback for ANY Question ("hỏi thì trả lời, nói chơi thì nháy giọng")
    if (this.isLikelyQuestion(text, cleanNoAccent)) {
      ctx.cat.triggerWavePawAnimation(2.5);
      ctx.sounds.playMeow(0.42, 600);
      const smartReplies = [
        `Câu hỏi hay quá bé ơi! Theo ${ctx.catName}, mình cứ vui vẻ, ngoan ngoãn và ăn uống đầy đủ là tuyệt nhất đó!`,
        `Hi hi, ${ctx.catName} nghe bé hỏi rồi nè! Bé muốn cùng ${ctx.catName} hát, nhảy hay đi ăn trái cây nào?`,
        `Dạ đúng rồi đó bé yêu! Bé thông minh quá đi mất, ${ctx.catName} thả tim cho bé nè!`
      ];
      this.speak(smartReplies[Math.floor(Math.random() * smartReplies.length)], ctx.cat);
      return true;
    }

    // Not a question or command -> return false so VoiceMimicEngine mimics child's playful voice!
    return false;
  }

  public static isLikelyQuestion(text: string, cleanNoAccent?: string): boolean {
    const clean = cleanNoAccent || removeVietnameseAccents(text);
    if (text.includes('?')) return true;
    const qWords = [
      'la gi', 'cai gi', 'the nao', 'nhu the nao', 'tai sao', 'vi sao',
      'bao nhieu', 'may gio', 'o dau', 'la ai', 'co khong', 'duoc khong',
      'phai khong', 'biet khong', 'sao vay', 'gi vay', 'chi vay', 'a nha'
    ];
    return qWords.some((q) => clean.includes(q));
  }
}
