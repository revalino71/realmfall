import { tokens, type ClassId } from "./realmfall-tokens";

export interface PreviewClass {
  id: ClassId;
  name: string;
  role: string;
  hp: number;
  atk: number;
  signature: string;
  color: string;
}

export const PREVIEW_CLASSES: PreviewClass[] = [
  { id: "warrior", name: "Warrior", role: "Tank / Melee", hp: 120, atk: 14, signature: "High survivability", color: tokens.class.warrior },
  { id: "mage", name: "Mage", role: "Ranged Magic DPS", hp: 80, atk: 18, signature: "Frost Staff", color: tokens.class.mage },
  { id: "rogue", name: "Rogue", role: "Burst Melee DPS", hp: 90, atk: 16, signature: "Fast movement", color: tokens.class.rogue },
  { id: "healer", name: "Healer", role: "Support", hp: 100, atk: 10, signature: "Renew (Q)", color: tokens.class.healer },
  { id: "ranger", name: "Ranger", role: "Ranged Physical DPS", hp: 85, atk: 15, signature: "Bow at range", color: tokens.class.ranger },
];

export const MAX_CHARACTER_SLOTS = 3;
