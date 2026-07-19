/** Client-slim combo tiers (full registry tiers live server-side). */

export const COMBO_TIERS = [
  { hits: 75, mult: 1.66 },
  { hits: 70, mult: 1.62 },
  { hits: 65, mult: 1.58 },
  { hits: 60, mult: 1.54 },
  { hits: 55, mult: 1.5 },
  { hits: 50, mult: 1.46 },
  { hits: 45, mult: 1.42 },
  { hits: 40, mult: 1.38 },
  { hits: 35, mult: 1.34 },
  { hits: 30, mult: 1.3 },
  { hits: 25, mult: 1.26 },
  { hits: 20, mult: 1.22 },
  { hits: 15, mult: 1.18 },
  { hits: 10, mult: 1.15 },
  { hits: 7, mult: 1.1 },
  { hits: 5, mult: 1.06 },
  { hits: 3, mult: 1.03 },
] as const;

export const COMBO_MASTER_HITS = 10;
export const COMBO_LEGEND_HITS = 15;
export const COMBO_ASCENDANT_HITS = 20;
export const COMBO_GODLIKE_HITS = 25;
export const COMBO_TRANSCENDENT_HITS = 30;
export const COMBO_CELESTIAL_HITS = 35;
export const COMBO_DIVINE_HITS = 40;
export const COMBO_ETERNAL_HITS = 45;
export const COMBO_IMMORTAL_HITS = 50;
export const COMBO_ZENITH_HITS = 55;
export const COMBO_SUPREME_HITS = 60;
export const COMBO_PARAGON_HITS = 65;
export const COMBO_EXALTED_HITS = 70;
export const COMBO_RADIANT_HITS = 75;
export const COMBO_LUMINOUS_HITS = 80;
export const COMBO_RESPLENDENT_HITS = 85;
export const COMBO_MAJESTIC_HITS = 90;
export const COMBO_IMPERIAL_HITS = 95;
export const COMBO_CATACLYSMIC_HITS = 100;
export const COMBO_MYTHIC_HITS = 105;
export const COMBO_ULTIMATE_HITS = 110;

export function comboMultiplier(hits: number): number {
  for (const tier of COMBO_TIERS) {
    if (hits >= tier.hits) return tier.mult;
  }
  // Approximate higher registry tiers so HUD stays sensible without 50k constants.
  if (hits >= 250) return 2.2;
  if (hits >= 200) return 2.05;
  if (hits >= 150) return 1.9;
  if (hits >= 110) return 1.78;
  if (hits >= 90) return 1.72;
  return 1;
}
