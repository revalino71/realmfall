export type CharacterClass = "warrior" | "mage" | "rogue" | "healer" | "ranger";

export interface ClassDefinition {
  id: CharacterClass;
  name: string;
  role: string;
  hp: number;
  atk: number;
  def: number;
  speed: number;
  signature: string;
}

export const CLASSES: Record<CharacterClass, ClassDefinition> = {
  warrior: { id: "warrior", name: "Warrior", role: "Tank / Melee", hp: 120, atk: 14, def: 12, speed: 1.0, signature: "Shield Bash (Q)" },
  mage: { id: "mage", name: "Mage", role: "Ranged Magic DPS", hp: 80, atk: 18, def: 6, speed: 1.0, signature: "Frost Nova (Q)" },
  rogue: { id: "rogue", name: "Rogue", role: "Burst Melee DPS", hp: 90, atk: 16, def: 8, speed: 1.15, signature: "Shadow Strike (Q)" },
  healer: { id: "healer", name: "Healer", role: "Support", hp: 100, atk: 10, def: 10, speed: 1.0, signature: "Renew (Q)" },
  ranger: { id: "ranger", name: "Ranger", role: "Ranged Physical DPS", hp: 85, atk: 15, def: 7, speed: 1.05, signature: "Power Shot (Q)" },
};

export const CLASS_LIST = Object.values(CLASSES);
export const MAX_CHARACTER_SLOTS = 3;
