import type { HistoryEntry, MoodCounts } from '@/types';
import { getTodayString, getYesterdayString } from '@/utils/dateHelpers';
import { DAILY_BONUS_POINTS, POINTS_PER_MOOD, checkNewAchievements } from '@/utils/gamification';

/** Older entries are dropped from the list; moodCounts keeps the all-time totals. */
export const MAX_HISTORY = 1000;

export interface Progress {
  selectedMoodId: string | null;
  totalPoints: number;
  streak: number;
  achievements: string[];
  history: HistoryEntry[];
  moodCounts: MoodCounts;
  lastUsageDate: string | null;
  dailyBonusDate: string | null;
}

export const createEmptyProgress = (): Progress => ({
  selectedMoodId: null,
  totalPoints: 0,
  streak: 0,
  achievements: [],
  history: [],
  moodCounts: { tired: 0, relaxed: 0, focused: 0, stressed: 0, happy: 0 },
  lastUsageDate: null,
  dailyBonusDate: null,
});

/** The stored streak is only alive if the last check-in was today or yesterday. */
export const getActiveStreak = (
  streak: number,
  lastUsageDate: string | null,
  now: Date = new Date()
): number =>
  lastUsageDate === getTodayString(now) || lastUsageDate === getYesterdayString(now) ? streak : 0;

/** Pure: returns the progress after a check-in, without touching state or storage. */
export const applyCheckIn = (
  current: Progress,
  moodId: string,
  now: Date = new Date()
): { progress: Progress; newlyUnlocked: string[] } => {
  const today = getTodayString(now);

  const streak =
    current.lastUsageDate === today
      ? current.streak
      : getActiveStreak(current.streak, current.lastUsageDate, now) + 1;

  const getsBonus = current.dailyBonusDate !== today;
  const pointsGained = POINTS_PER_MOOD + (getsBonus ? DAILY_BONUS_POINTS : 0);

  const entry: HistoryEntry = {
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    moodId,
    timestamp: now.toISOString(),
    pointsGained,
  };

  const next: Progress = {
    selectedMoodId: moodId,
    totalPoints: current.totalPoints + pointsGained,
    streak,
    achievements: current.achievements,
    history: [entry, ...current.history].slice(0, MAX_HISTORY),
    moodCounts: { ...current.moodCounts, [moodId]: (current.moodCounts[moodId] || 0) + 1 },
    lastUsageDate: today,
    dailyBonusDate: today,
  };

  const newlyUnlocked = checkNewAchievements(next);
  return {
    progress: { ...next, achievements: [...current.achievements, ...newlyUnlocked] },
    newlyUnlocked,
  };
};
