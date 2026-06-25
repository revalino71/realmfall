import type { MobType } from "./mobs.js";
import { MOB_TYPES } from "./mobs.js";

export type Rarity = "common" | "uncommon" | "rare" | "epic";

export interface LootItem {
  id: string;
  name: string;
  rarity: Rarity;
  goldValue?: number;
}

interface LootEntry {
  item: LootItem;
  weight: number;
}

const LOOT_TABLES: Record<MobType, LootEntry[]> = {
  ice_wolf: [
    { item: { id: "frost_pelt", name: "Frost Pelt", rarity: "common" }, weight: 55 },
    { item: { id: "icy_fang", name: "Icy Fang", rarity: "uncommon" }, weight: 30 },
    { item: { id: "wolf_heart", name: "Wolf Heart", rarity: "rare" }, weight: 12 },
    { item: { id: "alpha_claw", name: "Alpha Claw", rarity: "epic" }, weight: 3 },
  ],
  frost_soldier: [
    { item: { id: "rusted_blade", name: "Rusted Blade", rarity: "common" }, weight: 50 },
    { item: { id: "frost_sigil", name: "Frost Sigil", rarity: "uncommon" }, weight: 28 },
    { item: { id: "soldiers_crest", name: "Soldier's Crest", rarity: "rare" }, weight: 17 },
    { item: { id: "frozen_relic", name: "Frozen Relic", rarity: "epic" }, weight: 5 },
  ],
  frostbound_behemoth: [
    { item: { id: "behemoth_horn", name: "Behemoth Horn", rarity: "rare" }, weight: 40 },
    { item: { id: "rift_shard", name: "Rift Shard", rarity: "epic" }, weight: 35 },
    { item: { id: "fallen_crown", name: "Crown of the Fallen", rarity: "epic" }, weight: 25 },
  ],
};

export function goldDrop(mobType: MobType): number {
  const def = MOB_TYPES[mobType];
  return def?.goldReward ?? 5;
}

export function rollLoot(mobType: MobType): LootItem | null {
  const table = LOOT_TABLES[mobType];
  if (!table?.length) return null;
  const total = table.reduce((s, e) => s + e.weight, 0);
  let roll = Math.random() * total;
  for (const entry of table) {
    roll -= entry.weight;
    if (roll <= 0) return entry.item;
  }
  return table[table.length - 1].item;
}
