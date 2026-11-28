import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Play } from 'lucide-react';
import { CatCharacter, CatGender, CatOutfit } from './graphics/CatCharacter';
import { RoomEnvironments } from './graphics/RoomEnvironments';
import { ParticleSystem } from './graphics/ParticleSystem';
import { FoodItems, FoodType } from './graphics/FoodItems';
import { TouchController } from './gestures/TouchController';
import { audioManager } from './audio/AudioContextManager';
import { CatVoiceSpeech } from './audio/CatVoiceSpeech';
import { ToddlerDialogueManager, DialogueContext } from './interaction/ToddlerDialogueManager';
import { speechRecManager } from './audio/SpeechRecognitionManager';
import { soundSynth } from './audio/SoundSynthesizer';
import { voiceMimic } from './audio/VoiceMimicEngine';
import { nativeIosAudio } from './audio/NativeIosAudio';
import { StorageManager, NeedBarsData } from './state/StorageManager';
import { OverlayUI } from './ui/OverlayUI';
import { ParentalGateModal } from './ui/ParentalGateModal';
import { LearningModal } from './ui/LearningModal';

export type RoomType = 'living' | 'kitchen' | 'bathroom' | 'bedroom';

export default function App() {
  const mountRef = useRef<HTMLDivElement>(null);

  // Core Game State
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeRoom, setActiveRoom] = useState<RoomType>('living');
  const [gender, setGender] = useState<CatGender>(StorageManager.getCatGender());
  const [catName, setCatName] = useState<string>(StorageManager.getCatName());
  const [furColorIndex, setFurColorIndex] = useState<number>(StorageManager.getFurColor());
  const [needBars, setNeedBars] = useState<NeedBarsData>(StorageManager.getNeedBars());
  // Testing mode: keep menus unlocked on startup (no auto HARD_SLEEP lock during dev testing)
  const [isHardSleep, setIsHardSleep] = useState<boolean>(false);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(StorageManager.getScreenTimeRemaining());
  const [isBedLampOn, setIsBedLampOn] = useState<boolean>(true);
  const [isParentalGateOpen, setIsParentalGateOpen] = useState<boolean>(false);
  const [isLearningOpen, setIsLearningOpen] = useState<boolean>(false);
  const [activeBathTool, setActiveBathTool] = useState<'shower' | 'soap' | 'towel' | 'toothbrush' | null>(null);
  const [outfit, setOutfit] = useState<CatOutfit>(StorageManager.getOutfit());
  const [hasHat, setHasHat] = useState<boolean>(StorageManager.getHasHat());
  const [hasGlasses, setHasGlasses] = useState<boolean>(StorageManager.getHasGlasses());
  // On iOS, start with Mic OFF so audio routes to loud external speaker; user can tap Mic to mimic
  const [isMicActive, setIsMicActive] = useState<boolean>(false);

  // References to 3D and Controller objects
  const catRef = useRef<CatCharacter | null>(null);
  const roomsRef = useRef<RoomEnvironments | null>(null);
  const particlesRef = useRef<ParticleSystem | null>(null);
  const foodItemsRef = useRef<FoodItems | null>(null);
  const touchControllerRef = useRef<TouchController | null>(null);

  // Live state refs to prevent stale closures in speech recognition callbacks
  const catNameRef = useRef(catName);
  catNameRef.current = catName;
  const genderRef = useRef(gender);
  genderRef.current = gender;
  const needBarsRef = useRef(needBars);
  needBarsRef.current = needBars;
  const activeRoomRef = useRef(activeRoom);
  activeRoomRef.current = activeRoom;

  // Stable callback refs for WebGL touch controller
  const handleTriggerShowerRef = useRef<() => void>();
  const handleTriggerToiletRef = useRef<() => void>();
  const handleTriggerSoapRef = useRef<() => void>();
  const handleTriggerTowelRef = useRef<() => void>();
  const handleTriggerToothbrushRef = useRef<() => void>();
  const handleToggleBedLampRef = useRef<() => void>();

  // 1. Restore Keychain Backup (if reinstalled after 7-day expiry) + Initialize Three.js Scene
  useEffect(() => {
    StorageManager.restoreFromNativeKeychainIfNeeded().then((restored) => {
      if (restored) {
        setCatName(StorageManager.getCatName());
        setGender(StorageManager.getCatGender());
        setFurColorIndex(StorageManager.getFurColor());
        setOutfit(StorageManager.getOutfit());
        setHasHat(StorageManager.getHasHat());
        setHasGlasses(StorageManager.getHasGlasses());
      }
    });

    const container = mountRef.current;
    if (!container) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffd1dc);
    // Soft atmospheric haze for depth
    scene.fog = new THREE.Fog(0xffd1dc, 12, 32);

    // Responsive Camera Framing (tuned for iPhone 12 Pro / 12 Pro Max portrait, iPad, and Desktop)
    const applyResponsiveCamera = (cam: THREE.PerspectiveCamera, w: number, h: number) => {
      const aspect = Math.max(0.35, w / Math.max(1, h));
      cam.aspect = aspect;
      if (aspect < 0.75) {
        // Portrait phones (iPhone 12 Pro: 390x844, 12 Pro Max: 428x926 -> aspect ~0.462)
        cam.fov = 48;
        cam.position.set(0, 1.0, THREE.MathUtils.clamp(2.55 / aspect, 4.6, 6.2));
        cam.lookAt(0, 0.78, 0);
      } else {
        // Tablet & Desktop
        cam.fov = 45;
        cam.position.set(0, 0.95, 4.3);
        cam.lookAt(0, 0.85, 0);
      }
      cam.updateProjectionMatrix();
    };

    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    applyResponsiveCamera(camera, window.innerWidth, window.innerHeight);

    // ===== HIGH-QUALITY RENDERER =====
    // On desktop: use native pixel ratio for maximum sharpness; on mobile cap at 2
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      precision: 'highp'
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    // Desktop gets full native resolution; mobile capped at 2 for performance
    const isMobile = /iPhone|iPad|Android/i.test(navigator.userAgent);
    renderer.setPixelRatio(isMobile ? Math.min(window.devicePixelRatio, 2) : window.devicePixelRatio);

    // High-quality shadow maps
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Tone mapping for a warm, filmic, Pixar-like look
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    // Physical correct lighting (Three.js r160+)
    (renderer as any).useLegacyLights = false;

    container.appendChild(renderer.domElement);

    // ===== ENVIRONMENT MAP for realistic reflections on eyes, gold tag, collar =====
    try {
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      pmremGenerator.compileEquirectangularShader();
      const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTexture;
      pmremGenerator.dispose();
    } catch (err) {
      console.warn('RoomEnvironment skipped:', err);
    }

    // ===== PROFESSIONAL 3-POINT LIGHTING RIG =====
    // 1. Warm ambient sky light (soft fill from above)
    const ambientLight = new THREE.AmbientLight(0xfff5e4, 0.65);
    scene.add(ambientLight);

    // 2. Key light — warm golden "sun" from upper-left-front
    const dirLight = new THREE.DirectionalLight(0xfff8e7, 1.1);
    dirLight.position.set(3, 7, 4);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 60;
    dirLight.shadow.camera.left = -6;
    dirLight.shadow.camera.right = 6;
    dirLight.shadow.camera.top = 6;
    dirLight.shadow.camera.bottom = -6;
    dirLight.shadow.bias = -0.0005;
    dirLight.shadow.normalBias = 0.02;
    scene.add(dirLight);

    // 3. Cool fill light from the right to soften harsh shadows
    const fillLight = new THREE.DirectionalLight(0xd0eeff, 0.38);
    fillLight.position.set(-4, 3, 2);
    scene.add(fillLight);

    // 4. Warm bounce light from below (like light bouncing off a colourful carpet)
    const bounceLight = new THREE.DirectionalLight(0xffccaa, 0.22);
    bounceLight.position.set(0, -2, 3);
    scene.add(bounceLight);

    // 5. Subtle rim/back light for subject separation
    const rimLight = new THREE.DirectionalLight(0xaaddff, 0.28);
    rimLight.position.set(0, 4, -5);
    scene.add(rimLight);

    // Subsystems
    const cat = new CatCharacter(catName, furColorIndex, gender);
    cat.setOutfit(outfit);
    cat.setHat(hasHat);
    cat.setGlasses(hasGlasses);
    catRef.current = cat;
    scene.add(cat.group);

    const rooms = new RoomEnvironments();
    roomsRef.current = rooms;
    scene.add(rooms.group);

    const particles = new ParticleSystem();
    particlesRef.current = particles;
    scene.add(particles.group);

    const foodItems = new FoodItems();
    foodItems.group.visible = false; // Only visible in kitchen
    foodItemsRef.current = foodItems;
    scene.add(foodItems.group);

    // Touch Controller
    const touchCtrl = new TouchController(camera, cat, particles, foodItems, soundSynth);
    touchCtrl.setCatName(catName);
    touchCtrl.setHungerGetter(() => needBarsRef.current.hunger);
    touchCtrl.setRooms(rooms);
    touchCtrl.setBathToolChangeCallback((tool) => setActiveBathTool(tool));
    scene.add(touchCtrl.draggedContainer);
    touchCtrl.setBathroomCallbacks(
      () => handleTriggerShowerRef.current?.(),
      () => handleTriggerSoapRef.current?.(),
      () => handleTriggerTowelRef.current?.(),
      () => handleTriggerToothbrushRef.current?.()
    );
    touchCtrl.setLampToggleCallback(() => handleToggleBedLampRef.current?.());
    touchControllerRef.current = touchCtrl;

    touchCtrl.setCallbacks(
      (_foodType: FoodType) => {
        // Refill hunger & fun when fed
        setNeedBars((prev) => {
          const updated = {
            ...prev,
            hunger: Math.min(100, prev.hunger + 25),
            fun: Math.min(100, prev.fun + 10)
          };
          StorageManager.setNeedBars(updated);
          return updated;
        });
      },
      () => {},
      () => {
        if (catRef.current) {
          CatVoiceSpeech.speakCatName(catName, catRef.current);
        }
      }
    );

    // Touch Event Listeners on Canvas (with iOS Toddler Locks)
    const canvas = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => touchCtrl.onPointerDown(e, canvas);
    const onPointerMove = (e: PointerEvent) => touchCtrl.onPointerMove(e, canvas);
    const onPointerUp = () => touchCtrl.onPointerUp();

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);

    // WebGL Context Loss Prevention
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      console.warn('WebGL context lost, pausing rendering...');
    };
    canvas.addEventListener('webglcontextlost', handleContextLost, false);

    // Render Animation Loop (Rock-solid 60 FPS)
    let animId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      cat.update(delta, elapsed);
      rooms.update(delta);
      particles.update(delta);
      foodItems.update(delta);

      renderer.render(scene, camera);
    };

    animate();

    // Viewport Resize & Orientation Handler (supports iPhone 12 Pro / Pro Max, iPad, Desktop)
    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      applyResponsiveCamera(camera, w, h);
      renderer.setSize(w, h);
      renderer.setPixelRatio(isMobile ? Math.min(window.devicePixelRatio, 2) : window.devicePixelRatio);
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('webglcontextlost', handleContextLost);

      if (container.contains(canvas)) {
        container.removeChild(canvas);
      }
      scene.remove(touchCtrl.draggedContainer);
      cat.dispose();
      rooms.dispose();
      particles.dispose();
      foodItems.dispose();
      renderer.dispose();
    };
  }, []);

  // 2. Start Game & Unlock iOS Audio
  const handleStartGame = async () => {
    audioManager.init();
    setIsPlaying(true);
    soundSynth.playMeow(0.6, 500);

    // Check parent greeting voice
    const voiceBlob = await StorageManager.getParentGreeting();
    if (voiceBlob) {
      try {
        const ctx = audioManager.getContext();
        const arrayBuffer = await voiceBlob.arrayBuffer();
        const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.playbackRate.value = 1.45;
        source.connect(audioManager.getMasterGain());
        source.start();
      } catch (err) {
        console.warn('Parent voice playback error:', err);
      }
    }

    // Warm up Web Speech voices on iOS Safari inside user gesture
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      try {
        const unlockUtterance = new SpeechSynthesisUtterance(`Chào ${StorageManager.getChildName()}!`);
        unlockUtterance.lang = 'vi-VN';
        unlockUtterance.pitch = 1.65;
        unlockUtterance.rate = 1.0;
        unlockUtterance.volume = 0.9;
        window.speechSynthesis.speak(unlockUtterance);
      } catch {
        // Ignore
      }
    }

    if (nativeIosAudio.isNativeIos()) {
      // Native iOS Capacitor uses AVAudioEngine + AVAudioSession (.playAndRecord + .defaultToSpeaker):
      // always-on mic + loudspeaker simultaneously without needing a manual Mic toggle!
      await startVoiceSession();
    } else {
      // On desktop/Android start Mic automatically; on iOS Safari web keep Mic off until tapped
      const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
      if (!isIOS) {
        await startVoiceSession();
      }
    }
  };

  const startVoiceSession = async () => {
    if (nativeIosAudio.isNativeIos()) {
      const ok = await nativeIosAudio.startVoiceSession({
        onStateChange: (state) => {
          if (!catRef.current) return;
          if (state === 'LISTENING') {
            catRef.current.setListening(true);
          } else if (state === 'IDLE') {
            catRef.current.setListening(false);
            catRef.current.setMouthOpen(0);
          }
        },
        onLipSync: (amp) => {
          catRef.current?.setMouthOpen(amp);
        },
        onUtteranceReady: (id, transcript) => {
          if (catRef.current?.getIsSleeping()) {
            nativeIosAudio.discardMimicBuffer(id);
            return;
          }
          if (transcript && catRef.current && particlesRef.current) {
            const ctx: DialogueContext = {
              cat: catRef.current,
              catName: catNameRef.current,
              gender: genderRef.current,
              needBars: needBarsRef.current,
              activeRoom: activeRoomRef.current,
              sounds: soundSynth,
              particles: particlesRef.current,
            };
            const handled = ToddlerDialogueManager.processVoiceCommand(transcript, ctx);
            if (handled) {
              nativeIosAudio.discardMimicBuffer(id);
              return;
            }
          }
          nativeIosAudio.playMimicBuffer(id);
        },
      });
      setIsMicActive(ok);
      return;
    }
    // Start Continuous Speech Recognition for Toddler Voice Commands (Vietnamese)
    speechRecManager.start((transcript) => {
      if (!catRef.current || !particlesRef.current) return;
      if (catRef.current.getIsSleeping()) return; // Silent when sleeping
      const ctx: DialogueContext = {
        cat: catRef.current,
        catName: catNameRef.current,
        gender: genderRef.current,
        needBars: needBarsRef.current,
        activeRoom: activeRoomRef.current,
        sounds: soundSynth,
        particles: particlesRef.current
      };
      const handled = ToddlerDialogueManager.processVoiceCommand(transcript, ctx);
      if (handled) {
        voiceMimic.cancelCurrentRecording();
      }
    });

    // Smart Arbitrator: if child asked a question/command, answer instead of mimicking
    voiceMimic.setBeforeMimicCheck(async () => {
      if (catRef.current?.getIsSleeping()) return true; // Do not mimic when sleeping
      let recent = speechRecManager.getRecentTranscript(3500);
      if (!recent.text && !recent.alreadyHandled) {
        // Give SpeechRecognition a brief 360ms grace window to finalize
        await new Promise((r) => setTimeout(r, 360));
        recent = speechRecManager.getRecentTranscript(3500);
      }
      if (recent.alreadyHandled) {
        speechRecManager.clearRecentTranscript();
        return true;
      }
      if (recent.text && catRef.current && particlesRef.current) {
        const ctx: DialogueContext = {
          cat: catRef.current,
          catName: catNameRef.current,
          gender: genderRef.current,
          needBars: needBarsRef.current,
          activeRoom: activeRoomRef.current,
          sounds: soundSynth,
          particles: particlesRef.current
        };
        const handled = ToddlerDialogueManager.processVoiceCommand(recent.text, ctx);
        speechRecManager.clearRecentTranscript();
        if (handled) return true;
      }
      return false;
    });

    // Start Microphone VAD for continuous mimicking with ear-cupping animation
    const ok = await voiceMimic.startMicrophone(
      (mimicState) => {
        if (!catRef.current) return;
        if (mimicState === 'LISTENING') {
          catRef.current.setListening(true);
        } else if (mimicState === 'IDLE') {
          catRef.current.setListening(false);
          catRef.current.setMouthOpen(0);
        }
      },
      (lipSyncAmp) => {
        if (catRef.current) {
          catRef.current.setMouthOpen(lipSyncAmp);
        }
      }
    );
    setIsMicActive(ok);

    // Re-resume AudioContext after getUserMedia on iOS Safari
    await audioManager.ensureRunning();
  };

  const handleToggleMic = async () => {
    if (isMicActive) {
      voiceMimic.stop();
      speechRecManager.stop();
      setIsMicActive(false);
      catRef.current?.setListening(false);
      await audioManager.ensureRunning();
    } else {
      await startVoiceSession();
    }
  };

  // 3. Screen Time Countdown (HARD_SLEEP auto-lock paused in testing mode so menus stay visible)
  useEffect(() => {
    StorageManager.setHardSleep(false);
    if (!isPlaying) return;

    const limit = StorageManager.getScreenTimeLimit();
    if (limit === 0) return; // Screen time turned off

    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          return limit * 60; // Reset cleanly in testing mode instead of locking menus
        }
        const updated = prev - 1;
        StorageManager.setScreenTimeRemaining(updated);
        return updated;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isPlaying]);

  const _triggerHardSleep = useCallback(() => {
    setIsHardSleep(true);
    StorageManager.setHardSleep(true);
    setActiveRoom('bedroom');
    if (roomsRef.current) {
      roomsRef.current.switchRoom('bedroom');
      roomsRef.current.setLampOn(false);
      roomsRef.current.setBlanketCovered(true);
    }
    if (catRef.current) {
      catRef.current.setSleeping(true);
    }
    soundSynth.playSnore();
  }, []);
  void _triggerHardSleep;

  // 4. Tamagotchi Need Bars Decay & Auto Balance Loop
  useEffect(() => {
    if (!isPlaying || isHardSleep) return;

    const needInterval = setInterval(() => {
      setNeedBars((prev) => {
        const updated: NeedBarsData = {
          fun: Math.max(10, prev.fun - 1.2),
          hunger: Math.max(10, prev.hunger - 1.5),
          cleanliness: Math.max(10, prev.cleanliness - 1.0),
          energy: !isBedLampOn && activeRoom === 'bedroom'
            ? Math.min(100, prev.energy + 8.0) // Sleeping in bed restores energy!
            : Math.max(10, prev.energy - 0.8),
          lastUpdated: Date.now()
        };
        StorageManager.setNeedBars(updated);
        if (catRef.current) {
          catRef.current.setCleanlinessLevel(updated.cleanliness);
          if (updated.cleanliness < 45) {
            catRef.current.setMood('sad_dirty');
          } else if (updated.energy < 30 || (!isBedLampOn && activeRoom === 'bedroom')) {
            catRef.current.setMood('sleepy');
          } else if (updated.hunger < 40) {
            catRef.current.setMood('hungry');
          } else {
            catRef.current.setMood('happy');
          }
        }
        return updated;
      });
    }, 10000); // Check every 10 seconds

    return () => clearInterval(needInterval);
  }, [isPlaying, isHardSleep, activeRoom, isBedLampOn]);

  // 5. Room Navigation Handling
  const handleSelectRoom = (room: RoomType) => {
    if (isHardSleep) return;

    // (Testing mode: free room navigation and free feeding enabled without hunger lock)
    setActiveRoom(room);

    soundSynth.playMeow(0.3, 560);

    if (roomsRef.current) {
      roomsRef.current.switchRoom(room);
    }
    if (touchControllerRef.current) {
      touchControllerRef.current.setActiveRoom(room);
    }

    // Hide or show food items according to room
    if (foodItemsRef.current) {
      foodItemsRef.current.group.visible = room === 'kitchen';
    }

    // Set stance according to room context (Sitting on chair in Kitchen, Lying on bed in Bedroom, Standing in Living/Bathroom)
    if (catRef.current) {
      if (room === 'kitchen') {
        catRef.current.setStance('sitting_chair');
      } else if (room === 'bedroom') {
        if (!isBedLampOn) {
          catRef.current.setStance('lying_bed');
          catRef.current.setSleeping(true);
          catRef.current.setMood('sleepy');
          roomsRef.current?.setBlanketCovered(true);
        } else {
          catRef.current.setStance('sitting_bed');
          catRef.current.setSleeping(false);
          catRef.current.setMood('happy');
          roomsRef.current?.setBlanketCovered(false);
          catRef.current.triggerStretchAndYawn(2.2);
          soundSynth.playWakeUp();
        }
      } else {
        catRef.current.setStance('standing');
        catRef.current.setSleeping(false);
        roomsRef.current?.setBlanketCovered(false);
      }
    }

    if (room !== 'bathroom') {
      setActiveBathTool(null);
      touchControllerRef.current?.setActiveBathTool(null);
    }
  };

  const handleSelectBathTool = (tool: 'shower' | 'soap' | 'towel' | 'toothbrush') => {
    const next = activeBathTool === tool ? null : tool;
    setActiveBathTool(next);
    touchControllerRef.current?.setActiveBathTool(next);
    soundSynth.playMeow(0.25, 580);
  };

  // Character Gender Switcher (Tom vs Angela)
  const handleToggleGender = () => {
    const nextGender: CatGender = gender === 'boy' ? 'girl' : 'boy';
    setGender(nextGender);
    StorageManager.setCatGender(nextGender);

    if (catRef.current) {
      catRef.current.setCharacterGender(nextGender);
      soundSynth.playMeow(0.5, nextGender === 'girl' ? 620 : 480);
      if (particlesRef.current) {
        const catPos = new THREE.Vector3(0, 0.8, 0);
        particlesRef.current.spawnStarBurst(catPos, 20);
      }
    }
  };

  // 6. Bathroom Actions (Shower, Soap, Towel, Toothbrush & Toilet)
  const handleTriggerShower = () => {
    soundSynth.playShowerWater(2.5);
    if (particlesRef.current) {
      const showerHeadPos = new THREE.Vector3(0, 3.5, 0);
      for (let i = 0; i < 5; i++) {
        setTimeout(() => {
          particlesRef.current?.spawnWaterShower(showerHeadPos, 8);
        }, i * 400);
      }
    }
    if (catRef.current) {
      catRef.current.setCleanlinessLevel(100);
      catRef.current.setMood('happy');
      catRef.current.triggerTummyRub(1.8);
      soundSynth.playMeow(0.4, 520);
      ToddlerDialogueManager.speak('Aaaa nước tắm mát lành sảng khoái quá bé ơi! Sạch bong bụi bẩn rồi nè!', catRef.current);
    }
    setNeedBars((prev) => {
      const updated = { ...prev, cleanliness: 100 };
      StorageManager.setNeedBars(updated);
      return updated;
    });
  };

  const handleTriggerSoap = () => {
    if (!catRef.current || !particlesRef.current) return;
    const ctx: DialogueContext = {
      cat: catRef.current,
      catName: catNameRef.current,
      gender: genderRef.current,
      activeRoom: activeRoomRef.current,
      needBars: needBarsRef.current,
      particles: particlesRef.current,
      sounds: soundSynth
    };
    ToddlerDialogueManager.handleSoapBath(ctx);
  };

  const handleTriggerTowel = () => {
    if (!catRef.current || !particlesRef.current) return;
    const ctx: DialogueContext = {
      cat: catRef.current,
      catName: catNameRef.current,
      gender: genderRef.current,
      activeRoom: activeRoomRef.current,
      needBars: needBarsRef.current,
      particles: particlesRef.current,
      sounds: soundSynth
    };
    ToddlerDialogueManager.handleTowelDry(ctx);
    if (catRef.current) {
      catRef.current.setMood('happy');
    }
    soundSynth.playHappyCheer();
    setNeedBars((prev) => {
      const updated = { ...prev, cleanliness: 100 };
      StorageManager.setNeedBars(updated);
      return updated;
    });
  };

  const handleTriggerToothbrush = () => {
    if (!catRef.current || !particlesRef.current) return;
    const ctx: DialogueContext = {
      cat: catRef.current,
      catName: catNameRef.current,
      gender: genderRef.current,
      activeRoom: activeRoomRef.current,
      needBars: needBarsRef.current,
      particles: particlesRef.current,
      sounds: soundSynth
    };
    ToddlerDialogueManager.handleBrushTeeth(ctx);
    setNeedBars((prev) => {
      const updated = { ...prev, cleanliness: 100, fun: Math.min(100, prev.fun + 10) };
      StorageManager.setNeedBars(updated);
      return updated;
    });
  };

  const handleTriggerToilet = () => {
    if (!roomsRef.current || !catRef.current) return;
    // Step 1: Cat waddles on two feet over to the toilet cabin on right!
    catRef.current.startWalkTo(1.7, () => {
      if (roomsRef.current) roomsRef.current.setToiletDoorOpen(true);
      soundSynth.playMeow(0.4, 520);

      setTimeout(() => {
        // Cat enters cabin and door shuts
        if (catRef.current) catRef.current.group.visible = false;
        if (roomsRef.current) roomsRef.current.setToiletDoorOpen(false);
        soundSynth.playGiggle();
      }, 700);

      setTimeout(() => {
        soundSynth.playToiletRoutine();
      }, 1900);

      setTimeout(() => {
        // Step 2: Door opens, cat steps back out and waddles happily back to center
        if (roomsRef.current) roomsRef.current.setToiletDoorOpen(true);
        if (catRef.current) {
          catRef.current.group.visible = true;
          catRef.current.startWalkTo(0, () => {
            if (roomsRef.current) roomsRef.current.setToiletDoorOpen(false);
          });
        }
        soundSynth.playMeow(0.4, 600);
        setNeedBars((prev) => {
          const updated = { ...prev, cleanliness: 100, fun: Math.min(100, prev.fun + 15) };
          StorageManager.setNeedBars(updated);
          return updated;
        });
      }, 3500);
    });
  };

  const handleScrollFoodPrev = () => {
    foodItemsRef.current?.scrollPrev();
  };

  const handleScrollFoodNext = () => {
    foodItemsRef.current?.scrollNext();
  };

  // 7. Bedroom Lamp Toggle
  const handleToggleBedLamp = () => {
    const nextState = !isBedLampOn;
    setIsBedLampOn(nextState);
    soundSynth.playLampSwitch();

    if (roomsRef.current) {
      roomsRef.current.setLampOn(nextState);
      roomsRef.current.setBlanketCovered(!nextState);
    }
    if (catRef.current) {
      catRef.current.setSleeping(!nextState);
      // Disable voice answering & mimicking when sleeping; re-enable when awake
      voiceMimic.setEnabled(nextState);
      speechRecManager.setMuted(!nextState);
      if (nextState) {
        // "khi mở đèn thì mèo ngồi dậy vươn vai"
        catRef.current.setStance('sitting_bed');
        catRef.current.setMood('happy');
        catRef.current.triggerStretchAndYawn(3.0);
        soundSynth.playWakeUp();
        const childName = StorageManager.getChildName();
        ToddlerDialogueManager.speak(
          `Oa... Chào buổi sáng ${childName}! Em ${catNameRef.current} ngủ dậy rồi nè, sảng khoái ghê luôn, mình cùng chơi tiếp nha ${childName}!`,
          catRef.current
        );
      } else {
        // "khi tắt đèn nằm xuống nhắm mắt ngủ"
        catRef.current.setStance('lying_bed');
        catRef.current.setMood('sleepy');
        soundSynth.playGoToSleep();
        const childName = StorageManager.getChildName();
        ToddlerDialogueManager.speak(
          `Dạ ${childName} tắt đèn rồi, em chúc ${childName} ngủ thật ngon nha! Khò... khò... purr...`,
          catRef.current
        );
      }
    }
  };

  // Sync voice mimic & speech recognition mute with sleeping state across room switches
  useEffect(() => {
    const sleeping = (activeRoom === 'bedroom' && !isBedLampOn) || isHardSleep;
    voiceMimic.setEnabled(!sleeping);
    speechRecManager.setMuted(sleeping);
  }, [activeRoom, isBedLampOn, isHardSleep]);

  // Update stable callback refs on each render
  handleTriggerShowerRef.current = handleTriggerShower;
  handleTriggerToiletRef.current = handleTriggerToilet;
  handleTriggerSoapRef.current = handleTriggerSoap;
  handleTriggerTowelRef.current = handleTriggerTowel;
  handleTriggerToothbrushRef.current = handleTriggerToothbrush;
  handleToggleBedLampRef.current = handleToggleBedLamp;

  const handleChangeCatName = (newName: string) => {
    setCatName(newName);
    StorageManager.setCatName(newName);
    if (catRef.current) {
      catRef.current.updateCollarName(newName);
      CatVoiceSpeech.speakCatName(newName, catRef.current);
      if (particlesRef.current) {
        particlesRef.current.spawnStarBurst(new THREE.Vector3(0, 0.8, 0), 22);
      }
    }
    if (touchControllerRef.current) {
      touchControllerRef.current.setCatName(newName);
    }
  };

  // Helper to construct fresh dialogue context
  const getDialogueContext = useCallback((): DialogueContext | null => {
    if (!catRef.current || !particlesRef.current) return null;
    return {
      cat: catRef.current,
      catName,
      gender,
      needBars,
      activeRoom,
      sounds: soundSynth,
      particles: particlesRef.current
    };
  }, [catName, gender, needBars, activeRoom]);

  // Toddler Dialogue & Pedagogical Action Handlers
  const handleCallCatName = () => {
    const ctx = getDialogueContext();
    if (ctx) ToddlerDialogueManager.handleCallCatName(ctx);
  };

  const handleTriggerDance = () => {
    const ctx = getDialogueContext();
    if (ctx) ToddlerDialogueManager.handleDance(ctx);
  };

  const handleTriggerWave = () => {
    const ctx = getDialogueContext();
    if (ctx) ToddlerDialogueManager.handleWave(ctx);
  };

  const handleTriggerLaugh = () => {
    const ctx = getDialogueContext();
    if (ctx) ToddlerDialogueManager.handleLaugh(ctx);
  };

  const handleTriggerSing = () => {
    const ctx = getDialogueContext();
    if (ctx) ToddlerDialogueManager.handleSing(ctx);
  };

  const handleTriggerEatHabit = () => {
    const ctx = getDialogueContext();
    if (ctx) ToddlerDialogueManager.handleEatGoodHabit(ctx);
  };

  const handleTriggerSleepHabit = () => {
    const ctx = getDialogueContext();
    if (ctx) ToddlerDialogueManager.handleSleepGoodHabit(ctx);
  };

  const handleTriggerInappropriateTest = () => {
    const ctx = getDialogueContext();
    if (ctx) {
      const types: ('violence' | 'swear' | 'messy' | 'sleep_late')[] = ['violence', 'swear', 'messy', 'sleep_late'];
      const chosen = types[Math.floor(Math.random() * types.length)];
      ToddlerDialogueManager.handleInappropriateRefusal(ctx, chosen);
    }
  };

  // 8. Fur Color Picker Handler
  const handleSelectFurColor = (index: number) => {
    setFurColorIndex(index);
    StorageManager.setFurColor(index);
    if (catRef.current) {
      catRef.current.setFurColor(index);
      soundSynth.playMeow(0.45, 540);
      if (particlesRef.current) {
        const catPos = new THREE.Vector3(0, 0.8, 0);
        particlesRef.current.spawnStarBurst(catPos, 22);
      }
    }
  };

  // 9. Parental Gate Overrides
  const handleWakeUpAndReset = () => {
    setIsHardSleep(false);
    StorageManager.setHardSleep(false);
    const limit = StorageManager.getScreenTimeLimit();
    const newSeconds = limit * 60;
    setRemainingSeconds(newSeconds);
    StorageManager.setScreenTimeRemaining(newSeconds);

    if (roomsRef.current) {
      roomsRef.current.setBlanketCovered(false);
      roomsRef.current.setLampOn(true);
    }
    if (catRef.current) {
      catRef.current.setSleeping(false);
    }
    setIsBedLampOn(true);
    soundSynth.playMeow(0.6, 520);
    setIsParentalGateOpen(false);
  };

  const handleAddPlayTime = (minutes: number) => {
    setIsHardSleep(false);
    StorageManager.setHardSleep(false);
    const newSeconds = remainingSeconds + minutes * 60;
    setRemainingSeconds(newSeconds);
    StorageManager.setScreenTimeRemaining(newSeconds);

    if (roomsRef.current) {
      roomsRef.current.setBlanketCovered(false);
      roomsRef.current.setLampOn(true);
    }
    if (catRef.current) {
      catRef.current.setSleeping(false);
    }
    setIsBedLampOn(true);
    soundSynth.playMeow(0.6, 520);
    setIsParentalGateOpen(false);
  };

  return (
    <>
      {/* 3D WebGL Canvas Layer */}
      <div className="webgl-canvas-container" ref={mountRef} />

      {/* Start / Audio Unlock Splash Screen */}
      {!isPlaying && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(255, 209, 220, 0.92)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            gap: 16
          }}
        >
          <button
            className="toddler-btn interactive"
            onClick={handleStartGame}
            style={{
              width: 150,
              height: 150,
              backgroundColor: '#FF6B81',
              color: '#FFFFFF'
            }}
            aria-label="Chơi cùng mèo Bổng Ngô"
          >
            <Play size={80} fill="#FFFFFF" style={{ marginLeft: 8 }} />
          </button>
        </div>
      )}

      {/* Zero-Text Toddler UI Overlay */}
      {isPlaying && (
        <OverlayUI
          activeRoom={activeRoom}
          gender={gender}
          catName={catName}
          onToggleGender={handleToggleGender}
          onSelectRoom={handleSelectRoom}
          onOpenParentalGate={() => setIsParentalGateOpen(true)}
          onSelectFurColor={handleSelectFurColor}
          onChangeCatName={handleChangeCatName}
          onTriggerDance={handleTriggerDance}
          onTriggerWave={handleTriggerWave}
          onTriggerLaugh={handleTriggerLaugh}
          onTriggerSing={handleTriggerSing}
          onTriggerEatHabit={handleTriggerEatHabit}
          onTriggerSleepHabit={handleTriggerSleepHabit}
          onTriggerInappropriateTest={handleTriggerInappropriateTest}
          onCallCatName={handleCallCatName}
          currentFurIndex={furColorIndex}
          needBars={needBars}
          isHardSleep={isHardSleep}
          isBedLampOn={isBedLampOn}
          onToggleBedLamp={handleToggleBedLamp}
          onTriggerShower={handleTriggerShower}
          onTriggerSoap={handleTriggerSoap}
          onTriggerTowel={handleTriggerTowel}
          onTriggerToothbrush={handleTriggerToothbrush}
          onTriggerToilet={handleTriggerToilet}
          onScrollFoodPrev={handleScrollFoodPrev}
          onScrollFoodNext={handleScrollFoodNext}
          activeBathTool={activeBathTool}
          onSelectBathTool={handleSelectBathTool}
          currentOutfit={outfit}
          hasHat={hasHat}
          hasGlasses={hasGlasses}
          onSelectOutfit={(nextOutfit) => {
            setOutfit(nextOutfit);
            StorageManager.setOutfit(nextOutfit);
            catRef.current?.setOutfit(nextOutfit);
          }}
          onToggleHat={() => {
            const next = !hasHat;
            setHasHat(next);
            StorageManager.setHasHat(next);
            catRef.current?.setHat(next);
          }}
          onToggleGlasses={() => {
            const next = !hasGlasses;
            setHasGlasses(next);
            StorageManager.setHasGlasses(next);
            catRef.current?.setGlasses(next);
          }}
          isMicActive={isMicActive}
          onToggleMic={nativeIosAudio.isNativeIos() ? undefined : handleToggleMic}
          onOpenLearning={() => setIsLearningOpen(true)}
        />
      )}

      {/* Learning & Songs Modal (Vừa chơi vừa học) */}
      <LearningModal
        isOpen={isLearningOpen}
        onClose={() => setIsLearningOpen(false)}
        onSpeak={(text) => {
          if (catRef.current) ToddlerDialogueManager.speak(text, catRef.current);
        }}
        onCelebrate={() => {
          if (catRef.current && particlesRef.current) {
            catRef.current.triggerDanceAnimation(2.5);
            particlesRef.current.spawnHeart(new THREE.Vector3(0, 1.3, 0.3));
            particlesRef.current.spawnStarBurst(new THREE.Vector3(0, 1.3, 0), 14);
          }
        }}
        onSingSong={(songId) => {
          const ctx = getDialogueContext();
          if (ctx) ToddlerDialogueManager.handleSing(ctx, songId);
        }}
      />

      {/* Parental Gate Modal */}
      <ParentalGateModal
        isOpen={isParentalGateOpen}
        onClose={() => setIsParentalGateOpen(false)}
        onCatNameChange={(newName) => {
          setCatName(newName);
          if (catRef.current) catRef.current.updateCollarName(newName);
        }}
        onWakeUpAndReset={handleWakeUpAndReset}
        onAddPlayTime={handleAddPlayTime}
        isHardSleeping={isHardSleep}
        remainingSeconds={remainingSeconds}
      />
    </>
  );
}
