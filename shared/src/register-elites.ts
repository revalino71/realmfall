/** Helpers to merge elite-registry data into shared modules. */

import {
  ELITE_BATCHES,
  type EliteMobDef,
  type WorldPickupDef,
} from "./elite-registry.js";

export const REGISTRY_ELITE_MOBS: EliteMobDef[] = ELITE_BATCHES.map((b) => b.mob);

export const REGISTRY_PICKUPS: WorldPickupDef[] = ELITE_BATCHES.map((b) => b.pickup);

export function nearRegistryPickup(kind: string, x: number, z: number): boolean {
  const p = REGISTRY_PICKUPS.find((pickup) => pickup.kind === kind);
  if (!p) return false;
  return Math.hypot(x - p.x, z - p.z) <= p.range;
}

export function registryPickupByKind(kind: string): WorldPickupDef | undefined {
  return REGISTRY_PICKUPS.find((p) => p.kind === kind);
}

export const REGISTRY_COMBO_TIERS = [
  ...ELITE_BATCHES.map((b) => ({ hits: b.combo.hits, mult: b.combo.mult })),
].sort((a, b) => b.hits - a.hits);

export const REGISTRY_STREAK_TIERS = [
  ...ELITE_BATCHES.map((b) => ({ kills: b.killStreak.kills, mult: b.killStreak.mult })),
].sort((a, b) => b.kills - a.kills);

export const REGISTRY_CLASS_PASSIVES = ELITE_BATCHES.flatMap((b) => b.classPassives);

export const REGISTRY_HAZARDS = ELITE_BATCHES.map((b) => b.hazard);

export const REGISTRY_CHAT_ALIASES = REGISTRY_ELITE_MOBS.map((m) => ({
  alias: m.chatAlias,
  mobType: m.id,
  hint: m.chatHint,
  name: m.name,
}));

export const LATEST_TUTORIAL_VERSION = 49949;
