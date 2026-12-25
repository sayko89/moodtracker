import assert from 'node:assert/strict';
import { test } from 'node:test';

import { applyCheckIn, createEmptyProgress, getActiveStreak, MAX_HISTORY } from '@/utils/checkIn';

const day = (d: number, h = 10) => new Date(2026, 2, d, h);

test('first check-in of the day gives 30 points, later ones 10', () => {
  const first = applyCheckIn(createEmptyProgress(), 'happy', day(1));
  assert.equal(first.progress.totalPoints, 30);
  assert.equal(first.progress.streak, 1);
  assert.deepEqual(first.newlyUnlocked, ['first_step']);

  const second = applyCheckIn(first.progress, 'tired', day(1, 15));
  assert.equal(second.progress.totalPoints, 40);
  assert.equal(second.progress.streak, 1);
  assert.deepEqual(second.newlyUnlocked, []);
});

test('streak grows on consecutive days and unlocks the 3-day badge', () => {
  let progress = createEmptyProgress();
  progress = applyCheckIn(progress, 'happy', day(1, 23)).progress;
  progress = applyCheckIn(progress, 'happy', day(2, 1)).progress;
  const third = applyCheckIn(progress, 'happy', day(3));
  assert.equal(third.progress.streak, 3);
  assert.ok(third.newlyUnlocked.includes('consistent_developer'));
});

test('a missed day restarts the streak', () => {
  const start = { ...createEmptyProgress(), streak: 9, lastUsageDate: '2026-03-01' };
  assert.equal(applyCheckIn(start, 'happy', day(3)).progress.streak, 1);
});

test('a broken streak reads as 0 before the next check-in', () => {
  assert.equal(getActiveStreak(9, '2026-03-02', day(2)), 9);
  assert.equal(getActiveStreak(9, '2026-03-01', day(2)), 9);
  assert.equal(getActiveStreak(9, '2026-02-28', day(2)), 0);
  assert.equal(getActiveStreak(0, null, day(2)), 0);
});

test('history is capped but counts keep growing', () => {
  let progress = createEmptyProgress();
  for (let i = 0; i < MAX_HISTORY + 5; i++) {
    progress = applyCheckIn(progress, 'focused', day(1)).progress;
  }
  assert.equal(progress.history.length, MAX_HISTORY);
  assert.equal(progress.moodCounts.focused, MAX_HISTORY + 5);
});

test('applyCheckIn does not modify its input', () => {
  const start = createEmptyProgress();
  applyCheckIn(start, 'happy', day(1));
  assert.deepEqual(start, createEmptyProgress());
});
