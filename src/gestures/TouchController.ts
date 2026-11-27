import * as THREE from 'three';
import { CatCharacter } from '../graphics/CatCharacter';
import { ParticleSystem } from '../graphics/ParticleSystem';
import { FoodItems, FoodType } from '../graphics/FoodItems';
import { SoundSynthesizer } from '../audio/SoundSynthesizer';
import { RoomType } from '../App';
import { CatVoiceSpeech } from '../audio/CatVoiceSpeech';
import { ToddlerDialogueManager } from '../interaction/ToddlerDialogueManager';
import { RoomEnvironments } from '../graphics/RoomEnvironments';

export class TouchController {
  private camera: THREE.PerspectiveCamera;
  private cat: CatCharacter;
  private particles: ParticleSystem;
  private foodItems: FoodItems;
  private sounds: SoundSynthesizer;
  private rooms: RoomEnvironments | null = null;
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();

  // Dragging Container for held food & bathroom tools
  public draggedContainer = new THREE.Group();
  private draggingFoodType: FoodType | null = null;
  private draggedFoodMesh: THREE.Group | null = null;

  // Active Bathroom Tool & Cursor
  private activeBathTool: 'shower' | 'soap' | 'towel' | 'toothbrush' | null = null;
  private toolCursorMesh: THREE.Group | null = null;
  private lastShowerSoundTime = 0;
  private lastSoapSoundTime = 0;
  private lastTowelSoundTime = 0;
  private lastBrushSoundTime = 0;
  private hasPlayedMouthPop = false;

  private activeRoom: RoomType = 'living';
  private isActionLocked = false;
  private catName = 'Bổng Ngô';

  // Kitchen horizontal table drag
  private isDraggingTable = false;

  // Spin Gesture Tracking (Dizziness)
  private isTrackingSpin = false;
  private catScreenCenter = new THREE.Vector2();
  private lastAngle = 0;
  private accumulatedAngle = 0;
  private spinStartTime = 0;

  // Multi-Tap Dizziness (Talking Tom feature: Slapping/poking 4 times makes Tom dizzy)
  private tapTimestamps: number[] = [];

  // Scrubbing Tracking (Bathroom Soap Bubbles)
  private lastPointerPos = new THREE.Vector2();
  private scrubDistance = 0;

  // Hunger getter for satiety check
  private hungerGetter: (() => number) | null = null;

  // Callbacks
  private onFeedCallback: ((type: FoodType) => void) | null = null;
  private onNeedUpdateCallback: (() => void) | null = null;
  private onCollarTagTapCallback: (() => void) | null = null;
  private onTriggerShowerCallback: (() => void) | null = null;
  private onTriggerSoapCallback: (() => void) | null = null;
  private onTriggerTowelCallback: (() => void) | null = null;
  private onTriggerToothbrushCallback: (() => void) | null = null;
  private onToggleLampCallback: (() => void) | null = null;
  private onBathToolChangeCallback: ((tool: 'shower' | 'soap' | 'towel' | 'toothbrush' | null) => void) | null = null;

  constructor(
    camera: THREE.PerspectiveCamera,
    cat: CatCharacter,
    particles: ParticleSystem,
    foodItems: FoodItems,
    sounds: SoundSynthesizer
  ) {
    this.camera = camera;
    this.cat = cat;
    this.particles = particles;
    this.foodItems = foodItems;
    this.sounds = sounds;
  }

  public setActiveRoom(room: RoomType) {
    this.activeRoom = room;
  }

  public setCatName(name: string) {
    this.catName = name;
  }

  public setHungerGetter(getter: () => number) {
    this.hungerGetter = getter;
  }

  public getHunger(): number {
    return this.hungerGetter ? this.hungerGetter() : 50;
  }

  public setRooms(rooms: RoomEnvironments) {
    this.rooms = rooms;
  }

  public setBathroomCallbacks(
    shower: () => void,
    soap: () => void,
    towel: () => void,
    toothbrush: () => void
  ) {
    this.onTriggerShowerCallback = shower;
    this.onTriggerSoapCallback = soap;
    this.onTriggerTowelCallback = towel;
    this.onTriggerToothbrushCallback = toothbrush;
  }

  public setLampToggleCallback(toggle: () => void) {
    this.onToggleLampCallback = toggle;
  }

  public setBathToolChangeCallback(cb: (tool: 'shower' | 'soap' | 'towel' | 'toothbrush' | null) => void) {
    this.onBathToolChangeCallback = cb;
  }

  public setCallbacks(
    onFeed: (type: FoodType) => void,
    onNeedUpdate: () => void,
    onCollarTagTap?: () => void
  ) {
    this.onFeedCallback = onFeed;
    this.onNeedUpdateCallback = onNeedUpdate;
    if (onCollarTagTap) this.onCollarTagTapCallback = onCollarTagTap;
  }

  // Convert 2D screen pointer into 3D world coordinates at specific Z plane
  public getWorldPosFromPointer(targetZ = 1.0): THREE.Vector3 {
    const vector = new THREE.Vector3(this.pointer.x, this.pointer.y, 0.5);
    vector.unproject(this.camera);
    const dir = vector.sub(this.camera.position).normalize();
    const distance = (targetZ - this.camera.position.z) / dir.z;
    return this.camera.position.clone().add(dir.multiplyScalar(distance));
  }

  // Active Bathroom Tool Manager (Shower, Soap, Towel, Toothbrush)
  public setActiveBathTool(tool: 'shower' | 'soap' | 'towel' | 'toothbrush' | null) {
    this.activeBathTool = tool;
    this.onBathToolChangeCallback?.(tool);
    if (this.toolCursorMesh) {
      this.draggedContainer.remove(this.toolCursorMesh);
      this.toolCursorMesh = null;
    }

    if (tool === 'toothbrush') {
      this.cat.setMouthOpen(1.0);
      this.cat.resetTeethStains();
    } else {
      this.cat.setMouthOpen(0);
    }

    if (!tool) return;

    // Create 3D floating tool cursor following pointer in front of cat
    const group = new THREE.Group();
    if (tool === 'shower') {
      // Modern sleek handheld shower sprayer wand (silvery chrome & sky blue, compact & realistic)
      const showerSilverMat = new THREE.MeshStandardMaterial({
        color: 0xf1f2f6,
        metalness: 0.2,
        roughness: 0.15,
        depthTest: false
      });
      const nozzleBlueMat = new THREE.MeshBasicMaterial({
        color: 0x2ed573,
        depthTest: false
      });

      // Handle (slender ergonomic tube)
      const handle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.020, 0.30, 16),
        showerSilverMat
      );
      handle.rotation.z = -0.45;
      handle.rotation.x = 0.2;
      handle.renderOrder = 9999;
      group.add(handle);

      // Shower head dome
      const dome = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.045, 0.045, 24),
        showerSilverMat
      );
      dome.position.set(-0.11, 0.13, 0.02);
      dome.rotation.z = -0.45;
      dome.rotation.x = Math.PI;
      dome.renderOrder = 9999;
      group.add(dome);

      // Perforated spray faceplate
      const face = new THREE.Mesh(
        new THREE.CircleGeometry(0.076, 24),
        nozzleBlueMat
      );
      face.position.set(-0.11, 0.13, 0.045);
      face.rotation.z = -0.45;
      face.renderOrder = 9999;
      group.add(face);

      group.scale.setScalar(0.85);
    } else if (tool === 'soap') {
      group.add(this.createBathToolSprite('🧼'));
    } else if (tool === 'towel') {
      group.add(this.createBathToolSprite('🧽'));
    } else if (tool === 'toothbrush') {
      group.add(this.createBathToolSprite('🪥'));
    }

    this.toolCursorMesh = group;
    const pos = this.getWorldPosFromPointer(0.95);
    this.toolCursorMesh.position.copy(pos);
    this.draggedContainer.add(this.toolCursorMesh);
  }

  private createBathToolSprite(emoji: string): THREE.Mesh {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, 256, 256);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 6;
    ctx.font = '160px -apple-system, "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(emoji, 128, 128);
    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      alphaTest: 0.08,
      depthTest: false
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.45), mat);
    mesh.renderOrder = 9999;
    return mesh;
  }

  public getActiveBathTool() {
    return this.activeBathTool;
  }

  // Start dragging food towards Cat's mouth (ONLY pure food item - no plate, no rim, no text label)
  public startDraggingFood(type: FoodType) {
    this.draggingFoodType = type;
    this.hasPlayedMouthPop = false;

    const group = new THREE.Group();

    // Pure food item graphic only (transparent background, perfectly sized to cat mouth)
    const foodTexture = this.foodItems.getPureFoodIconTexture(type);
    const foodGeo = new THREE.PlaneGeometry(0.36, 0.36);
    const foodMat = new THREE.MeshBasicMaterial({
      map: foodTexture,
      transparent: true,
      depthTest: false
    });
    const foodMesh = new THREE.Mesh(foodGeo, foodMat);
    foodMesh.renderOrder = 9999;
    group.add(foodMesh);

    group.scale.setScalar(1.0);
    const pos = this.getWorldPosFromPointer(0.95);
    group.position.copy(pos);
    this.draggedFoodMesh = group;
    this.draggedContainer.add(group);
    this.sounds.playMeow(0.25, 580);
  }

  public onPointerDown(e: PointerEvent, canvas: HTMLCanvasElement) {
    if (this.isActionLocked) return;

    const rect = canvas.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.lastPointerPos.set(e.clientX, e.clientY);
    this.scrubDistance = 0;

    // Talking Tom Eye Tracking: glances right at the touch spot
    this.cat.setEyeLookAt(this.pointer.x, this.pointer.y);

    // Project cat position to screen for spin tracking
    const catWorldPos = new THREE.Vector3();
    this.cat.group.getWorldPosition(catWorldPos);
    catWorldPos.project(this.camera);
    this.catScreenCenter.set(
      ((catWorldPos.x + 1) * rect.width) / 2 + rect.left,
      ((-catWorldPos.y + 1) * rect.height) / 2 + rect.top
    );

    // Start spin detector
    this.isTrackingSpin = true;
    this.lastAngle = Math.atan2(e.clientY - this.catScreenCenter.y, e.clientX - this.catScreenCenter.x);
    this.accumulatedAngle = 0;
    this.spinStartTime = performance.now();

    // Raycast hit targets
    this.raycaster.setFromCamera(this.pointer, this.camera);

    // 1. Check Kitchen Food clicks -> Start Dragging Food towards Cat's Mouth
    if (this.activeRoom === 'kitchen') {
      const foodMeshes = this.foodItems.getFoodMeshesList();
      const foodIntersects = this.raycaster.intersectObjects(foodMeshes, true);
      if (foodIntersects.length > 0) {
        let current: THREE.Object3D | null = foodIntersects[0].object;
        let foodType: FoodType | null = null;
        while (current) {
          if (current.name && current.name.startsWith('food_')) {
            foodType = current.name.replace('food_', '') as FoodType;
            break;
          }
          current = current.parent;
        }
        if (foodType) {
          // Testing mode: Free feeding enabled anytime without satiety refusal lock
          // Start dragging this food item towards Cat's mouth! (Original stays on table!)
          this.startDraggingFood(foodType);
          return;
        }
      } else {
        // Dragging the long dining table to browse foods
        this.isDraggingTable = true;
      }
    }

    // 2. Check Bathroom interactive items
    if (this.activeRoom === 'bathroom' && this.rooms) {
      const bathIntersects = this.raycaster.intersectObjects(this.rooms.group.children, true);
      if (bathIntersects.length > 0) {
        let current: THREE.Object3D | null = bathIntersects[0].object;
        while (current) {
          if (current.name === 'bath_shower') {
            this.setActiveBathTool(this.activeBathTool === 'shower' ? null : 'shower');
            return;
          } else if (current.name === 'bath_soap') {
            this.setActiveBathTool(this.activeBathTool === 'soap' ? null : 'soap');
            return;
          } else if (current.name === 'bath_towel') {
            this.setActiveBathTool(this.activeBathTool === 'towel' ? null : 'towel');
            return;
          } else if (current.name === 'bath_toothbrush') {
            this.setActiveBathTool(this.activeBathTool === 'toothbrush' ? null : 'toothbrush');
            return;
          }
          current = current.parent;
        }
      }
    }

    // 3. Check Bedroom interactive items
    if (this.activeRoom === 'bedroom' && this.rooms) {
      const bedIntersects = this.raycaster.intersectObjects(this.rooms.group.children, true);
      if (bedIntersects.length > 0) {
        let current: THREE.Object3D | null = bedIntersects[0].object;
        while (current) {
          if (current.name === 'night_lamp') {
            this.onToggleLampCallback?.();
            return;
          } else if (current.name === 'teddy_bear') {
            this.sounds.playGiggle();
            this.cat.triggerTummyRub(2.0);
            ToddlerDialogueManager.speak('Bạn gấu bông mềm mại đi ngủ êm ái quá bé ơi! Chúc bé yêu ngủ thật ngon nha!', this.cat);
            return;
          }
          current = current.parent;
        }
      }
    }

    // 2. Check Cat Body Part Raycast (Specific parts ordered before broad head/belly)
    const hitProxies = [
      this.cat.hitLeftEye,
      this.cat.hitRightEye,
      this.cat.hitLeftEar,
      this.cat.hitRightEar,
      this.cat.hitTag,
      this.cat.hitLeftArm,
      this.cat.hitRightArm,
      this.cat.hitLeftFoot,
      this.cat.hitRightFoot,
      this.cat.hitTail,
      this.cat.hitHead,
      this.cat.hitBelly
    ];
    const catIntersects = this.raycaster.intersectObjects(hitProxies, false);

    if (catIntersects.length > 0) {
      const hitName = catIntersects[0].object.name;
      const now = performance.now();

      // Multi-tap Dizziness Check: tapping 3 times within 2.5s makes Tom dizzy
      this.tapTimestamps = this.tapTimestamps.filter((t) => now - t < 2500);
      this.tapTimestamps.push(now);

      if (this.tapTimestamps.length >= 3) {
        this.tapTimestamps = [];
        this.triggerDizziness();
        return;
      }

      if (hitName === 'hit_left_eye' || hitName === 'hit_right_eye') {
        this.cat.triggerBlink();
        this.sounds.playMeow(0.25, 620);
      } else if (hitName === 'hit_left_ear') {
        this.cat.triggerEarReaction('left');
        this.sounds.playMeow(0.3, 600);
      } else if (hitName === 'hit_right_ear') {
        this.cat.triggerEarReaction('right');
        this.sounds.playMeow(0.3, 600);
      } else if (hitName === 'hit_left_arm') {
        this.cat.triggerArmReaction('left');
        this.sounds.playMeow(0.32, 560);
      } else if (hitName === 'hit_right_arm') {
        this.cat.triggerArmReaction('right');
        this.sounds.playMeow(0.32, 560);
      } else if (hitName === 'hit_left_foot') {
        this.cat.triggerFootSideReaction('left');
        this.sounds.playMeow(0.35, 580);
      } else if (hitName === 'hit_right_foot') {
        this.cat.triggerFootSideReaction('right');
        this.sounds.playMeow(0.35, 580);
      } else if (hitName === 'hit_head') {
        // Slap head reaction
        this.cat.triggerHeadSlapReaction();
        this.sounds.playMeow(0.35, 520);
        const headWorldPos = new THREE.Vector3();
        this.cat.headGroup.getWorldPosition(headWorldPos);
        headWorldPos.y += 0.45;
        this.particles.spawnHeart(headWorldPos);
      } else if (hitName === 'hit_belly') {
        // Tickle belly -> giggle & happy tummy rub!
        this.cat.triggerTummyRub(2.2);
        this.sounds.playGiggle();
        this.particles.spawnHeart(new THREE.Vector3(0, 0.8, 0.3));
      } else if (hitName === 'hit_tail') {
        // Pull tail -> startled jump!
        this.cat.triggerTailReaction();
        this.sounds.playMeow(0.45, 640);
      } else if (hitName === 'hit_collar_tag') {
        // Tap collar tag -> Speak cat's name
        this.playCollarVoice();
        if (this.onCollarTagTapCallback) {
          this.onCollarTagTapCallback();
        }
      }
    }
  }

  public onPointerMove(e: PointerEvent, canvas?: HTMLCanvasElement) {
    if (this.isActionLocked) return;

    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.cat.setEyeLookAt(this.pointer.x, this.pointer.y);
    }

    // 1. Dragging Food towards Cat's Mouth
    if (this.draggingFoodType && this.draggedFoodMesh) {
      const worldPos = this.getWorldPosFromPointer(0.95);
      this.draggedFoodMesh.position.copy(worldPos);

      // Check distance to cat mouth in screen projection space
      const mouthPos = this.cat.getMouthWorldPosition();
      const mouthScreen = mouthPos.clone().project(this.camera);
      const screenDist = Math.hypot(this.pointer.x - mouthScreen.x, this.pointer.y - mouthScreen.y);

      // "khi đưa thức ăn lên miệng mèo phải mở miệng khi thức ăn có lợi sức khoẻ"
      const isHealthy = this.foodItems.isHealthy(this.draggingFoodType);
      if (screenDist < 0.34) {
        this.cat.setEyeLookAt(this.pointer.x, this.pointer.y);
        if (isHealthy) {
          this.cat.setMouthOpen(1.0);
          if (!this.hasPlayedMouthPop) {
            this.sounds.playMouthOpenPop();
            this.hasPlayedMouthPop = true;
          }
        } else {
          this.cat.setMouthOpen(0);
          this.cat.triggerRefusalHeadShake(0.4);
          this.hasPlayedMouthPop = false;
        }
      } else {
        this.cat.setMouthOpen(0);
        this.hasPlayedMouthPop = false;
      }

      // "khi tới miệng thì mèo thực hiện động tác nhai và nuốt, thức ăn vừa đưa lên miệng bị mất đi (thức ăn trên bàn thì vẫn còn)"
      if (screenDist < 0.17) {
        const type = this.draggingFoodType;
        const mesh = this.draggedFoodMesh;
        this.draggingFoodType = null;
        this.draggedFoodMesh = null;
        this.consumeHeldFood(type, mesh, mouthPos);
      }
      return;
    }

    // Kitchen food hover detection ("hình đồ ăn khi rê chuột vào thì hiện tên")
    if (this.activeRoom === 'kitchen' && !this.draggingFoodType && !this.isDraggingTable) {
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const foodMeshes = this.foodItems.getFoodMeshesList();
      const foodIntersects = this.raycaster.intersectObjects(foodMeshes, true);
      if (foodIntersects.length > 0) {
        let current: THREE.Object3D | null = foodIntersects[0].object;
        let foodType: FoodType | null = null;
        while (current) {
          if (current.name && current.name.startsWith('food_')) {
            foodType = current.name.replace('food_', '') as FoodType;
            break;
          }
          current = current.parent;
        }
        this.foodItems.setHoveredFood(foodType);
      } else {
        this.foodItems.setHoveredFood(null);
      }
    }

    // 2. Active Bathroom Tool Dragging Interaction
    if (this.activeRoom === 'bathroom' && this.activeBathTool && this.toolCursorMesh) {
      // Floating tool cursor slightly in front of cat
      const toolPos = this.getWorldPosFromPointer(0.95);
      this.toolCursorMesh.position.copy(toolPos);

      // Contact plane position on cat's fur / mouth
      const catContactPos = this.getWorldPosFromPointer(0.48);

      const catBodyPos = new THREE.Vector3();
      this.cat.group.getWorldPosition(catBodyPos);
      catBodyPos.y += 0.8;
      const mouthPos = this.cat.getMouthWorldPosition();

      const distXY = Math.hypot(catContactPos.x - catBodyPos.x, catContactPos.y - catBodyPos.y);
      const distToMouth = Math.hypot(catContactPos.x - mouthPos.x, catContactPos.y - mouthPos.y);
      const now = performance.now();

      // Tool 1: SHOWER (Vòi sen) - "khi xịt nước tới đâu thì bọt trôi tới đó"
      if (this.activeBathTool === 'shower') {
        if (distXY < 1.45) {
          // Spray water stream cascading downwards from shower head
          this.particles.spawnWaterShower(new THREE.Vector3(catContactPos.x, catContactPos.y + 0.35, 0.48), 8);
          if (now - this.lastShowerSoundTime > 350) {
            this.sounds.playShowerWater(0.6);
            this.lastShowerSoundTime = now;
          }
          // Xịt nước tới đâu thì bọt trôi tới đó (tương đối gặp nhau là rửa sạch)!
          const rinsedCount = this.cat.rinseFoamNear(catContactPos, 0.95);
          if (rinsedCount > 0) {
            this.particles.spawnSoapBubble(catContactPos);
          }
          // Khi toàn bộ bọt đã được dội sạch -> Lông chuyển sang ướt sũng
          if (this.cat.getLatheredFoamCount() === 0) {
            this.cat.setWet(true);
            this.onTriggerShowerCallback?.();
            this.onNeedUpdateCallback?.();
          }
        }
      }

      // Tool 2: SOAP (Xà phòng) - "khi chà xà phòng thì có bọt trắng dính vào người, khi xoa tới đâu thì bọt trắng dính tới đó"
      else if (this.activeBathTool === 'soap') {
        if (distXY < 1.45) {
          const lathered = this.cat.latherFoamNear(catContactPos, 0.85);
          if (lathered > 0) {
            for (let b = 0; b < 3; b++) {
              this.particles.spawnSoapBubble(catContactPos);
            }
            this.onTriggerSoapCallback?.();
            if (now - this.lastSoapSoundTime > 200) {
              this.sounds.playSoapLather();
              this.lastSoapSoundTime = now;
            }
          }
        }
      }

      // Tool 3: TOWEL (Khăn lau) - "khi lấy khăn chà lên người thì khô nước"
      else if (this.activeBathTool === 'towel') {
        if (distXY < 1.3) {
          const moveDist = Math.hypot(e.clientX - this.lastPointerPos.x, e.clientY - this.lastPointerPos.y);
          if (moveDist > 3) {
            if (now - this.lastTowelSoundTime > 400) {
              this.sounds.playTowelRub(0.7);
              this.lastTowelSoundTime = now;
            }
            if (this.cat.isWetFur) {
              this.cat.setWet(false);
              this.sounds.playHappyCheer();
              this.particles.spawnStarBurst(catBodyPos, 16);
              this.cat.triggerStretchAndYawn(2.2);
              this.cat.setMood('happy');
              this.onTriggerTowelCallback?.();
            }
          }
        }
      }

      // Tool 4: TOOTHBRUSH (Bàn chải) - "khi đánh răng thì há miệng và có thức ăn dính răng khi đánh răng thì thức ăn bay ra và trắng răng, đánh tới đâu sạch tới đó, ko đánh thì ko sạch"
      else if (this.activeBathTool === 'toothbrush') {
        // Há miệng nhe hàm răng có thức ăn dính răng
        this.cat.setMouthOpen(1.0);

        if (distToMouth < 0.75) {
          const moveDist = Math.hypot(e.clientX - this.lastPointerPos.x, e.clientY - this.lastPointerPos.y);
          if (moveDist > 2) {
            if (now - this.lastBrushSoundTime > 260) {
              this.sounds.playBrushTeeth(0.4);
              this.lastBrushSoundTime = now;
            }
            // Đánh trúng vết thức ăn nào thì vết đó bay ra, răng trắng sạch tới đó!
            const cleanedStain = this.cat.cleanStainNear(catContactPos, 0.65);
            if (cleanedStain) {
              this.particles.spawnStarBurst(mouthPos, 14);
              this.sounds.playCrunch();
              this.sounds.playSparkle();

              // Nếu đã đánh sạch toàn bộ các vết thức ăn dính răng:
              if (this.cat.areAllTeethClean()) {
                this.sounds.playHappyCheer();
                this.particles.spawnStarBurst(mouthPos, 28);
                this.cat.setMood('happy');
                ToddlerDialogueManager.speak(
                  'Hoan hô bé yêu giỏi quá! Hàm răng em Bổng Ngô đã sạch bong trắng muốt thơm tho rồi nè!',
                  this.cat
                );
                this.onTriggerToothbrushCallback?.();
              }
            }
          }
        }
      }
    }

    // 3. Continuous Spin Gesture (> 360 deg spin within 2.5s)
    if (this.isTrackingSpin && (this.activeRoom === 'living' || this.activeRoom === 'kitchen')) {
      const currentAngle = Math.atan2(e.clientY - this.catScreenCenter.y, e.clientX - this.catScreenCenter.x);
      let deltaAngle = currentAngle - this.lastAngle;

      if (deltaAngle > Math.PI) deltaAngle -= Math.PI * 2;
      if (deltaAngle < -Math.PI) deltaAngle += Math.PI * 2;

      this.accumulatedAngle += deltaAngle;
      this.lastAngle = currentAngle;

      if (Math.abs(this.accumulatedAngle) >= Math.PI * 1.7 && performance.now() - this.spinStartTime < 2800) {
        this.isTrackingSpin = false;
        this.triggerDizziness();
        return;
      }
    }

    // 2. Bathroom Scrubbing for Soap Bubbles
    if (this.activeRoom === 'bathroom') {
      const currentPos = new THREE.Vector2(e.clientX, e.clientY);
      const dist = currentPos.distanceTo(this.lastPointerPos);
      this.scrubDistance += dist;
      this.lastPointerPos.copy(currentPos);

      if (this.scrubDistance > 28) {
        this.scrubDistance = 0;
        const catPos = new THREE.Vector3();
        this.cat.group.getWorldPosition(catPos);
        catPos.y += 0.4 + Math.random() * 0.5;
        this.particles.spawnSoapBubble(catPos);
      }
    }

    // 3. Kitchen Horizontal Table Dragging to Browse Foods
    if (this.activeRoom === 'kitchen' && this.isDraggingTable) {
      const deltaX = (e.clientX - this.lastPointerPos.x) * 0.0075;
      this.foodItems.scrollBy(deltaX);
      this.lastPointerPos.set(e.clientX, e.clientY);
    }
  }

  public onPointerUp() {
    this.isTrackingSpin = false;
    this.isDraggingTable = false;
    if (this.draggedFoodMesh) {
      if (this.draggingFoodType) {
        const mouthPos = this.cat.getMouthWorldPosition();
        const mouthScreen = mouthPos.clone().project(this.camera);
        const screenDist = Math.hypot(this.pointer.x - mouthScreen.x, this.pointer.y - mouthScreen.y);
        if (screenDist < 0.28) {
          const type = this.draggingFoodType;
          const mesh = this.draggedFoodMesh;
          this.draggingFoodType = null;
          this.draggedFoodMesh = null;
          this.consumeHeldFood(type, mesh, mouthPos);
          return;
        }
      }
      this.draggedContainer.remove(this.draggedFoodMesh);
      this.draggedFoodMesh = null;
      this.draggingFoodType = null;
      this.cat.setMouthOpen(0);
    }
  }

  public consumeHeldFood(foodType: FoodType, mesh: THREE.Group, mouthPos: THREE.Vector3) {
    const isHealthy = this.foodItems.isHealthy(foodType);

    if (isHealthy) {
      this.lockAction(2.4);

      // Cat opens mouth wide and raises right arm to hold/guide food
      this.cat.setMouthOpen(0.95);
      this.cat.rightArmGroup.rotation.z = -1.2;
      this.cat.rightArmGroup.rotation.x = 0.35;

      const startScale = mesh.scale.x;
      const startPos = mesh.position.clone();
      const startTime = performance.now();

      const shrinkAnim = () => {
        const elapsed = performance.now() - startTime;
        const p = Math.min(1, elapsed / 180);
        mesh.scale.setScalar(startScale * (1 - p));
        mesh.position.lerpVectors(startPos, mouthPos, p);
        if (p < 1) {
          requestAnimationFrame(shrinkAnim);
        } else {
          this.draggedContainer.remove(mesh);

          // Reached mouth: chew & crunch
          this.sounds.playCrunch();
          this.particles.spawnStarBurst(mouthPos, 14);

          // Munching sound
          setTimeout(() => {
            this.sounds.playMunch();
          }, 180);

          // Swallowed: gulp "ực!" and purr
          setTimeout(() => {
            this.sounds.playGulp();
            this.cat.setMouthOpen(0);
            this.cat.rightArmGroup.rotation.set(0, 0, -0.22);
            this.sounds.playPurr(1.2);
            const heartPos = mouthPos.clone();
            heartPos.y += 0.25;
            this.particles.spawnHeart(heartPos);
          }, 450);

          if (this.onFeedCallback) this.onFeedCallback(foodType);
          if (this.onNeedUpdateCallback) this.onNeedUpdateCallback();
        }
      };
      shrinkAnim();
    } else {
      // Unhealthy Food: Reject with head shake & push food away & pedagogical advice!
      this.lockAction(3.5);
      this.cat.setMouthOpen(0);

      const startPos = mesh.position.clone();
      const startTime = performance.now();
      const rejectAnim = () => {
        const elapsed = performance.now() - startTime;
        const p = Math.min(1, elapsed / 300);
        mesh.position.y = startPos.y - p * 0.4;
        mesh.position.z = startPos.z + p * 0.3;
        mesh.scale.setScalar(mesh.scale.x * (1 - p * 0.5));
        if (p < 1) {
          requestAnimationFrame(rejectAnim);
        } else {
          this.draggedContainer.remove(mesh);
        }
      };
      rejectAnim();

      // Refusal head shake and pushing paw gesture
      this.cat.triggerRefusalHeadShake(3.5);
      this.cat.rightArmGroup.rotation.z = -1.35;
      setTimeout(() => {
        this.cat.rightArmGroup.rotation.set(0, 0, -0.22);
      }, 2500);

      this.sounds.playMeow(0.4, 430);

      // Pedagogical voice guidance for the toddler
      const advice = this.foodItems.getAdvice(foodType);
      ToddlerDialogueManager.speak(advice, this.cat);
    }
  }

  public triggerDizziness() {
    this.lockAction(3.5);
    this.sounds.playDizzyWobble();
    this.cat.startSpinDizzy(() => {
      this.sounds.playFallThud();
      this.sounds.playMeow(0.5, 420);
    });
  }

  public triggerFeed(foodType: FoodType) {
    // Testing mode: Free feeding enabled anytime without satiety refusal lock
    const isHealthy = this.foodItems.isHealthy(foodType);

    if (isHealthy) {
      // Healthy Food: Bring to mouth, eat, chew, swallow gulp "ực!"
      this.lockAction(2.4);

      // Cat raises right arm to hold/guide food
      this.cat.rightArmGroup.rotation.z = -1.2;
      this.cat.rightArmGroup.rotation.x = 0.35;

      this.foodItems.animateFoodToMouth(
        foodType,
        () => {
          // Reached mouth: chew & crunch
          this.cat.setMouthOpen(0.85);
          this.sounds.playCrunch();
          const mouthPos = new THREE.Vector3();
          this.cat.headGroup.getWorldPosition(mouthPos);
          mouthPos.z += 0.35;
          this.particles.spawnStarBurst(mouthPos, 14);
        },
        () => {
          // Swallowed: chew & gulp sound
          this.sounds.playMunch();
          setTimeout(() => {
            this.sounds.playGulp();
            this.cat.setMouthOpen(0);
            this.cat.rightArmGroup.rotation.set(0, 0, -0.22);
            this.sounds.playPurr(1.2);
            const mouthPos = new THREE.Vector3();
            this.cat.headGroup.getWorldPosition(mouthPos);
            mouthPos.y += 0.2;
            this.particles.spawnHeart(mouthPos);
          }, 320);

          if (this.onFeedCallback) this.onFeedCallback(foodType);
          if (this.onNeedUpdateCallback) this.onNeedUpdateCallback();
        }
      );
    } else {
      // Unhealthy Food: Reject with head shake & push food away & pedagogical advice!
      this.lockAction(3.5);
      this.foodItems.cancelFoodAnimation();

      // Refusal head shake and pushing paw gesture
      this.cat.triggerRefusalHeadShake(3.5);
      this.cat.rightArmGroup.rotation.z = -1.35;
      setTimeout(() => {
        this.cat.rightArmGroup.rotation.set(0, 0, -0.22);
      }, 2500);

      this.sounds.playMeow(0.4, 430);

      // Pedagogical voice guidance for the toddler
      const advice = this.foodItems.getAdvice(foodType);
      ToddlerDialogueManager.speak(advice, this.cat);
    }
  }

  private async playCollarVoice() {
    this.lockAction(2.0);
    await CatVoiceSpeech.speakCatName(this.catName, this.cat);
  }

  private lockAction(seconds: number) {
    this.isActionLocked = true;
    setTimeout(() => {
      this.isActionLocked = false;
    }, seconds * 1000);
  }
}
