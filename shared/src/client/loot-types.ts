export type Rarity = "common" | "uncommon" | "rare" | "epic";

export interface LootItem {
  id: string;
  name: string;
  rarity: Rarity;
  goldValue?: number;
}
