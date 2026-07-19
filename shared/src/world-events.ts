/** Timed world events and combat modifiers */

export const NIGHTFALL_INTERVAL_MS = 10 * 60 * 1000;
export const NIGHTFALL_DURATION_MS = 90 * 1000;
export const NIGHTFALL_AGGRO_MULT = 1.08;

export const DODGE_COOLDOWN_MS = 2800;
export const DODGE_IFRAME_MS = 450;

export const FROST_OIL_DURATION_MS = 60_000;
export const FROST_OIL_DMG_MULT = 1.08;

export const PARTY_XP_BONUS = 0.05;
export const PARTY_RANGE = 15;

export const BOUNTY_GOLD_BONUS = 15;

/** Deepest rift — stronger frost hazard */
export const DEEP_RIFT_MIN_Z = -55;

export function inDeepRiftZone(x: number, z: number): boolean {
  return z < DEEP_RIFT_MIN_Z && Math.abs(x) < 10;
}

export const DEEP_RIFT_HAZARD_DMG = 2;

/** Aurora — soft northern lights, bonus XP */
export const AURORA_INTERVAL_MS = 12 * 60 * 1000;
export const AURORA_DURATION_MS = 75 * 1000;
export const AURORA_XP_BONUS = 0.1;

/** Whiteout — snow veil, bonus crit chance */
export const WHITEOUT_INTERVAL_MS = 14 * 60 * 1000;
export const WHITEOUT_DURATION_MS = 60 * 1000;
export const WHITEOUT_CRIT_BONUS = 0.05;

export const BLOCK_COOLDOWN_MS = 2200;
export const BLOCK_DURATION_MS = 800;
export const BLOCK_DMG_MULT = 0.55;
