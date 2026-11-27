---
name: threejs-procedural-3d
description: Procedural 3D modeling, hierarchical rigging, procedural animations (blinking, tail wag, ear wiggle, mouth sync, dizziness fall), room environments, CanvasTexture collar, and 3D particle systems using Three.js without external assets.
---

# Three.js Procedural 3D & Animation Skill

This skill governs the creation of 100% code-generated 3D graphics, procedural character construction, hierarchical rigging, real-time animation, and particle systems for the **My 3D Talking Cat** project.

## 1. Procedural Chibi Cat Construction
- **Geometry Composition (Primitives Only)**:
  - **Head**: `SphereGeometry` slightly squashed vertically (`scale.set(1.1, 0.95, 1.0)`).
  - **Cheeks**: Small lateral spheres merged or attached for chubby look.
  - **Ears**: `ConeGeometry` or `CylinderGeometry(0, r, h, 4)` rotated outward.
  - **Eyes & Pupils**: White spheres + black circular disks or pupil spheres with iris colors; eyelids are curved half-shells rotated over eyeballs.
  - **Body**: Chubby pear-shaped `SphereGeometry` or `CapsuleGeometry`.
  - **Limbs**: Short `CapsuleGeometry` or segmented cylinders for 4 legs.
  - **Tail**: 3–4 linked `CylinderGeometry` segments forming a kinematic chain.
  - **Mouth/Jaw**: Separate lower jaw mesh with pivot at back of head for opening/closing.
  - **Collar & Name Tag**: `TorusGeometry` around neck + flat `CylinderGeometry` medal on chest with `CanvasTexture`.

## 2. Dynamic CanvasTexture (Collar Name Tag)
```typescript
function createCollarTagTexture(catName: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  
  // Background circle
  ctx.fillStyle = '#FFD700';
  ctx.beginPath();
  ctx.arc(128, 128, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#DAA520';
  ctx.stroke();

  // Text
  ctx.fillStyle = '#333333';
  ctx.font = 'bold 40px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(catName, 128, 128);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}
```

## 3. Procedural Animation Engine
Every tick (`requestAnimationFrame`), update the cat's procedural animations:
1. **Idle Breathing**: Sine oscillation on body `scale.y` and chest rotation (`Math.sin(time * 2.5) * 0.03`).
2. **Eye Blinking**: Random timer interval (every 3-5 seconds); scale eyelid meshes down over 0.15s and back up.
3. **Tail Wagging**: Multi-segment harmonic wave:
   `tailSegment[i].rotation.z = Math.sin(time * 3 + i * 0.5) * 0.2`.
4. **Ear Twitching**: Quick intermittent impulse rotations on `earLeft.rotation.z` and `earRight.rotation.z`.
5. **Lip Sync / Mouth Open**: Driven by real-time audio amplitude (RMS):
   `lowerJaw.rotation.x = baseJawAngle + audioAmplitude * 0.6`.
6. **Dizziness Spin & Fall**:
   - Cat spins on Y-axis rapidly, eyes roll in circles (`pupil.position.x = cos(t)`, `pupil.position.y = sin(t)`).
   - Yellow 3D stars orbit over head.
   - Cat falls flat backwards on floor (`rotation.x = -Math.PI / 2`), pauses 1 second, then wobbles back up.
7. **Shivering (Cold Ice Cream)**:
   - High frequency jitter: `mesh.position.x += (Math.random() - 0.5) * 0.05`.
   - Subtle cyan color tint on material: `material.color.lerp(new THREE.Color(0x99ddff), 0.5)`.

## 4. 4-Room Procedural Environments
- **Living Room**: Wooden floor plane, patterned circular rug (`RingGeometry`), window with daylight gradient.
- **Kitchen**: Tiled floor, low wooden feeding table in front of cat, bowl/tray primitives.
- **Bathroom**: Pastel blue tile walls, shower head primitive above, **wooden toilet cabin with hinge-pivot door** (`doorGroup.rotation.y` opens/closes).
- **Bedroom**: Cozy bed mattress, side table with small night lamp, 3D folded blanket (`PlaneGeometry` with thickness) that translates over cat during `HARD_SLEEP`.

## 5. 3D Particle Systems
- **Star Particles (Celebration / Feed / Color change)**: Instanced or points with star texture, outward velocity + rotation + fade out.
- **Floating Soap Bubbles**: Transparent spheres (`roughness: 0.1`, `transmission: 0.9`, `opacity: 0.7`) floating upward with gentle Brownian noise. Popping triggers scale reduction to 0 + sound.
- **Water Droplets (Shower)**: Downward raining line segments or small blue spheres from shower head onto cat.
- **Fire Breath (Hot Chili)**: Orange/red/yellow particles emitting from cat mouth with forward cone velocity.

## 6. Mobile Performance Rules
- Cap `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))`.
- Single DirectionalLight with soft shadows + AmbientLight (avoid multiple point lights).
- Reuse geometries and materials across particle systems and objects.
