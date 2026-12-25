import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import type { HistoryEntry, MoodCounts } from '@/types';
import { applyCheckIn, createEmptyProgress, getActiveStreak, Progress } from '@/utils/checkIn';
import { getTodayString } from '@/utils/dateHelpers';
import { getLevelForPoints } from '@/utils/gamification';
import { clearAll, loadData, saveData } from '@/utils/storage';

interface AppContextValue {
  /** Today's mood; null until the first check-in of the day. */
  selectedMoodId: string | null;
  totalPoints: number;
  level: number;
  streak: number;
  achievements: string[];
  history: HistoryEntry[];
  moodCounts: MoodCounts;
  isLoaded: boolean;
  checkedInToday: boolean;
  newlyUnlockedAchievements: string[];
  selectMood: (moodId: string) => Promise<void>;
  dismissAchievements: () => void;
  resetProgress: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const loadProgress = async (): Promise<Progress> => {
  const empty = createEmptyProgress();
  const [
    selectedMoodId,
    totalPoints,
    streak,
    achievements,
    history,
    moodCounts,
    lastUsageDate,
    dailyBonusDate,
  ] = await Promise.all([
    loadData('SELECTED_MOOD', empty.selectedMoodId),
    loadData('TOTAL_POINTS', empty.totalPoints),
    loadData('STREAK', empty.streak),
    loadData('ACHIEVEMENTS', empty.achievements),
    loadData('HISTORY', empty.history),
    loadData('MOOD_COUNTS', empty.moodCounts),
    loadData('LAST_USAGE_DATE', empty.lastUsageDate),
    loadData('DAILY_BONUS_DATE', empty.dailyBonusDate),
  ]);
  return {
    selectedMoodId,
    totalPoints,
    streak,
    achievements,
    history,
    moodCounts,
    lastUsageDate,
    dailyBonusDate,
  };
};

const saveProgress = async (progress: Progress): Promise<void> => {
  await Promise.all([
    saveData('SELECTED_MOOD', progress.selectedMoodId),
    saveData('TOTAL_POINTS', progress.totalPoints),
    saveData('STREAK', progress.streak),
    saveData('ACHIEVEMENTS', progress.achievements),
    saveData('HISTORY', progress.history),
    saveData('MOOD_COUNTS', progress.moodCounts),
    saveData('LAST_USAGE_DATE', progress.lastUsageDate),
    saveData('DAILY_BONUS_DATE', progress.dailyBonusDate),
  ]);
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<Progress>(createEmptyProgress);
  const [isLoaded, setIsLoaded] = useState(false);
  const [newlyUnlockedAchievements, setNewlyUnlockedAchievements] = useState<string[]>([]);
  const [today, setToday] = useState(() => getTodayString());

  // Updated synchronously, so two quick taps can't both start from the same state.
  const progressRef = useRef(progress);

  const commit = useCallback((next: Progress) => {
    progressRef.current = next;
    setProgress(next);
  }, []);

  useEffect(() => {
    loadProgress().then((loaded) => {
      commit(loaded);
      setIsLoaded(true);
    });
  }, [commit]);

  // Roll over to the new day while the app stays open or comes back from the background.
  useEffect(() => {
    const refresh = () => setToday(getTodayString());
    const timer = setInterval(refresh, 60_000);
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') refresh();
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);

  const selectMood = useCallback(
    async (moodId: string) => {
      const { progress: next, newlyUnlocked } = applyCheckIn(progressRef.current, moodId);
      commit(next);
      setToday(getTodayString());
      if (newlyUnlocked.length > 0) {
        setNewlyUnlockedAchievements((pending) => [...pending, ...newlyUnlocked]);
      }
      await saveProgress(next);
    },
    [commit]
  );

  const dismissAchievements = useCallback(() => setNewlyUnlockedAchievements([]), []);

  const resetProgress = useCallback(async () => {
    commit(createEmptyProgress());
    setNewlyUnlockedAchievements([]);
    await clearAll();
  }, [commit]);

  const checkedInToday = progress.lastUsageDate === today;

  const value: AppContextValue = {
    selectedMoodId: checkedInToday ? progress.selectedMoodId : null,
    totalPoints: progress.totalPoints,
    level: getLevelForPoints(progress.totalPoints).level,
    streak: getActiveStreak(progress.streak, progress.lastUsageDate),
    achievements: progress.achievements,
    history: progress.history,
    moodCounts: progress.moodCounts,
    isLoaded,
    checkedInToday,
    newlyUnlockedAchievements,
    selectMood,
    dismissAchievements,
    resetProgress,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
