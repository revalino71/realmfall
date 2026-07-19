import type { CharacterClass } from "./classes.js";
import { GLACIER_CRYSTAL_DMG_BONUS } from "./world-pickups.js";
import { REGISTRY_CLASS_PASSIVES, REGISTRY_STREAK_TIERS } from "./register-elites.js";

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
  ...REGISTRY_STREAK_TIERS,
  { kills: 80, mult: 9 },
  { kills: 75, mult: 8.5 },
  { kills: 70, mult: 8 },
  { kills: 65, mult: 7.5 },
  { kills: 60, mult: 7 },
  { kills: 55, mult: 6.5 },
  { kills: 50, mult: 6 },
  { kills: 45, mult: 5.5 },
  { kills: 40, mult: 5 },
  { kills: 35, mult: 4.5 },
  { kills: 30, mult: 4 },
  { kills: 25, mult: 3.5 },
  { kills: 20, mult: 3 },
  { kills: 15, mult: 2.5 },
  { kills: 10, mult: 2 },
  { kills: 5, mult: 1.5 },
  { kills: 3, mult: 1.25 },
] as const;

export function calcPlayerDamage(
  atk: number,
  playerLevel: number,
  targetDef: number,
  crit = false,
  classId = "warrior",
  situationalMult = 1,
): number {
  const levelBonus = Math.floor(playerLevel * 1.5);
  let dmg = Math.max(1, atk + levelBonus - targetDef);
  dmg = Math.floor(dmg * damageMultForClass(classId) * situationalMult);
  if (crit) dmg = Math.floor(dmg * 2);
  return dmg;
}

/** Rogue backstab when attacking from behind the target. */
export function backstabMult(playerX: number, playerZ: number, mobX: number, mobZ: number, mobRot: number): number {
  const toPlayer = Math.atan2(playerX - mobX, playerZ - mobZ);
  let diff = Math.abs(toPlayer - mobRot);
  if (diff > Math.PI) diff = Math.PI * 2 - diff;
  return diff > Math.PI * 0.55 ? 1.35 : 1;
}

/** Warrior last stand below 30% HP — take less, hit harder. */
export function warriorDamageBoost(hpRatio: number, classId: string): number {
  if (classId === "warrior" && hpRatio < 0.3) return 1.1;
  return 1;
}

export function situationalDamageMult(
  classId: string,
  mobType: string,
  inRift: boolean,
  hpRatio: number,
  oilActive: boolean,
  crystalActive = false,
): number {
  let mult = 1;
  if (classId === "ranger" && (mobType === "ice_wolf" || mobType === "frost_alpha_wolf")) mult *= 1.1;
  if (classId === "ranger" && mobType === "frost_drake") mult *= 1.2;
  if (classId === "mage" && mobType === "frost_shaman") mult *= 1.12;
  if (classId === "mage" && mobType === "frost_revenant") mult *= 1.12;
  if (classId === "ranger" && mobType === "ice_stalker") mult *= 1.12;
  if (classId === "healer" && mobType === "glacier_specter") mult *= 1.12;
  if (classId === "warrior" && mobType === "frost_bear") mult *= 1.12;
  if (classId === "ranger" && mobType === "aurora_banshee") mult *= 1.12;
  if (classId === "rogue" && mobType === "frost_shaman") mult *= 1.12;
  if (classId === "mage" && mobType === "rime_harbinger") mult *= 1.12;
  if (classId === "healer" && mobType === "ice_wraith") mult *= 1.12;
  if (classId === "warrior" && mobType === "void_phantom") mult *= 1.12;
  if (classId === "ranger" && mobType === "glacier_specter") mult *= 1.12;
  if (classId === "rogue" && mobType === "aurora_banshee") mult *= 1.12;
  if (classId === "healer" && mobType === "shatter_colossus") mult *= 1.12;
  if (classId === "warrior" && mobType === "frostveil_oracle") mult *= 1.12;
  if (classId === "mage" && mobType === "shatter_colossus") mult *= 1.12;
  if (classId === "ranger" && mobType === "glacial_tyrant") mult *= 1.12;
  if (classId === "rogue" && mobType === "frostveil_oracle") mult *= 1.12;
  if (classId === "mage" && mobType === "permafrost_archon") mult *= 1.12;
  if (classId === "healer" && mobType === "glacial_tyrant") mult *= 1.12;
  if (classId === "warrior" && mobType === "rime_sovereign") mult *= 1.12;
  if (classId === "rogue" && mobType === "permafrost_archon") mult *= 1.12;
  for (const p of REGISTRY_CLASS_PASSIVES) {
    if (classId === p.classId && mobType === p.vsMob) mult *= p.mult;
  }
  if (classId === "rogue" && mobType === "ice_wraith") mult *= 1.12;
  if (classId === "warrior" && mobType === "rime_golem") mult *= 1.1;
  if (classId === "mage" && inRift) mult *= 1.12;
  if (oilActive) mult *= 1.08;
  if (crystalActive) mult *= 1 + GLACIER_CRYSTAL_DMG_BONUS;
  mult *= warriorDamageBoost(hpRatio, classId);
  return mult;
}

export const CRIT_CHANCE = 0.15;

export function rollCrit(characterClass: string): boolean {
  const bonus = characterClass === "rogue" ? 0.1 : characterClass === "ranger" ? 0.05 : 0;
  return Math.random() < CRIT_CHANCE + bonus;
}

export function calcMobDamage(mobAtk: number, targetDef: number, classId = "warrior", hpRatio = 1): number {
  let dmg = Math.max(1, mobAtk - Math.floor(targetDef * 0.5));
  dmg = Math.floor(dmg * damageReductionForClass(classId));
  if (classId === "warrior" && hpRatio < 0.3) dmg = Math.floor(dmg * 0.9);
  return Math.max(1, dmg);
}

export function streakMultiplier(killStreak: number): number {
  for (const tier of KILL_STREAK_TIERS) {
    if (killStreak >= tier.kills) return tier.mult;
  }
  return 1;
}
