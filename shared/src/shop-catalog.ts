export type CosmeticType = "skin" | "weapon_skin" | "mount" | "emote" | "nameplate";

export interface ShopItem {
  id: string;
  name: string;
  type: CosmeticType;
  gemPrice: number;
  description: string;
  color?: string;
}

export const SHOP_CATALOG: ShopItem[] = [
  { id: "shadow_assassin_skin", name: "Shadow Assassin Skin", type: "skin", gemPrice: 800, description: "Full body dark material swap", color: "#2a2040" },
  { id: "flame_greatsword", name: "Flame Greatsword", type: "weapon_skin", gemPrice: 400, description: "Blazing weapon recolor", color: "#e85d04" },
  { id: "frost_staff", name: "Frost Staff", type: "weapon_skin", gemPrice: 400, description: "Mage frost weapon variant", color: "#4dd0e1" },
  { id: "dire_wolf_mount", name: "Dire Wolf Mount", type: "mount", gemPrice: 1200, description: "Rideable wolf (cosmetic)", color: "#6a8098" },
  { id: "victory_emote", name: "Victory Emote", type: "emote", gemPrice: 200, description: "Triumph animation", color: "#c9a227" },
  { id: "gold_nameplate", name: "Gold Nameplate", type: "nameplate", gemPrice: 150, description: "Golden name color", color: "#c9a227" },
];

export const SHOP_BY_ID = Object.fromEntries(SHOP_CATALOG.map((i) => [i.id, i]));
