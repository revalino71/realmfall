export interface GemPack {
  id: string;
  name: string;
  gems: number;
  usdCents: number;
  gumroadSlug: string;
}

export const GEM_PACKS: GemPack[] = [
  { id: "gem_starter", name: "Starter Pack", gems: 100, usdCents: 99, gumroadSlug: "gem-starter-100" },
  { id: "gem_standard", name: "Standard Pack", gems: 550, usdCents: 499, gumroadSlug: "gem-standard-550" },
  { id: "gem_premium", name: "Premium Pack", gems: 1200, usdCents: 999, gumroadSlug: "gem-premium-1200" },
];

export const BATTLE_PASS_PRODUCT_ID = "battle_pass_s1";
export const BATTLE_PASS_USD_CENTS = 499;
export const BATTLE_PASS_GUMROAD_SLUG = "battle-pass-s1";

export const GEM_PACK_BY_ID = Object.fromEntries(GEM_PACKS.map((p) => [p.id, p]));

export function gumroadUrl(slug: string, email?: string): string {
  const base = `https://realmfall.gumroad.com/l/${slug}`;
  return email ? `${base}?email=${encodeURIComponent(email)}` : base;
}
