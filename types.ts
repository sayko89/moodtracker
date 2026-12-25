export interface HistoryEntry {
  id: string;
  moodId: string;
  timestamp: string;
  pointsGained: number;
}

export type MoodCounts = Record<string, number>;
