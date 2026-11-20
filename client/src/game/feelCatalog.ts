import { FEEL_WAVE_SEED } from "./feelWaveSeed.js";

export type FeelKind =
  | "bowl"
  | "screw"
  | "gaff"
  | "pin"
  | "belay"
  | "jig"
  | "pail"
  | "coil"
  | "trap"
  | "scoop"
  | "bollard"
  | "chisel"
  | "jar"
  | "anchor"
  | "cover"
  | "crook"
  | "crampon"
  | "skimmer"
  | "box"
  | "rack"
  | "board"
  | "pestle"
  | "probe"
  | "winder"
  | "cboard"
  | "leash"
  | "cleaver"
  | "peel"
  | "prusik"
  | "sounder"
  | "stake"
  | "bin"
  | "sled"
  | "kettle"
  | "lantern"
  | "crate";

export type FeelSfx =
  | "knead"
  | "twist"
  | "clack"
  | "thud"
  | "clink"
  | "bobble"
  | "slosh"
  | "settle"
  | "rattle"
  | "sift"
  | "groan"
  | "chip"
  | "tug"
  | "scrape"
  | "tap"
  | "skim"
  | "shake"
  | "chop"
  | "grind"
  | "thrust"
  | "whirr"
  | "snap"
  | "slide"
  | "cinch"
  | "plunk"
  | "hiss"
  | "creak"
  | "clang"
  | "flutter";

export type FeelZone = "hub" | "glacier" | "lake" | "outskirts" | "rift";

export interface FeelPropDef {
  id: string;
  title: string;
  zone: FeelZone;
  x: number;
  z: number;
  near: number;
  hear: number;
  cueMs: number;
  gap0: number;
  gap1: number;
  kind: FeelKind;
  sfx: FeelSfx;
  h1: [number, number, number];
  h2: [number, number, number];
}

const KINDS: FeelKind[] = [
  "bowl", "screw", "gaff", "pin", "belay", "jig", "pail", "coil", "trap", "scoop",
  "bollard", "chisel", "jar", "anchor", "cover", "crook", "crampon", "skimmer", "box",
  "rack", "board", "pestle", "probe", "winder", "cboard", "leash", "cleaver", "peel",
  "prusik", "sounder", "stake", "bin", "sled", "kettle", "lantern", "crate",
];

const SFX: FeelSfx[] = [
  "knead", "twist", "clack", "thud", "clink", "bobble", "slosh", "settle", "rattle",
  "sift", "groan", "chip", "tug", "scrape", "tap", "skim", "shake", "chop", "grind",
  "thrust", "whirr", "snap", "slide", "cinch", "plunk", "hiss", "creak", "clang", "flutter",
];

const ZONES: {
  zone: FeelZone;
  cx: number;
  cz: number;
  sx: number;
  sz: number;
  near: number;
  hear: number;
  h1: [number, number, number];
  h2: [number, number, number];
}[] = [
  { zone: "hub", cx: 0, cz: 5, sx: 22, sz: 18, near: 10, hear: 18, h1: [160, 120, 70], h2: [120, 90, 50] },
  { zone: "glacier", cx: -55, cz: 72, sx: 36, sz: 28, near: 13, hear: 22, h1: [140, 190, 220], h2: [80, 140, 180] },
  { zone: "lake", cx: 62, cz: 50, sx: 40, sz: 32, near: 12, hear: 20, h1: [100, 160, 200], h2: [60, 120, 160] },
  { zone: "outskirts", cx: -14, cz: 48, sx: 32, sz: 28, near: 12, hear: 20, h1: [160, 140, 80], h2: [120, 100, 50] },
  { zone: "rift", cx: 2, cz: -78, sx: 24, sz: 26, near: 12, hear: 20, h1: [80, 40, 120], h2: [140, 80, 180] },
];

const TITLES = [
  "feel stake", "feel coil", "feel jar", "feel rack", "feel kettle", "feel crate",
  "feel probe", "feel scoop", "feel lantern", "feel bin", "feel sled", "feel pin",
  "feel trap", "feel chisel", "feel peel", "feel bollard", "feel skimmer", "feel pestle",
];

/** Stages 1000401–1000500 (wave 22–23). */
export const FEEL_SEED: FeelPropDef[] = FEEL_WAVE_SEED as unknown as FeelPropDef[];

/**
 * Stages 1000501–3000000. Full 3-per-5 density would be millions of meshes;
 * we ship ~114k procedural samples (catalog runtime) across zones.
 */
export const FEEL_PROC_COUNT = 114000;

export const FEEL_PROP_COUNT = FEEL_SEED.length + FEEL_PROC_COUNT;

export const FEEL_CATALOG_STAGE_START = 1000401;
export const FEEL_CATALOG_STAGE_END = 3000000;

export function getFeelProp(index: number): FeelPropDef {
  if (index < 0 || index >= FEEL_PROP_COUNT) {
    throw new RangeError(`feel prop index ${index}`);
  }
  if (index < FEEL_SEED.length) return FEEL_SEED[index];
  const i = index - FEEL_SEED.length;
  const z = ZONES[i % ZONES.length];
  const hx = (Math.imul(i, 2654435761) >>> 0) % 2000;
  const hz = (Math.imul(i, 2246822519) >>> 0) % 2000;
  const x = z.cx + (hx / 2000 - 0.5) * 2 * z.sx;
  const zz = z.cz + (hz / 2000 - 0.5) * 2 * z.sz;
  const cueMs = 620 + (i % 17) * 11;
  const gap0 = 6200 + (i % 23) * 90;
  const gap1 = gap0 + 4200 + (i % 11) * 80;
  return {
    id: `${z.zone}Feel${i + 1}`,
    title: `${TITLES[i % TITLES.length]} ${i + 1}`,
    zone: z.zone,
    x: Math.round(x * 100) / 100,
    z: Math.round(zz * 100) / 100,
    near: z.near,
    hear: z.hear,
    cueMs,
    gap0,
    gap1,
    kind: KINDS[i % KINDS.length],
    sfx: SFX[i % SFX.length],
    h1: z.h1,
    h2: z.h2,
  };
}
