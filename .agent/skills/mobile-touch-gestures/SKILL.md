---
name: mobile-touch-gestures
description: Toddler-friendly mobile touch gestures and Safari iOS viewport locks: prevent zoom/scroll, 3D raycasting touch (head, belly, tail, tag), continuous circular spin gesture (>360 deg) for dizziness, soap rubbing, food drag-and-drop, and anti-spam tap locks.
---

# Mobile Touch Gestures & Toddler UX Skill

This skill enforces iOS Safari viewport constraints and implements kid-friendly touch gestures designed specifically for a 3-year-old child.

## 1. Safari Viewport & Anti-Accident Lockdown
- **HTML Meta & CSS Setup**:
  ```html
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
  ```
  ```css
  html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    overflow: hidden;
    overscroll-behavior: none;
    touch-action: none;
    -webkit-user-select: none;
    user-select: none;
    -webkit-touch-callout: none;
  }
  ```
- **Event Interceptions**:
  - Prevent default on `gesturestart`, `gesturechange`, `gestureend` (iOS Safari pinch gesture).
  - Prevent double-tap zooming via touch timestamp delta check (< 300ms).
  - Absolutely **NO shake gesture** (`devicemotion`) to avoid accidental drops.

## 2. 3D Raycasting Hit Targets
Assign named hit-proxy meshes or tags to cat components:
- `hit_head`: Patting/stroking head -> Eyes close in pleasure, purring sound, heart particles.
- `hit_belly`: Poking belly -> Cat clutches stomach, wiggles and giggles playfully.
- `hit_feet` / `hit_tail`: Tapping limbs -> Cat jumps up with playful "Meow!".
- `hit_collar_tag`: Tapping name tag -> Cat waves paw and plays recorded parent greeting voice.

## 3. Continuous Circular Spin Gesture (Dizziness Fall)
Detects when the toddler touches the cat and swirls their finger continuously around the center:
```typescript
export class SpinGestureDetector {
  private isTracking = false;
  private center = { x: 0, y: 0 };
  private lastAngle = 0;
  private accumulatedAngle = 0;
  private spinStartTime = 0;

  public startTouch(touchX: number, touchY: number, catScreenX: number, catScreenY: number) {
    this.isTracking = true;
    this.center = { x: catScreenX, y: catScreenY };
    this.lastAngle = Math.atan2(touchY - this.center.y, touchX - this.center.x);
    this.accumulatedAngle = 0;
    this.spinStartTime = performance.now();
  }

  public moveTouch(touchX: number, touchY: number, onSpinSuccess: () => void) {
    if (!this.isTracking) return;
    const currentAngle = Math.atan2(touchY - this.center.y, touchX - this.center.x);
    let delta = currentAngle - this.lastAngle;

    // Handle wrapping around -PI / +PI
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;

    this.accumulatedAngle += delta;
    this.lastAngle = currentAngle;

    // If accumulated rotation exceeds 360 deg (2 * PI) within 2.5 seconds
    if (Math.abs(this.accumulatedAngle) >= Math.PI * 2) {
      this.isTracking = false;
      onSpinSuccess(); // Triggers cat dizzy spin & fall animation
    }
  }

  public endTouch() {
    this.isTracking = false;
  }
}
```

## 4. Soap Rubbing & Bubble Spawner (Bathroom)
- While in Bathroom mode: dragging finger across cat's body calculates movement distance.
- Every ~40px of touch movement creates a floating 3D soap bubble at touch raycast point.
- Touching a spawned bubble immediately pops it with a "Pop!" sound and small burst.

## 5. Food Interaction (Dual Mode: Tap or Drag & Drop)
- **Mode A (Tap)**: Tapping food item on the table causes it to float into cat's mouth.
- **Mode B (Drag)**: Child drags food item from tray toward cat's face. When distance < threshold, cat's mouth opens anticipation, snaps food in, and plays food reaction.

## 6. Anti-Spam Tap Shield
- During special animations (eating, fire breathing, cold shivering, dizzy fall, toilet flush), set `isInputLocked = true` for 1.5–2.0 seconds.
- Incoming taps during lock play no animation and produce no error, allowing current animation to complete smoothly.
