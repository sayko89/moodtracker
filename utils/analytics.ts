import { getMoodById, Mood } from '@/data/moods';
import type { HistoryEntry, MoodCounts } from '@/types';
import { addDays, getTodayString } from '@/utils/dateHelpers';

interface Analytics {
  totalCheckIns: number;
  mostFrequentMood: Mood | null;
  mostFrequentCount: number;
  uniqueMoodsUsed: number;
  focusedCount: number;
  focusPercentage: number;
  weekMood: Mood | null;
  weekEntryCount: number;
}

export const computeAnalytics = (
  history: HistoryEntry[],
  moodCounts: MoodCounts,
  now: Date = new Date()
): Analytics => {
  // History is capped, moodCounts is not: totals must come from the counts.
  const totalCheckIns = Object.values(moodCounts).reduce((sum, count) => sum + count, 0);

  let mostFrequentMoodId: string | null = null;
  let maxCount = 0;
  for (const [id, count] of Object.entries(moodCounts)) {
    if (count > maxCount) {
      maxCount = count;
      mostFrequentMoodId = id;
    }
  }
  const mostFrequentMood = mostFrequentMoodId ? getMoodById(mostFrequentMoodId) : null;

  const uniqueMoodsUsed = Object.values(moodCounts).filter((c) => c > 0).length;
  const focusedCount = moodCounts['focused'] || 0;
  const focusPercentage =
    totalCheckIns > 0 ? Math.round((focusedCount / totalCheckIns) * 100) : 0;

  const oneWeekAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  const weekEntries = history.filter((e) => new Date(e.timestamp).getTime() > oneWeekAgo);
  const weekCounts: Record<string, number> = {};
  for (const e of weekEntries) {
    weekCounts[e.moodId] = (weekCounts[e.moodId] || 0) + 1;
  }
  let weekMoodId: string | null = null;
  let weekMax = 0;
  for (const [id, count] of Object.entries(weekCounts)) {
    if (count > weekMax) {
      weekMax = count;
      weekMoodId = id;
    }
  }
  const weekMood = weekMoodId ? getMoodById(weekMoodId) : null;

  return {
    totalCheckIns,
    mostFrequentMood,
    mostFrequentCount: maxCount,
    uniqueMoodsUsed,
    focusedCount,
    focusPercentage,
    weekMood,
    weekEntryCount: weekEntries.length,
  };
};

export interface DayMood {
  date: string;
  weekday: string;
  mood: Mood | null;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Oldest day first, today last. A day with several check-ins shows the latest one. */
export const getLastSevenDays = (history: HistoryEntry[], now: Date = new Date()): DayMood[] => {
  const latestByDay = new Map<string, string>();
  for (const entry of history) {
    const day = getTodayString(new Date(entry.timestamp));
    if (!latestByDay.has(day)) latestByDay.set(day, entry.moodId);
  }
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(now, i - 6);
    const key = getTodayString(date);
    return {
      date: key,
      weekday: WEEKDAYS[date.getDay()],
      mood: getMoodById(latestByDay.get(key) ?? null),
    };
  });
};

export const getStreakMessage = (streak: number): string => {
  if (streak === 0) return 'Start your streak today.';
  if (streak === 1) return 'Nice start.';
  if (streak < 3) return 'Keep it going.';
  if (streak === 3) return 'You are building consistency.';
  if (streak < 7) return 'Solid habit forming.';
  if (streak === 7) return 'Strong habit forming.';
  if (streak < 14) return 'You are on a roll!';
  if (streak === 14) return 'You are unstoppable.';
  if (streak < 30) return 'Incredible consistency!';
  return 'This is real momentum.';
};
