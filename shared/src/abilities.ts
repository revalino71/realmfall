import type { CharacterClass } from "./classes.js";

export type AbilityId = "shield_bash" | "frost_nova" | "shadow_strike" | "renew" | "power_shot";

export interface AbilityDef {
  id: AbilityId;
  name: string;
  cooldownMs: number;
  description: string;
  needsTarget: boolean;
}

export const CLASS_ABILITIES: Record<CharacterClass, AbilityDef> = {
  warrior: {
    id: "shield_bash",
    name: "Shield Bash",
    cooldownMs: 6000,
    description: "Crushing melee blow (2.2× damage)",
    needsTarget: true,
  },
  mage: {
    id: "frost_nova",
    name: "Frost Nova",
    cooldownMs: 8000,
    description: "Blast all enemies within range",
    needsTarget: false,
  },
  rogue: {
    id: "shadow_strike",
    name: "Shadow Strike",
    cooldownMs: 5000,
    description: "Guaranteed critical strike",
    needsTarget: true,
  },
  healer: {
    id: "renew",
    name: "Renew",
    cooldownMs: 8000,
    description: "Restore 30% HP",
    needsTarget: false,
  },
  ranger: {
    id: "power_shot",
    name: "Power Shot",
    cooldownMs: 6000,
    description: "Long-range shot (2× damage)",
    needsTarget: true,
  },
};

export const FROST_NOVA_RADIUS = 5.5;
export const HEAL_PCT = 0.3;
export const HEALER_HEAL_MULT = 1.15;

export function abilityForClass(classId: string): AbilityDef {
  return CLASS_ABILITIES[classId as CharacterClass] ?? CLASS_ABILITIES.warrior;
}

export function abilityCooldownForClass(classId: string): number {
  return abilityForClass(classId).cooldownMs;
}
