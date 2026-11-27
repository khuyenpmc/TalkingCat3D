import * as THREE from 'three';
import { RoomType } from '../App';

// ============================================================
// Helper: build a canvas texture for wood / tile patterns
// ============================================================
function makeWoodTexture(w = 256, h = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  // Warm base
  ctx.fillStyle = '#c68642';
  ctx.fillRect(0, 0, w, h);
  // Planks
  const plankH = 32;
  for (let y = 0; y < h; y += plankH) {
    ctx.fillStyle = `rgba(0,0,0,${0.05 + (y / h) * 0.04})`;
    ctx.fillRect(0, y, w, 1);
    // Grain lines
    for (let g = 0; g < 8; g++) {
      const gx = Math.random() * w;
      ctx.beginPath();
      ctx.moveTo(gx, y);
      ctx.lineTo(gx + (Math.random() - 0.5) * 20, y + plankH);
      ctx.strokeStyle = `rgba(80,40,10,${0.06 + Math.random() * 0.08})`;
      ctx.lineWidth = 0.6;
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function makeCheckerTileTexture(col1: string, col2: string, tiles = 8): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const tileSize = size / tiles;
  for (let r = 0; r < tiles; r++) {
    for (let c = 0; c < tiles; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? col1 : col2;
      ctx.fillRect(c * tileSize, r * tileSize, tileSize, tileSize);
      // grout line
      ctx.strokeStyle = 'rgba(200,200,200,0.4)';
      ctx.lineWidth = 1;
      ctx.strokeRect(c * tileSize + 0.5, r * tileSize + 0.5, tileSize - 1, tileSize - 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function makeWallpaperTexture(baseColor: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, size, size);
  // Subtle polka dot pattern
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let r = 24; r < size; r += 36) {
    for (let c = 24; c < size; c += 36) {
      ctx.beginPath();
      ctx.arc(c, r, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

function makeBathroomTileTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#b8e4e8';
  ctx.fillRect(0, 0, size, size);
  const ts = 32;
  for (let r = 0; r < size; r += ts) {
    for (let c = 0; c < size; c += ts) {
      // Glossy tile face
      const grad = ctx.createRadialGradient(c + ts * 0.3, r + ts * 0.3, 0, c + ts / 2, r + ts / 2, ts * 0.7);
      grad.addColorStop(0, 'rgba(255,255,255,0.18)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(c + 1, r + 1, ts - 2, ts - 2);
      // Grout
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(c + 0.75, r + 0.75, ts - 1.5, ts - 1.5);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function makeStarFieldTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0d0d2b';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 120; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = Math.random() * 1.5 + 0.3;
    const alpha = 0.4 + Math.random() * 0.6;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,240,${alpha})`;
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export class RoomEnvironments {
  public group: THREE.Group;

  // Room sub-groups
  private livingGroup: THREE.Group;
  private kitchenGroup: THREE.Group;
  private bathroomGroup: THREE.Group;
  private bedroomGroup: THREE.Group;

  // Interactive elements in rooms
  public toiletDoorGroup: THREE.Group;
  public nightLampMesh: THREE.Mesh;
  public nightLampLight: THREE.PointLight;
  public bedBlanketGroup: THREE.Group;

  private currentRoom: RoomType = 'living';
  private targetPositions: Map<RoomType, number> = new Map([
    ['living', 0],
    ['kitchen', -10],
    ['bathroom', -20],
    ['bedroom', -30]
  ]);

  constructor() {
    this.group = new THREE.Group();

    // 1. LIVING ROOM (X = 0)
    this.livingGroup = this.createLivingRoom();
    this.livingGroup.position.set(0, 0, 0);
    this.group.add(this.livingGroup);

    // 2. KITCHEN (X = 10)
    this.kitchenGroup = this.createKitchen();
    this.kitchenGroup.position.set(10, 0, 0);
    this.group.add(this.kitchenGroup);

    // 3. BATHROOM (X = 20)
    const { group: bathGroup, doorGroup } = this.createBathroom();
    this.bathroomGroup = bathGroup;
    this.toiletDoorGroup = doorGroup;
    this.bathroomGroup.position.set(20, 0, 0);
    this.group.add(this.bathroomGroup);

    // 4. BEDROOM (X = 30)
    const { group: bedGroup, lampMesh, lampLight, blanketGroup } = this.createBedroom();
    this.bedroomGroup = bedGroup;
    this.nightLampMesh = lampMesh;
    this.nightLampLight = lampLight;
    this.bedBlanketGroup = blanketGroup;
    this.bedroomGroup.position.set(30, 0, 0);
    this.group.add(this.bedroomGroup);
  }

  // ==========================================
  // 1. LIVING ROOM (Phòng khách ấm cúng chuẩn Talking Tom)
  // ==========================================
  private createLivingRoom(): THREE.Group {
    const room = new THREE.Group();

    // Warm oak parquet floor with canvas wood texture
    const woodTex = makeWoodTexture(256, 256);
    const floorMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      color: 0xe8c99a,
      roughness: 0.55,
      metalness: 0.02,
      envMapIntensity: 0.3
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(9, 9, 2, 2), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    room.add(floor);

    // Warm peach wallpaper with subtle pattern
    const wallTex = makeWallpaperTexture('#ffd1dc');
    const wallMat = new THREE.MeshStandardMaterial({
      map: wallTex,
      color: 0xffe8ef,
      roughness: 0.80,
      metalness: 0.0,
      envMapIntensity: 0.1
    });
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(9, 7), wallMat);
    wall.position.set(0, 3.5, -3.8);
    room.add(wall);

    // Baseboard / skirting board
    const baseboard = new THREE.Mesh(
      new THREE.BoxGeometry(9, 0.25, 0.1),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, metalness: 0.0 })
    );
    baseboard.position.set(0, 0.125, -3.75);
    baseboard.castShadow = true;
    room.add(baseboard);

    // Iconic Red/Gold Circular Talking Tom Carpet
    const rugCenterMat = new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.88, metalness: 0.0 });
    const rugCenter = new THREE.Mesh(new THREE.CircleGeometry(1.5, 48), rugCenterMat);
    rugCenter.rotation.x = -Math.PI / 2;
    rugCenter.position.set(0, 0.015, 0.2);
    rugCenter.receiveShadow = true;
    room.add(rugCenter);

    const rugBorderMat = new THREE.MeshStandardMaterial({ color: 0xf1c40f, roughness: 0.82, metalness: 0.0 });
    const rugBorder = new THREE.Mesh(new THREE.RingGeometry(1.4, 1.6, 48), rugBorderMat);
    rugBorder.rotation.x = -Math.PI / 2;
    rugBorder.position.set(0, 0.02, 0.2);
    room.add(rugBorder);

    // Arched Sunny Window with Blue Sky & Fluffy Cloud
    const windowFrameMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.0 });
    const windowFrame = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.4, 0.1), windowFrameMat);
    windowFrame.position.set(0, 3.6, -3.75);
    windowFrame.castShadow = true;
    room.add(windowFrame);

    const skyMat = new THREE.MeshBasicMaterial({ color: 0x74b9ff });
    const skyGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.2), skyMat);
    skyGlass.position.set(0, 3.6, -3.68);
    room.add(skyGlass);

    // Cartoon fluffy cloud in window
    const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const cloud1 = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 16), cloudMat);
    cloud1.position.set(-0.25, 4.0, -3.65);
    const cloud2 = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), cloudMat);
    cloud2.position.set(0.05, 4.05, -3.65);
    const cloud3 = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), cloudMat);
    cloud3.position.set(0.32, 3.98, -3.65);
    room.add(cloud1);
    room.add(cloud2);
    room.add(cloud3);

    // Cute framed picture on wall
    const picFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.9, 0.05),
      new THREE.MeshStandardMaterial({ color: 0xf39c12, roughness: 0.28, metalness: 0.05, envMapIntensity: 0.4 })
    );
    picFrame.position.set(-2.6, 3.8, -3.75);
    picFrame.castShadow = true;
    const picArt = new THREE.Mesh(
      new THREE.PlaneGeometry(0.75, 0.75),
      new THREE.MeshBasicMaterial({ color: 0xa29bfe })
    );
    picArt.position.set(-2.6, 3.8, -3.72);
    room.add(picFrame);
    room.add(picArt);

    return room;
  }

  // ==========================================
  // 2. KITCHEN (Phòng ăn Talking Tom)
  // ==========================================
  private createKitchen(): THREE.Group {
    const room = new THREE.Group();

    // Checkered tiled floor (pastel yellow and white) with canvas texture
    const tileTex = makeCheckerTileTexture('#fff9e6', '#ffffff', 8);
    const floorMat = new THREE.MeshStandardMaterial({
      map: tileTex,
      color: 0xfffff0,
      roughness: 0.42,
      metalness: 0.0,
      envMapIntensity: 0.2
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(9, 9, 2, 2), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    room.add(floor);

    // Kitchen Wall (Mint Green) with wallpaper
    const wallTex = makeWallpaperTexture('#d4edda');
    const wallMat = new THREE.MeshStandardMaterial({
      map: wallTex,
      color: 0xe8f8ed,
      roughness: 0.80,
      metalness: 0.0
    });
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(9, 7), wallMat);
    wall.position.set(0, 3.5, -3.8);
    room.add(wall);

    // Kitchen Upper Cabinets — smooth lacquer finish
    const cabinetMat = new THREE.MeshStandardMaterial({ color: 0xffeaa7, roughness: 0.42, metalness: 0.0, envMapIntensity: 0.3 });
    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.4, 0.6), cabinetMat);
    cabinet.position.set(0, 5.0, -3.5);
    cabinet.castShadow = true;
    cabinet.receiveShadow = true;
    room.add(cabinet);

    // Cabinet door handles (gold)
    const handleMat = new THREE.MeshStandardMaterial({ color: 0xffd32a, metalness: 0.75, roughness: 0.12, envMapIntensity: 1.0 });
    for (let i = -1; i <= 1; i += 2) {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.28, 12), handleMat);
      handle.rotation.z = Math.PI / 2;
      handle.position.set(i * 1.0, 5.0, -3.18);
      handle.castShadow = true;
      room.add(handle);
    }

    // Kitchen Counter along the back wall — solid wood base + glossy white marble top
    const counterMat = new THREE.MeshStandardMaterial({ color: 0xffeaa7, roughness: 0.52, metalness: 0.0 });
    const counterTopMat = new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.12, metalness: 0.02, envMapIntensity: 0.6 });
    const counter = new THREE.Mesh(new THREE.BoxGeometry(5.0, 1.0, 0.8), counterMat);
    counter.position.set(0, 0.5, -3.2);
    counter.castShadow = true;
    counter.receiveShadow = true;
    const counterTop = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.1, 0.9), counterTopMat);
    counterTop.position.set(0, 1.05, -3.2);
    counterTop.castShadow = true;
    counterTop.receiveShadow = true;
    room.add(counter);
    room.add(counterTop);

    // Cute Kitchen Refrigerator on left — glossy enamel finish
    const fridgeMat = new THREE.MeshStandardMaterial({ color: 0x74b9ff, roughness: 0.28, metalness: 0.05, envMapIntensity: 0.5 });
    const fridge = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.2, 1.2), fridgeMat);
    fridge.position.set(-3.2, 1.6, -2.8);
    fridge.castShadow = true;
    fridge.receiveShadow = true;
    room.add(fridge);

    // Fridge handle
    const fridgeHandle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.7, 12),
      new THREE.MeshStandardMaterial({ color: 0xdcdde1, metalness: 0.85, roughness: 0.12, envMapIntensity: 1.0 })
    );
    fridgeHandle.position.set(-2.47, 1.8, -2.22);
    fridgeHandle.castShadow = true;
    room.add(fridgeHandle);

    return room;
  }

  // ==========================================
  // 3. BATHROOM (Phòng tắm với vòi sen & buồng vệ sinh)
  // ==========================================
  private createBathroom(): { group: THREE.Group; doorGroup: THREE.Group } {
    const room = new THREE.Group();

    // Glossy ceramic bathroom tile floor
    const tileTex = makeBathroomTileTexture();
    const floorMat = new THREE.MeshStandardMaterial({
      map: tileTex,
      color: 0xc8f0f0,
      roughness: 0.22,
      metalness: 0.0,
      envMapIntensity: 0.5
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(9, 9, 2, 2), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    room.add(floor);

    // Ceramic aqua wall tiles
    const wallTileTex = makeBathroomTileTexture();
    wallTileTex.repeat.set(4, 3);
    const wallMat = new THREE.MeshStandardMaterial({
      map: wallTileTex,
      color: 0xd8f4f5,
      roughness: 0.20,
      metalness: 0.0,
      envMapIntensity: 0.5
    });
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(9, 7), wallMat);
    wall.position.set(0, 3.5, -3.8);
    room.add(wall);

    // Chrome Overhead Shower Fixture
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xdcdde1, metalness: 0.88, roughness: 0.12, envMapIntensity: 1.0 });
    const showerPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.4, 20), chromeMat);
    showerPipe.position.set(0, 4.4, 0);
    showerPipe.castShadow = true;
    room.add(showerPipe);

    const showerHead = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.2, 32), chromeMat);
    showerHead.position.set(0, 3.65, 0);
    showerHead.rotation.x = Math.PI;
    showerHead.name = 'bath_shower';
    showerHead.castShadow = true;
    room.add(showerHead);

    // Bathroom Sink Shelf with Soap, Toothbrush & Towel on left wall (X = -1.8)
    const shelfGroup = new THREE.Group();
    shelfGroup.position.set(-1.8, 1.0, -2.5);

    // White marble shelf
    const shelf = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 0.08, 0.6),
      new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.18, metalness: 0.02, envMapIntensity: 0.5 })
    );
    shelf.castShadow = true;
    shelf.receiveShadow = true;
    shelfGroup.add(shelf);

    // 1. Soap Dish & Pink Soap Bar
    const dish = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.14, 0.04, 24),
      new THREE.MeshStandardMaterial({ color: 0x74b9ff, roughness: 0.25, metalness: 0.0, envMapIntensity: 0.4 })
    );
    dish.position.set(-0.45, 0.05, 0);
    shelfGroup.add(dish);

    const soap = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.07, 0.14),
      new THREE.MeshStandardMaterial({ color: 0xff6b81, roughness: 0.20, metalness: 0.0, envMapIntensity: 0.3 })
    );
    soap.position.set(-0.45, 0.09, 0);
    soap.name = 'bath_soap';
    soap.castShadow = true;
    shelfGroup.add(soap);

    // 2. Toothbrush Tumbler & Toothbrush
    const tumbler = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.08, 0.26, 24),
      new THREE.MeshStandardMaterial({ color: 0xf1c40f, roughness: 0.28, metalness: 0.02, envMapIntensity: 0.4 })
    );
    tumbler.position.set(0, 0.15, 0);
    tumbler.castShadow = true;
    shelfGroup.add(tumbler);

    const brushGroup = new THREE.Group();
    brushGroup.position.set(0, 0.2, 0);
    const brushHandle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.42, 14),
      new THREE.MeshStandardMaterial({ color: 0x2ed573, roughness: 0.28, metalness: 0.0, envMapIntensity: 0.3 })
    );
    brushHandle.rotation.z = 0.25;
    brushGroup.add(brushHandle);

    const bristles = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.08, 0.03),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.60 })
    );
    bristles.position.set(0.06, 0.18, 0.02);
    brushGroup.add(bristles);
    brushGroup.name = 'bath_toothbrush';
    shelfGroup.add(brushGroup);

    // 3. Fluffy Lavender Towel on Chrome Ring
    const towelRack = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.015, 10, 32), chromeMat);
    towelRack.position.set(0.5, 0.1, 0);
    towelRack.rotation.y = Math.PI / 2;
    shelfGroup.add(towelRack);

    const foldedTowel = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.35, 0.1),
      new THREE.MeshStandardMaterial({ color: 0xa29bfe, roughness: 0.88, metalness: 0.0 })
    );
    foldedTowel.position.set(0.5, -0.05, 0);
    foldedTowel.name = 'bath_towel';
    foldedTowel.castShadow = true;
    shelfGroup.add(foldedTowel);

    room.add(shelfGroup);

    // Wooden Toilet Cabin with Openable Door
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x6c5ce7, roughness: 0.60, metalness: 0.0 });
    const cabinGroup = new THREE.Group();
    cabinGroup.position.set(2.1, 1.85, -1.0);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(1.7, 3.7, 0.1), woodMat);
    backWall.position.set(0, 0, -1.0);
    backWall.castShadow = true;
    cabinGroup.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3.7, 2.0), woodMat);
    leftWall.position.set(-0.85, 0, 0);
    leftWall.castShadow = true;
    cabinGroup.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3.7, 2.0), woodMat);
    rightWall.position.set(0.85, 0, 0);
    rightWall.castShadow = true;
    cabinGroup.add(rightWall);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.1, 2.1), woodMat);
    roof.position.set(0, 1.85, 0);
    roof.castShadow = true;
    cabinGroup.add(roof);

    // Door with Hinge Pivot on left side
    const doorGroup = new THREE.Group();
    doorGroup.position.set(-0.85, 0, 1.0);
    const doorMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.68, 3.6, 0.09),
      new THREE.MeshStandardMaterial({ color: 0xa29bfe, roughness: 0.52, metalness: 0.0 })
    );
    doorMesh.position.set(0.84, 0, 0);
    doorMesh.castShadow = true;
    doorGroup.add(doorMesh);

    // Gold door knob
    const knob = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 20, 20),
      new THREE.MeshStandardMaterial({ color: 0xf1c40f, metalness: 0.82, roughness: 0.14, envMapIntensity: 1.0 })
    );
    knob.position.set(1.48, 0, 0.07);
    knob.castShadow = true;
    doorGroup.add(knob);

    cabinGroup.add(doorGroup);
    room.add(cabinGroup);

    return { group: room, doorGroup };
  }

  // ==========================================
  // 4. BEDROOM (Phòng ngủ đêm sao ấm áp chuẩn Talking Tom)
  // ==========================================
  private createBedroom(): {
    group: THREE.Group;
    lampMesh: THREE.Mesh;
    lampLight: THREE.PointLight;
    blanketGroup: THREE.Group;
  } {
    const room = new THREE.Group();

    // Deep purple plush carpet
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x4834d4,
      roughness: 0.88,
      metalness: 0.0
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(9, 9, 2, 2), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    room.add(floor);

    // Starry Night Indigo Wall
    const starTex = makeStarFieldTexture();
    const wallMat = new THREE.MeshStandardMaterial({
      map: starTex,
      color: 0x2c2266,
      roughness: 0.85,
      metalness: 0.0
    });
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(9, 7), wallMat);
    wall.position.set(0, 3.5, -3.8);
    room.add(wall);

    // Glowing Crescent Moon outside window
    const moonMat = new THREE.MeshBasicMaterial({ color: 0xf9ca24 });
    const moon = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.58, 36, 1, 0, Math.PI * 1.3), moonMat);
    moon.position.set(1.6, 4.4, -3.72);
    room.add(moon);

    // Twinkling stars on bedroom wall
    const starMat = new THREE.MeshBasicMaterial({ color: 0xfff8dc });
    const starPositions = [
      [-2.0, 4.6, -3.72],
      [-1.2, 5.2, -3.72],
      [0.6, 4.8, -3.72],
      [2.5, 5.0, -3.72]
    ];
    starPositions.forEach(([x, y, z]) => {
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), starMat);
      star.position.set(x, y, z);
      room.add(star);
    });

    // Cozy Bed Frame with Mattress & Pillow (Set slightly back at Z = -0.65)
    const bedMat = new THREE.MeshStandardMaterial({ color: 0xeb4d4b, roughness: 0.72, metalness: 0.0 });
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.26, 2.0), bedMat);
    mattress.position.set(0, 0.13, -0.65);
    mattress.castShadow = true;
    mattress.receiveShadow = true;
    room.add(mattress);

    const headboard = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 0.9, 0.15),
      new THREE.MeshStandardMaterial({ color: 0x30336b, roughness: 0.55, metalness: 0.05 })
    );
    headboard.position.set(0, 0.55, -1.65);
    headboard.castShadow = true;
    headboard.receiveShadow = true;
    room.add(headboard);

    // Fluffy White Pillow on left side of mattress where Cat's head rests when lying horizontally
    const pillowMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45, metalness: 0.0 });
    const pillow = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.75, 20, 20), pillowMat);
    pillow.position.set(-0.65, 0.30, -0.65);
    pillow.rotation.set(0, 0, 0.1);
    pillow.castShadow = true;
    room.add(pillow);

    // Cute 3D Teddy Bear (Gấu bông ôm ngủ) sitting next to pillow on bed
    const teddy = this.createTeddyBear();
    teddy.position.set(-0.65, 0.28, -1.25);
    teddy.rotation.y = 0.25;
    room.add(teddy);

    // Bedside Rug in front of bed where Tom stands
    const rugMat = new THREE.MeshStandardMaterial({ color: 0x6c5ce7, roughness: 0.85 });
    const rug = new THREE.Mesh(new THREE.CircleGeometry(1.2, 48), rugMat);
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, 0.015, 0.15);
    rug.receiveShadow = true;
    room.add(rug);

    // Bedside Table
    const tableMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, 0.6, 32),
      new THREE.MeshStandardMaterial({ color: 0x535c68, roughness: 0.55, metalness: 0.05 })
    );
    tableMesh.position.set(-1.8, 0.3, -0.4);
    tableMesh.castShadow = true;
    tableMesh.receiveShadow = true;
    room.add(tableMesh);

    // Bedside Night Lamp (Talking Tom signature lamp)
    const lampMat = new THREE.MeshStandardMaterial({
      color: 0xfffa65,
      emissive: 0xffd32a,
      emissiveIntensity: 0.85,
      roughness: 0.3
    });
    const lampMesh = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.42, 32), lampMat);
    lampMesh.position.set(-1.8, 0.8, -0.4);
    lampMesh.name = 'night_lamp';
    lampMesh.castShadow = true;
    room.add(lampMesh);

    const lampLight = new THREE.PointLight(0xfffa65, 1.4, 6);
    lampLight.position.set(-1.8, 0.8, -0.4);
    room.add(lampLight);

    // 3D Quilted Blanket (covers cat horizontally from chest to paws when sleeping)
    const blanketGroup = new THREE.Group();
    blanketGroup.position.set(0.18, 0.36, -0.65);
    const blanketMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.16, 1.4),
      new THREE.MeshStandardMaterial({ color: 0x686de0, roughness: 0.82 })
    );
    blanketMesh.castShadow = true;
    blanketGroup.add(blanketMesh);
    blanketGroup.visible = false;
    room.add(blanketGroup);

    return { group: room, lampMesh, lampLight, blanketGroup };
  }

  public switchRoom(room: RoomType) {
    this.currentRoom = room;
  }

  public setLampOn(isOn: boolean) {
    this.nightLampLight.intensity = isOn ? 1.4 : 0.05;
    const mat = this.nightLampMesh.material as THREE.MeshStandardMaterial;
    mat.emissiveIntensity = isOn ? 0.85 : 0.02;
  }

  public setBlanketCovered(covered: boolean) {
    this.bedBlanketGroup.visible = covered;
  }

  public setToiletDoorOpen(isOpen: boolean) {
    this.toiletDoorGroup.rotation.y = isOpen ? -Math.PI / 2 : 0;
  }

  // ==========================================
  // Cute 3D Cartoon Teddy Bear (Gấu bông ôm ngủ)
  // ==========================================
  private createTeddyBear(): THREE.Group {
    const bear = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({ color: 0xba7a44, roughness: 0.8 }); // Honey brown
    const muzzleMat = new THREE.MeshStandardMaterial({ color: 0xf5deb3, roughness: 0.7 }); // Cream
    const darkMat = new THREE.MeshBasicMaterial({ color: 0x1a1a1a });
    const earPadMat = new THREE.MeshStandardMaterial({ color: 0xffb6c1, roughness: 0.7 }); // Pink

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), furMat);
    head.position.y = 0.32;
    bear.add(head);

    // Muzzle
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), muzzleMat);
    muzzle.position.set(0, 0.28, 0.14);
    muzzle.scale.set(1.1, 0.8, 0.9);
    bear.add(muzzle);

    // Nose
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 10), darkMat);
    nose.position.set(0, 0.31, 0.21);
    bear.add(nose);

    // Eyes
    const eye1 = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), darkMat);
    eye1.position.set(-0.065, 0.35, 0.16);
    const eye2 = eye1.clone();
    eye2.position.x = 0.065;
    bear.add(eye1);
    bear.add(eye2);

    // Round Ears
    const ear1 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), furMat);
    ear1.position.set(-0.14, 0.45, 0.02);
    const earPad1 = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 10), earPadMat);
    earPad1.position.set(-0.14, 0.45, 0.05);
    const ear2 = ear1.clone();
    ear2.position.x = 0.14;
    const earPad2 = earPad1.clone();
    earPad2.position.x = 0.14;
    bear.add(ear1);
    bear.add(earPad1);
    bear.add(ear2);
    bear.add(earPad2);

    // Plump Torso
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), furMat);
    torso.position.y = 0.12;
    torso.scale.set(1.0, 1.15, 0.95);
    bear.add(torso);

    // Cute hug arms
    const arm1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.15, 10, 10), furMat);
    arm1.position.set(-0.18, 0.16, 0.08);
    arm1.rotation.z = -0.4;
    arm1.rotation.x = 0.6;
    const arm2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.15, 10, 10), furMat);
    arm2.position.set(0.18, 0.16, 0.08);
    arm2.rotation.z = 0.4;
    arm2.rotation.x = 0.6;
    bear.add(arm1);
    bear.add(arm2);

    // Feet sticking forward with pink pads
    const foot1 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), furMat);
    foot1.position.set(-0.12, 0.02, 0.14);
    foot1.scale.set(1.0, 0.7, 1.3);
    const footPad1 = new THREE.Mesh(new THREE.CircleGeometry(0.045, 12), earPadMat);
    footPad1.position.set(-0.12, 0.03, 0.24);
    footPad1.rotation.x = -0.2;
    const foot2 = foot1.clone();
    foot2.position.x = 0.12;
    const footPad2 = footPad1.clone();
    footPad2.position.x = 0.12;
    bear.add(foot1);
    bear.add(footPad1);
    bear.add(foot2);
    bear.add(footPad2);

    bear.name = 'teddy_bear';
    return bear;
  }

  public update(delta: number) {
    const targetX = this.targetPositions.get(this.currentRoom) || 0;
    this.group.position.x = THREE.MathUtils.lerp(this.group.position.x, targetX, delta * 8);
  }

  public dispose() {
    this.group.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material.dispose();
        }
      }
    });
  }
}
