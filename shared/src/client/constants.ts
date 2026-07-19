export const MOVE_SPEED = 5;
export const MOUNT_SPEED_MULT = 1.35;
export const MOUNT_ID = "dire_wolf_mount";
export const EMOTE_ID = "victory_emote";
export const TICK_RATE = 20;
export const WORLD_SIZE = 200;

/** Out-of-combat HP regen */
export const OUT_OF_COMBAT_REGEN_MS = 4000;
export const REGEN_PCT_PER_SEC = 0.03;

/** Player respawn delay after death (ms) */
export const PLAYER_RESPAWN_MS = 3000;

/** Hub quest giver position */
export const QUEST_GIVER = { x: 5, z: 3, range: 5.5 };

export interface WorldSign {
  id: string;
  x: number;
  z: number;
  range: number;
  text: string;
}

export const WORLD_SIGNS: WorldSign[] = [
  { id: "outskirts", x: 4.5, z: 43, range: 10, text: "North — Rift Outskirts. Daily: Outskirts Hunter — slay 3 enemies beyond this sign." },
  { id: "frostmere", x: 3.5, z: 52, range: 9, text: "East — Frostmere ruins. Soldiers still patrol the ice." },
  { id: "rift", x: 4.7, z: -28.2, range: 9, text: "South — the rift crack. Daily: Rift Watcher. Ice Shards heal — press E to collect." },
  { id: "treasure", x: 20, z: 61, range: 8, text: "Frostmere — a locked chest hides among the ruins. Press E when close." },
  { id: "campfire", x: 0, z: 5, range: 8, text: "Hub campfire — rest here to slowly regain health." },
  { id: "oil", x: -6, z: 4, range: 8, text: "Frost Oil forge — press E for +8% damage buff." },
  { id: "glacier", x: -48, z: 50, range: 12, text: "West — Glacier Pass. Ice Stalkers hunt the frozen ridge." },
  { id: "lake", x: 48, z: 50, range: 12, text: "East — Frozen Lake. Snow Raptors nest on the shore." },
  { id: "watchtower", x: -14, z: 74, range: 10, text: "Northwest — Vale Watchtower overlooks the outskirts." },
  { id: "rune", x: -12, z: 6, range: 8, text: "Frost Rune altar — channel a rune for bonus XP." },
  { id: "banner", x: 52, z: 63, range: 10, text: "Warmember banner — raise it for a burst of healing." },
  { id: "ember", x: 8, z: 5, range: 8, text: "Soul Ember — press E for a strong heal (daily quest)." },
  { id: "crystal", x: -62, z: 68, range: 10, text: "Glacier Crystal — press E for +10% damage (45s)." },
  { id: "shrine", x: 68, z: 62, range: 10, text: "Frozen Shrine — press E to pray for healing (daily quest)." },
  { id: "sanctum", x: -18, z: 78, range: 10, text: "Watchtower Sanctum — press E for +8% damage reduction (45s)." },
  { id: "beacon", x: 0, z: -66, range: 10, text: "Rift Beacon — press E for +10% XP on kills (45s)." },
  { id: "cairn", x: 26, z: 62, range: 10, text: "Aurora Cairn — press E for +10% gold on kills (45s)." },
  { id: "anvil", x: -58, z: 65, range: 10, text: "Glacier Anvil — press E for +10% crit chance (45s)." },
  { id: "obelisk", x: -3, z: -61, range: 10, text: "Rift Obelisk — press E for +10% ability damage (45s)." },
  { id: "monolith", x: -20, z: 76, range: 10, text: "Shatter Monolith — press E for +10% movement speed (45s)." },
  { id: "font", x: 22, z: 58, range: 10, text: "Veil Font — press E for +10% healing (45s)." },
  { id: "brazier", x: -52, z: 72, range: 10, text: "Tyrant Brazier — press E for +10% damage (45s)." },
  { id: "sigil", x: 28, z: 66, range: 10, text: "Permafrost Sigil — press E for +10% block mitigation (45s)." },
  { id: "crown", x: -66, z: 56, range: 10, text: "Rime Crown — press E for +10% out-of-combat regen (45s)." },
  { id: "prism", x: 72, z: 50, range: 10, text: "Aurora Prism — press E for +10% dodge iframes (45s)." },
];

export function nearWorldSign(x: number, z: number): WorldSign | null {
  for (const s of WORLD_SIGNS) {
    if (Math.hypot(x - s.x, z - s.z) <= s.range) return s;
  }
  return null;
}

export function nearQuestGiver(x: number, z: number): boolean {
  return Math.hypot(x - QUEST_GIVER.x, z - QUEST_GIVER.z) <= QUEST_GIVER.range;
}
