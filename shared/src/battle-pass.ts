export const BATTLE_PASS_SEASON = 1;
export const BATTLE_PASS_MAX_TIER = 30;
export const BP_XP_PER_TIER = 100;
export const BP_XP_PER_KILL = 10;

export interface BattlePassTier {
  tier: number;
  freeReward?: { type: "gold"; amount: number };
  premiumReward?: { type: "gems" | "gold"; amount: number };
}

export const BATTLE_PASS_TIERS: BattlePassTier[] = Array.from({ length: BATTLE_PASS_MAX_TIER }, (_, i) => {
  const tier = i + 1;
  return {
    tier,
    freeReward: tier % 5 === 0 ? { type: "gold" as const, amount: tier * 5 } : tier % 3 === 0 ? { type: "gold" as const, amount: 10 } : undefined,
    premiumReward: tier % 10 === 0 ? { type: "gems" as const, amount: 25 } : { type: "gold" as const, amount: tier * 2 },
  };
});

export function bpTierFromXp(xp: number): number {
  return Math.min(BATTLE_PASS_MAX_TIER, Math.floor(xp / BP_XP_PER_TIER) + 1);
}

export function bpXpProgress(xp: number): { tier: number; current: number; needed: number; pct: number } {
  const tier = bpTierFromXp(xp);
  if (tier >= BATTLE_PASS_MAX_TIER) return { tier, current: 0, needed: 0, pct: 100 };
  const floor = (tier - 1) * BP_XP_PER_TIER;
  const current = xp - floor;
  return { tier, current, needed: BP_XP_PER_TIER, pct: (current / BP_XP_PER_TIER) * 100 };
}
