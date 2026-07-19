/** Extended world zones beyond hub / outskirts / rift */

import { inOutskirtsZone, inFrostmereZone } from "./mobs.js";

export const GLACIER_PASS_BOUNDS = { minX: -75, maxX: -45, minZ: 48, maxZ: 82 };

export function inGlacierPass(x: number, z: number): boolean {
  const b = GLACIER_PASS_BOUNDS;
  return x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ;
}

export const FROZEN_LAKE_BOUNDS = { minX: 52, maxX: 78, minZ: 44, maxZ: 72 };

export function inFrozenLake(x: number, z: number): boolean {
  const b = FROZEN_LAKE_BOUNDS;
  return x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ;
}

export const WATCHTOWER = { x: -18, z: 78, range: 6 };

export function nearWatchtower(x: number, z: number): boolean {
  return Math.hypot(x - WATCHTOWER.x, z - WATCHTOWER.z) <= WATCHTOWER.range;
}

/** Inner frozen lake — thin ice hazard */
export function inFrozenLakeHazardZone(x: number, z: number): boolean {
  return inFrozenLake(x, z) && x >= 58 && z >= 52;
}

export const FROZEN_LAKE_HAZARD_DMG = 1;

/** High ridge in Glacier Pass — biting wind hazard */
export function inGlacierHazardZone(x: number, z: number): boolean {
  return inGlacierPass(x, z) && z >= 72;
}

export const GLACIER_HAZARD_DMG = 1;

/** Deepest rift chamber — frost vortex hazard */
export function inRiftVortexZone(x: number, z: number): boolean {
  return z < -58 && Math.abs(x) < 8;
}

export const RIFT_VORTEX_DMG = 2;

/** Frostmere ruin alley — blizzard gust hazard (only during blizzards) */
export function inFrostmereBlizzardAlley(x: number, z: number): boolean {
  return x >= 18 && x <= 30 && z >= 59 && z <= 68;
}

export const FROSTMERE_ALLEY_HAZARD_DMG = 1;

/** Frozen Lake center — icy whirlpool hazard */
export function inFrozenLakeWhirlpoolZone(x: number, z: number): boolean {
  return inFrozenLake(x, z) && x >= 64 && x <= 70 && z >= 56 && z <= 62;
}

export const LAKE_WHIRLPOOL_DMG = 2;

/** Deep rift — frost shard storm during whiteouts */
export function inDeepRiftStormZone(x: number, z: number): boolean {
  return z < -58 && Math.abs(x) < 9;
}

export const DEEP_RIFT_STORM_DMG = 2;

/** Glacier Pass north ridge — blizzard gust hazard (only during blizzards) */
export function inGlacierBlizzardRidge(x: number, z: number): boolean {
  return inGlacierPass(x, z) && z >= 76;
}

export const GLACIER_BLIZZARD_RIDGE_DMG = 2;

/** Frozen Lake shore — aurora shimmer hazard (only during auroras) */
export function inFrozenLakeAuroraZone(x: number, z: number): boolean {
  return inFrozenLake(x, z) && x >= 54 && x <= 62 && z >= 48 && z <= 54;
}

export const FROZEN_LAKE_AURORA_DMG = 2;

/** Rift Outskirts north ridge — nightfall chill hazard (only during nightfalls) */
export function inOutskirtsNightfallChill(x: number, z: number): boolean {
  return inOutskirtsZone(x, z) && z >= 55;
}

export const OUTSKIRTS_NIGHTFALL_DMG = 2;

/** Deep rift chamber — nightfall whisper hazard (only during nightfalls) */
export function inDeepRiftNightfallWhisper(x: number, z: number): boolean {
  return z < -55 && Math.abs(x) < 9;
}

export const DEEP_RIFT_NIGHTFALL_DMG = 2;

/** Frostmere ruins — whiteout frost hazard (only during whiteouts) */
export function inFrostmereWhiteoutFrost(x: number, z: number): boolean {
  return inFrostmereZone(x, z) && x >= 14 && x <= 28;
}

export const FROSTMERE_WHITEOUT_DMG = 2;

/** Outskirts north ridge — aurora bloom hazard (only during auroras) */
export function inOutskirtsAuroraBloom(x: number, z: number): boolean {
  return inOutskirtsZone(x, z) && z >= 68 && Math.abs(x) <= 35;
}

export const OUTSKIRTS_AURORA_DMG = 2;


export function inGlacierPassNightfallFrost(x: number, z: number): boolean {
  return x >= -75 && x <= -45 && z >= 48 && z <= 82 && z >= 70;
}

export function inDeepRiftBlizzardGust(x: number, z: number): boolean {
  return z < -55 && Math.abs(x) < 10;
}

export function inFrostmereNightfallChill(x: number, z: number): boolean {
  return x >= 10 && x <= 32 && z >= 54 && z <= 72 && z >= 60;
}

export function inFrozenLakeWhiteout(x: number, z: number): boolean {
  return x >= 52 && x <= 78 && z >= 44 && z <= 72 && x >= 60 && z >= 58;
}

export function inGlacierPassWhiteout(x: number, z: number): boolean {
  return x >= -75 && x <= -45 && z >= 48 && z <= 82 && z >= 74;
}

export function inRiftAuroraSurge(x: number, z: number): boolean {
  return z < -32 && Math.abs(x) < 14 && z < -50;
}

export function inOutskirtsBlizzardFlurry(x: number, z: number): boolean {
  return z >= 42 && !(x >= 10 && x <= 32 && z >= 54 && z <= 72) && z >= 70 && Math.abs(x) <= 40;
}
