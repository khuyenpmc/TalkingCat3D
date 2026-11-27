import * as THREE from 'three';

export type CatGender = 'boy' | 'girl'; // 'boy' = Tom, 'girl' = Angela
export type CatOutfit = 'dress' | 'skirt' | 'tshirt' | 'police';

export interface FurColorPreset {
  name: string;
  primary: number;
  secondary: number;
  tummy: number;
  innerEar: number;
}

export interface ToothStain {
  id: string;
  mesh: THREE.Mesh;
  isCleaned: boolean;
}

export interface FoamPatch {
  id: string;
  group: THREE.Group;
  initialPos: THREE.Vector3;
  targetScale: number;
  currentScale: number;
  isLathered: boolean;
}

export const FUR_PRESETS: FurColorPreset[] = [
  { name: 'Xám Tom', primary: 0x747d8c, secondary: 0x57606f, tummy: 0xf5f6fa, innerEar: 0xffb8b8 },
  { name: 'Trắng Angela', primary: 0xf7f4f2, secondary: 0xe6e0dc, tummy: 0xf7f4f2, innerEar: 0xf29cb8 },
  { name: 'Vàng cam', primary: 0xffa552, secondary: 0xf7b731, tummy: 0xfff8d6, innerEar: 0xfda7df },
  { name: 'Tuxedo', primary: 0x3b4454, secondary: 0x2c3440, tummy: 0xffffff, innerEar: 0xffb8b8 },
  { name: 'Hồng phấn', primary: 0xffb8e6, secondary: 0xf78fb3, tummy: 0xffeef6, innerEar: 0xff85a2 },
  { name: 'Xanh pastel', primary: 0x82ccdd, secondary: 0x60a3bc, tummy: 0xf8f9fa, innerEar: 0xffb8b8 }
];

export class CatCharacter {
  public group: THREE.Group;
  public gender: CatGender = 'boy';

  // Hierarchy parts for procedural animation
  public headGroup: THREE.Group;
  public jawGroup: THREE.Group;
  public bodyGroup: THREE.Group;
  public leftArmGroup: THREE.Group;
  public rightArmGroup: THREE.Group;
  public leftLegGroup: THREE.Group;
  public rightLegGroup: THREE.Group;
  public leftEarGroup: THREE.Group;
  public rightEarGroup: THREE.Group;
  public leftEyebrow: THREE.Mesh;
  public rightEyebrow: THREE.Mesh;
  public leftEyelid: THREE.Mesh;
  public rightEyelid: THREE.Mesh;
  public leftPupil: THREE.Mesh;
  public rightPupil: THREE.Mesh;
  public tailSegments: THREE.Group[] = [];
  public tagMesh: THREE.Mesh;
  public starsGroup: THREE.Group;

  // Gender accessories
  public eyelashesGroup: THREE.Group;
  public ribbonBowGroup: THREE.Group;
  public hairTuftGroup: THREE.Group;
  public foreheadStripesGroup: THREE.Group;
  public angelaDressGroup: THREE.Group;
  private outfitDressGroup: THREE.Group;
  private outfitSkirtGroup: THREE.Group;
  private outfitTshirtGroup: THREE.Group;
  private outfitPoliceGroup: THREE.Group;
  private hatGroup: THREE.Group;
  private cuteHatMeshGroup: THREE.Group;
  private policeCapGroup: THREE.Group;
  private glassesGroup: THREE.Group;
  private currentOutfit: CatOutfit = 'dress';
  private collarVisualGroup: THREE.Group;
  private closedSmileGroup: THREE.Group;
  private openMouthGroup: THREE.Group;
  private openEyesGroup: THREE.Group;
  private sleepingEyesGroup: THREE.Group;

  // Dirt & Fly indicators
  public dirtPatchesGroup: THREE.Group;
  public cartoonFlyGroup: THREE.Group;

  // Food Stains on Teeth & Interactive Soap Foam Patches
  public teethStains: ToothStain[] = [];
  public foamPatches: FoamPatch[] = [];

  // Hit target proxies for Raycasting (Transparent, visible: true)
  public hitHead: THREE.Mesh;
  public hitBelly: THREE.Mesh;
  public hitTail: THREE.Mesh;
  public hitTag: THREE.Mesh;
  public hitLeftArm: THREE.Mesh;
  public hitRightArm: THREE.Mesh;
  public hitLeftFoot: THREE.Mesh;
  public hitRightFoot: THREE.Mesh;
  public hitLeftEar: THREE.Mesh;
  public hitRightEar: THREE.Mesh;
  public hitLeftEye: THREE.Mesh;
  public hitRightEye: THREE.Mesh;

  // Materials
  private furMaterial: THREE.MeshStandardMaterial;
  private tummyMaterial: THREE.MeshStandardMaterial;
  private innerEarMaterial: THREE.MeshStandardMaterial;
  private pupilMaterial: THREE.MeshStandardMaterial;
  private irisMaterial: THREE.MeshStandardMaterial;
  private collarMaterial: THREE.MeshStandardMaterial;
  private collarTexture: THREE.CanvasTexture | null = null;
  private currentPresetIndex = 0;
  private currentCatName = 'Bổng Ngô';

  // Animation states
  private isBlinking = false;
  private blinkProgress = 0;
  private nextBlinkTime = 3.0;
  private isDizzy = false;
  private dizzyTime = 0;
  private dizzyCallback: (() => void) | null = null;
  private isShivering = false;
  private shiverTime = 0;
  private isSleeping = false;
  private mouthAmplitude = 0;

  // Eye look tracking
  private targetLookX = 0;
  private targetLookY = 0;

  // Reactions
  private hitReactionTime = 0;
  private hitReactionType:
    | 'head'
    | 'belly'
    | 'tail'
    | 'foot'
    | 'left_arm'
    | 'right_arm'
    | 'left_foot'
    | 'right_foot'
    | 'left_ear'
    | 'right_ear'
    | 'dance'
    | 'wave'
    | 'shake_head'
    | 'tummy_rub'
    | 'stretch'
    | null = null;

  // Listening state (Paw cupping ear attentively)
  private isListeningToToddler = false;

  // Waddling Walk State
  private isWalking = false;
  private walkTargetX = 0;
  private walkCallback: (() => void) | null = null;
  private walkProgress = 0;

  // Ground level alignment (So paws touch top of carpet perfectly)
  public baseGroundY = 0.46;

  constructor(initialName = 'Bổng Ngô', initialColorIndex = 1, initialGender: CatGender = 'girl') {
    this.group = new THREE.Group();
    this.group.position.set(0, this.baseGroundY, 0);
    this.gender = initialGender;
    this.currentCatName = initialName;
    this.currentPresetIndex = initialColorIndex;

    const preset = FUR_PRESETS[initialColorIndex] || FUR_PRESETS[1];

    // Shading materials — soft, warm, toddler-friendly PBR
    this.furMaterial = new THREE.MeshStandardMaterial({
      color: preset.primary,
      roughness: 0.68,
      metalness: 0.0,
      envMapIntensity: 0.35
    });
    this.tummyMaterial = new THREE.MeshStandardMaterial({
      color: preset.tummy,
      roughness: 0.62,
      metalness: 0.0,
      envMapIntensity: 0.25
    });
    this.innerEarMaterial = new THREE.MeshStandardMaterial({
      color: preset.innerEar,
      roughness: 0.48,
      metalness: 0.0,
      envMapIntensity: 0.2
    });
    // Glossy vivid Talking Angela sky-blue/aqua eyes
    this.irisMaterial = new THREE.MeshStandardMaterial({
      color: initialGender === 'girl' ? 0x29b6f6 : 0x10ac84,
      roughness: 0.05,
      metalness: 0.08,
      envMapIntensity: 0.85
    });
    this.pupilMaterial = new THREE.MeshStandardMaterial({
      color: 0x161622,
      roughness: 0.08,
      metalness: 0.05
    });
    this.collarMaterial = new THREE.MeshStandardMaterial({
      color: initialGender === 'girl' ? 0xff6b9d : 0x2e86de,
      roughness: 0.28,
      metalness: 0.06,
      envMapIntensity: 0.5
    });

    const eyeWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.08,
      metalness: 0.02,
      envMapIntensity: 0.6
    });
    const pinkNoseMat = new THREE.MeshStandardMaterial({
      color: 0xff85a2,
      roughness: 0.28,
      metalness: 0.0,
      envMapIntensity: 0.35
    });
    const tagGoldMat = new THREE.MeshStandardMaterial({
      color: 0xffd32a,
      metalness: 0.72,
      roughness: 0.14,
      envMapIntensity: 1.0
    });
    const softBrowMat = new THREE.MeshStandardMaterial({ color: 0x6d5d6e, roughness: 0.55 });
    const pawPadMat = new THREE.MeshStandardMaterial({
      color: 0xffb8b8,
      roughness: 0.42,
      metalness: 0.0
    });

    // Invisible but Raycast-active hit proxy material
    const hitProxyMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false
    });

    // ==========================================
    // 1. TALKING TOM CARTOON ANTHRO BODY
    // ==========================================
    this.bodyGroup = new THREE.Group();
    this.bodyGroup.position.set(0, 0.6, 0);

    // Smooth pear-shaped rounded torso (no harsh cylinder edges)
    const torsoGeo = new THREE.SphereGeometry(0.45, 36, 36);
    const bodyMesh = new THREE.Mesh(torsoGeo, this.furMaterial);
    bodyMesh.scale.set(0.96, 1.24, 0.86);
    bodyMesh.position.set(0, -0.02, 0);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    this.bodyGroup.add(bodyMesh);

    // Prominent white chest & belly oval (Talking Tom signature)
    const tummyGeo = new THREE.SphereGeometry(0.36, 32, 32);
    const tummyMesh = new THREE.Mesh(tummyGeo, this.tummyMaterial);
    tummyMesh.position.set(0, -0.04, 0.21);
    tummyMesh.scale.set(0.86, 1.26, 0.52);
    tummyMesh.receiveShadow = true;
    this.bodyGroup.add(tummyMesh);

    // ==========================================
    // WARDROBE: 4 OUTFITS (Đầm công chúa, Váy xòe, Áo thun, Cảnh sát)
    // ==========================================
    this.angelaDressGroup = new THREE.Group();

    // 1. PRINCESS DRESS ('dress' - Default cute pastel pink & white ribbon dress)
    this.outfitDressGroup = new THREE.Group();
    const dressMat = new THREE.MeshStandardMaterial({ color: 0xff7eb3, roughness: 0.45, envMapIntensity: 0.35 });
    const dressTrimMat = new THREE.MeshStandardMaterial({ color: 0xfff5f8, roughness: 0.4 });
    const dressBodice = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.40, 36), dressMat);
    dressBodice.position.set(0, 0.16, 0.01);
    dressBodice.scale.set(1.0, 1.0, 0.88);
    dressBodice.castShadow = true;
    this.outfitDressGroup.add(dressBodice);

    const dressSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.58, 0.50, 40), dressMat);
    dressSkirt.position.set(0, -0.26, 0.01);
    dressSkirt.scale.set(1.0, 1.0, 0.90);
    dressSkirt.castShadow = true;
    this.outfitDressGroup.add(dressSkirt);

    const dressTrim = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.024, 10, 40), dressTrimMat);
    dressTrim.rotation.x = Math.PI / 2;
    dressTrim.scale.set(1.0, 0.90, 1.0);
    dressTrim.position.set(0, -0.50, 0.01);
    this.outfitDressGroup.add(dressTrim);

    const dressSash = new THREE.Mesh(new THREE.TorusGeometry(0.345, 0.025, 10, 36), dressTrimMat);
    dressSash.rotation.x = Math.PI / 2;
    dressSash.scale.set(1.0, 0.88, 1.0);
    dressSash.position.set(0, -0.04, 0.01);
    this.outfitDressGroup.add(dressSash);

    for (const side of [-1, 1]) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 18), dressMat);
      puff.position.set(side * 0.41, 0.29, 0.03);
      puff.castShadow = true;
      this.outfitDressGroup.add(puff);
    }
    this.angelaDressGroup.add(this.outfitDressGroup);

    // 2. SKIRT SET ('skirt' - Sky-blue top + pastel coral pleated skirt)
    this.outfitSkirtGroup = new THREE.Group();
    const topBlueMat = new THREE.MeshStandardMaterial({ color: 0x60a5fa, roughness: 0.48 });
    const skirtCoralMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.55 });
    const skirtTop = new THREE.Mesh(new THREE.CylinderGeometry(0.325, 0.35, 0.44, 36), topBlueMat);
    skirtTop.position.set(0, 0.16, 0.01);
    skirtTop.scale.set(1.0, 1.0, 0.88);
    skirtTop.castShadow = true;
    this.outfitSkirtGroup.add(skirtTop);

    const pleatedSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.56, 0.40, 36), skirtCoralMat);
    pleatedSkirt.position.set(0, -0.24, 0.01);
    pleatedSkirt.scale.set(1.0, 1.0, 0.90);
    pleatedSkirt.castShadow = true;
    this.outfitSkirtGroup.add(pleatedSkirt);

    for (const side of [-1, 1]) {
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.12, 0.16, 18), topBlueMat);
      sleeve.position.set(side * 0.41, 0.28, 0.03);
      sleeve.rotation.z = side * 0.35;
      this.outfitSkirtGroup.add(sleeve);
    }
    this.outfitSkirtGroup.visible = false;
    this.angelaDressGroup.add(this.outfitSkirtGroup);

    // 3. T-SHIRT & DENIM SHORTS ('tshirt')
    this.outfitTshirtGroup = new THREE.Group();
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0xd8569c, roughness: 0.58, envMapIntensity: 0.25 });
    const heartMat = new THREE.MeshStandardMaterial({ color: 0xf7f3f0, roughness: 0.55 });
    const denimMat = new THREE.MeshStandardMaterial({ color: 0x4b77a8, roughness: 0.72, envMapIntensity: 0.2 });
    const denimHemMat = new THREE.MeshStandardMaterial({ color: 0x8cb0d9, roughness: 0.78 });

    const shirtTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.325, 0.39, 0.56, 36), shirtMat);
    shirtTorso.position.set(0, 0.14, 0.01);
    shirtTorso.scale.set(1.0, 1.0, 0.88);
    shirtTorso.castShadow = true;
    this.outfitTshirtGroup.add(shirtTorso);

    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, -0.10);
    heartShape.bezierCurveTo(0.02, -0.09, 0.14, -0.01, 0.14, 0.06);
    heartShape.bezierCurveTo(0.14, 0.12, 0.06, 0.14, 0, 0.07);
    heartShape.bezierCurveTo(-0.06, 0.14, -0.14, 0.12, -0.14, 0.06);
    heartShape.bezierCurveTo(-0.14, -0.01, -0.02, -0.09, 0, -0.10);
    const heartGeo = new THREE.ExtrudeGeometry(heartShape, { depth: 0.025, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 3 });
    const heartMesh = new THREE.Mesh(heartGeo, heartMat);
    heartMesh.position.set(0, 0.14, 0.315);
    heartMesh.rotation.x = -0.08;
    this.outfitTshirtGroup.add(heartMesh);

    for (const side of [-1, 1]) {
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.12, 0.17, 20), shirtMat);
      sleeve.position.set(side * 0.41, 0.28, 0.03);
      sleeve.rotation.z = side * 0.35;
      sleeve.castShadow = true;
      this.outfitTshirtGroup.add(sleeve);
    }

    const shortsPelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.43, 0.28, 36), denimMat);
    shortsPelvis.position.set(0, -0.24, 0.01);
    shortsPelvis.scale.set(1.0, 1.0, 0.90);
    shortsPelvis.castShadow = true;
    this.outfitTshirtGroup.add(shortsPelvis);

    for (const side of [-1, 1]) {
      const legShort = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.165, 0.18, 24), denimMat);
      legShort.position.set(side * 0.23, -0.40, 0.0);
      this.outfitTshirtGroup.add(legShort);

      const hem = new THREE.Mesh(new THREE.TorusGeometry(0.162, 0.012, 8, 24), denimHemMat);
      hem.rotation.x = Math.PI / 2;
      hem.position.set(side * 0.23, -0.485, 0.0);
      this.outfitTshirtGroup.add(hem);
    }
    this.outfitTshirtGroup.visible = false;
    this.angelaDressGroup.add(this.outfitTshirtGroup);

    // 4. POLICE UNIFORM ('police' - Navy uniform + gold badge & belt)
    this.outfitPoliceGroup = new THREE.Group();
    const policeNavyMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.5 });
    const policePantsMat = new THREE.MeshStandardMaterial({ color: 0x172554, roughness: 0.6 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.75, roughness: 0.2 });

    const policeShirt = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.39, 0.56, 36), policeNavyMat);
    policeShirt.position.set(0, 0.14, 0.01);
    policeShirt.scale.set(1.0, 1.0, 0.88);
    policeShirt.castShadow = true;
    this.outfitPoliceGroup.add(policeShirt);

    const policeBadge = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), goldMat);
    policeBadge.scale.set(1.0, 1.0, 0.35);
    policeBadge.position.set(0.16, 0.22, 0.31);
    this.outfitPoliceGroup.add(policeBadge);

    const policeBelt = new THREE.Mesh(new THREE.TorusGeometry(0.385, 0.025, 10, 36), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.4 }));
    policeBelt.rotation.x = Math.PI / 2;
    policeBelt.scale.set(1.0, 0.88, 1.0);
    policeBelt.position.set(0, -0.08, 0.01);
    this.outfitPoliceGroup.add(policeBelt);

    const beltBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.03), goldMat);
    beltBuckle.position.set(0, -0.08, 0.35);
    this.outfitPoliceGroup.add(beltBuckle);

    const policePelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.43, 0.28, 36), policePantsMat);
    policePelvis.position.set(0, -0.24, 0.01);
    policePelvis.scale.set(1.0, 1.0, 0.90);
    this.outfitPoliceGroup.add(policePelvis);

    for (const side of [-1, 1]) {
      const pSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.12, 0.18, 18), policeNavyMat);
      pSleeve.position.set(side * 0.41, 0.28, 0.03);
      pSleeve.rotation.z = side * 0.35;
      this.outfitPoliceGroup.add(pSleeve);

      const pLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.165, 0.22, 24), policePantsMat);
      pLeg.position.set(side * 0.23, -0.42, 0.0);
      this.outfitPoliceGroup.add(pLeg);
    }
    this.outfitPoliceGroup.visible = false;
    this.angelaDressGroup.add(this.outfitPoliceGroup);

    this.angelaDressGroup.visible = (this.gender === 'girl');
    this.bodyGroup.add(this.angelaDressGroup);

    // Belly Hit proxy
    this.hitBelly = new THREE.Mesh(new THREE.SphereGeometry(0.58, 8, 8), hitProxyMat);
    this.hitBelly.name = 'hit_belly';
    this.hitBelly.position.set(0, 0, 0.1);
    this.bodyGroup.add(this.hitBelly);

    // ==========================================
    // 2. ARMS & WHITE CARTOON MITTENS
    // ==========================================
    const upperArmGeo = new THREE.CapsuleGeometry(0.098, 0.48, 20, 20);
    const mittenGeo = new THREE.SphereGeometry(0.132, 24, 24);
    const thumbGeo = new THREE.SphereGeometry(0.058, 16, 16);

    // Left Arm (angled outward -0.32 so arm & paw are always clearly visible outside clothes!)
    this.leftArmGroup = new THREE.Group();
    this.leftArmGroup.position.set(-0.44, 0.34, 0.04);
    this.leftArmGroup.rotation.z = -0.32;
    const leftArmMesh = new THREE.Mesh(upperArmGeo, this.furMaterial);
    leftArmMesh.position.y = -0.24;
    leftArmMesh.castShadow = true;
    const leftMitten = new THREE.Mesh(mittenGeo, this.tummyMaterial);
    leftMitten.position.set(0, -0.52, 0);
    leftMitten.castShadow = true;
    const leftThumb = new THREE.Mesh(thumbGeo, this.tummyMaterial);
    leftThumb.position.set(0.09, -0.49, 0.05);
    this.leftArmGroup.add(leftArmMesh);
    this.leftArmGroup.add(leftMitten);
    this.leftArmGroup.add(leftThumb);
    this.bodyGroup.add(this.leftArmGroup);

    this.hitLeftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.65, 8, 8), hitProxyMat);
    this.hitLeftArm.name = 'hit_left_arm';
    this.hitLeftArm.position.y = -0.28;
    this.leftArmGroup.add(this.hitLeftArm);

    // Right Arm (angled outward +0.32 so arm & paw are always clearly visible outside clothes!)
    this.rightArmGroup = new THREE.Group();
    this.rightArmGroup.position.set(0.44, 0.34, 0.04);
    this.rightArmGroup.rotation.z = 0.32;
    const rightArmMesh = new THREE.Mesh(upperArmGeo, this.furMaterial);
    rightArmMesh.position.y = -0.24;
    rightArmMesh.castShadow = true;
    const rightMitten = new THREE.Mesh(mittenGeo, this.tummyMaterial);
    rightMitten.position.set(0, -0.52, 0);
    rightMitten.castShadow = true;
    const rightThumb = new THREE.Mesh(thumbGeo, this.tummyMaterial);
    rightThumb.position.set(-0.09, -0.49, 0.05);
    this.rightArmGroup.add(rightArmMesh);
    this.rightArmGroup.add(rightMitten);
    this.rightArmGroup.add(rightThumb);
    this.bodyGroup.add(this.rightArmGroup);

    this.hitRightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.65, 8, 8), hitProxyMat);
    this.hitRightArm.name = 'hit_right_arm';
    this.hitRightArm.position.y = -0.28;
    this.rightArmGroup.add(this.hitRightArm);

    // ==========================================
    // 3. DIGITIGRADE LEGS & ROUNDED PAWS WITH TOE PADS
    // ==========================================
    const legGeo = new THREE.CapsuleGeometry(0.128, 0.46, 20, 20);
    const footGeo = new THREE.SphereGeometry(0.145, 24, 24);
    const toeGeo = new THREE.SphereGeometry(0.048, 14, 14);

    // Left Leg
    this.leftLegGroup = new THREE.Group();
    this.leftLegGroup.position.set(-0.24, -0.48, 0);
    const leftLegMesh = new THREE.Mesh(legGeo, this.furMaterial);
    leftLegMesh.position.y = -0.22;
    leftLegMesh.castShadow = true;
    const leftFootMesh = new THREE.Mesh(footGeo, this.tummyMaterial);
    leftFootMesh.scale.set(0.92, 0.56, 1.28);
    leftFootMesh.position.set(0, -0.49, 0.09);
    leftFootMesh.castShadow = true;
    this.leftLegGroup.add(leftLegMesh);
    this.leftLegGroup.add(leftFootMesh);
    for (let t = -1; t <= 1; t++) {
      const toe = new THREE.Mesh(toeGeo, this.tummyMaterial);
      toe.position.set(t * 0.055, -0.51, 0.24);
      toe.scale.set(0.85, 0.75, 1.1);
      this.leftLegGroup.add(toe);
    }
    const padMain = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), pawPadMat);
    padMain.rotation.x = Math.PI / 2;
    padMain.position.set(0, -0.56, 0.06);
    this.leftLegGroup.add(padMain);
    this.bodyGroup.add(this.leftLegGroup);

    this.hitLeftFoot = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.4), hitProxyMat);
    this.hitLeftFoot.name = 'hit_left_foot';
    this.hitLeftFoot.position.set(0, -0.45, 0.08);
    this.leftLegGroup.add(this.hitLeftFoot);

    // Right Leg
    this.rightLegGroup = new THREE.Group();
    this.rightLegGroup.position.set(0.24, -0.48, 0);
    const rightLegMesh = new THREE.Mesh(legGeo, this.furMaterial);
    rightLegMesh.position.y = -0.22;
    rightLegMesh.castShadow = true;
    const rightFootMesh = new THREE.Mesh(footGeo, this.tummyMaterial);
    rightFootMesh.scale.set(0.92, 0.56, 1.28);
    rightFootMesh.position.set(0, -0.49, 0.09);
    rightFootMesh.castShadow = true;
    this.rightLegGroup.add(rightLegMesh);
    this.rightLegGroup.add(rightFootMesh);
    for (let t = -1; t <= 1; t++) {
      const toe = new THREE.Mesh(toeGeo, this.tummyMaterial);
      toe.position.set(t * 0.055, -0.51, 0.24);
      toe.scale.set(0.85, 0.75, 1.1);
      this.rightLegGroup.add(toe);
    }
    const padMainR = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), pawPadMat);
    padMainR.rotation.x = Math.PI / 2;
    padMainR.position.set(0, -0.56, 0.06);
    this.rightLegGroup.add(padMainR);
    this.bodyGroup.add(this.rightLegGroup);

    this.hitRightFoot = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.4), hitProxyMat);
    this.hitRightFoot.name = 'hit_right_foot';
    this.hitRightFoot.position.set(0, -0.45, 0.08);
    this.rightLegGroup.add(this.hitRightFoot);

    // ==========================================
    // 4. GRACEFUL CURVED MY TALKING ANGELA TAIL (Smooth TubeGeometry)
    // ==========================================
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, -0.32, -0.32);
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.06, 0.06, -0.28),
      new THREE.Vector3(0.14, 0.28, -0.45),
      new THREE.Vector3(0.10, 0.55, -0.48),
      new THREE.Vector3(0.02, 0.72, -0.38)
    ]);
    const tailTubeGeo = new THREE.TubeGeometry(tailCurve, 28, 0.065, 14, false);
    const tailTubeMesh = new THREE.Mesh(tailTubeGeo, this.furMaterial);
    tailTubeMesh.castShadow = true;
    tailPivot.add(tailTubeMesh);

    const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.066, 16, 16), this.furMaterial);
    tailTip.position.set(0.02, 0.72, -0.38);
    tailTip.castShadow = true;
    tailPivot.add(tailTip);

    this.bodyGroup.add(tailPivot);
    this.tailSegments.push(tailPivot);

    // Tail Hit proxy
    this.hitTail = new THREE.Mesh(new THREE.SphereGeometry(0.38, 8, 8), hitProxyMat);
    this.hitTail.name = 'hit_tail';
    this.hitTail.position.set(0, -0.22, -0.65);
    this.bodyGroup.add(this.hitTail);

    // ==========================================
    // 5. TALKING ANGELA SMOOTH ROUNDED HEAD (Clean white face matching reference)
    // ==========================================
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 1.35, 0.05);

    // Head base (soft cute Chibi rounded face)
    const headGeo = new THREE.SphereGeometry(0.56, 40, 40);
    const headMesh = new THREE.Mesh(headGeo, this.furMaterial);
    headMesh.scale.set(1.08, 0.96, 0.95);
    headMesh.castShadow = true;
    headMesh.receiveShadow = true;
    this.headGroup.add(headMesh);

    // Slim, subtle unified muzzle (blends smoothly into face without bulging)
    const muzzleBridge = new THREE.Mesh(new THREE.SphereGeometry(0.115, 28, 28), this.tummyMaterial);
    muzzleBridge.position.set(0, -0.075, 0.485);
    muzzleBridge.scale.set(1.15, 0.58, 0.35);
    this.headGroup.add(muzzleBridge);

    // Head Hit proxy (covers entire face & cheeks)
    this.hitHead = new THREE.Mesh(new THREE.SphereGeometry(0.72, 8, 8), hitProxyMat);
    this.hitHead.name = 'hit_head';
    this.headGroup.add(this.hitHead);

    // ==========================================
    // 6. WIDE SOFT CAT EARS WITH ROSE-PINK INTERIOR
    // ==========================================
    const earGeo = new THREE.ConeGeometry(0.22, 0.40, 28);
    const innerEarGeo = new THREE.ConeGeometry(0.15, 0.30, 28);

    this.leftEarGroup = new THREE.Group();
    this.leftEarGroup.position.set(-0.42, 0.44, -0.04);
    this.leftEarGroup.rotation.set(-0.10, 0, 0.54);
    const leftEarMesh = new THREE.Mesh(earGeo, this.furMaterial);
    leftEarMesh.scale.set(1.05, 1.0, 0.72);
    const leftInnerEar = new THREE.Mesh(innerEarGeo, this.innerEarMaterial);
    leftInnerEar.position.set(0, -0.02, 0.055);
    leftInnerEar.scale.set(1.05, 1.0, 0.65);
    leftEarMesh.castShadow = true;
    this.leftEarGroup.add(leftEarMesh);
    this.leftEarGroup.add(leftInnerEar);
    this.hitLeftEar = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), hitProxyMat);
    this.hitLeftEar.name = 'hit_left_ear';
    this.leftEarGroup.add(this.hitLeftEar);
    this.headGroup.add(this.leftEarGroup);

    this.rightEarGroup = new THREE.Group();
    this.rightEarGroup.position.set(0.42, 0.44, -0.04);
    this.rightEarGroup.rotation.set(-0.10, 0, -0.54);
    const rightEarMesh = new THREE.Mesh(earGeo, this.furMaterial);
    rightEarMesh.scale.set(1.05, 1.0, 0.72);
    const rightInnerEar = new THREE.Mesh(innerEarGeo, this.innerEarMaterial);
    rightInnerEar.position.set(0, -0.02, 0.055);
    rightInnerEar.scale.set(1.05, 1.0, 0.65);
    rightEarMesh.castShadow = true;
    this.rightEarGroup.add(rightEarMesh);
    this.rightEarGroup.add(rightInnerEar);
    this.hitRightEar = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), hitProxyMat);
    this.hitRightEar.name = 'hit_right_ear';
    this.rightEarGroup.add(this.hitRightEar);
    this.headGroup.add(this.rightEarGroup);

    // ==========================================
    // 7. GENDER ACCESSORIES (TOM TUFT ONLY; ANGELA HAS CLEAN HEAD IN REFERENCE)
    // ==========================================
    this.ribbonBowGroup = new THREE.Group();
    this.ribbonBowGroup.visible = false; // Clean head matching reference images
    this.headGroup.add(this.ribbonBowGroup);

    this.hairTuftGroup = new THREE.Group();
    this.hairTuftGroup.position.set(0, 0.58, 0.08);
    const tuft1 = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 12), this.furMaterial);
    tuft1.rotation.set(-0.35, 0, 0.25);
    const tuft2 = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 12), this.furMaterial);
    tuft2.rotation.set(-0.3, 0, -0.2);
    tuft2.position.set(0.09, 0, 0);
    this.hairTuftGroup.add(tuft1);
    this.hairTuftGroup.add(tuft2);
    this.hairTuftGroup.visible = (this.gender === 'boy');
    this.headGroup.add(this.hairTuftGroup);

    // ==========================================
    // 8. MY TALKING ANGELA HUGE LUMINOUS ANIME EYES & SPARKLES
    // ==========================================
    const eyeGeo = new THREE.SphereGeometry(0.185, 32, 32);
    const eyelidGeo = new THREE.SphereGeometry(0.19, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2);
    const irisGeo = new THREE.SphereGeometry(0.135, 28, 28);
    const pupilGeo = new THREE.SphereGeometry(0.075, 20, 20);

    // Gentle thin arched eyebrows (rotated horizontal so all expressions stay natural)
    const browGeo = new THREE.CapsuleGeometry(0.014, 0.15, 10, 12);
    browGeo.rotateZ(Math.PI / 2);
    this.leftEyebrow = new THREE.Mesh(browGeo, softBrowMat);
    this.leftEyebrow.position.set(-0.22, 0.27, 0.43);
    this.leftEyebrow.rotation.set(-0.22, 0, 0.18);
    this.headGroup.add(this.leftEyebrow);

    this.rightEyebrow = new THREE.Mesh(browGeo, softBrowMat);
    this.rightEyebrow.position.set(0.22, 0.27, 0.43);
    this.rightEyebrow.rotation.set(-0.22, 0, -0.18);
    this.headGroup.add(this.rightEyebrow);

    this.openEyesGroup = new THREE.Group();
    this.headGroup.add(this.openEyesGroup);

    // Simple cute closed-eye curves ("︶ ︶") when sleeping
    this.sleepingEyesGroup = new THREE.Group();
    const sleepEyeMat = new THREE.MeshBasicMaterial({ color: 0x2d2438 });
    for (const side of [-1, 1]) {
      const cx = side * 0.21;
      const sleepCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(cx - 0.11, 0.10, 0.49),
        new THREE.Vector3(cx - 0.055, 0.045, 0.515),
        new THREE.Vector3(cx, 0.032, 0.522),
        new THREE.Vector3(cx + 0.055, 0.045, 0.515),
        new THREE.Vector3(cx + 0.11, 0.10, 0.49)
      ]);
      const sleepMesh = new THREE.Mesh(
        new THREE.TubeGeometry(sleepCurve, 20, 0.011, 8, false),
        sleepEyeMat
      );
      this.sleepingEyesGroup.add(sleepMesh);
    }
    this.sleepingEyesGroup.visible = false;
    this.headGroup.add(this.sleepingEyesGroup);

    // Left Eye
    const leftEyeGroup = new THREE.Group();
    leftEyeGroup.position.set(-0.21, 0.08, 0.41);
    const leftEyeWhite = new THREE.Mesh(eyeGeo, eyeWhiteMat);
    leftEyeWhite.scale.set(1.0, 1.25, 0.6);

    this.leftPupil = new THREE.Group() as unknown as THREE.Mesh;
    const leftIris = new THREE.Mesh(irisGeo, this.irisMaterial);
    leftIris.position.set(0, 0, 0.08);
    leftIris.scale.set(1.0, 1.2, 0.5);
    const leftPupilBlack = new THREE.Mesh(pupilGeo, this.pupilMaterial);
    leftPupilBlack.position.set(0, 0, 0.12);
    leftPupilBlack.scale.set(1.0, 1.2, 0.4);

    // Dual glossy highlight sparkles (Talking Tom signature gloss)
    const sparkle1 = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), eyeWhiteMat);
    sparkle1.position.set(0.028, 0.05, 0.15);
    const sparkle2 = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), eyeWhiteMat);
    sparkle2.position.set(-0.025, -0.035, 0.15);

    this.leftPupil.add(leftIris);
    this.leftPupil.add(leftPupilBlack);
    this.leftPupil.add(sparkle1);
    this.leftPupil.add(sparkle2);

    this.leftEyelid = new THREE.Mesh(eyelidGeo, this.furMaterial);
    this.leftEyelid.rotation.x = Math.PI;
    this.leftEyelid.scale.set(1.04, 1.3, 0.7);

    leftEyeGroup.add(leftEyeWhite);
    leftEyeGroup.add(this.leftPupil);
    leftEyeGroup.add(this.leftEyelid);
    this.hitLeftEye = new THREE.Mesh(new THREE.SphereGeometry(0.20, 8, 8), hitProxyMat);
    this.hitLeftEye.name = 'hit_left_eye';
    this.hitLeftEye.position.set(0, 0, 0.08);
    leftEyeGroup.add(this.hitLeftEye);
    this.openEyesGroup.add(leftEyeGroup);

    // Right Eye
    const rightEyeGroup = new THREE.Group();
    rightEyeGroup.position.set(0.21, 0.08, 0.41);
    const rightEyeWhite = new THREE.Mesh(eyeGeo, eyeWhiteMat);
    rightEyeWhite.scale.set(1.0, 1.25, 0.6);

    this.rightPupil = new THREE.Group() as unknown as THREE.Mesh;
    const rightIris = new THREE.Mesh(irisGeo, this.irisMaterial);
    rightIris.position.set(0, 0, 0.08);
    rightIris.scale.set(1.0, 1.2, 0.5);
    const rightPupilBlack = new THREE.Mesh(pupilGeo, this.pupilMaterial);
    rightPupilBlack.position.set(0, 0, 0.12);
    rightPupilBlack.scale.set(1.0, 1.2, 0.4);

    const sparkle1R = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), eyeWhiteMat);
    sparkle1R.position.set(0.028, 0.05, 0.15);
    const sparkle2R = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), eyeWhiteMat);
    sparkle2R.position.set(-0.025, -0.035, 0.15);

    this.rightPupil.add(rightIris);
    this.rightPupil.add(rightPupilBlack);
    this.rightPupil.add(sparkle1R);
    this.rightPupil.add(sparkle2R);

    this.rightEyelid = new THREE.Mesh(eyelidGeo, this.furMaterial);
    this.rightEyelid.rotation.x = Math.PI;
    this.rightEyelid.scale.set(1.04, 1.3, 0.7);

    rightEyeGroup.add(rightEyeWhite);
    rightEyeGroup.add(this.rightPupil);
    rightEyeGroup.add(this.rightEyelid);
    this.hitRightEye = new THREE.Mesh(new THREE.SphereGeometry(0.20, 8, 8), hitProxyMat);
    this.hitRightEye.name = 'hit_right_eye';
    this.hitRightEye.position.set(0, 0, 0.08);
    rightEyeGroup.add(this.hitRightEye);
    this.openEyesGroup.add(rightEyeGroup);

    // Angela 2014 Graceful Winged Eyelashes & Upper Lash Rim
    this.eyelashesGroup = new THREE.Group();
    const lashMat = new THREE.MeshStandardMaterial({ color: 0x221c2a, roughness: 0.4 });
    const lashGeo = new THREE.CapsuleGeometry(0.006, 0.085, 6, 8);
    // Subtle curved upper eyeliner arc for each eye
    const linerGeo = new THREE.TorusGeometry(0.165, 0.012, 8, 24, Math.PI * 0.72);
    const leftLiner = new THREE.Mesh(linerGeo, lashMat);
    leftLiner.position.set(-0.21, 0.09, 0.45);
    leftLiner.rotation.z = Math.PI * 0.18;
    leftLiner.scale.set(1.0, 1.22, 0.6);
    this.eyelashesGroup.add(leftLiner);

    const rightLiner = new THREE.Mesh(linerGeo, lashMat);
    rightLiner.position.set(0.21, 0.09, 0.45);
    rightLiner.rotation.z = Math.PI * 0.10;
    rightLiner.scale.set(1.0, 1.22, 0.6);
    this.eyelashesGroup.add(rightLiner);

    // 3 cute fanning winged lashes on outer upper corner of each eye
    for (let l = 0; l < 3; l++) {
      const lashL = new THREE.Mesh(lashGeo, lashMat);
      lashL.position.set(-0.33 - l * 0.025, 0.20 - l * 0.028, 0.44);
      lashL.rotation.set(-0.2, 0, 0.65 + l * 0.26);
      this.eyelashesGroup.add(lashL);

      const lashR = new THREE.Mesh(lashGeo, lashMat);
      lashR.position.set(0.33 + l * 0.025, 0.20 - l * 0.028, 0.44);
      lashR.rotation.set(-0.2, 0, -0.65 - l * 0.26);
      this.eyelashesGroup.add(lashR);
    }
    this.eyelashesGroup.visible = (this.gender === 'girl');
    this.headGroup.add(this.eyelashesGroup);

    // ==========================================
    // 9. SLIM CUTE NOSE, DELICATE SMILE & FINE WHISKERS
    // ==========================================
    const noseGeo = new THREE.SphereGeometry(0.024, 20, 20);
    const noseMesh = new THREE.Mesh(noseGeo, pinkNoseMat);
    noseMesh.scale.set(1.25, 0.76, 0.55);
    noseMesh.position.set(0, -0.032, 0.532);
    this.headGroup.add(noseMesh);

    // Subtle nose highlight
    const noseHighlight = new THREE.Mesh(
      new THREE.SphereGeometry(0.007, 10, 10),
      eyeWhiteMat
    );
    noseHighlight.position.set(-0.008, -0.025, 0.545);
    this.headGroup.add(noseHighlight);

    // Delicate thin closed smile matching favicon.svg (only visible when mouth is closed)
    this.closedSmileGroup = new THREE.Group();
    const smileMat = new THREE.MeshBasicMaterial({ color: 0x6d4c54 });
    const smileCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.052, -0.068, 0.518),
      new THREE.Vector3(-0.026, -0.084, 0.525),
      new THREE.Vector3(0, -0.070, 0.528),
      new THREE.Vector3(0.026, -0.084, 0.525),
      new THREE.Vector3(0.052, -0.068, 0.518)
    ]);
    const smileGeo = new THREE.TubeGeometry(smileCurve, 24, 0.0032, 8, false);
    const smileMesh = new THREE.Mesh(smileGeo, smileMat);
    this.closedSmileGroup.add(smileMesh);
    this.headGroup.add(this.closedSmileGroup);

    // Fine delicate light-grey whiskers matching reference images
    const whiteWhiskerMat = new THREE.MeshStandardMaterial({ color: 0xd6d0cc, roughness: 0.4 });
    const whiskerGeo = new THREE.CylinderGeometry(0.0032, 0.0022, 0.30, 8);
    for (let side = -1; side <= 1; side += 2) {
      for (let w = -1; w <= 1; w++) {
        const whisker = new THREE.Mesh(whiskerGeo, whiteWhiskerMat);
        whisker.position.set(side * 0.33, -0.08 + w * 0.032, 0.47);
        whisker.rotation.z = side * (Math.PI / 2 + w * 0.14);
        whisker.rotation.y = side * 0.25;
        this.headGroup.add(whisker);
      }
    }

    // Talking Tom Forehead Tabby Stripes (only visible in 'boy' Tom mode; Angela has clean smooth forehead)
    this.foreheadStripesGroup = new THREE.Group();
    const stripeMat = new THREE.MeshStandardMaterial({ color: preset.secondary, roughness: 0.75 });
    const centerStripe = new THREE.Mesh(new THREE.CapsuleGeometry(0.020, 0.14, 8, 10), stripeMat);
    centerStripe.position.set(0, 0.36, 0.44);
    centerStripe.rotation.x = -0.36;
    this.foreheadStripesGroup.add(centerStripe);

    const leftStripe = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.11, 8, 10), stripeMat);
    leftStripe.position.set(-0.10, 0.34, 0.43);
    leftStripe.rotation.set(-0.36, 0, 0.22);
    this.foreheadStripesGroup.add(leftStripe);

    const rightStripe = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.11, 8, 10), stripeMat);
    rightStripe.position.set(0.10, 0.34, 0.43);
    rightStripe.rotation.set(-0.36, 0, -0.22);
    this.foreheadStripesGroup.add(rightStripe);
    this.foreheadStripesGroup.visible = (this.gender === 'boy');
    this.headGroup.add(this.foreheadStripesGroup);

    // ==========================================
    // 10. SLIM & REFINED MOUTH (Hidden when closed so chin/tongue never poke out)
    // ==========================================
    this.openMouthGroup = new THREE.Group();
    this.openMouthGroup.visible = false;

    // Warm soft rose-berry inner mouth oval
    const mouthCavityGeo = new THREE.SphereGeometry(0.088, 24, 20);
    const mouthCavityMat = new THREE.MeshBasicMaterial({ color: 0xb84a62 });
    const mouthCavity = new THREE.Mesh(mouthCavityGeo, mouthCavityMat);
    mouthCavity.scale.set(1.05, 0.65, 0.28);
    mouthCavity.position.set(0, -0.105, 0.495);
    this.openMouthGroup.add(mouthCavity);

    // Sparkling bright white tooth material
    const toothMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.12,
      metalness: 0.04
    });

    // Clean, slim upper tooth arch
    const upperTeethGroup = new THREE.Group();
    upperTeethGroup.position.set(0, -0.082, 0.512);
    const upperArchGeo = new THREE.CapsuleGeometry(0.012, 0.07, 10, 12);
    upperArchGeo.rotateZ(Math.PI / 2);
    const upperArchMesh = new THREE.Mesh(upperArchGeo, toothMat);
    upperArchMesh.scale.set(1.0, 0.85, 0.6);
    upperTeethGroup.add(upperArchMesh);
    this.openMouthGroup.add(upperTeethGroup);

    this.headGroup.add(this.openMouthGroup);

    // Lower Jaw Group (slim chin + tongue/lower teeth hidden until mouth opens)
    this.jawGroup = new THREE.Group();
    this.jawGroup.position.set(0, -0.125, 0.43);

    const chinMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 24, 24),
      this.furMaterial
    );
    chinMesh.scale.set(1.05, 0.42, 0.55);
    chinMesh.position.set(0, -0.035, 0.03);
    this.jawGroup.add(chinMesh);

    // Cute pink tongue (only visible when mouth opens)
    const tongueMesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.036, 0.055, 12, 12),
      pinkNoseMat
    );
    tongueMesh.position.set(0, 0.005, 0.068);
    tongueMesh.rotation.x = Math.PI / 2.4;
    tongueMesh.name = 'cat_tongue';
    this.jawGroup.add(tongueMesh);

    // Clean, slim lower tooth arch (only visible when mouth opens)
    const lowerTeethGroup = new THREE.Group();
    lowerTeethGroup.position.set(0, 0.012, 0.078);
    const lowerArchGeo = new THREE.CapsuleGeometry(0.010, 0.06, 10, 12);
    lowerArchGeo.rotateZ(Math.PI / 2);
    const lowerArchMesh = new THREE.Mesh(lowerArchGeo, toothMat);
    lowerArchMesh.scale.set(1.0, 0.8, 0.6);
    lowerTeethGroup.add(lowerArchMesh);

    this.jawGroup.add(lowerTeethGroup);
    this.jawGroup.visible = false; // Hidden when closed so nothing pokes out of the closed smile!
    this.headGroup.add(this.jawGroup);

    // Food Stains Stuck on Teeth ("thức ăn dính răng, đánh tới đâu sạch tới đó")
    const stainCrumbGeo = new THREE.BoxGeometry(0.038, 0.038, 0.025);

    const createStain = (
      id: string,
      color: number,
      pos: THREE.Vector3,
      parent: THREE.Group
    ) => {
      const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.6 });
      const mesh = new THREE.Mesh(stainCrumbGeo, mat);
      mesh.position.copy(pos);
      parent.add(mesh);
      this.teethStains.push({ id, mesh, isCleaned: false });
    };

    // 5 food stains neatly aligned on slimmed upper & lower tooth arches
    createStain('stain_spinach', 0x27ae60, new THREE.Vector3(-0.028, 0.0, 0.012), upperTeethGroup);
    createStain('stain_corn', 0xf1c40f, new THREE.Vector3(0.0, 0.0, 0.012), upperTeethGroup);
    createStain('stain_carrot', 0xe67e22, new THREE.Vector3(0.028, 0.0, 0.012), upperTeethGroup);
    createStain('stain_chocolate', 0x795548, new THREE.Vector3(-0.02, 0.0, 0.012), lowerTeethGroup);
    createStain('stain_candy', 0xe74c3c, new THREE.Vector3(0.02, 0.0, 0.012), lowerTeethGroup);

    // ==========================================
    // INTERACTIVE SOAP FOAM PATCHES ("chà xà phòng bọt dính người, xịt nước bọt trôi")
    // ==========================================
    const foamMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.15,
      metalness: 0.05,
      transparent: true,
      opacity: 0.94
    });

    const createFoamCluster = (id: string, pos: THREE.Vector3, parent: THREE.Group) => {
      const group = new THREE.Group();
      group.position.copy(pos);
      const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), foamMat);
      const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), foamMat);
      s2.position.set(0.04, 0.03, 0.02);
      const s3 = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), foamMat);
      s3.position.set(-0.035, -0.02, 0.02);
      const s4 = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), foamMat);
      s4.position.set(0.01, -0.035, 0.03);
      group.add(s1);
      group.add(s2);
      group.add(s3);
      group.add(s4);

      group.scale.set(0, 0, 0);
      group.visible = false;
      parent.add(group);

      this.foamPatches.push({
        id,
        group,
        initialPos: pos.clone(),
        targetScale: 0,
        currentScale: 0,
        isLathered: false
      });
    };

    // Head foam patches
    createFoamCluster('foam_head_top', new THREE.Vector3(0, 0.45, 0.2), this.headGroup);
    createFoamCluster('foam_head_forehead', new THREE.Vector3(0, 0.28, 0.48), this.headGroup);
    createFoamCluster('foam_head_cheek_l', new THREE.Vector3(-0.35, -0.05, 0.42), this.headGroup);
    createFoamCluster('foam_head_cheek_r', new THREE.Vector3(0.35, -0.05, 0.42), this.headGroup);
    createFoamCluster('foam_ear_l', new THREE.Vector3(-0.32, 0.48, 0.12), this.headGroup);
    createFoamCluster('foam_ear_r', new THREE.Vector3(0.32, 0.48, 0.12), this.headGroup);

    // Torso / Belly foam patches
    createFoamCluster('foam_chest_c', new THREE.Vector3(0, 0.35, 0.44), this.bodyGroup);
    createFoamCluster('foam_chest_l', new THREE.Vector3(-0.25, 0.35, 0.42), this.bodyGroup);
    createFoamCluster('foam_chest_r', new THREE.Vector3(0.25, 0.35, 0.42), this.bodyGroup);
    createFoamCluster('foam_shoulder_l', new THREE.Vector3(-0.32, 0.42, 0.35), this.bodyGroup);
    createFoamCluster('foam_shoulder_r', new THREE.Vector3(0.32, 0.42, 0.35), this.bodyGroup);
    createFoamCluster('foam_belly_c', new THREE.Vector3(0, 0.1, 0.50), this.bodyGroup);
    createFoamCluster('foam_belly_mid', new THREE.Vector3(0, -0.15, 0.52), this.bodyGroup);
    createFoamCluster('foam_belly_l', new THREE.Vector3(-0.24, -0.12, 0.46), this.bodyGroup);
    createFoamCluster('foam_belly_r', new THREE.Vector3(0.24, -0.12, 0.46), this.bodyGroup);
    createFoamCluster('foam_belly_low', new THREE.Vector3(0, -0.32, 0.46), this.bodyGroup);

    // Arm & Leg foam patches
    createFoamCluster('foam_arm_l_up', new THREE.Vector3(0, -0.12, 0.12), this.leftArmGroup);
    createFoamCluster('foam_arm_l_mid', new THREE.Vector3(0, -0.32, 0.12), this.leftArmGroup);
    createFoamCluster('foam_arm_r_up', new THREE.Vector3(0, -0.12, 0.12), this.rightArmGroup);
    createFoamCluster('foam_arm_r_mid', new THREE.Vector3(0, -0.32, 0.12), this.rightArmGroup);
    createFoamCluster('foam_leg_l', new THREE.Vector3(-0.16, -0.62, 0.35), this.bodyGroup);
    createFoamCluster('foam_leg_r', new THREE.Vector3(0.16, -0.62, 0.35), this.bodyGroup);

    // ==========================================
    // 11. SLENDER COLLAR, PETITE BOW TIE & COMPACT MEDAL (Tom only; Angela has clean neck)
    // ==========================================
    this.collarVisualGroup = new THREE.Group();
    const collarGeo = new THREE.TorusGeometry(0.38, 0.024, 16, 32);
    const collarMesh = new THREE.Mesh(collarGeo, this.collarMaterial);
    collarMesh.position.set(0, -0.45, 0.05);
    collarMesh.rotation.x = Math.PI / 2 + 0.1;
    this.collarVisualGroup.add(collarMesh);

    // Petite cute bow tie attached neatly to the collar
    const collarBowGroup = new THREE.Group();
    collarBowGroup.position.set(0, -0.47, 0.38);
    collarBowGroup.rotation.x = 0.15;
    const cBowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), this.collarMaterial);
    const cBowLeft = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.09, 12), this.collarMaterial);
    cBowLeft.rotation.z = Math.PI / 2;
    cBowLeft.position.set(-0.05, 0, 0);
    const cBowRight = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.09, 12), this.collarMaterial);
    cBowRight.rotation.z = -Math.PI / 2;
    cBowRight.position.set(0.05, 0, 0);
    collarBowGroup.add(cBowKnot);
    collarBowGroup.add(cBowLeft);
    collarBowGroup.add(cBowRight);
    this.collarVisualGroup.add(collarBowGroup);

    // Delicate compact name medal hanging underneath the bow tie
    const tagGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.016, 24);
    this.tagMesh = new THREE.Mesh(tagGeo, tagGoldMat);
    this.tagMesh.position.set(0, -0.54, 0.38);
    this.tagMesh.rotation.x = Math.PI / 2;
    this.collarVisualGroup.add(this.tagMesh);
    this.collarVisualGroup.visible = (this.gender === 'boy');
    this.headGroup.add(this.collarVisualGroup);

    this.hitTag = new THREE.Mesh(new THREE.SphereGeometry(0.20, 8, 8), hitProxyMat);
    this.hitTag.name = 'hit_collar_tag';
    this.hitTag.position.copy(this.tagMesh.position);
    this.headGroup.add(this.hitTag);

    // ==========================================
    // 11b. SELECTABLE ACCESSORIES: HAT & GLASSES
    // ==========================================
    this.hatGroup = new THREE.Group();
    this.hatGroup.position.set(0, 0.50, 0.02);

    // Cute Pastel Sun Hat / Beret
    this.cuteHatMeshGroup = new THREE.Group();
    const hatStrawMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.65 });
    const hatRibbonMat = new THREE.MeshStandardMaterial({ color: 0xff6b9d, roughness: 0.35 });
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.03, 32), hatStrawMat);
    hatBrim.castShadow = true;
    const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.18, 28), hatStrawMat);
    hatCrown.position.y = 0.10;
    const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.282, 0.282, 0.04, 28), hatRibbonMat);
    hatBand.position.y = 0.03;
    this.cuteHatMeshGroup.add(hatBrim);
    this.cuteHatMeshGroup.add(hatCrown);
    this.cuteHatMeshGroup.add(hatBand);
    this.hatGroup.add(this.cuteHatMeshGroup);

    // Police Cap (shown automatically when outfit === 'police')
    this.policeCapGroup = new THREE.Group();
    const capNavyMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.45 });
    const capVisorMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.25 });
    const capGoldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8, roughness: 0.2 });
    const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.14, 28), capNavyMat);
    capTop.position.y = 0.08;
    const capVisor = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.025, 24, 1, false, -Math.PI * 0.4, Math.PI * 0.8), capVisorMat);
    capVisor.position.set(0, 0.01, 0.12);
    const capBadge = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), capGoldMat);
    capBadge.scale.set(1, 1, 0.3);
    capBadge.position.set(0, 0.09, 0.27);
    this.policeCapGroup.add(capTop);
    this.policeCapGroup.add(capVisor);
    this.policeCapGroup.add(capBadge);
    this.policeCapGroup.visible = false;
    this.hatGroup.add(this.policeCapGroup);

    this.hatGroup.visible = false;
    this.headGroup.add(this.hatGroup);

    // Stylish Cute Round Glasses
    this.glassesGroup = new THREE.Group();
    this.glassesGroup.position.set(0, 0.08, 0.49);
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xff6b9d, roughness: 0.25, metalness: 0.2 });
    const lensMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.28,
      roughness: 0.05,
      metalness: 0.1
    });
    const rimGeo = new THREE.TorusGeometry(0.165, 0.014, 10, 28);
    const lensGeo = new THREE.CircleGeometry(0.16, 24);
    const leftRim = new THREE.Mesh(rimGeo, frameMat);
    leftRim.position.set(-0.21, 0, 0);
    const leftLens = new THREE.Mesh(lensGeo, lensMat);
    leftLens.position.set(-0.21, 0, -0.005);
    const rightRim = new THREE.Mesh(rimGeo, frameMat);
    rightRim.position.set(0.21, 0, 0);
    const rightLens = new THREE.Mesh(lensGeo, lensMat);
    rightLens.position.set(0.21, 0, -0.005);
    const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.10, 8), frameMat);
    bridge.rotation.z = Math.PI / 2;
    this.glassesGroup.add(leftRim);
    this.glassesGroup.add(leftLens);
    this.glassesGroup.add(rightRim);
    this.glassesGroup.add(rightLens);
    this.glassesGroup.add(bridge);
    this.glassesGroup.visible = false;
    this.headGroup.add(this.glassesGroup);

    this.updateCollarName(initialName);

    // ==========================================
    // 12. DIRT PATCHES & CARTOON FLY
    // ==========================================
    this.dirtPatchesGroup = new THREE.Group();
    const dirtMat = new THREE.MeshBasicMaterial({ color: 0x5d4037 });
    const dirt1 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), dirtMat);
    dirt1.position.set(-0.35, -0.05, 0.35);
    dirt1.scale.set(1.0, 0.6, 0.2);
    const dirt2 = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), dirtMat);
    dirt2.position.set(0.15, -0.15, 0.44);
    dirt2.scale.set(1.2, 0.7, 0.2);
    this.dirtPatchesGroup.add(dirt1);
    this.dirtPatchesGroup.add(dirt2);
    this.dirtPatchesGroup.visible = false;
    this.headGroup.add(this.dirtPatchesGroup);

    this.cartoonFlyGroup = new THREE.Group();
    const flyBody = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), new THREE.MeshBasicMaterial({ color: 0x111111 }));
    const flyWingMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 });
    const flyWingL = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.07), flyWingMat);
    flyWingL.position.set(-0.04, 0.02, 0);
    const flyWingR = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.07), flyWingMat);
    flyWingR.position.set(0.04, 0.02, 0);
    this.cartoonFlyGroup.add(flyBody);
    this.cartoonFlyGroup.add(flyWingL);
    this.cartoonFlyGroup.add(flyWingR);
    this.cartoonFlyGroup.visible = false;
    this.headGroup.add(this.cartoonFlyGroup);

    // ==========================================
    // 13. ORBITING STARS (DIZZINESS EFFECT)
    // ==========================================
    this.starsGroup = new THREE.Group();
    this.starsGroup.position.set(0, 0.72, 0);
    this.starsGroup.visible = false;
    const starGeo = new THREE.OctahedronGeometry(0.09, 0);
    const starMat = new THREE.MeshStandardMaterial({
      color: 0xffd32a,
      emissive: 0xffa801,
      roughness: 0.2
    });
    for (let s = 0; s < 4; s++) {
      const star = new THREE.Mesh(starGeo, starMat);
      const angle = (s / 4) * Math.PI * 2;
      star.position.set(Math.cos(angle) * 0.48, 0, Math.sin(angle) * 0.48);
      this.starsGroup.add(star);
    }
    this.headGroup.add(this.starsGroup);

    // Assemble root
    this.group.add(this.bodyGroup);
    this.group.add(this.headGroup);

    this.setCharacterGender(initialGender);
  }

  // CHARACTER GENDER SWITCH (Tom vs Angela)
  public setCharacterGender(gender: CatGender) {
    this.gender = gender;
    this.eyelashesGroup.visible = (gender === 'girl');
    this.ribbonBowGroup.visible = false; // Clean head matching reference images
    this.angelaDressGroup.visible = (gender === 'girl');
    this.collarVisualGroup.visible = (gender === 'boy');
    this.leftEyebrow.visible = (gender === 'boy');
    this.rightEyebrow.visible = (gender === 'boy');
    this.hairTuftGroup.visible = (gender === 'boy');
    this.foreheadStripesGroup.visible = (gender === 'boy');

    if (gender === 'girl') {
      this.irisMaterial.color.setHex(0x0088ee); // Vibrant ocean-blue iris matching reference
      this.collarMaterial.color.setHex(0xd8569c);
      this.setFurColor(1); // Trắng Angela
    } else {
      this.irisMaterial.color.setHex(0x10ac84); // Tom Emerald Green
      this.collarMaterial.color.setHex(0x2e86de);
      this.setFurColor(0); // Xám Tom
    }
    this.updateCollarName(this.currentCatName);
  }

  public setOutfit(outfit: CatOutfit) {
    this.currentOutfit = outfit;
    this.outfitDressGroup.visible = (outfit === 'dress');
    this.outfitSkirtGroup.visible = (outfit === 'skirt');
    this.outfitTshirtGroup.visible = (outfit === 'tshirt');
    this.outfitPoliceGroup.visible = (outfit === 'police');
    // Match hat style automatically if hat is currently worn
    this.cuteHatMeshGroup.visible = (outfit !== 'police');
    this.policeCapGroup.visible = (outfit === 'police');
  }

  public setHat(enabled: boolean) {
    this.hatGroup.visible = enabled;
    this.cuteHatMeshGroup.visible = (this.currentOutfit !== 'police');
    this.policeCapGroup.visible = (this.currentOutfit === 'police');
  }

  public setGlasses(enabled: boolean) {
    this.glassesGroup.visible = enabled;
  }

  public updateCollarName(name: string) {
    this.currentCatName = name;
    if (this.collarTexture) {
      this.collarTexture.dispose();
    }
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#FFD32A';
    ctx.beginPath();
    ctx.arc(128, 128, 120, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 12;
    ctx.strokeStyle = this.gender === 'girl' ? '#FF4757' : '#2E86DE';
    ctx.stroke();

    ctx.fillStyle = '#2C3E50';
    ctx.font = 'bold 54px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name, 128, 128, 200);

    this.collarTexture = new THREE.CanvasTexture(canvas);
    this.collarTexture.needsUpdate = true;

    const medalMat = new THREE.MeshStandardMaterial({
      map: this.collarTexture,
      metalness: 0.2,
      roughness: 0.3
    });
    this.tagMesh.material = medalMat;
  }

  public setFurColor(index: number) {
    if (index < 0 || index >= FUR_PRESETS.length) return;
    this.currentPresetIndex = index;
    const preset = FUR_PRESETS[index];
    this.furMaterial.color.setHex(preset.primary);
    this.tummyMaterial.color.setHex(preset.tummy);
    this.innerEarMaterial.color.setHex(preset.innerEar);
  }

  public getFurColorIndex() {
    return this.currentPresetIndex;
  }

  public setEyeLookAt(targetX: number, targetY: number) {
    this.targetLookX = Math.max(-0.04, Math.min(0.04, targetX * 0.04));
    this.targetLookY = Math.max(-0.03, Math.min(0.03, targetY * 0.03));
  }

  public setCleanlinessLevel(cleanliness: number) {
    const isDirty = cleanliness < 30;
    this.dirtPatchesGroup.visible = isDirty;
    this.cartoonFlyGroup.visible = isDirty;
  }

  public isWetFur = false;

  public setWet(wet: boolean) {
    this.isWetFur = wet;
    if (wet) {
      // Wet fur has glossy water reflection and sleek surface
      this.furMaterial.roughness = 0.22;
      this.furMaterial.metalness = 0.18;
    } else {
      // Dry fur is fluffy, soft, and matte
      this.furMaterial.roughness = 0.6;
      this.furMaterial.metalness = 0.04;
    }
  }

  public setMouthOpen(amplitude: number) {
    this.mouthAmplitude = Math.max(0, Math.min(1.0, amplitude));
  }

  // Interactive Foam Lather Operations (Sensitive generous touch detection)
  public latherFoamNear(worldPos: THREE.Vector3, radius = 0.85): number {
    let count = 0;
    const tempV = new THREE.Vector3();
    for (const patch of this.foamPatches) {
      patch.group.getWorldPosition(tempV);
      // XY distance check guarantees touch detection regardless of camera depth
      const dist = Math.hypot(tempV.x - worldPos.x, tempV.y - worldPos.y);
      if (dist < radius) {
        if (!patch.isLathered) {
          patch.isLathered = true;
          patch.targetScale = 1.35;
          patch.group.visible = true;
          count++;
        }
      }
    }
    return count;
  }

  public rinseFoamNear(worldPos: THREE.Vector3, radius = 0.95): number {
    let count = 0;
    const tempV = new THREE.Vector3();
    for (const patch of this.foamPatches) {
      if (patch.isLathered && patch.targetScale > 0) {
        patch.group.getWorldPosition(tempV);
        const dist = Math.hypot(tempV.x - worldPos.x, tempV.y - worldPos.y);
        if (dist < radius) {
          patch.targetScale = 0;
          count++;
        }
      }
    }
    return count;
  }

  public getLatheredFoamCount(): number {
    return this.foamPatches.filter((p) => p.isLathered && p.targetScale > 0).length;
  }

  public clearAllFoam() {
    for (const patch of this.foamPatches) {
      patch.isLathered = false;
      patch.targetScale = 0;
      patch.currentScale = 0;
      patch.group.scale.set(0, 0, 0);
      patch.group.visible = false;
      patch.group.position.copy(patch.initialPos);
    }
  }

  // Interactive Toothbrush Food Stains Operations ("thức ăn dính răng, đánh tới đâu sạch tới đó")
  public cleanStainNear(worldPos: THREE.Vector3, radius = 0.45): ToothStain | null {
    const tempV = new THREE.Vector3();
    for (const stain of this.teethStains) {
      if (!stain.isCleaned) {
        stain.mesh.getWorldPosition(tempV);
        const dist = Math.hypot(tempV.x - worldPos.x, tempV.y - worldPos.y);
        if (dist < radius) {
          stain.isCleaned = true;
          stain.mesh.visible = false;
          return stain;
        }
      }
    }
    return null;
  }

  public areAllTeethClean(): boolean {
    return this.teethStains.every((s) => s.isCleaned);
  }

  public resetTeethStains() {
    for (const stain of this.teethStains) {
      stain.isCleaned = false;
      stain.mesh.visible = true;
      stain.mesh.scale.set(1, 1, 1);
    }
  }

  public getMouthWorldPosition(): THREE.Vector3 {
    const pos = new THREE.Vector3();
    this.headGroup.getWorldPosition(pos);
    pos.y -= 0.10;
    pos.z += 0.52;
    return pos;
  }

  public getIsSleeping(): boolean {
    return this.isSleeping;
  }

  public setSleeping(sleeping: boolean) {
    this.isSleeping = sleeping;
    this.openEyesGroup.visible = !sleeping;
    this.eyelashesGroup.visible = !sleeping && (this.gender === 'girl');
    this.sleepingEyesGroup.visible = sleeping;
  }

  // Talking Tom gesture reactions
  public triggerHeadSlapReaction() {
    this.hitReactionType = 'head';
    this.hitReactionTime = 0.55;
  }

  public triggerBellyPokeReaction() {
    this.hitReactionType = 'belly';
    this.hitReactionTime = 0.65;
  }

  public triggerTailReaction() {
    this.hitReactionType = 'tail';
    this.hitReactionTime = 0.65;
  }

  public triggerFootReaction() {
    this.hitReactionType = 'foot';
    this.hitReactionTime = 0.65;
  }

  public triggerArmReaction(side: 'left' | 'right') {
    this.hitReactionType = side === 'left' ? 'left_arm' : 'right_arm';
    this.hitReactionTime = 0.65;
  }

  public triggerFootSideReaction(side: 'left' | 'right') {
    this.hitReactionType = side === 'left' ? 'left_foot' : 'right_foot';
    this.hitReactionTime = 0.65;
  }

  public triggerEarReaction(side: 'left' | 'right') {
    this.hitReactionType = side === 'left' ? 'left_ear' : 'right_ear';
    this.hitReactionTime = 0.70;
  }

  public triggerBlink() {
    this.isBlinking = true;
    this.blinkProgress = 0;
  }

  public triggerDanceAnimation(duration = 4.0) {
    this.hitReactionType = 'dance';
    this.hitReactionTime = duration;
  }

  public triggerWavePawAnimation(duration = 2.5) {
    this.hitReactionType = 'wave';
    this.hitReactionTime = duration;
  }

  public triggerRefusalHeadShake(duration = 2.5) {
    this.hitReactionType = 'shake_head';
    this.hitReactionTime = duration;
  }

  public startSpinDizzy(onComplete: () => void) {
    if (this.isDizzy) return;
    this.isDizzy = true;
    this.dizzyTime = 0;
    this.dizzyCallback = onComplete;
    this.starsGroup.visible = true;
  }

  public startShiver(duration = 2.5) {
    this.isShivering = true;
    this.shiverTime = duration;
    this.furMaterial.color.setHex(0x74b9ff);
  }

  public triggerPatReaction() {
    this.blinkProgress = 0.9;
    this.leftEyelid.rotation.x = Math.PI * 0.15;
    this.rightEyelid.rotation.x = Math.PI * 0.15;
  }

  // Talking Tom Signature: Cup Paw to Ear when Listening!
  public setListening(isListening: boolean) {
    this.isListeningToToddler = isListening;
    if (!isListening) {
      // Little enthusiastic nod when child finishes speaking
      this.headGroup.rotation.x = 0.18;
      setTimeout(() => {
        this.headGroup.rotation.x = 0;
      }, 200);
    }
  }

  public triggerTummyRub(duration = 2.2) {
    this.hitReactionType = 'tummy_rub';
    this.hitReactionTime = duration;
  }

  public triggerStretchAndYawn(duration = 2.5) {
    this.hitReactionType = 'stretch';
    this.hitReactionTime = duration;
  }

  public startWalkTo(targetX: number, onDone?: () => void) {
    this.isWalking = true;
    this.walkTargetX = targetX;
    this.walkCallback = onDone || null;
    this.walkProgress = 0;
  }

  // Stances according to room context (Sitting on chair in Kitchen, Lying on bed in Bedroom, Standing in Living/Bathroom)
  public currentStance: 'standing' | 'sitting_chair' | 'lying_bed' | 'sitting_bed' = 'standing';

  // Emotional Mood System (Sad when dirty, Sleepy when tired, Happy when clean & fed)
  public mood: 'happy' | 'neutral' | 'sad_dirty' | 'sleepy' | 'hungry' = 'neutral';

  public setMood(mood: 'happy' | 'neutral' | 'sad_dirty' | 'sleepy' | 'hungry') {
    this.mood = mood;
  }

  public setStance(stance: 'standing' | 'sitting_chair' | 'lying_bed' | 'sitting_bed') {
    this.currentStance = stance;
    this.applyCurrentStance();
  }

  public applyCurrentStance() {
    if (this.currentStance === 'standing') {
      this.leftLegGroup.visible = true;
      this.rightLegGroup.visible = true;
      this.group.position.set(0, this.baseGroundY, 0);
      this.group.rotation.set(0, 0, 0);
      this.leftLegGroup.position.set(-0.24, -0.48, 0);
      this.leftLegGroup.rotation.set(0, 0, 0);
      this.rightLegGroup.position.set(0.24, -0.48, 0);
      this.rightLegGroup.rotation.set(0, 0, 0);
      this.leftArmGroup.rotation.set(0, 0, -0.32);
      this.rightArmGroup.rotation.set(0, 0, 0.32);
    } else if (this.currentStance === 'sitting_chair') {
      // Sitting low behind dining table (~1/2 of skirt behind tabletop Y=0.115, legs hidden)
      this.leftLegGroup.visible = false;
      this.rightLegGroup.visible = false;
      this.group.position.set(0, -0.20, 0.72);
      this.group.rotation.set(0, 0, 0);
      this.leftArmGroup.rotation.set(0.45, 0, -0.32);
      this.rightArmGroup.rotation.set(0.45, 0, 0.32);
    } else if (this.currentStance === 'lying_bed') {
      // Shifted right (X=0.72) so head rests on pillow (X=-0.65) and full head+ears stay visible on iPhone portrait!
      this.leftLegGroup.visible = true;
      this.rightLegGroup.visible = true;
      this.group.position.set(0.72, 0.40, -0.65);
      this.group.rotation.set(-0.18, 0.08, Math.PI / 2);
      this.leftLegGroup.position.set(-0.24, -0.48, 0);
      this.leftLegGroup.rotation.set(0, 0, 0);
      this.rightLegGroup.position.set(0.24, -0.48, 0);
      this.rightLegGroup.rotation.set(0, 0, 0);
      this.leftArmGroup.rotation.set(0.2, 0, -0.35);
      this.rightArmGroup.rotation.set(0.2, 0, 0.35);
    } else if (this.currentStance === 'sitting_bed') {
      // Sitting directly on top of bed mattress (top = Y 0.26) when lamp is turned on
      this.leftLegGroup.visible = true;
      this.rightLegGroup.visible = true;
      this.group.position.set(0, 0.14, -0.65);
      this.group.rotation.set(0, 0, 0);
      this.leftLegGroup.position.set(-0.24, -0.34, 0.22);
      this.leftLegGroup.rotation.set(-Math.PI / 2.2, 0, 0.1);
      this.rightLegGroup.position.set(0.24, -0.34, 0.22);
      this.rightLegGroup.rotation.set(-Math.PI / 2.2, 0, -0.1);
      this.leftArmGroup.rotation.set(0.3, 0, -0.32);
      this.rightArmGroup.rotation.set(0.3, 0, 0.32);
    }
  }

  public update(delta: number, elapsed: number) {
    // 1. Dizziness Sequence (Comic backward fall with legs up like Talking Tom)
    if (this.isDizzy) {
      this.dizzyTime += delta;
      this.starsGroup.rotation.y += delta * 7;

      if (this.dizzyTime < 1.3) {
        // Rapid spinning
        this.group.rotation.y += delta * 18;
        this.leftPupil.position.x = Math.cos(this.dizzyTime * 22) * 0.045;
        this.leftPupil.position.y = Math.sin(this.dizzyTime * 22) * 0.045;
        this.rightPupil.position.x = Math.cos(this.dizzyTime * 22) * 0.045;
        this.rightPupil.position.y = Math.sin(this.dizzyTime * 22) * 0.045;
      } else if (this.dizzyTime < 2.6) {
        // Fall flat on back with legs kicked up
        this.group.rotation.x = THREE.MathUtils.lerp(this.group.rotation.x, -Math.PI / 2.1, delta * 9);
        this.group.position.y = THREE.MathUtils.lerp(this.group.position.y, this.baseGroundY + 0.15, delta * 9);
        this.leftLegGroup.rotation.x = -0.6;
        this.rightLegGroup.rotation.x = -0.6;
      } else {
        // Recover and return to the room's proper stance (e.g. sitting in kitchen!)
        const targetY = this.currentStance === 'sitting_chair' ? -0.20 : this.baseGroundY;
        this.group.rotation.x = THREE.MathUtils.lerp(this.group.rotation.x, 0, delta * 6);
        this.group.position.y = THREE.MathUtils.lerp(this.group.position.y, targetY, delta * 6);
        if (Math.abs(this.group.rotation.x) < 0.05) {
          this.group.rotation.set(0, 0, 0);
          this.starsGroup.visible = false;
          this.isDizzy = false;
          this.leftPupil.position.set(0, 0, 0);
          this.rightPupil.position.set(0, 0, 0);
          this.applyCurrentStance();
          if (this.dizzyCallback) {
            this.dizzyCallback();
            this.dizzyCallback = null;
          }
        }
      }
      return;
    }

    // 2. Waddling Walk Animation (To/from toilet cabin or across room)
    if (this.isWalking) {
      this.walkProgress += delta * 11;
      this.leftLegGroup.rotation.x = Math.sin(this.walkProgress) * 0.45;
      this.rightLegGroup.rotation.x = -Math.sin(this.walkProgress) * 0.45;
      this.leftArmGroup.rotation.x = -Math.sin(this.walkProgress) * 0.35;
      this.rightArmGroup.rotation.x = Math.sin(this.walkProgress) * 0.35;
      this.group.position.y = this.baseGroundY + Math.abs(Math.sin(this.walkProgress)) * 0.08;
      this.group.position.x = THREE.MathUtils.lerp(this.group.position.x, this.walkTargetX, delta * 3.5);

      if (Math.abs(this.group.position.x - this.walkTargetX) < 0.05) {
        this.group.position.x = this.walkTargetX;
        this.group.position.y = this.baseGroundY;
        this.leftLegGroup.rotation.x = 0;
        this.rightLegGroup.rotation.x = 0;
        this.leftArmGroup.rotation.set(0, 0, -0.32);
        this.rightArmGroup.rotation.set(0, 0, 0.32);
        this.isWalking = false;
        if (this.walkCallback) {
          const cb = this.walkCallback;
          this.walkCallback = null;
          cb();
        }
      }
      return;
    }

    // 3. Listening to Toddler Voice (Paw raised outward and cupped up to right ear!)
    if (this.isListeningToToddler) {
      this.rightArmGroup.rotation.z = 2.15;
      this.rightArmGroup.rotation.x = 0.45;
      this.rightArmGroup.rotation.y = -0.25;
      this.leftArmGroup.rotation.z = -0.32;
      this.headGroup.rotation.z = -0.18;
      this.headGroup.rotation.y = 0.12;
      this.leftEarGroup.rotation.z = 0.52;
      this.leftEyebrow.position.y = 0.32;
      this.rightEyebrow.position.y = 0.32;
      this.leftPupil.position.y = 0.03;
      this.rightPupil.position.y = 0.03;
      return;
    }

    // 4. Gesture Reactions
    if (this.hitReactionTime > 0) {
      this.hitReactionTime -= delta;
      if (this.hitReactionType === 'head') {
        // Slap: Head snaps back and shakes
        this.headGroup.rotation.x = -Math.sin(this.hitReactionTime * 18) * 0.28;
        this.headGroup.rotation.z = Math.cos(this.hitReactionTime * 25) * 0.16;
        this.leftEyebrow.rotation.z = -0.4;
        this.rightEyebrow.rotation.z = 0.4;
      } else if (this.hitReactionType === 'belly') {
        // Tickle belly: Laughs, hugs stomach, curls forward
        this.bodyGroup.rotation.x = Math.sin(this.hitReactionTime * 14) * 0.25;
        this.leftArmGroup.rotation.z = 0.85;
        this.rightArmGroup.rotation.z = -0.85;
      } else if (this.hitReactionType === 'tail') {
        // Pull tail: Tom jumps high in air startled!
        this.group.position.y = this.baseGroundY + Math.sin(this.hitReactionTime * Math.PI / 0.65) * 0.42;
        this.headGroup.rotation.x = 0.2;
      } else if (this.hitReactionType === 'foot') {
        // Tap foot: Hops on one leg holding foot
        this.leftLegGroup.position.y = -0.5 + Math.sin(this.hitReactionTime * 20) * 0.15;
        this.group.position.y = this.baseGroundY + Math.abs(Math.sin(this.hitReactionTime * 15)) * 0.12;
      } else if (this.hitReactionType === 'left_arm') {
        // Touch left arm -> bend & raise left arm
        const curl = Math.sin(this.hitReactionTime * Math.PI / 0.65);
        this.leftArmGroup.rotation.z = -0.32 - curl * 1.15;
        this.leftArmGroup.rotation.x = curl * 0.65;
      } else if (this.hitReactionType === 'right_arm') {
        // Touch right arm -> bend & raise right arm
        const curl = Math.sin(this.hitReactionTime * Math.PI / 0.65);
        this.rightArmGroup.rotation.z = 0.32 + curl * 1.15;
        this.rightArmGroup.rotation.x = curl * 0.65;
      } else if (this.hitReactionType === 'left_foot') {
        // Touch left leg -> bend & lift left leg
        const lift = Math.sin(this.hitReactionTime * Math.PI / 0.65);
        this.leftLegGroup.rotation.x = -lift * 0.95;
        this.leftLegGroup.position.y = -0.48 + lift * 0.14;
      } else if (this.hitReactionType === 'right_foot') {
        // Touch right leg -> bend & lift right leg
        const lift = Math.sin(this.hitReactionTime * Math.PI / 0.65);
        this.rightLegGroup.rotation.x = -lift * 0.95;
        this.rightLegGroup.position.y = -0.48 + lift * 0.14;
      } else if (this.hitReactionType === 'left_ear') {
        // Touch left ear -> wiggle left ear
        this.leftEarGroup.rotation.z = 0.54 + Math.sin(this.hitReactionTime * 28) * 0.28;
      } else if (this.hitReactionType === 'right_ear') {
        // Touch right ear -> wiggle right ear
        this.rightEarGroup.rotation.z = -0.54 - Math.sin(this.hitReactionTime * 28) * 0.28;
      } else if (this.hitReactionType === 'dance') {
        // Joyful Dance
        this.group.rotation.z = Math.sin(this.hitReactionTime * 8) * 0.12;
        this.group.position.y = this.baseGroundY + Math.abs(Math.sin(this.hitReactionTime * 10)) * 0.18;
        this.leftArmGroup.rotation.x = Math.sin(this.hitReactionTime * 12) * 0.8;
        this.rightArmGroup.rotation.x = -Math.sin(this.hitReactionTime * 12) * 0.8;
        this.headGroup.rotation.y = Math.sin(this.hitReactionTime * 6) * 0.15;
      } else if (this.hitReactionType === 'wave') {
        // Wave Paw outward & high
        this.rightArmGroup.rotation.z = 2.1 + Math.sin(this.hitReactionTime * 15) * 0.35;
        this.rightArmGroup.rotation.x = Math.sin(this.hitReactionTime * 15) * 0.45;
        this.headGroup.rotation.z = -0.15;
      } else if (this.hitReactionType === 'shake_head') {
        // Refusal shake head
        this.headGroup.rotation.y = Math.sin(this.hitReactionTime * 16) * 0.32;
        this.rightArmGroup.rotation.z = -1.2;
        this.rightArmGroup.rotation.y = Math.sin(this.hitReactionTime * 10) * 0.2;
      } else if (this.hitReactionType === 'tummy_rub') {
        // Cozy relaxed scratching/rubbing: blissful closed eyes, gentle head tilt & happy purr sway
        this.openEyesGroup.visible = false;
        this.eyelashesGroup.visible = false;
        this.sleepingEyesGroup.visible = true;
        this.headGroup.rotation.z = Math.sin(this.hitReactionTime * 6) * 0.14;
        this.headGroup.rotation.x = -0.06;
        this.bodyGroup.rotation.z = Math.sin(this.hitReactionTime * 5) * 0.05;
        this.leftArmGroup.rotation.z = -0.55 + Math.sin(this.hitReactionTime * 10) * 0.12;
        this.rightArmGroup.rotation.z = 0.55 - Math.sin(this.hitReactionTime * 10) * 0.12;
      } else if (this.hitReactionType === 'stretch') {
        // Morning stretch & yawn
        this.leftArmGroup.rotation.z = 2.4;
        this.rightArmGroup.rotation.z = -2.4;
        this.headGroup.rotation.x = -0.22;
        this.jawGroup.rotation.x = 0.45;
      }

      if (this.hitReactionTime <= 0) {
        this.hitReactionType = null;
        this.headGroup.rotation.set(0, 0, 0);
        this.bodyGroup.rotation.set(0, 0, 0);
        this.leftEarGroup.rotation.z = 0.54;
        this.rightEarGroup.rotation.z = -0.54;
        this.leftEyebrow.rotation.set(-0.22, 0, 0.18);
        this.rightEyebrow.rotation.set(-0.22, 0, -0.18);
        if (!this.isSleeping) {
          this.openEyesGroup.visible = true;
          this.eyelashesGroup.visible = (this.gender === 'girl');
          this.sleepingEyesGroup.visible = false;
        }
        this.applyCurrentStance();
      }
      return;
    }

    // 3. Cartoon Fly Orbiting when dirty
    if (this.cartoonFlyGroup.visible) {
      const flyAngle = elapsed * 5.5;
      this.cartoonFlyGroup.position.set(
        Math.cos(flyAngle) * 0.48,
        0.2 + Math.sin(elapsed * 9.0) * 0.16,
        Math.sin(flyAngle) * 0.48 + 0.2
      );
    }

    // 4. Shivering Reaction
    if (this.isShivering) {
      this.shiverTime -= delta;
      const jitter = Math.sin(elapsed * 50) * 0.04;
      this.group.position.x = jitter;
      this.jawGroup.rotation.x = Math.abs(Math.sin(elapsed * 38)) * 0.14;
      if (this.shiverTime <= 0) {
        this.isShivering = false;
        this.group.position.x = 0;
        this.setFurColor(this.currentPresetIndex);
      }
      return;
    }

    // 5. Sleeping Mode
    if (this.isSleeping) {
      this.leftEyelid.rotation.x = 0;
      this.rightEyelid.rotation.x = 0;
      const breath = Math.sin(elapsed * 1.5) * 0.03;
      this.bodyGroup.scale.set(1.0 + breath, 1.0 + breath, 1.0);
      this.headGroup.position.y = 1.35 + breath * 0.5;
      this.headGroup.rotation.z = Math.sin(elapsed * 1.5) * 0.06;
      this.jawGroup.rotation.x = 0;
      return;
    }

    // 6. Normal Idle Animation Loop
    // Breathing & body bobbing
    const breath = Math.sin(elapsed * 2.5) * 0.02;
    this.bodyGroup.position.y = 0.6 + breath * 0.5;
    this.bodyGroup.scale.set(1.0 + breath * 0.5, 1.0 - breath * 0.3, 1.0);

    // Natural head motion
    this.headGroup.rotation.y = Math.sin(elapsed * 1.1) * 0.08;
    this.headGroup.rotation.z = Math.cos(elapsed * 0.8) * 0.04;

    // Smooth Eye Pupil Tracking to finger touch
    this.leftPupil.position.x = THREE.MathUtils.lerp(this.leftPupil.position.x, this.targetLookX, delta * 7);
    this.leftPupil.position.y = THREE.MathUtils.lerp(this.leftPupil.position.y, this.targetLookY, delta * 7);
    this.rightPupil.position.x = THREE.MathUtils.lerp(this.rightPupil.position.x, this.targetLookX, delta * 7);
    this.rightPupil.position.y = THREE.MathUtils.lerp(this.rightPupil.position.y, this.targetLookY, delta * 7);

    // Arm idle sway
    if (this.currentStance === 'sitting_chair') {
      this.leftArmGroup.rotation.x = 0.48 + Math.sin(elapsed * 2.0) * 0.05;
      this.rightArmGroup.rotation.x = 0.48 - Math.sin(elapsed * 2.0) * 0.05;
    } else if (this.currentStance === 'lying_bed') {
      this.leftArmGroup.rotation.x = 0.2 + Math.sin(elapsed * 1.5) * 0.03;
      this.rightArmGroup.rotation.x = 0.2 - Math.sin(elapsed * 1.5) * 0.03;
    } else {
      this.leftArmGroup.rotation.x = Math.sin(elapsed * 2.0) * 0.08;
      this.rightArmGroup.rotation.x = -Math.sin(elapsed * 2.0) * 0.08;
    }

    // Tail wagging wave
    this.tailSegments.forEach((seg, idx) => {
      seg.rotation.z = Math.sin(elapsed * 3.2 + idx * 0.6) * (0.15 + idx * 0.08);
    });

    // Ear twitches
    if (Math.sin(elapsed * 2.8) > 0.94) {
      this.leftEarGroup.rotation.z = 0.38 + Math.sin(elapsed * 30) * 0.15;
    } else {
      this.leftEarGroup.rotation.z = 0.38;
    }

    // Simple & refined mouth animation: closed smile when idle, smooth open mouth when speaking/eating
    const isMouthOpen = this.mouthAmplitude > 0.04;
    this.closedSmileGroup.visible = !isMouthOpen;
    this.openMouthGroup.visible = isMouthOpen;
    this.jawGroup.visible = isMouthOpen;
    if (isMouthOpen) {
      this.openMouthGroup.scale.set(1.0, 0.45 + this.mouthAmplitude * 0.70, 1.0);
    }
    const mouthY = -0.125 - this.mouthAmplitude * 0.075;
    const mouthZ = 0.43 - this.mouthAmplitude * 0.02;
    this.jawGroup.position.set(0, mouthY, mouthZ);
    this.jawGroup.rotation.x = this.mouthAmplitude * 0.42;

    // Interactive Soap Foam Patches animation ("xoa bọt dính tới đó, xịt nước trôi tới đó")
    for (const patch of this.foamPatches) {
      if (patch.targetScale > 0) {
        // Growing lather
        patch.currentScale = THREE.MathUtils.lerp(patch.currentScale, patch.targetScale, delta * 8);
        patch.group.scale.setScalar(patch.currentScale);
      } else if (patch.currentScale > 0.01) {
        // Rinsing with shower: foam slides down along Y (drip) and shrinks out
        patch.group.position.y -= delta * 0.35;
        patch.currentScale = THREE.MathUtils.lerp(patch.currentScale, 0, delta * 6);
        patch.group.scale.setScalar(patch.currentScale);
        if (patch.currentScale <= 0.02) {
          patch.currentScale = 0;
          patch.isLathered = false;
          patch.group.visible = false;
          patch.group.position.copy(patch.initialPos);
        }
      }
    }

    // Mood-driven Facial Expressions (Sad when dirty, Lim dim when sleepy, Sparkling alert when clean/happy)
    if (!this.isBlinking && this.hitReactionTime <= 0 && !this.isSleeping) {
      if (this.mood === 'sad_dirty') {
        // "khi bị dơ thì mặt buồn"
        // Sad droopy eyes, downward sad eyebrows, drooping ears, head bowed down
        this.leftEyelid.rotation.x = Math.PI * 0.72;
        this.rightEyelid.rotation.x = Math.PI * 0.72;
        this.leftEyebrow.rotation.z = 0.35;
        this.rightEyebrow.rotation.z = -0.35;
        this.leftEarGroup.rotation.z = 0.14;
        this.rightEarGroup.rotation.z = -0.14;
        this.headGroup.rotation.x = 0.16 + Math.sin(elapsed * 1.5) * 0.03;
      } else if (this.mood === 'sleepy') {
        // "khi buồn ngủ thì ngáp và mắt lim dim"
        // Eyelids half-closed lim dim, slow tired sway
        this.leftEyelid.rotation.x = Math.PI * 0.52;
        this.rightEyelid.rotation.x = Math.PI * 0.52;
        this.leftEyebrow.rotation.z = -0.05;
        this.rightEyebrow.rotation.z = 0.05;
        this.leftEarGroup.rotation.z = 0.22;
        this.rightEarGroup.rotation.z = -0.22;
        this.headGroup.rotation.x = 0.18 + Math.sin(elapsed * 1.0) * 0.06;
      } else if (this.mood === 'happy') {
        // "khi được tắm xong thì mặt vui", "khi tỉnh thì mắt tươi tỉnh"
        // Wide open sparkling eyes, arched cheerful brows, tall perked ears
        this.leftEyelid.rotation.x = Math.PI;
        this.rightEyelid.rotation.x = Math.PI;
        this.leftEyebrow.rotation.z = -0.32;
        this.rightEyebrow.rotation.z = 0.32;
        this.leftEarGroup.rotation.z = 0.44;
        this.rightEarGroup.rotation.z = -0.44;
      } else if (this.mood === 'hungry') {
        // Hungry look: pleading eyes
        this.leftEyelid.rotation.x = Math.PI * 0.82;
        this.rightEyelid.rotation.x = Math.PI * 0.82;
        this.leftEyebrow.rotation.z = 0.18;
        this.rightEyebrow.rotation.z = -0.18;
      } else {
        // Neutral
        this.leftEyebrow.rotation.z = -0.25;
        this.rightEyebrow.rotation.z = 0.25;
      }
    }

    // Automatic eye blinking
    if (!this.isBlinking && elapsed > this.nextBlinkTime) {
      this.isBlinking = true;
      this.blinkProgress = 0;
    }

    if (this.isBlinking) {
      this.blinkProgress += delta * 12;
      if (this.blinkProgress < 1.0) {
        const rot = Math.PI * (1 - this.blinkProgress);
        this.leftEyelid.rotation.x = rot;
        this.rightEyelid.rotation.x = rot;
      } else if (this.blinkProgress < 2.0) {
        const rot = Math.PI * (this.blinkProgress - 1.0);
        this.leftEyelid.rotation.x = rot;
        this.rightEyelid.rotation.x = rot;
      } else {
        this.isBlinking = false;
        this.leftEyelid.rotation.x = Math.PI;
        this.rightEyelid.rotation.x = Math.PI;
        this.nextBlinkTime = elapsed + 2.5 + Math.random() * 3.0;
      }
    }
  }

  public dispose() {
    if (this.collarTexture) {
      this.collarTexture.dispose();
    }
    this.furMaterial.dispose();
    this.tummyMaterial.dispose();
    this.innerEarMaterial.dispose();
    this.pupilMaterial.dispose();
    this.irisMaterial.dispose();
    this.collarMaterial.dispose();
  }
}
