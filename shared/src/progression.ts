import type { ClassDefinition } from "./classes.js";

export const MAX_LEVEL = 20;

/** Cumulative XP required to reach each level (index = level). */
export const XP_TABLE: number[] = [
  0, 0, 100, 250, 500, 850, 1300, 1900, 2650, 3550, 4500,
  5500, 6600, 7800, 9100, 10500, 12000, 13600, 15300, 17100, 19000,
];

export function xpForLevel(level: number): number {
  const clamped = Math.max(1, Math.min(MAX_LEVEL, level));
  return XP_TABLE[clamped] ?? 0;
}

export function levelFromXp(xp: number): number {
  let level = 1;
  for (let l = MAX_LEVEL; l >= 1; l--) {
    if (xp >= xpForLevel(l)) {
      level = l;
      break;
    }
  }
  return level;
}

export function xpProgress(xp: number): { level: number; current: number; needed: number; pct: number } {
  const level = levelFromXp(xp);
  if (level >= MAX_LEVEL) {
    return { level, current: 0, needed: 0, pct: 100 };
  }
  const floor = xpForLevel(level);
  const ceiling = xpForLevel(level + 1);
  const current = xp - floor;
  const needed = ceiling - floor;
  const pct = needed > 0 ? Math.min(100, (current / needed) * 100) : 100;
  return { level, current, needed, pct };
}

export function scaledStats(cls: ClassDefinition, level: number): { hp: number; atk: number; def: number } {
  const bonus = Math.max(0, level - 1);
  return {
    hp: cls.hp + bonus * 8,
    atk: cls.atk + bonus,
    def: cls.def + Math.round(bonus * 0.5),
  };
}

export function xpReward(mobLevel: number, playerLevel: number, streakMultiplier = 1): number {
  const base = mobLevel * 12 + 5;
  const diff = mobLevel - playerLevel;
  let mult = 1;
  if (diff >= 2) mult = 1.25;
  else if (diff <= -2) mult = 0.75;
  return Math.max(1, Math.round(base * mult * streakMultiplier));
}
