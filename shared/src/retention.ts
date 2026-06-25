export interface StreakReward {
  day: number;
  gold: number;
  gems?: number;
}

export const STREAK_REWARDS: StreakReward[] = [
  { day: 1, gold: 10 },
  { day: 2, gold: 15 },
  { day: 3, gold: 25 },
  { day: 4, gold: 35 },
  { day: 5, gold: 50 },
  { day: 6, gold: 75 },
  { day: 7, gold: 100, gems: 50 },
];

export function streakRewardForDay(day: number): StreakReward {
  const clamped = Math.max(1, Math.min(7, day));
  return STREAK_REWARDS[clamped - 1];
}

export function yesterdayDateStr(): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}
