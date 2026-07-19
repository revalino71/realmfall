/** Interactive world objects — shards, treasure, hub campfire */

export interface IceShardSpawn {
  id: string;
  x: number;
  z: number;
}

export const ICE_SHARD_SPAWNS: IceShardSpawn[] = [
  { id: "sh1", x: -6, z: -38 },
  { id: "sh2", x: 8, z: -44 },
  { id: "sh3", x: -10, z: -50 },
  { id: "sh4", x: 12, z: -36 },
  { id: "sh5", x: 0, z: -52 },
];

export const ICE_SHARD_RESPAWN_MS = 90_000;
export const ICE_SHARD_HEAL_PCT = 0.12;
export const ICE_SHARD_RANGE = 2.8;

export const TREASURE_CHEST = { x: 23, z: 63, range: 3.2 };
export const TREASURE_REWARD_GOLD = 85;
export const TREASURE_REWARD_XP = 120;

export const HUB_CAMPFIRE = { x: 0, z: 2, range: 7 };
export const CAMPFIRE_REGEN_PCT = 0.015;

export const FROST_OIL_FORGE = { x: -6, z: 4, range: 3 };
export const FROST_OIL_RANGE = 3;

export function nearFrostOilForge(x: number, z: number): boolean {
  return Math.hypot(x - FROST_OIL_FORGE.x, z - FROST_OIL_FORGE.z) <= FROST_OIL_RANGE;
}

export const RUNE_ALTAR = { x: -12, z: 6, range: 3.2 };
export const RUNE_BUFF_DURATION_MS = 45_000;
export const RUNE_XP_BONUS = 0.06;

export const WAR_BANNER = { x: 55, z: 65, range: 3.5 };
export const BANNER_HEAL_PCT = 0.18;

export function nearRuneAltar(x: number, z: number): boolean {
  return Math.hypot(x - RUNE_ALTAR.x, z - RUNE_ALTAR.z) <= RUNE_ALTAR.range;
}

export function nearWarBanner(x: number, z: number): boolean {
  return Math.hypot(x - WAR_BANNER.x, z - WAR_BANNER.z) <= WAR_BANNER.range;
}

export const SOUL_EMBER = { x: 8, z: 5, range: 2.8 };
export const SOUL_EMBER_HEAL_PCT = 0.25;

export function nearSoulEmber(x: number, z: number): boolean {
  return Math.hypot(x - SOUL_EMBER.x, z - SOUL_EMBER.z) <= SOUL_EMBER.range;
}

export const GLACIER_CRYSTAL = { x: -62, z: 68, range: 3 };
export const GLACIER_CRYSTAL_DMG_BONUS = 0.1;
export const GLACIER_CRYSTAL_DURATION_MS = 45_000;

export function nearGlacierCrystal(x: number, z: number): boolean {
  return Math.hypot(x - GLACIER_CRYSTAL.x, z - GLACIER_CRYSTAL.z) <= GLACIER_CRYSTAL.range;
}

export const FROZEN_SHRINE = { x: 68, z: 62, range: 3.2 };
export const FROZEN_SHRINE_HEAL_PCT = 0.22;

export function nearFrozenShrine(x: number, z: number): boolean {
  return Math.hypot(x - FROZEN_SHRINE.x, z - FROZEN_SHRINE.z) <= FROZEN_SHRINE.range;
}

export const WATCHTOWER_SANCTUM = { x: -18, z: 78, range: 3.5 };
export const SANCTUM_DEF_BONUS = 0.08;
export const SANCTUM_BUFF_DURATION_MS = 45_000;

export function nearWatchtowerSanctum(x: number, z: number): boolean {
  return Math.hypot(x - WATCHTOWER_SANCTUM.x, z - WATCHTOWER_SANCTUM.z) <= WATCHTOWER_SANCTUM.range;
}

export const RIFT_BEACON = { x: 0, z: -66, range: 3.2 };
export const BEACON_XP_BONUS = 0.1;
export const BEACON_BUFF_DURATION_MS = 45_000;

export function nearRiftBeacon(x: number, z: number): boolean {
  return Math.hypot(x - RIFT_BEACON.x, z - RIFT_BEACON.z) <= RIFT_BEACON.range;
}

export const AURORA_CAIRN = { x: 26, z: 62, range: 3.2 };
export const CAIRN_GOLD_BONUS = 0.1;
export const CAIRN_BUFF_DURATION_MS = 45_000;

export function nearAuroraCairn(x: number, z: number): boolean {
  return Math.hypot(x - AURORA_CAIRN.x, z - AURORA_CAIRN.z) <= AURORA_CAIRN.range;
}

export const GLACIER_ANVIL = { x: -58, z: 65, range: 3.2 };
export const ANVIL_CRIT_BONUS = 0.1;
export const ANVIL_BUFF_DURATION_MS = 45_000;

export function nearGlacierAnvil(x: number, z: number): boolean {
  return Math.hypot(x - GLACIER_ANVIL.x, z - GLACIER_ANVIL.z) <= GLACIER_ANVIL.range;
}

export const RIFT_OBELISK = { x: -3, z: -61, range: 3.2 };
export const OBELISK_ABILITY_BONUS = 0.1;
export const OBELISK_BUFF_DURATION_MS = 45_000;

export function nearRiftObelisk(x: number, z: number): boolean {
  return Math.hypot(x - RIFT_OBELISK.x, z - RIFT_OBELISK.z) <= RIFT_OBELISK.range;
}

export const SHATTER_MONOLITH = { x: -20, z: 76, range: 3.2 };
export const MONOLITH_SPEED_BONUS = 0.1;
export const MONOLITH_BUFF_DURATION_MS = 45_000;

export function nearShatterMonolith(x: number, z: number): boolean {
  return Math.hypot(x - SHATTER_MONOLITH.x, z - SHATTER_MONOLITH.z) <= SHATTER_MONOLITH.range;
}

export const VEIL_FONT = { x: 22, z: 58, range: 3.2 };
export const FONT_HEAL_BONUS = 0.1;
export const FONT_BUFF_DURATION_MS = 45_000;

export function nearVeilFont(x: number, z: number): boolean {
  return Math.hypot(x - VEIL_FONT.x, z - VEIL_FONT.z) <= VEIL_FONT.range;
}

export const TYRANT_BRAZIER = { x: -52, z: 72, range: 3.2 };
export const BRAZIER_DMG_BONUS = 0.1;
export const BRAZIER_BUFF_DURATION_MS = 45_000;

export function nearTyrantBrazier(x: number, z: number): boolean {
  return Math.hypot(x - TYRANT_BRAZIER.x, z - TYRANT_BRAZIER.z) <= TYRANT_BRAZIER.range;
}

export const PERMAFROST_SIGIL = { x: 28, z: 66, range: 3.2 };
export const SIGIL_BLOCK_BONUS = 0.1;
export const SIGIL_BUFF_DURATION_MS = 45_000;

export function nearPermafrostSigil(x: number, z: number): boolean {
  return Math.hypot(x - PERMAFROST_SIGIL.x, z - PERMAFROST_SIGIL.z) <= PERMAFROST_SIGIL.range;
}

export const RIME_CROWN = { x: -66, z: 56, range: 3.2 };
export const CROWN_REGEN_BONUS = 0.1;
export const CROWN_BUFF_DURATION_MS = 45_000;

export function nearRimeCrown(x: number, z: number): boolean {
  return Math.hypot(x - RIME_CROWN.x, z - RIME_CROWN.z) <= RIME_CROWN.range;
}

export const AURORA_PRISM = { x: 72, z: 50, range: 3.2 };
export const PRISM_DODGE_BONUS = 0.1;
export const PRISM_BUFF_DURATION_MS = 45_000;

export function nearAuroraPrism(x: number, z: number): boolean {
  return Math.hypot(x - AURORA_PRISM.x, z - AURORA_PRISM.z) <= AURORA_PRISM.range;
}

export function nearIceShard(x: number, z: number, shard: IceShardSpawn, range = ICE_SHARD_RANGE): boolean {
  return Math.hypot(x - shard.x, z - shard.z) <= range;
}

export function nearTreasureChest(x: number, z: number): boolean {
  return Math.hypot(x - TREASURE_CHEST.x, z - TREASURE_CHEST.z) <= TREASURE_CHEST.range;
}

export function inCampfireZone(x: number, z: number): boolean {
  return Math.hypot(x - HUB_CAMPFIRE.x, z - HUB_CAMPFIRE.z) <= HUB_CAMPFIRE.range;
}
