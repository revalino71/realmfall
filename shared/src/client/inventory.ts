import type { LootItem } from "./loot-types.js";

export const MAX_INVENTORY_SLOTS = 8;

export interface InventorySlot {
  itemId: string;
  name: string;
  rarity: LootItem["rarity"];
  qty: number;
}

export type Inventory = (InventorySlot | null)[];

export function emptyInventory(): Inventory {
  return Array(MAX_INVENTORY_SLOTS).fill(null);
}

export function parseInventory(raw: string | null | undefined): Inventory {
  if (!raw) return emptyInventory();
  try {
    const parsed = JSON.parse(raw) as Inventory;
    if (!Array.isArray(parsed) || parsed.length !== MAX_INVENTORY_SLOTS) return emptyInventory();
    return parsed;
  } catch {
    return emptyInventory();
  }
}

export function serializeInventory(inv: Inventory): string {
  return JSON.stringify(inv);
}

const SELL_GOLD: Record<LootItem["rarity"], number> = {
  common: 8,
  uncommon: 20,
  rare: 50,
  epic: 120,
};

export function sellValueForRarity(rarity: LootItem["rarity"]): number {
  return SELL_GOLD[rarity] ?? 5;
}

export function sellInventorySlot(inv: Inventory, slotIndex: number): { gold: number; inventory: Inventory } | null {
  if (slotIndex < 0 || slotIndex >= inv.length) return null;
  const slot = inv[slotIndex];
  if (!slot) return null;
  const gold = sellValueForRarity(slot.rarity) * slot.qty;
  const next = [...inv] as Inventory;
  next[slotIndex] = null;
  return { gold, inventory: next };
}

export function sellAllCommonUncommon(inv: Inventory): { gold: number; inventory: Inventory } {
  let gold = 0;
  const next = inv.map((slot) => {
    if (!slot || slot.rarity === "rare" || slot.rarity === "epic") return slot;
    gold += sellValueForRarity(slot.rarity) * slot.qty;
    return null;
  }) as Inventory;
  return { gold, inventory: next };
}

export function addToInventory(inv: Inventory, item: LootItem): boolean {
  for (let i = 0; i < inv.length; i++) {
    const slot = inv[i];
    if (slot && slot.itemId === item.id) {
      slot.qty += 1;
      return true;
    }
  }
  for (let i = 0; i < inv.length; i++) {
    if (!inv[i]) {
      inv[i] = { itemId: item.id, name: item.name, rarity: item.rarity, qty: 1 };
      return true;
    }
  }
  return false;
}
