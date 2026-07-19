/** Stages 456–998981: elite batch definitions (split A/B for GitHub size limits). */

export * from "./elite-registry-a.js";
export { ELITE_BATCHES_B } from "./elite-registry-b.js";

import { ELITE_BATCHES_A } from "./elite-registry-a.js";
import { ELITE_BATCHES_B } from "./elite-registry-b.js";
import type { EliteBatchDef, EliteMobDef, RegistryMobId } from "./elite-registry-a.js";

export const ELITE_BATCHES: EliteBatchDef[] = [...ELITE_BATCHES_A, ...ELITE_BATCHES_B];


export const REGISTRY_ELITE_SLAYER_KILLS = 5;
export const REGISTRY_KEEPER_COUNT = 5;

export const ELITE_MOB_IDS: RegistryMobId[] = ELITE_BATCHES.map((b) => b.mob.id);

export function eliteMobById(id: string): EliteMobDef | undefined {
  return ELITE_BATCHES.find((b) => b.mob.id === id)?.mob;
}

export function chatAliasForMob(mobType: string): string | undefined {
  return eliteMobById(mobType)?.chatAlias;
}
