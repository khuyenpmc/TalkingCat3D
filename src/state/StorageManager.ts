// LocalStorage and IndexedDB offline persistence

export interface NeedBarsData {
  fun: number;
  hunger: number;
  cleanliness: number;
  energy: number;
  lastUpdated: number;
}

const STORAGE_KEYS = {
  CAT_NAME: 'miu_cat_name',
  CHILD_NAME: 'miu_child_name',
  CAT_GENDER: 'miu_cat_gender',
  FUR_COLOR: 'miu_fur_color_idx',
  OUTFIT: 'miu_cat_outfit',
  HAT: 'miu_cat_hat',
  GLASSES: 'miu_cat_glasses',
  NEEDS: 'miu_need_bars',
  HARD_SLEEP: 'miu_hard_sleep',
  SCREEN_TIME_LIMIT: 'miu_screen_time_limit_min',
  SCREEN_TIME_REMAINING: 'miu_screen_time_remaining_sec',
  LEARNING_STARS: 'miu_learning_stars'
};

const DB_NAME = 'MyTalkingCatDB';
const DB_VERSION = 1;
const STORE_VOICE = 'voice_recordings';

export class StorageManager {
  // LocalStorage Helpers
  public static getCatName(): string {
    const val = localStorage.getItem(STORAGE_KEYS.CAT_NAME);
    if (!val || val === 'Miu') {
      return 'Bổng Ngô';
    }
    return val;
  }

  public static setCatName(name: string) {
    localStorage.setItem(STORAGE_KEYS.CAT_NAME, name);
  }

  public static getChildName(): string {
    const val = localStorage.getItem(STORAGE_KEYS.CHILD_NAME);
    if (!val || !val.trim()) {
      return 'Lucy';
    }
    return val.trim();
  }

  public static setChildName(name: string) {
    localStorage.setItem(STORAGE_KEYS.CHILD_NAME, name.trim() || 'Lucy');
  }

  public static getLearningStars(): number {
    const val = localStorage.getItem(STORAGE_KEYS.LEARNING_STARS);
    const parsed = val ? parseInt(val, 10) : 0;
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }

  public static addLearningStar(amount = 1): number {
    const next = this.getLearningStars() + amount;
    localStorage.setItem(STORAGE_KEYS.LEARNING_STARS, next.toString());
    return next;
  }

  public static getCatGender(): 'boy' | 'girl' {
    const val = localStorage.getItem(STORAGE_KEYS.CAT_GENDER);
    return val === 'boy' ? 'boy' : 'girl';
  }

  public static setCatGender(gender: 'boy' | 'girl') {
    localStorage.setItem(STORAGE_KEYS.CAT_GENDER, gender);
  }

  public static getFurColor(): number {
    const val = localStorage.getItem(STORAGE_KEYS.FUR_COLOR);
    return val !== null ? parseInt(val, 10) : 1;
  }

  public static setFurColor(index: number) {
    localStorage.setItem(STORAGE_KEYS.FUR_COLOR, index.toString());
  }

  public static getOutfit(): 'dress' | 'skirt' | 'tshirt' | 'police' {
    const val = localStorage.getItem(STORAGE_KEYS.OUTFIT);
    if (val === 'dress' || val === 'skirt' || val === 'tshirt' || val === 'police') return val;
    return 'dress';
  }

  public static setOutfit(outfit: 'dress' | 'skirt' | 'tshirt' | 'police') {
    localStorage.setItem(STORAGE_KEYS.OUTFIT, outfit);
  }

  public static getHasHat(): boolean {
    return localStorage.getItem(STORAGE_KEYS.HAT) === 'true';
  }

  public static setHasHat(hasHat: boolean) {
    localStorage.setItem(STORAGE_KEYS.HAT, hasHat ? 'true' : 'false');
  }

  public static getHasGlasses(): boolean {
    return localStorage.getItem(STORAGE_KEYS.GLASSES) === 'true';
  }

  public static setHasGlasses(hasGlasses: boolean) {
    localStorage.setItem(STORAGE_KEYS.GLASSES, hasGlasses ? 'true' : 'false');
  }

  public static getNeedBars(): NeedBarsData {
    const defaultData: NeedBarsData = {
      fun: 90,
      hunger: 90,
      cleanliness: 90,
      energy: 90,
      lastUpdated: Date.now()
    };
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.NEEDS);
      if (!stored) return defaultData;
      const parsed: NeedBarsData = JSON.parse(stored);

      // PRD 2-Hour Auto Recovery Rule:
      // If closed app for more than 2 hours (> 7,200,000 ms), restore needs to 75%
      const elapsed = Date.now() - parsed.lastUpdated;
      if (elapsed > 2 * 60 * 60 * 1000) {
        parsed.fun = Math.max(parsed.fun, 75);
        parsed.hunger = Math.max(parsed.hunger, 75);
        parsed.cleanliness = Math.max(parsed.cleanliness, 75);
        parsed.energy = Math.max(parsed.energy, 75);
        parsed.lastUpdated = Date.now();
        StorageManager.setNeedBars(parsed);
      }
      return parsed;
    } catch {
      return defaultData;
    }
  }

  public static setNeedBars(data: NeedBarsData) {
    data.lastUpdated = Date.now();
    localStorage.setItem(STORAGE_KEYS.NEEDS, JSON.stringify(data));
  }

  public static isHardSleep(): boolean {
    return localStorage.getItem(STORAGE_KEYS.HARD_SLEEP) === 'true';
  }

  public static setHardSleep(locked: boolean) {
    localStorage.setItem(STORAGE_KEYS.HARD_SLEEP, locked ? 'true' : 'false');
  }

  public static getScreenTimeLimit(): number {
    const val = localStorage.getItem(STORAGE_KEYS.SCREEN_TIME_LIMIT);
    return val !== null ? parseInt(val, 10) : 15; // default 15 mins
  }

  public static setScreenTimeLimit(minutes: number) {
    localStorage.setItem(STORAGE_KEYS.SCREEN_TIME_LIMIT, minutes.toString());
  }

  public static getScreenTimeRemaining(): number {
    const val = localStorage.getItem(STORAGE_KEYS.SCREEN_TIME_REMAINING);
    return val !== null ? parseInt(val, 10) : 15 * 60;
  }

  public static setScreenTimeRemaining(seconds: number) {
    localStorage.setItem(STORAGE_KEYS.SCREEN_TIME_REMAINING, seconds.toString());
  }

  // IndexedDB for Parent Voice Recordings
  private static async openDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_VOICE)) {
          db.createObjectStore(STORE_VOICE);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  public static async saveParentGreeting(audioBlob: Blob): Promise<void> {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_VOICE, 'readwrite');
      const store = tx.objectStore(STORE_VOICE);
      const req = store.put(audioBlob, 'parent_greeting');
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  public static async getParentGreeting(): Promise<Blob | null> {
    try {
      const db = await this.openDB();
      return new Promise((resolve) => {
        const tx = db.transaction(STORE_VOICE, 'readonly');
        const store = tx.objectStore(STORE_VOICE);
        const req = store.get('parent_greeting');
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    } catch {
      return null;
    }
  }

  public static async deleteParentGreeting(): Promise<void> {
    try {
      const db = await this.openDB();
      return new Promise((resolve) => {
        const tx = db.transaction(STORE_VOICE, 'readwrite');
        const store = tx.objectStore(STORE_VOICE);
        const req = store.delete('parent_greeting');
        req.onsuccess = () => resolve();
        req.onerror = () => resolve();
      });
    } catch {
      // Ignore
    }
  }
}
