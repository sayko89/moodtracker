import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  SELECTED_MOOD: 'devmood_selected_mood',
  TOTAL_POINTS: 'devmood_total_points',
  // No longer written (the level is derived from points); kept so reset clears old installs.
  LEVEL: 'devmood_level',
  STREAK: 'devmood_streak',
  ACHIEVEMENTS: 'devmood_achievements',
  HISTORY: 'devmood_history',
  LAST_USAGE_DATE: 'devmood_last_usage_date',
  DAILY_BONUS_DATE: 'devmood_daily_bonus_date',
  MOOD_COUNTS: 'devmood_mood_counts',
} as const;

type StorageKey = keyof typeof KEYS;

export const saveData = async (key: StorageKey, value: unknown): Promise<void> => {
  try {
    await AsyncStorage.setItem(KEYS[key], JSON.stringify(value));
  } catch (e) {
    console.warn('Storage save error:', e);
  }
};

export const loadData = async <T>(key: StorageKey, defaultValue: T): Promise<T> => {
  try {
    const raw = await AsyncStorage.getItem(KEYS[key]);
    if (raw === null) return defaultValue;
    return JSON.parse(raw) as T;
  } catch (e) {
    console.warn('Storage load error:', e);
    return defaultValue;
  }
};

export const clearAll = async (): Promise<void> => {
  try {
    const allKeys = Object.values(KEYS);
    await AsyncStorage.multiRemove(allKeys);
  } catch (e) {
    console.warn('Storage clear error:', e);
  }
};
