import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { HistoryEntry } from '@/types';
import { computeAnalytics, getLastSevenDays } from '@/utils/analytics';
import { getLevelForPoints, getLevelProgress } from '@/utils/gamification';

const now = new Date(2026, 2, 10, 12);
const entry = (moodId: string, daysAgo: number, hour = 9): HistoryEntry => ({
  id: `${moodId}-${daysAgo}-${hour}`,
  moodId,
  timestamp: new Date(2026, 2, 10 - daysAgo, hour).toISOString(),
  pointsGained: 10,
});

test('focus rate never exceeds 100% when history is shorter than the counts', () => {
  const result = computeAnalytics([entry('focused', 0)], { focused: 140, happy: 60 }, now);
  assert.equal(result.totalCheckIns, 200);
  assert.equal(result.focusPercentage, 70);
});

test('empty data gives empty analytics', () => {
  const result = computeAnalytics([], {}, now);
  assert.equal(result.totalCheckIns, 0);
  assert.equal(result.focusPercentage, 0);
  assert.equal(result.mostFrequentMood, null);
  assert.equal(result.weekMood, null);
});

test('weekly mood ignores entries older than seven days', () => {
  const history = [entry('happy', 1), entry('tired', 8), entry('tired', 9)];
  const result = computeAnalytics(history, { happy: 1, tired: 2 }, now);
  assert.equal(result.weekMood?.id, 'happy');
  assert.equal(result.mostFrequentMood?.id, 'tired');
});

test('last seven days end today and use the latest mood of each day', () => {
  const days = getLastSevenDays([entry('happy', 0, 11), entry('tired', 0, 8), entry('focused', 6)], now);
  assert.equal(days.length, 7);
  assert.equal(days[6].date, '2026-03-10');
  assert.equal(days[6].weekday, 'Tue');
  assert.equal(days[6].mood?.id, 'happy');
  assert.equal(days[0].mood?.id, 'focused');
  assert.equal(days[3].mood, null);
});

test('level thresholds', () => {
  assert.equal(getLevelForPoints(49).level, 1);
  assert.equal(getLevelForPoints(50).level, 2);
  assert.equal(getLevelForPoints(100).level, 3);
  assert.equal(getLevelForPoints(200).level, 4);
  assert.equal(getLevelProgress(75), 0.5);
  assert.equal(getLevelProgress(5000), 1);
});
