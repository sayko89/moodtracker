import assert from 'node:assert/strict';
import { test } from 'node:test';

import DAILY_MESSAGES, { getDailyMessage } from '@/data/messages';
import { formatTimestamp, getDayOfYear, getYesterdayString } from '@/utils/dateHelpers';

const now = new Date(2026, 2, 10, 12);
const at = (d: number, h: number, m = 0) => new Date(2026, 2, d, h, m).toISOString();

test('formatTimestamp follows calendar days, not 24-hour blocks', () => {
  assert.equal(formatTimestamp(at(10, 12), now), 'Just now');
  assert.equal(formatTimestamp(at(10, 11, 30), now), '30m ago');
  assert.equal(formatTimestamp(at(10, 9), now), '3h ago');
  assert.equal(formatTimestamp(at(9, 20), now), 'Yesterday');
  assert.equal(formatTimestamp(at(8, 20), now), 'Mar 8');
  assert.equal(formatTimestamp(new Date(2025, 11, 31, 10).toISOString(), now), 'Dec 31, 2025');
});

test('yesterday crosses month and year boundaries', () => {
  assert.equal(getYesterdayString(new Date(2026, 0, 1)), '2025-12-31');
  assert.equal(getYesterdayString(new Date(2028, 2, 1)), '2028-02-29');
});

test('the daily message is the same all day and changes the next day', () => {
  assert.equal(getDayOfYear(new Date(2026, 0, 1)), 1);
  assert.equal(getDayOfYear(new Date(2026, 11, 31, 23, 59)), 365);
  assert.equal(getDailyMessage(new Date(2026, 6, 1, 0, 1)), getDailyMessage(new Date(2026, 6, 1, 23, 59)));
  assert.notEqual(getDailyMessage(new Date(2026, 6, 1)), getDailyMessage(new Date(2026, 6, 2)));
  assert.ok(DAILY_MESSAGES.includes(getDailyMessage(now)));
});
