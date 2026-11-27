import * as THREE from 'three';

interface ActiveParticle {
  mesh: THREE.Mesh;
  velocity: THREE.Vector3;
  life: number;
  maxLife: number;
  scaleRate: number;
  rotationSpeed: THREE.Vector3;
}

export class ParticleSystem {
  public group: THREE.Group;
  private activeParticles: ActiveParticle[] = [];

  // Reusable materials & geometries
  private starGeo = new THREE.OctahedronGeometry(0.08, 0);
  private starMat = new THREE.MeshStandardMaterial({
    color: 0xfffa65,
    emissive: 0xffd32a,
    roughness: 0.2
  });

  private heartGeo = new THREE.SphereGeometry(0.08, 8, 8);
  private heartMat = new THREE.MeshStandardMaterial({
    color: 0xff6b81,
    emissive: 0xff4757,
    roughness: 0.3
  });

  private bubbleGeo = new THREE.SphereGeometry(0.12, 16, 16);
  private bubbleMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transmission: 0.9,
    opacity: 0.65,
    transparent: true,
    roughness: 0.1,
    ior: 1.1
  });

  private waterGeo = new THREE.CylinderGeometry(0.007, 0.009, 0.26, 6);
  private waterDropGeo = new THREE.SphereGeometry(0.016, 6, 6);
  private waterMat = new THREE.MeshBasicMaterial({
    color: 0x70d6ff,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    depthTest: true
  });

  private fireGeo = new THREE.DodecahedronGeometry(0.08, 0);
  private fireMat = new THREE.MeshBasicMaterial({
    color: 0xff4757
  });

  constructor() {
    this.group = new THREE.Group();
  }

  // 1. Star Burst (Color change, Eating celebration)
  public spawnStarBurst(position: THREE.Vector3, count = 18) {
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.starGeo, this.starMat);
      mesh.position.copy(position);
      const angle = (i / count) * Math.PI * 2;
      const speed = 1.2 + Math.random() * 1.5;
      const velocity = new THREE.Vector3(
        Math.cos(angle) * speed,
        0.8 + Math.random() * 1.6,
        Math.sin(angle) * speed
      );
      this.group.add(mesh);
      this.activeParticles.push({
        mesh,
        velocity,
        life: 0,
        maxLife: 1.0 + Math.random() * 0.4,
        scaleRate: -0.8,
        rotationSpeed: new THREE.Vector3(
          Math.random() * 8,
          Math.random() * 8,
          Math.random() * 8
        )
      });
    }
  }

  // 2. Heart Burst (Petting head, Strawberry)
  public spawnHeart(position: THREE.Vector3) {
    const mesh = new THREE.Mesh(this.heartGeo, this.heartMat);
    mesh.position.copy(position);
    mesh.position.x += (Math.random() - 0.5) * 0.4;
    mesh.position.z += (Math.random() - 0.5) * 0.2;
    mesh.scale.set(1.0, 1.2, 0.8);

    const velocity = new THREE.Vector3(
      (Math.random() - 0.5) * 0.5,
      1.0 + Math.random() * 0.6,
      (Math.random() - 0.5) * 0.5
    );

    this.group.add(mesh);
    this.activeParticles.push({
      mesh,
      velocity,
      life: 0,
      maxLife: 1.2,
      scaleRate: 0.1,
      rotationSpeed: new THREE.Vector3(0, 2, 0)
    });
  }

  // 3. Soap Bubbles (Scrubbing in bathroom)
  public spawnSoapBubble(position: THREE.Vector3) {
    const mesh = new THREE.Mesh(this.bubbleGeo, this.bubbleMat);
    mesh.position.copy(position);
    mesh.position.x += (Math.random() - 0.5) * 0.3;
    mesh.position.y += (Math.random() - 0.5) * 0.3;
    mesh.position.z += (Math.random() - 0.5) * 0.3;
    const randomScale = 0.6 + Math.random() * 0.8;
    mesh.scale.setScalar(randomScale);

    const velocity = new THREE.Vector3(
      (Math.random() - 0.5) * 0.3,
      0.4 + Math.random() * 0.5,
      (Math.random() - 0.5) * 0.3
    );

    this.group.add(mesh);
    this.activeParticles.push({
      mesh,
      velocity,
      life: 0,
      maxLife: 2.5 + Math.random() * 1.5,
      scaleRate: 0.05,
      rotationSpeed: new THREE.Vector3(1, 1, 1)
    });
  }

  // 4. Realistic Shower Water Cascades (Fine transparent streaks & droplets)
  public spawnWaterShower(showerHeadPos: THREE.Vector3, count = 8) {
    for (let i = 0; i < count; i++) {
      // Alternate between fine streams and droplets for realistic shower flow
      const geo = i % 2 === 0 ? this.waterGeo : this.waterDropGeo;
      const mesh = new THREE.Mesh(geo, this.waterMat);
      mesh.renderOrder = 200;
      mesh.position.copy(showerHeadPos);
      mesh.position.x += (Math.random() - 0.5) * 0.28;
      mesh.position.z += (Math.random() - 0.5) * 0.18;
      mesh.position.y -= 0.02 + Math.random() * 0.08;

      const velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 0.15,
        -3.8 - Math.random() * 1.5,
        (Math.random() - 0.5) * 0.12
      );

      this.group.add(mesh);
      this.activeParticles.push({
        mesh,
        velocity,
        life: 0,
        maxLife: 0.85,
        scaleRate: -0.04,
        rotationSpeed: new THREE.Vector3(0, 0, 0)
      });
    }
  }

  // 5. Fire Breath Particles (Red Chili)
  public spawnFireBreath(mouthPos: THREE.Vector3, count = 5) {
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.fireGeo, this.fireMat);
      mesh.position.copy(mouthPos);
      const randomSize = 0.5 + Math.random() * 1.2;
      mesh.scale.setScalar(randomSize);

      const velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 0.8,
        0.8 + Math.random() * 1.2,
        1.8 + Math.random() * 1.5 // Shoot forward into camera view
      );

      this.group.add(mesh);
      this.activeParticles.push({
        mesh,
        velocity,
        life: 0,
        maxLife: 0.7 + Math.random() * 0.4,
        scaleRate: -1.2,
        rotationSpeed: new THREE.Vector3(10, 10, 10)
      });
    }
  }

  public update(delta: number) {
    for (let i = this.activeParticles.length - 1; i >= 0; i--) {
      const p = this.activeParticles[i];
      p.life += delta;

      // Update position
      p.mesh.position.addScaledVector(p.velocity, delta);

      // Rotate
      p.mesh.rotation.x += p.rotationSpeed.x * delta;
      p.mesh.rotation.y += p.rotationSpeed.y * delta;
      p.mesh.rotation.z += p.rotationSpeed.z * delta;

      // Scale down or fade
      const currentScale = Math.max(0.01, p.mesh.scale.x + p.scaleRate * delta);
      p.mesh.scale.setScalar(currentScale);

      // Remove dead particle
      if (p.life >= p.maxLife || currentScale <= 0.02) {
        this.group.remove(p.mesh);
        this.activeParticles.splice(i, 1);
      }
    }
  }

  public clearBubbles() {
    for (let i = this.activeParticles.length - 1; i >= 0; i--) {
      const p = this.activeParticles[i];
      if (p.mesh.geometry === this.bubbleGeo) {
        this.group.remove(p.mesh);
        this.activeParticles.splice(i, 1);
      }
    }
  }

  public clearAll() {
    for (const p of this.activeParticles) {
      this.group.remove(p.mesh);
    }
    this.activeParticles = [];
  }

  public dispose() {
    this.clearAll();
    this.starGeo.dispose();
    this.heartGeo.dispose();
    this.bubbleGeo.dispose();
    this.waterGeo.dispose();
    this.waterDropGeo.dispose();
    this.fireGeo.dispose();
  }
}
