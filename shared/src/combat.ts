import type { CharacterClass } from "./classes.js";

export const ATTACK_COOLDOWN_MS = 1500;
export const ATTACK_RANGE = 4;
export const KILL_STREAK_DECAY_MS = 15000;

const CLASS_ATTACK_RANGE: Partial<Record<CharacterClass, number>> = {
  ranger: 7,
  mage: 5.5,
};
const CLASS_ATTACK_CD: Partial<Record<CharacterClass, number>> = {
  rogue: 1200,
  warrior: 1600,
};
const CLASS_DAMAGE_MULT: Partial<Record<CharacterClass, number>> = {
  mage: 1.15,
  rogue: 1.1,
};
const CLASS_DAMAGE_REDUCTION: Partial<Record<CharacterClass, number>> = {
  warrior: 0.9,
};

export function attackRangeForClass(classId: string): number {
  return CLASS_ATTACK_RANGE[classId as CharacterClass] ?? ATTACK_RANGE;
}

export function attackCooldownForClass(classId: string): number {
  return CLASS_ATTACK_CD[classId as CharacterClass] ?? ATTACK_COOLDOWN_MS;
}

export function damageMultForClass(classId: string): number {
  return CLASS_DAMAGE_MULT[classId as CharacterClass] ?? 1;
}

export function damageReductionForClass(classId: string): number {
  return CLASS_DAMAGE_REDUCTION[classId as CharacterClass] ?? 1;
}

export const KILL_STREAK_TIERS = [
  { kills: 10, mult: 2 },
  { kills: 5, mult: 1.5 },
  { kills: 3, mult: 1.25 },
] as const;

export function calcPlayerDamage(
  atk: number,
  playerLevel: number,
  targetDef: number,
  crit = false,
  classId = "warrior"
): number {
  const levelBonus = Math.floor(playerLevel * 1.5);
  let dmg = Math.max(1, atk + levelBonus - targetDef);
  dmg = Math.floor(dmg * damageMultForClass(classId));
  if (crit) dmg = Math.floor(dmg * 2);
  return dmg;
}

export const CRIT_CHANCE = 0.15;

export function rollCrit(characterClass: string): boolean {
  const bonus = characterClass === "rogue" ? 0.1 : characterClass === "ranger" ? 0.05 : 0;
  return Math.random() < CRIT_CHANCE + bonus;
}

export function calcMobDamage(mobAtk: number, targetDef: number, classId = "warrior"): number {
  let dmg = Math.max(1, mobAtk - Math.floor(targetDef * 0.5));
  dmg = Math.floor(dmg * damageReductionForClass(classId));
  return Math.max(1, dmg);
}

export function streakMultiplier(killStreak: number): number {
  for (const tier of KILL_STREAK_TIERS) {
    if (killStreak >= tier.kills) return tier.mult;
  }
  return 1;
}
