export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  rewardGold: number;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "first_blood", title: "First Blood", description: "Defeat your first enemy", rewardGold: 10 },
  { id: "wolf_slayer", title: "Wolf Slayer", description: "Defeat 25 Ice Wolves", rewardGold: 50 },
  { id: "level_5", title: "Seasoned Fallen", description: "Reach level 5", rewardGold: 75 },
  { id: "level_10", title: "Vale Champion", description: "Reach level 10", rewardGold: 200 },
  { id: "level_15", title: "Frost Veteran", description: "Reach level 15", rewardGold: 350 },
  { id: "level_20", title: "Realm Ascendant", description: "Reach level 20", rewardGold: 500 },
  { id: "kill_100", title: "Centurion", description: "Defeat 100 enemies", rewardGold: 150 },
  { id: "boss_slayer", title: "Behemoth Breaker", description: "Defeat the Frostbound Behemoth", rewardGold: 300 },
];

export const WOLF_SLAYER_KILLS = 25;

export function parseMobKills(raw: string | null | undefined): Record<string, number> {
  if (!raw) return {};
  try {
    return JSON.parse(raw) as Record<string, number>;
  } catch {
    return {};
  }
}

export function serializeMobKills(counts: Record<string, number>): string {
  return JSON.stringify(counts);
}

export function parseAchievements(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}
