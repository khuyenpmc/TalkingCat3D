// LocalStorage, IndexedDB, and Native iOS Keychain offline persistence
import { nativeIosAudio } from '../audio/NativeIosAudio';

export interface NeedBarsData {
  fun: number;
  hunger: number;
  cleanliness: number;
  energy: number;
  lastUpdated: number;
}

export interface MasteryRecord {
  right: number;
  wrong: number;
  streak: number;
  lastSeen: number;
}

export interface ChildLearningProfile {
  mastery: Record<string, MasteryRecord>;
  difficultyLevel: 1 | 2 | 3;
  favoriteSongId: string;
  songCounts: Record<string, number>;
  totalQuizzesAnswered: number;
  lastPlayedDate: string;
  streakDays: number;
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
  LEARNING_STARS: 'miu_learning_stars',
  LEARNING_PROFILE: 'miu_learning_profile'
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
    this.syncToNativeKeychain();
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
    this.syncToNativeKeychain();
  }

  public static getLearningStars(): number {
    const val = localStorage.getItem(STORAGE_KEYS.LEARNING_STARS);
    const parsed = val ? parseInt(val, 10) : 0;
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }

  public static addLearningStar(amount = 1): number {
    const next = this.getLearningStars() + amount;
    localStorage.setItem(STORAGE_KEYS.LEARNING_STARS, next.toString());
    this.syncToNativeKeychain();
    return next;
  }

  public static getLearningProfile(): ChildLearningProfile {
    const today = new Date().toISOString().slice(0, 10);
    const defaultProfile: ChildLearningProfile = {
      mastery: {},
      difficultyLevel: 1,
      favoriteSongId: 'me_oi_co_biet',
      songCounts: {},
      totalQuizzesAnswered: 0,
      lastPlayedDate: today,
      streakDays: 1,
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.LEARNING_PROFILE);
      if (!raw) return defaultProfile;
      const parsed = JSON.parse(raw) as Partial<ChildLearningProfile>;
      return {
        mastery: parsed.mastery || {},
        difficultyLevel: parsed.difficultyLevel === 2 || parsed.difficultyLevel === 3 ? parsed.difficultyLevel : 1,
        favoriteSongId: parsed.favoriteSongId || 'me_oi_co_biet',
        songCounts: parsed.songCounts || {},
        totalQuizzesAnswered: parsed.totalQuizzesAnswered || 0,
        lastPlayedDate: parsed.lastPlayedDate || today,
        streakDays: parsed.streakDays || 1,
      };
    } catch {
      return defaultProfile;
    }
  }

  public static saveLearningProfile(profile: ChildLearningProfile) {
    localStorage.setItem(STORAGE_KEYS.LEARNING_PROFILE, JSON.stringify(profile));
    this.syncToNativeKeychain();
  }

  public static getMasteredCount(profile?: ChildLearningProfile): number {
    const p = profile || this.getLearningProfile();
    return Object.values(p.mastery).filter((m) => m.streak >= 2 || m.right >= 3).length;
  }

  public static recordLearningAttempt(itemKey: string, isCorrect: boolean): ChildLearningProfile {
    const profile = this.getLearningProfile();
    const today = new Date().toISOString().slice(0, 10);

    if (profile.lastPlayedDate !== today) {
      const prev = new Date(profile.lastPlayedDate).getTime();
      const curr = new Date(today).getTime();
      const diffDays = Math.round((curr - prev) / (24 * 60 * 60 * 1000));
      profile.streakDays = diffDays === 1 ? profile.streakDays + 1 : 1;
      profile.lastPlayedDate = today;
    }

    const prevRecord = profile.mastery[itemKey] || { right: 0, wrong: 0, streak: 0, lastSeen: 0 };
    if (isCorrect) {
      prevRecord.right += 1;
      prevRecord.streak += 1;
      profile.totalQuizzesAnswered += 1;
    } else {
      prevRecord.wrong += 1;
      prevRecord.streak = 0;
    }
    prevRecord.lastSeen = Date.now();
    profile.mastery[itemKey] = prevRecord;

    const mastered = this.getMasteredCount(profile);
    profile.difficultyLevel = mastered >= 16 ? 3 : mastered >= 6 ? 2 : 1;

    this.saveLearningProfile(profile);
    return profile;
  }

  // Adaptive Spaced Repetition: prioritizes items the child missed or hasn't mastered yet
  public static pickAdaptiveTarget<T>(items: T[], getKey: (item: T) => string): T {
    const profile = this.getLearningProfile();
    const scored = items.map((item) => {
      const rec = profile.mastery[getKey(item)];
      let weight = 5; // Never seen -> high priority
      if (rec) {
        if (rec.wrong > rec.right) weight = 9; // Needs gentle practice
        else if (rec.streak === 0) weight = 7;
        else if (rec.streak < 2) weight = 4;
        else weight = 1; // Already mastered -> occasional review
      }
      return { item, score: weight + Math.random() * 3 };
    });
    scored.sort((a, b) => b.score - a.score);
    return scored[0].item;
  }

  public static recordSongPlayed(songId: string) {
    const profile = this.getLearningProfile();
    profile.songCounts[songId] = (profile.songCounts[songId] || 0) + 1;
    let bestId = profile.favoriteSongId;
    let bestCount = 0;
    for (const [id, count] of Object.entries(profile.songCounts)) {
      if (count > bestCount) {
        bestCount = count;
        bestId = id;
      }
    }
    profile.favoriteSongId = bestId;
    this.saveLearningProfile(profile);
  }

  // Export & Import JSON Backup (for 7-day Sideloadly reinstalls or device transfer)
  public static exportBackupJson(): string {
    const payload: Record<string, string | null> = {};
    for (const key of Object.values(STORAGE_KEYS)) {
      payload[key] = localStorage.getItem(key);
    }
    return JSON.stringify({ version: 1, exportedAt: Date.now(), data: payload });
  }

  public static importBackupJson(jsonStr: string): boolean {
    try {
      const parsed = JSON.parse(jsonStr);
      const data = parsed?.data as Record<string, string | null> | undefined;
      if (!data || typeof data !== 'object') return false;
      for (const key of Object.values(STORAGE_KEYS)) {
        if (typeof data[key] === 'string') {
          localStorage.setItem(key, data[key] as string);
        }
      }
      this.syncToNativeKeychain();
      return true;
    } catch {
      return false;
    }
  }

  public static syncToNativeKeychain() {
    if (!nativeIosAudio.isNativeIos()) return;
    const json = this.exportBackupJson();
    nativeIosAudio.saveBackupData(json).catch(() => {});
  }

  public static async restoreFromNativeKeychainIfNeeded(): Promise<boolean> {
    if (!nativeIosAudio.isNativeIos()) return false;
    const hasLocalProgress =
      localStorage.getItem(STORAGE_KEYS.LEARNING_STARS) !== null ||
      localStorage.getItem(STORAGE_KEYS.LEARNING_PROFILE) !== null ||
      localStorage.getItem(STORAGE_KEYS.CHILD_NAME) !== null;
    if (hasLocalProgress) {
      // Keep Keychain fresh with latest local progress
      this.syncToNativeKeychain();
      return false;
    }
    const backup = await nativeIosAudio.loadBackupData();
    if (!backup) return false;
    return this.importBackupJson(backup);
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
