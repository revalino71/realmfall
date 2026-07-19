/** Client stubs — full elite registry stays server-only. */

export interface EliteMobDef {
  id: string;
  name: string;
  color: string;
  chatAlias?: string;
  chatHint?: string;
  debuffId?: string;
  debuffAnnounce?: string;
  dailyKillId?: string;
}

export interface WorldPickupDef {
  kind: string;
  x: number;
  z: number;
  range: number;
  label?: string;
}

export const REGISTRY_ELITE_MOBS: EliteMobDef[] = [];
export const REGISTRY_PICKUPS: WorldPickupDef[] = [];
export const REGISTRY_COMBO_TIERS: { hits: number; mult: number }[] = [];
export const REGISTRY_STREAK_TIERS: { kills: number; mult: number }[] = [];
export const REGISTRY_HAZARDS: { test: (x: number, z: number) => boolean; dmg: number }[] = [];
export const REGISTRY_CHAT_ALIASES: { alias: string; mobType: string; hint: string; name: string }[] = [];
export const LATEST_TUTORIAL_VERSION = 49949;

export function nearRegistryPickup(_kind: string, _x: number, _z: number): boolean {
  return false;
}

export function registryPickupByKind(_kind: string): WorldPickupDef | undefined {
  return undefined;
}

export function eliteMobById(_id: string): EliteMobDef | undefined {
  return undefined;
}
