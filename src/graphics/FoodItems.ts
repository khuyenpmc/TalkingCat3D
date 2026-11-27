import * as THREE from 'three';

export type FoodType =
  // 20 Healthy Foods
  | 'fish'
  | 'watermelon'
  | 'milk'
  | 'apple'
  | 'carrot'
  | 'banana'
  | 'strawberry'
  | 'bread'
  | 'broccoli'
  | 'corn'
  | 'egg'
  | 'rice'
  | 'orange'
  | 'grape'
  | 'pineapple'
  | 'avocado'
  | 'tomato'
  | 'kiwi'
  | 'cucumber'
  | 'cheese'
  // 10 Unhealthy Foods
  | 'sausage'
  | 'soda'
  | 'ice_cup'
  | 'chili'
  | 'fries'
  | 'lollipop'
  | 'donut'
  | 'burger'
  | 'pizza'
  | 'chocolate';

export interface FoodMeta {
  type: FoodType;
  nameVi: string;
  isHealthy: boolean;
  adviceVi: string;
}

export const FOOD_DATABASE: Record<FoodType, FoodMeta> = {
  // Healthy
  fish: {
    type: 'fish',
    nameVi: 'Cá tươi',
    isHealthy: true,
    adviceVi: 'Cá tươi giàu omega-3 giúp bé và mèo thông minh sáng mắt nè!'
  },
  watermelon: {
    type: 'watermelon',
    nameVi: 'Dưa hấu',
    isHealthy: true,
    adviceVi: 'Dưa hấu ngọt mát nhiều vitamin giúp giải nhiệt thật đã!'
  },
  milk: {
    type: 'milk',
    nameVi: 'Sữa tươi',
    isHealthy: true,
    adviceVi: 'Sữa tươi giàu canxi giúp bé cao lớn và xương chắc khỏe!'
  },
  apple: {
    type: 'apple',
    nameVi: 'Táo đỏ',
    isHealthy: true,
    adviceVi: 'Mỗi ngày một quả táo đỏ giúp bé luôn khỏe mạnh không cần gặp bác sĩ nè!'
  },
  carrot: {
    type: 'carrot',
    nameVi: 'Cà rốt',
    isHealthy: true,
    adviceVi: 'Cà rốt giòn ngọt giàu vitamin A giúp đôi mắt sáng long lanh!'
  },
  banana: {
    type: 'banana',
    nameVi: 'Chuối chín',
    isHealthy: true,
    adviceVi: 'Chuối chín thơm lừng cung cấp nhiều năng lượng cho bé chạy nhảy vui chơi!'
  },
  strawberry: {
    type: 'strawberry',
    nameVi: 'Dâu tây',
    isHealthy: true,
    adviceVi: 'Dâu tây đỏ mọng giàu vitamin C giúp tăng sức đề kháng cho bé!'
  },
  bread: {
    type: 'bread',
    nameVi: 'Bánh mì ngũ cốc',
    isHealthy: true,
    adviceVi: 'Bánh mì ngũ cốc thơm ngon giúp bụng bé no lâu và nhiều chất xơ!'
  },
  broccoli: {
    type: 'broccoli',
    nameVi: 'Bông cải xanh',
    isHealthy: true,
    adviceVi: 'Bông cải xanh giàu vitamin và chất xơ giúp bé tiêu hóa thật khỏe mạnh!'
  },
  corn: {
    type: 'corn',
    nameVi: 'Bắp ngô ngọt',
    isHealthy: true,
    adviceVi: 'Bắp ngô vàng ươm thơm ngọt cho bé thật nhiều năng lượng vui chơi!'
  },
  egg: {
    type: 'egg',
    nameVi: 'Trứng luộc',
    isHealthy: true,
    adviceVi: 'Trứng luộc giàu đạm giúp cơ thể bé phát triển khỏe mạnh mỗi ngày!'
  },
  rice: {
    type: 'rice',
    nameVi: 'Cơm trắng',
    isHealthy: true,
    adviceVi: 'Cơm trắng dẻo thơm giúp bé no bụng và học tập thật tốt nè!'
  },
  orange: {
    type: 'orange',
    nameVi: 'Cam tươi',
    isHealthy: true,
    adviceVi: 'Cam tươi mọng nước giàu vitamin C giúp bé ít bị cảm cúm lắm đó!'
  },
  grape: {
    type: 'grape',
    nameVi: 'Nho ngọt',
    isHealthy: true,
    adviceVi: 'Nho tím ngọt lành nhiều chất chống oxy hóa rất tốt cho sức khỏe bé!'
  },
  pineapple: {
    type: 'pineapple',
    nameVi: 'Quả thơm',
    isHealthy: true,
    adviceVi: 'Quả thơm chua ngọt tự nhiên giúp tiêu hóa tốt và tăng đề kháng!'
  },
  avocado: {
    type: 'avocado',
    nameVi: 'Quả bơ',
    isHealthy: true,
    adviceVi: 'Quả bơ béo mịn giàu chất béo tốt giúp trí não bé thông minh hơn!'
  },
  tomato: {
    type: 'tomato',
    nameVi: 'Cà chua',
    isHealthy: true,
    adviceVi: 'Cà chua đỏ mọng giàu vitamin A và C giúp da dẻ hồng hào, mắt sáng!'
  },
  kiwi: {
    type: 'kiwi',
    nameVi: 'Quả kiwi',
    isHealthy: true,
    adviceVi: 'Quả kiwi xanh mát giàu vitamin giúp bé luôn tràn đầy sức sống!'
  },
  cucumber: {
    type: 'cucumber',
    nameVi: 'Dưa leo',
    isHealthy: true,
    adviceVi: 'Dưa leo giòn mát nhiều nước giúp cơ thể bé luôn thanh mát!'
  },
  cheese: {
    type: 'cheese',
    nameVi: 'Phô mai',
    isHealthy: true,
    adviceVi: 'Phô mai béo ngậy giàu canxi giúp xương và răng bé thật chắc khỏe!'
  },

  // Unhealthy (10)
  sausage: {
    type: 'sausage',
    nameVi: 'Xúc xích',
    isHealthy: false,
    adviceVi: 'Hông ăn đâu bé ơi! Xúc xích có nhiều muối và dầu mỡ không tốt cho tim và tiêu hóa đâu nè! Bé chọn cho em củ cà rốt giòn ngọt hoặc quả táo đỏ nha!'
  },
  soda: {
    type: 'soda',
    nameVi: 'Nước ngọt',
    isHealthy: false,
    adviceVi: 'Nước ngọt có ga nhiều đường hóa học lắm bé ơi, uống vào sẽ bị sâu sún răng và đau dạ dày đó! Bé ngoan cho em uống bình sữa tươi hoặc nước lọc mát lành nha!'
  },
  ice_cup: {
    type: 'ice_cup',
    nameVi: 'Nước đá lạnh',
    isHealthy: false,
    adviceVi: 'Lạnh buốt răng và dễ bị ho, viêm họng sốt lắm bé ơi! Bé ngoan không uống nước đá lạnh đâu nhé, mình uống sữa ấm bổ dưỡng nha!'
  },
  chili: {
    type: 'chili',
    nameVi: 'Ớt cay',
    isHealthy: false,
    adviceVi: 'Ớt đỏ cay xè lưỡi luôn bé ơi! Ăn vào sẽ bị bỏng rát miệng và đau bụng đó! Bé ngoan chọn miếng dưa hấu ngọt mát cho em măm măm nha!'
  },
  fries: {
    type: 'fries',
    nameVi: 'Khoai tây chiên',
    isHealthy: false,
    adviceVi: 'Khoai tây chiên nhiều dầu mỡ nóng trong người lắm bé ơi! Bé đổi sang quả chuối chín vàng thơm ngọt cho em nhé!'
  },
  lollipop: {
    type: 'lollipop',
    nameVi: 'Kẹo mút',
    isHealthy: false,
    adviceVi: 'Kẹo mút nhiều đường và phẩm màu làm sâu hết răng đó bé ơi! Bé chọn cho em quả dâu tây ngọt tự nhiên nhiều vitamin C nha!'
  },
  donut: {
    type: 'donut',
    nameVi: 'Bánh rán đường',
    isHealthy: false,
    adviceVi: 'Bánh rán nhiều đường và dầu chiên không tốt cho răng và bụng đâu bé ơi! Bé chọn quả cam tươi cho em nhé!'
  },
  burger: {
    type: 'burger',
    nameVi: 'Bánh kẹp nhiều mỡ',
    isHealthy: false,
    adviceVi: 'Bánh kẹp nhiều dầu mỡ ăn nhiều dễ bị đầy bụng lắm bé ơi! Mình ăn cơm với cá tươi bổ hơn nha!'
  },
  pizza: {
    type: 'pizza',
    nameVi: 'Pizza nhiều dầu',
    isHealthy: false,
    adviceVi: 'Pizza nhiều dầu mỡ và muối không tốt cho sức khỏe bé đâu nè! Bé chọn bông cải xanh hoặc cà chua nha!'
  },
  chocolate: {
    type: 'chocolate',
    nameVi: 'Sô cô la ngọt',
    isHealthy: false,
    adviceVi: 'Ăn nhiều sô cô la ngọt dễ bị sâu răng lắm bé ơi! Bé đổi sang quả chuối chín ngọt lành nha!'
  }
};

export class FoodItems {
  public group: THREE.Group;
  public tableGroup: THREE.Group;
  public scrollContainer: THREE.Group;
  public foodMeshes: Map<FoodType, THREE.Group> = new Map();

  // Horizontal scroll state
  private currentScrollX = 0;
  private targetScrollX = 0;
  private minScrollX = -6.0;
  private maxScrollX = 6.0;
  private itemSpacing = 0.46;

  // Active feeding animation
  private activeAnimatingFood: {
    foodType: FoodType;
    group: THREE.Group;
    originalPos: THREE.Vector3;
    originalScale: THREE.Vector3;
    progress: number;
    phase: 'to_mouth' | 'chewing' | 'done';
    onReachMouth?: () => void;
    onDone?: () => void;
  } | null = null;

  constructor() {
    this.group = new THREE.Group();

    // 1. Long Dining Table Structure (Low height so full cat body is visible)
    this.tableGroup = this.createLongDiningTable();
    this.group.add(this.tableGroup);

    // 2. Scrollable food container (Children scroll horizontally together)
    this.scrollContainer = new THREE.Group();
    this.scrollContainer.position.set(0, 0, 0);
    this.group.add(this.scrollContainer);

    // 3. Create all 14 foods
    this.createAllFoods();
    this.layoutFoodsAlongLongTable();
  }

  // Low Dining Table (Sits right above bottom menu bar at Y=0.08, Z=1.48)
  private createLongDiningTable(): THREE.Group {
    const table = new THREE.Group();
    table.position.set(0, 0, 1.48);

    // Warm polished mahogany wood top
    const tableTopMat = new THREE.MeshStandardMaterial({
      color: 0xb5522b,
      roughness: 0.45,
      metalness: 0.05
    });
    // Table rim/trim
    const tableRimMat = new THREE.MeshStandardMaterial({
      color: 0x8a3818,
      roughness: 0.5
    });

    // Wide rectangular tabletop (18 units wide to hold 30 foods)
    const topMesh = new THREE.Mesh(new THREE.BoxGeometry(18.0, 0.07, 0.85), tableTopMat);
    topMesh.position.y = 0.08;
    topMesh.castShadow = true;
    topMesh.receiveShadow = true;
    table.add(topMesh);

    // Front decorative bevel rim
    const rimMesh = new THREE.Mesh(new THREE.BoxGeometry(18.0, 0.045, 0.05), tableRimMat);
    rimMesh.position.set(0, 0.068, 0.42);
    table.add(rimMesh);

    // Sturdy table support legs
    const legGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.08, 16);
    const leg1 = new THREE.Mesh(legGeo, tableRimMat);
    leg1.position.set(-2.5, 0.04, 0);
    const leg2 = new THREE.Mesh(legGeo, tableRimMat);
    leg2.position.set(2.5, 0.04, 0);
    table.add(leg1);
    table.add(leg2);

    return table;
  }

  private createAllFoods() {
    // 1. Fresh Fish (Talking Tom signature favorite)
    this.addFood('fish', this.createFish());
    // 2. Watermelon
    this.addFood('watermelon', this.createWatermelon());
    // 3. Milk Bottle
    this.addFood('milk', this.createMilkBottle());
    // 4. Red Apple
    this.addFood('apple', this.createApple());
    // 5. Carrot
    this.addFood('carrot', this.createCarrot());
    // 6. Yellow Banana
    this.addFood('banana', this.createBanana());
    // 7. Sweet Strawberry
    this.addFood('strawberry', this.createStrawberry());
    // 8. Whole Wheat Bread
    this.addFood('bread', this.createBread());

    // 9. Hot Dog Sausage
    this.addFood('sausage', this.createSausage());
    // 10. Fizzy Soda Can
    this.addFood('soda', this.createSodaCan());
    // 11. Icy Water Cup
    this.addFood('ice_cup', this.createIceCup());
    // 12. Hot Red Chili
    this.addFood('chili', this.createChili());
    // 13. French Fries
    this.addFood('fries', this.createFries());
    // 14. Colorful Lollipop
    this.addFood('lollipop', this.createLollipop());

    // 15-26. 12 more Healthy Foods
    const extraFoods: FoodType[] = [
      'broccoli', 'corn', 'egg', 'rice', 'orange', 'grape',
      'pineapple', 'avocado', 'tomato', 'kiwi', 'cucumber', 'cheese',
      'donut', 'burger', 'pizza', 'chocolate'
    ];
    for (const ft of extraFoods) {
      this.addFood(ft, this.createEmojiFood3D(ft));
    }
  }

  private createEmojiFood3D(type: FoodType): THREE.Group {
    const group = new THREE.Group();
    const tex = this.getPureFoodIconTexture(type);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      alphaTest: 0.1,
      side: THREE.DoubleSide
    });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), mat);
    plane.position.y = 0.14;
    plane.rotation.x = -0.2;
    group.add(plane);
    return group;
  }

  private addFood(type: FoodType, foodGroup: THREE.Group) {
    foodGroup.name = `food_${type}`;
    // Large toddler-friendly invisible hit sphere so small fingers never miss
    const hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitSphere.name = `food_${type}`;
    hitSphere.position.set(0, 0.15, 0);
    foodGroup.add(hitSphere);

    this.foodMeshes.set(type, foodGroup);
    this.scrollContainer.add(foodGroup);
  }

  // ==========================================
  // 3D FOOD BUILDERS
  // ==========================================

  // 1. FRESH BLUE FISH (Con cá tươi xanh)
  private createFish(): THREE.Group {
    const group = new THREE.Group();
    const fishMat = new THREE.MeshStandardMaterial({ color: 0x3498db, roughness: 0.35 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0xecf0f1, roughness: 0.4 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111111 });

    // Fish body (scaled sphere)
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), fishMat);
    body.scale.set(1.4, 0.75, 0.45);
    group.add(body);

    // Belly patch
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), bellyMat);
    belly.scale.set(1.3, 0.4, 0.46);
    belly.position.y = -0.04;
    group.add(belly);

    // Tail fin
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 12), fishMat);
    tail.rotation.z = Math.PI / 2;
    tail.scale.set(0.3, 1.0, 1.2);
    tail.position.x = -0.28;
    group.add(tail);

    // Dorsal fin
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 8), fishMat);
    fin.position.set(-0.02, 0.15, 0);
    fin.rotation.z = -0.2;
    group.add(fin);

    // Eye
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), eyeMat);
    eye.position.set(0.15, 0.04, 0.08);
    group.add(eye);

    group.scale.setScalar(0.75);
    return group;
  }

  // 2. WATERMELON SLICE
  private createWatermelon(): THREE.Group {
    const group = new THREE.Group();
    const rindMat = new THREE.MeshStandardMaterial({ color: 0x27ae60, roughness: 0.5 });
    const whiteRindMat = new THREE.MeshStandardMaterial({ color: 0xecf0f1, roughness: 0.6 });
    const pulpMat = new THREE.MeshStandardMaterial({ color: 0xe74c3c, roughness: 0.4 });
    const seedMat = new THREE.MeshBasicMaterial({ color: 0x111111 });

    const rind = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.07, 16, 1, false, 0, Math.PI / 2.5),
      rindMat
    );
    rind.rotation.x = Math.PI / 2;
    group.add(rind);

    const whiteRind = new THREE.Mesh(
      new THREE.CylinderGeometry(0.225, 0.225, 0.071, 16, 1, false, 0, Math.PI / 2.5),
      whiteRindMat
    );
    whiteRind.rotation.x = Math.PI / 2;
    group.add(whiteRind);

    const pulp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.21, 0.072, 16, 1, false, 0, Math.PI / 2.5),
      pulpMat
    );
    pulp.rotation.x = Math.PI / 2;
    group.add(pulp);

    for (let s = 0; s < 3; s++) {
      const seed = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), seedMat);
      seed.scale.set(1.0, 1.8, 0.6);
      const angle = 0.22 + s * 0.3;
      seed.position.set(Math.cos(angle) * 0.12, Math.sin(angle) * 0.12, 0.04);
      group.add(seed);
    }

    group.scale.setScalar(0.85);
    return group;
  }

  // 3. MILK BOTTLE
  private createMilkBottle(): THREE.Group {
    const group = new THREE.Group();
    const bottleMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15 });
    const capMat = new THREE.MeshStandardMaterial({ color: 0x0984e3, roughness: 0.4 });
    const strawMat = new THREE.MeshStandardMaterial({ color: 0xff4757 });

    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.24, 16), bottleMat);
    group.add(bottle);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.07, 16), bottleMat);
    neck.position.y = 0.15;
    group.add(neck);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.03, 16), capMat);
    cap.position.y = 0.19;
    group.add(cap);

    const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 8), strawMat);
    straw.position.set(0.02, 0.23, 0);
    straw.rotation.z = -0.22;
    group.add(straw);

    group.scale.setScalar(0.85);
    return group;
  }

  // 4. RED APPLE (Quả táo đỏ có cuống lá)
  private createApple(): THREE.Group {
    const group = new THREE.Group();
    const appleMat = new THREE.MeshStandardMaterial({ color: 0xd63031, roughness: 0.25 });
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x4a2e18, roughness: 0.8 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2ed573, roughness: 0.4 });

    const apple = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), appleMat);
    apple.scale.set(1.1, 0.95, 1.1);
    group.add(apple);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.08, 8), stemMat);
    stem.position.y = 0.13;
    stem.rotation.z = 0.18;
    group.add(stem);

    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 6), leafMat);
    leaf.position.set(0.04, 0.14, 0);
    leaf.rotation.z = -1.0;
    group.add(leaf);

    return group;
  }

  // 5. CARROT (Củ cà rốt cam có lá xanh)
  private createCarrot(): THREE.Group {
    const group = new THREE.Group();
    const carrotMat = new THREE.MeshStandardMaterial({ color: 0xe67e22, roughness: 0.5 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2ecc71, roughness: 0.6 });

    const root = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.28, 16), carrotMat);
    root.rotation.x = Math.PI;
    group.add(root);

    for (let i = 0; i < 3; i++) {
      const leaf = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.015, 0.12, 6), leafMat);
      const angle = (i / 3) * Math.PI * 2;
      leaf.position.set(Math.cos(angle) * 0.025, 0.18, Math.sin(angle) * 0.025);
      leaf.rotation.z = Math.cos(angle) * 0.35;
      group.add(leaf);
    }

    group.scale.setScalar(0.85);
    return group;
  }

  // 6. BANANA (Quả chuối vàng cong)
  private createBanana(): THREE.Group {
    const group = new THREE.Group();
    const peelMat = new THREE.MeshStandardMaterial({ color: 0xf1c40f, roughness: 0.4 });
    const tipMat = new THREE.MeshStandardMaterial({ color: 0x27ae60, roughness: 0.7 });

    const curve = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.045, 12, 16, Math.PI / 1.8),
      peelMat
    );
    curve.rotation.z = -Math.PI / 3;
    group.add(curve);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.06, 8), tipMat);
    stem.position.set(0.14, 0.14, 0);
    group.add(stem);

    group.scale.setScalar(0.85);
    return group;
  }

  // 7. STRAWBERRY
  private createStrawberry(): THREE.Group {
    const group = new THREE.Group();
    const berryMat = new THREE.MeshStandardMaterial({ color: 0xe84118, roughness: 0.3 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x4cd137, roughness: 0.5 });

    const berry = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 16), berryMat);
    berry.rotation.x = Math.PI;
    group.add(berry);

    for (let i = 0; i < 4; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.09, 4), leafMat);
      const angle = (i / 4) * Math.PI * 2;
      leaf.position.set(Math.cos(angle) * 0.05, 0.11, Math.sin(angle) * 0.05);
      leaf.rotation.z = Math.cos(angle) * 0.65;
      group.add(leaf);
    }

    group.scale.setScalar(0.9);
    return group;
  }

  // 8. WHOLE WHEAT BREAD LOAF (Ổ bánh mì ngũ cốc)
  private createBread(): THREE.Group {
    const group = new THREE.Group();
    const crustMat = new THREE.MeshStandardMaterial({ color: 0xcd853f, roughness: 0.7 });
    const sliceMat = new THREE.MeshStandardMaterial({ color: 0xfffae6, roughness: 0.6 });

    const loaf = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.22, 12, 12), crustMat);
    loaf.rotation.z = Math.PI / 2;
    group.add(loaf);

    // Decorative scoring on top
    const score = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 0.02), sliceMat);
    score.position.y = 0.09;
    group.add(score);

    return group;
  }

  // 9. HOT DOG SAUSAGE (Xúc xích xiên que - Unhealthy)
  private createSausage(): THREE.Group {
    const group = new THREE.Group();
    const sausageMat = new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.45 });
    const stickMat = new THREE.MeshStandardMaterial({ color: 0xdfe6e9, roughness: 0.8 });

    const sausage = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.2, 12, 12), sausageMat);
    sausage.rotation.z = Math.PI / 4;
    group.add(sausage);

    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 8), stickMat);
    stick.position.set(-0.1, -0.1, 0);
    stick.rotation.z = Math.PI / 4;
    group.add(stick);

    return group;
  }

  // 10. FIZZY SODA CAN (Lon nước ngọt có ga - Unhealthy)
  private createSodaCan(): THREE.Group {
    const group = new THREE.Group();
    const canMat = new THREE.MeshStandardMaterial({
      color: 0xe74c3c,
      metalness: 0.7,
      roughness: 0.25
    });
    const topMat = new THREE.MeshStandardMaterial({
      color: 0xbdc3c7,
      metalness: 0.9,
      roughness: 0.2
    });

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.22, 18), canMat);
    group.add(body);

    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.076, 0.02, 18), topMat);
    lid.position.y = 0.115;
    group.add(lid);

    const tab = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.01, 0.06), topMat);
    tab.position.set(0, 0.13, 0.02);
    group.add(tab);

    return group;
  }

  // 11. ICY WATER CUP (Cốc nước đá buốt răng - Unhealthy)
  private createIceCup(): THREE.Group {
    const group = new THREE.Group();
    const cupMat = new THREE.MeshStandardMaterial({
      color: 0x74b9ff,
      transparent: true,
      opacity: 0.7,
      roughness: 0.1
    });
    const iceMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.85,
      roughness: 0.15
    });

    // Clear Cup
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.065, 0.22, 16), cupMat);
    group.add(cup);

    // Floating Ice cubes
    for (let i = 0; i < 3; i++) {
      const cube = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), iceMat);
      const angle = (i / 3) * Math.PI * 2;
      cube.position.set(Math.cos(angle) * 0.03, 0.04 + i * 0.03, Math.sin(angle) * 0.03);
      cube.rotation.set(Math.random(), Math.random(), Math.random());
      group.add(cube);
    }

    return group;
  }

  // 12. HOT RED CHILI PEPPER (Ớt cay xè - Unhealthy)
  private createChili(): THREE.Group {
    const group = new THREE.Group();
    const chiliMat = new THREE.MeshStandardMaterial({ color: 0xd63031, roughness: 0.25 });
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x27ae60, roughness: 0.5 });

    const lower = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 16), chiliMat);
    lower.rotation.x = Math.PI - 0.22;
    group.add(lower);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.07, 0.12, 16), chiliMat);
    upper.position.set(0, 0.12, 0.03);
    group.add(upper);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.07, 8), stemMat);
    stem.position.set(0, 0.2, 0.05);
    stem.rotation.z = 0.35;
    group.add(stem);

    return group;
  }

  // 13. FRENCH FRIES (Khoai tây chiên nhiều dầu mỡ - Unhealthy)
  private createFries(): THREE.Group {
    const group = new THREE.Group();
    const boxMat = new THREE.MeshStandardMaterial({ color: 0xe74c3c, roughness: 0.5 });
    const fryMat = new THREE.MeshStandardMaterial({ color: 0xf1c40f, roughness: 0.4 });

    // Red carton box
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.09), boxMat);
    group.add(box);

    // Sticking-out golden fries
    for (let i = 0; i < 5; i++) {
      const fry = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.16, 0.022), fryMat);
      fry.position.set(-0.04 + i * 0.02, 0.09 + (i % 2) * 0.03, (i % 3 - 1) * 0.02);
      fry.rotation.z = (i - 2) * 0.08;
      group.add(fry);
    }

    return group;
  }

  // 14. COLORFUL LOLLIPOP (Kẹo mút nhiều đường phẩm màu - Unhealthy)
  private createLollipop(): THREE.Group {
    const group = new THREE.Group();
    const candyMat = new THREE.MeshStandardMaterial({ color: 0xff4757, roughness: 0.2 });
    const swirlMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
    const stickMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });

    // Round candy head
    const candy = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 20), candyMat);
    candy.rotation.x = Math.PI / 2;
    candy.position.y = 0.14;
    group.add(candy);

    const swirl = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 8, 16), swirlMat);
    swirl.position.set(0, 0.14, 0.016);
    group.add(swirl);

    // White stick
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 8), stickMat);
    stick.position.y = 0.02;
    group.add(stick);

    return group;
  }

  // ==========================================
  // LAYOUT & HORIZONTAL CAROUSEL
  // ==========================================
  public layoutFoodsAlongLongTable() {
    const foodList: FoodType[] = [
      'fish', 'watermelon', 'milk', 'apple', 'carrot',
      'banana', 'strawberry', 'bread', 'broccoli', 'corn',
      'egg', 'rice', 'orange', 'grape', 'pineapple',
      'avocado', 'tomato', 'kiwi', 'cucumber', 'cheese',
      'sausage', 'soda', 'ice_cup', 'chili', 'fries',
      'lollipop', 'donut', 'burger', 'pizza', 'chocolate'
    ];

    // Fisher-Yates shuffle so healthy & unhealthy foods appear in random order
    for (let i = foodList.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [foodList[i], foodList[j]] = [foodList[j], foodList[i]];
    }

    const totalFoods = foodList.length;
    const plateMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });

    foodList.forEach((type, idx) => {
      const mesh = this.foodMeshes.get(type);
      if (!mesh) return;

      // Center the 30 foods around 0 on top of low dining table, scaled neatly onto smaller plates
      const x = (idx - (totalFoods - 1) / 2) * this.itemSpacing;
      const y = 0.135;
      const z = 1.48;

      mesh.position.set(x, y, z);
      mesh.scale.setScalar(0.50);
      mesh.visible = true;

      // Smaller porcelain saucer plate underneath each item
      const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.11, 0.014, 24), plateMat);
      saucer.position.set(x, 0.12, z);
      saucer.receiveShadow = true;
      this.scrollContainer.add(saucer);

      // Gold rim
      const goldRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.145, 0.005, 8, 24),
        new THREE.MeshStandardMaterial({ color: 0xf1c40f, metalness: 0.8, roughness: 0.2 })
      );
      goldRim.rotation.x = Math.PI / 2;
      goldRim.position.set(x, 0.128, z);
      this.scrollContainer.add(goldRim);
    });

    this.minScrollX = -((totalFoods - 1) * this.itemSpacing) / 2 + 0.6;
    this.maxScrollX = ((totalFoods - 1) * this.itemSpacing) / 2 - 0.6;
  }

  private hoveredFoodType: FoodType | null = null;

  public setHoveredFood(type: FoodType | null) {
    if (this.hoveredFoodType === type) return;
    this.hoveredFoodType = type;

    this.foodMeshes.forEach((mesh, foodKey) => {
      if (foodKey === type) {
        mesh.position.y = 0.175;
      } else {
        mesh.position.y = 0.135;
      }
    });
  }

  // Realistic High-Definition Badge Generator for Real-World Toddler Recognition
  private badgeTextures: THREE.CanvasTexture[] = [];
  private badgeCache = new Map<FoodType, THREE.CanvasTexture>();
  private pureFoodCache = new Map<FoodType, THREE.CanvasTexture>();

  // Pure Food Icon Only (No background card, no circular rim, no text label - "chỉ đồ ăn only")
  public getPureFoodIconTexture(type: FoodType): THREE.CanvasTexture {
    if (this.pureFoodCache.has(type)) {
      return this.pureFoodCache.get(type)!;
    }
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    const foodEmojis: Record<FoodType, string> = {
      fish: '🐟', watermelon: '🍉', milk: '🥛', apple: '🍎', carrot: '🥕',
      banana: '🍌', strawberry: '🍓', bread: '🍞', broccoli: '🥦', corn: '🌽',
      egg: '🥚', rice: '🍚', orange: '🍊', grape: '🍇', pineapple: '🍍',
      avocado: '🥑', tomato: '🍅', kiwi: '🥝', cucumber: '🥒', cheese: '🧀',
      sausage: '🌭', soda: '🥤', ice_cup: '🧊', chili: '🌶️', fries: '🍟',
      lollipop: '🍭', donut: '🍩', burger: '🍔', pizza: '🍕', chocolate: '🍫'
    };
    const emoji = foodEmojis[type] || '🍽️';

    // Pure transparent food graphic with subtle drop shadow for depth
    ctx.clearRect(0, 0, 256, 256);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 8;
    ctx.font = '150px -apple-system, "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(emoji, 128, 128);

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.needsUpdate = true;
    this.pureFoodCache.set(type, texture);
    return texture;
  }

  public getFoodBadgeTexture(type: FoodType): THREE.CanvasTexture {
    if (this.badgeCache.has(type)) {
      return this.badgeCache.get(type)!;
    }
    const texture = this.createFoodBadgeTexture(type);
    this.badgeCache.set(type, texture);
    return texture;
  }

  private createFoodBadgeTexture(type: FoodType): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    const meta = FOOD_DATABASE[type];
    const isHealthy = meta?.isHealthy ?? true;
    const nameVi = meta?.nameVi ?? type;

    // Emoji mapping for real-world recognition
    const foodEmojis: Record<FoodType, string> = {
      fish: '🐟', watermelon: '🍉', milk: '🥛', apple: '🍎', carrot: '🥕',
      banana: '🍌', strawberry: '🍓', bread: '🍞', broccoli: '🥦', corn: '🌽',
      egg: '🥚', rice: '🍚', orange: '🍊', grape: '🍇', pineapple: '🍍',
      avocado: '🥑', tomato: '🍅', kiwi: '🥝', cucumber: '🥒', cheese: '🧀',
      sausage: '🌭', soda: '🥤', ice_cup: '🧊', chili: '🌶️', fries: '🍟',
      lollipop: '🍭', donut: '🍩', burger: '🍔', pizza: '🍕', chocolate: '🍫'
    };
    const emoji = foodEmojis[type] || '🍽️';

    // 1. Background Card with Rounded Corners
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    this.roundRect(ctx, 16, 16, 480, 224, 32);
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 6;
    ctx.strokeStyle = isHealthy ? '#2ed573' : '#ff4757';
    this.roundRect(ctx, 16, 16, 480, 224, 32);
    ctx.stroke();

    // 2. Large Real-world Emoji Icon on Left
    ctx.font = '100px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(emoji, 115, 128);

    // 3. Bold Food Name
    ctx.textAlign = 'left';
    ctx.fillStyle = '#2d3436';
    ctx.font = 'bold 42px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(nameVi, 215, 96);

    // 4. Health Pill Badge
    const pillY = 142;
    const pillHeight = 46;
    const pillWidth = isHealthy ? 230 : 230;
    ctx.fillStyle = isHealthy ? '#2ed573' : '#ff4757';
    this.roundRect(ctx, 215, pillY, pillWidth, pillHeight, 23);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px -apple-system, sans-serif';
    ctx.fillText(isHealthy ? '✔ TỐT CHO BÉ' : '✖ HẠN CHẾ ĂN', 234, pillY + 31);

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.needsUpdate = true;
    this.badgeTextures.push(texture);
    return texture;
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // ==========================================
  // HORIZONTAL TABLE SCROLLING API
  // ==========================================
  public scrollBy(delta: number) {
    this.targetScrollX = THREE.MathUtils.clamp(
      this.targetScrollX + delta,
      this.minScrollX,
      this.maxScrollX
    );
  }

  public scrollNext() {
    this.scrollBy(-this.itemSpacing * 2);
  }

  public scrollPrev() {
    this.scrollBy(this.itemSpacing * 2);
  }

  // ==========================================
  // FEEDING ANIMATION SEQUENCE
  // ==========================================
  public animateFoodToMouth(
    foodType: FoodType,
    onReachMouth: () => void,
    onDone: () => void
  ) {
    const group = this.foodMeshes.get(foodType);
    if (!group) {
      onDone();
      return;
    }

    this.activeAnimatingFood = {
      foodType,
      group,
      originalPos: group.position.clone(),
      originalScale: group.scale.clone(),
      progress: 0,
      phase: 'to_mouth',
      onReachMouth,
      onDone
    };
  }

  public cancelFoodAnimation() {
    if (this.activeAnimatingFood) {
      const { group, originalPos, originalScale } = this.activeAnimatingFood;
      group.position.copy(originalPos);
      group.scale.copy(originalScale);
      this.activeAnimatingFood = null;
    }
  }

  // ==========================================
  // FRAME UPDATE LOOP
  // ==========================================
  public update(delta: number) {
    // 1. Smooth horizontal carousel scrolling
    this.currentScrollX = THREE.MathUtils.lerp(this.currentScrollX, this.targetScrollX, delta * 9);
    this.scrollContainer.position.x = this.currentScrollX;

    // 2. Active feeding animation update
    if (this.activeAnimatingFood) {
      const anim = this.activeAnimatingFood;
      anim.progress += delta;

      if (anim.phase === 'to_mouth') {
        // Smooth curve floating up into mouth (Mouth world position: 0, 1.25, 0.35)
        // Adjust for scroll container offset!
        const mouthLocalX = -this.currentScrollX;
        const targetMouthPos = new THREE.Vector3(mouthLocalX, 1.25, 0.45);

        const t = Math.min(1.0, anim.progress / 0.55);
        // Ease-out quad
        const easeT = 1 - (1 - t) * (1 - t);

        anim.group.position.lerpVectors(anim.originalPos, targetMouthPos, easeT);
        anim.group.rotation.x = easeT * 0.3;

        if (t >= 1.0) {
          anim.phase = 'chewing';
          anim.progress = 0;
          if (anim.onReachMouth) anim.onReachMouth();
        }
      } else if (anim.phase === 'chewing') {
        // Disappear into mouth
        const t = Math.min(1.0, anim.progress / 0.35);
        const scale = (1 - t) * anim.originalScale.x;
        anim.group.scale.setScalar(scale);

        if (t >= 1.0) {
          anim.phase = 'done';
          if (anim.onDone) anim.onDone();

          // Respawn back on table after 2.5s
          setTimeout(() => {
            anim.group.position.copy(anim.originalPos);
            anim.group.scale.copy(anim.originalScale);
            anim.group.rotation.set(0, 0, 0);
          }, 2500);

          this.activeAnimatingFood = null;
        }
      }
    }
  }

  public getFoodMeshesList(): THREE.Group[] {
    return Array.from(this.foodMeshes.values());
  }

  public isHealthy(type: FoodType): boolean {
    return FOOD_DATABASE[type]?.isHealthy ?? true;
  }

  public getAdvice(type: FoodType): string {
    return FOOD_DATABASE[type]?.adviceVi ?? '';
  }

  public dispose() {
    this.badgeTextures.forEach((tex) => tex.dispose());
    this.foodMeshes.forEach((mesh) => {
      mesh.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material.dispose();
        }
      });
    });
  }
}
