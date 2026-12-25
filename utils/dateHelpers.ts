/** Local calendar day as YYYY-MM-DD. */
export const getTodayString = (now: Date = new Date()): string =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

/** Moves by calendar days, so it stays correct across daylight saving changes. */
export const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

export const getYesterdayString = (now: Date = new Date()): string =>
  getTodayString(addDays(now, -1));

export const getDayOfYear = (now: Date = new Date()): number =>
  Math.round(
    (Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) -
      Date.UTC(now.getFullYear(), 0, 0)) /
      86400000
  );

export const formatTimestamp = (isoString: string, now: Date = new Date()): string => {
  const date = new Date(isoString);
  const diffMins = Math.floor((now.getTime() - date.getTime()) / 60000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;

  const day = getTodayString(date);
  if (day === getTodayString(now)) return `${Math.floor(diffMins / 60)}h ago`;
  if (day === getYesterdayString(now)) return 'Yesterday';

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(date.getFullYear() !== now.getFullYear() ? { year: 'numeric' as const } : {}),
  });
};
