---
name: game-state-offline-pwa
description: Game state machine (FSM), 4-room navigation, Tamagotchi need bars with decay and 2-hour recovery, Parental Gate, Screen Time timer, HARD_SLEEP lock, IndexedDB parent voice storage, localStorage settings, and 100% offline PWA setup with Vite & Workbox.
---

# Game State, Offline Storage & PWA Skill

This skill organizes the application architecture, finite state machine, offline persistence, Parental Gate security, Screen Time management, and 100% offline PWA delivery.

## 1. Finite State Machine (FSM)
States are strictly defined:
- `INTRO`: Splash screen with big Play button to unlock iOS audio.
- `IDLE`: Base resting state in active room (breathing, tail wagging, blinking).
- `LISTENING`: Micro detected speech, cat leaning ear forward.
- `MIMICKING`: Playing back pitch-shifted speech with lip-sync.
- `FEEDING`: Eating 1 of 5 foods (fish, milk, strawberry, ice cream, chili).
- `COLD_SHIVER`: Reaction after eating ice cream.
- `FIRE_BREATH`: Reaction after eating red chili.
- `BATHING`: Rubbing bubbles / shower active.
- `POOPING`: Inside toilet cabin with closed door.
- `SPIN_DIZZY`: Spinning around, falling down, standing back up.
- `SLEEPING_NAP`: Optional nap in bedroom (toggle bedside lamp).
- `HARD_SLEEP`: Screen time expired, lock down mode.

## 2. Tamagotchi Need Bars & Balance for 3-Year-Olds
- **4 Circular Radial Need Bars**:
  1. Room 1 (Living Room): Fun / Play bar.
  2. Room 2 (Kitchen): Hunger bar.
  3. Room 3 (Bathroom): Cleanliness / Toilet bar.
  4. Room 4 (Bedroom): Energy bar.
- **Child-Friendly Decay & No-Punishment Rule**:
  - Drops gradually over 3–5 minutes.
  - At 0%: No crying, no death. Cat displays subtle cute cues (rubs tummy, yawns, small cartoon fly buzzing). Cat continues playing and mimicking happily.
  - **2-Hour Auto Recovery**: When reopening app after > 2 hours, automatically restore all bars to 75%.

## 3. Parental Gate & Screen Time Controller
- **Security Check**: Hold gear icon for 3 full seconds (with visible radial ring progress) OR answer simple addition (`4 + 5 = ?`).
- **Features**:
  1. **Screen Time Countdown**: 5m, 10m, 15m (default), 20m, 30m, or Off.
  2. **Expiration Trigger (`HARD_SLEEP`)**:
     - Game immediately switches to Bedroom.
     - Cat yawns loudly, pulls 3D blanket over itself, lights dim softly.
     - Bottom bar is hidden. Bedside lamp is locked off.
     - Touching cat yields only a sleepy murmur ("Zzz...").
     - Persisted in `localStorage`: reopening app keeps cat asleep until unlocked by parent.
  3. **Parent Overrides**:
     - "Add 5 minutes", "Add 10 minutes", or "Wake up & Reset".
  4. **Cat Name & Custom Voice Greeting**:
     - Text input updates collar tag `CanvasTexture`.
     - Record button (up to 5s) records parent greeting (e.g., *"Miu chào bé nha!"*).
     - Recorded voice automatically pitch-shifted and saved in `IndexedDB`.
  5. **Audio Volume & Mic Toggle**: Master volume slider and mic disable toggle (for noisy places).

## 4. Offline Storage Schemas
- **`localStorage`**:
  - `cat_name`: string (default: "Miu")
  - `cat_color_index`: number (0 to 5)
  - `need_bars`: `{ hunger: number, clean: number, energy: number, play: number, lastSaved: number }`
  - `hard_sleep_active`: boolean
  - `screen_time_limit_minutes`: number
  - `screen_time_remaining_seconds`: number
- **`IndexedDB` ("MyTalkingCatDB")**:
  - Store: `voice_recordings`
  - Key: `parent_greeting`
  - Value: `{ blob: Blob, sampleRate: number, duration: number, timestamp: number }`

## 5. 100% Offline PWA & Vite Workbox Configuration
- `vite-plugin-pwa` configuration:
  ```typescript
  VitePWA({
    registerType: 'autoUpdate',
    includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png'],
    manifest: {
      name: 'My 3D Talking Cat',
      short_name: 'TalkingCat',
      description: 'Game Mèo 3D tương tác cho bé 3 tuổi',
      theme_color: '#FFD1DC',
      background_color: '#FFD1DC',
      display: 'standalone',
      orientation: 'portrait',
      icons: [
        { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
        { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' }
      ]
    },
    workbox: {
      globPatterns: ['**/*.{js,css,html,png,svg,ico}'],
      runtimeCaching: [] // Strictly NO external requests
    }
  })
  ```
