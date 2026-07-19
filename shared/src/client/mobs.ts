/** Kept as string so MOB_TYPES / LOOT_TABLES stay compilable at scale. */
export type MobType = string;

export interface MobDefinition {
  id: MobType;
  name: string;
  level: number;
  hp: number;
  atk: number;
  def: number;
  speed: number;
  aggroRange: number;
  attackRange: number;
  attackCooldownMs: number;
  xpReward: number;
  goldReward: number;
  color: string;
}

export const MOB_TYPES: Record<MobType, MobDefinition> = {
  ice_wolf: {
    id: "ice_wolf",
    name: "Ice Wolf",
    level: 3,
    hp: 40,
    atk: 8,
    def: 2,
    speed: 3.2,
    aggroRange: 18,
    attackRange: 2.2,
    attackCooldownMs: 2000,
    xpReward: 35,
    goldReward: 8,
    color: "#a8c4dc",
  },
  frost_alpha_wolf: {
    id: "frost_alpha_wolf",
    name: "Frost Alpha Wolf",
    level: 6,
    hp: 78,
    atk: 14,
    def: 4,
    speed: 3.5,
    aggroRange: 22,
    attackRange: 2.4,
    attackCooldownMs: 1800,
    xpReward: 65,
    goldReward: 18,
    color: "#6ec8ff",
  },
  frost_soldier: {
    id: "frost_soldier",
    name: "Frostbound Soldier",
    level: 5,
    hp: 65,
    atk: 12,
    def: 5,
    speed: 2.8,
    aggroRange: 14,
    attackRange: 2.5,
    attackCooldownMs: 2500,
    xpReward: 55,
    goldReward: 15,
    color: "#6a8098",
  },
  frost_captain: {
    id: "frost_captain",
    name: "Frost Captain",
    level: 7,
    hp: 95,
    atk: 16,
    def: 7,
    speed: 3.0,
    aggroRange: 16,
    attackRange: 2.6,
    attackCooldownMs: 2200,
    xpReward: 80,
    goldReward: 22,
    color: "#9ab0c8",
  },
  ice_wraith: {
    id: "ice_wraith",
    name: "Ice Wraith",
    level: 8,
    hp: 52,
    atk: 18,
    def: 3,
    speed: 4.2,
    aggroRange: 20,
    attackRange: 2.2,
    attackCooldownMs: 1600,
    xpReward: 70,
    goldReward: 16,
    color: "#b8e8ff",
  },
  frost_sentinel: {
    id: "frost_sentinel",
    name: "Frost Sentinel",
    level: 6,
    hp: 110,
    atk: 11,
    def: 9,
    speed: 2.4,
    aggroRange: 12,
    attackRange: 2.4,
    attackCooldownMs: 2800,
    xpReward: 60,
    goldReward: 14,
    color: "#7a9ab8",
  },
  frost_wisp: {
    id: "frost_wisp",
    name: "Frost Wisp",
    level: 4,
    hp: 28,
    atk: 10,
    def: 1,
    speed: 4.8,
    aggroRange: 16,
    attackRange: 2,
    attackCooldownMs: 1400,
    xpReward: 40,
    goldReward: 10,
    color: "#d0f0ff",
  },
  frost_bear: {
    id: "frost_bear",
    name: "Frost Bear",
    level: 9,
    hp: 145,
    atk: 20,
    def: 8,
    speed: 2.6,
    aggroRange: 14,
    attackRange: 2.8,
    attackCooldownMs: 2600,
    xpReward: 95,
    goldReward: 28,
    color: "#8aa0b0",
  },
  ice_stalker: {
    id: "ice_stalker",
    name: "Ice Stalker",
    level: 7,
    hp: 62,
    atk: 17,
    def: 4,
    speed: 5.2,
    aggroRange: 22,
    attackRange: 2.3,
    attackCooldownMs: 1500,
    xpReward: 72,
    goldReward: 17,
    color: "#9ec8e8",
  },
  frost_shaman: {
    id: "frost_shaman",
    name: "Frost Shaman",
    level: 8,
    hp: 88,
    atk: 14,
    def: 5,
    speed: 2.5,
    aggroRange: 18,
    attackRange: 5.5,
    attackCooldownMs: 2400,
    xpReward: 78,
    goldReward: 20,
    color: "#7a68a8",
  },
  rime_golem: {
    id: "rime_golem",
    name: "Rime Golem",
    level: 10,
    hp: 175,
    atk: 18,
    def: 12,
    speed: 2.0,
    aggroRange: 11,
    attackRange: 2.6,
    attackCooldownMs: 3000,
    xpReward: 105,
    goldReward: 32,
    color: "#b0c8d8",
  },
  snow_raptor: {
    id: "snow_raptor",
    name: "Snow Raptor",
    level: 6,
    hp: 48,
    atk: 15,
    def: 3,
    speed: 5.5,
    aggroRange: 20,
    attackRange: 2.1,
    attackCooldownMs: 1300,
    xpReward: 58,
    goldReward: 14,
    color: "#d8e8f8",
  },
  frost_drake: {
    id: "frost_drake",
    name: "Frost Drake",
    level: 11,
    hp: 130,
    atk: 24,
    def: 7,
    speed: 4.4,
    aggroRange: 24,
    attackRange: 2.8,
    attackCooldownMs: 1700,
    xpReward: 115,
    goldReward: 35,
    color: "#88d0f0",
  },
  ice_warden: {
    id: "ice_warden",
    name: "Ice Warden",
    level: 12,
    hp: 195,
    atk: 22,
    def: 14,
    speed: 2.3,
    aggroRange: 14,
    attackRange: 2.6,
    attackCooldownMs: 2800,
    xpReward: 130,
    goldReward: 42,
    color: "#6a9ab8",
  },
  frost_revenant: {
    id: "frost_revenant",
    name: "Frost Revenant",
    level: 13,
    hp: 115,
    atk: 26,
    def: 5,
    speed: 5.2,
    aggroRange: 22,
    attackRange: 2.4,
    attackCooldownMs: 1500,
    xpReward: 125,
    goldReward: 38,
    color: "#c8e0ff",
  },
  glacier_specter: {
    id: "glacier_specter",
    name: "Glacier Specter",
    level: 14,
    hp: 98,
    atk: 28,
    def: 4,
    speed: 5.6,
    aggroRange: 24,
    attackRange: 2.5,
    attackCooldownMs: 1400,
    xpReward: 135,
    goldReward: 42,
    color: "#e0f4ff",
  },
  aurora_banshee: {
    id: "aurora_banshee",
    name: "Aurora Banshee",
    level: 15,
    hp: 105,
    atk: 30,
    def: 4,
    speed: 5.8,
    aggroRange: 24,
    attackRange: 2.5,
    attackCooldownMs: 1350,
    xpReward: 145,
    goldReward: 45,
    color: "#f0e8ff",
  },
  rime_harbinger: {
    id: "rime_harbinger",
    name: "Rime Harbinger",
    level: 16,
    hp: 112,
    atk: 32,
    def: 5,
    speed: 5.4,
    aggroRange: 22,
    attackRange: 2.6,
    attackCooldownMs: 1300,
    xpReward: 155,
    goldReward: 48,
    color: "#d0e8ff",
  },
  void_phantom: {
    id: "void_phantom",
    name: "Void Phantom",
    level: 17,
    hp: 118,
    atk: 34,
    def: 5,
    speed: 6.0,
    aggroRange: 24,
    attackRange: 2.6,
    attackCooldownMs: 1250,
    xpReward: 165,
    goldReward: 50,
    color: "#b8d0ff",
  },
  shatter_colossus: {
    id: "shatter_colossus",
    name: "Shatter Colossus",
    level: 18,
    hp: 124,
    atk: 36,
    def: 6,
    speed: 5.2,
    aggroRange: 22,
    attackRange: 2.8,
    attackCooldownMs: 1400,
    xpReward: 175,
    goldReward: 52,
    color: "#c8d8e8",
  },
  frostveil_oracle: {
    id: "frostveil_oracle",
    name: "Frostveil Oracle",
    level: 19,
    hp: 130,
    atk: 38,
    def: 6,
    speed: 5.6,
    aggroRange: 23,
    attackRange: 2.7,
    attackCooldownMs: 1350,
    xpReward: 185,
    goldReward: 54,
    color: "#e0f0ff",
  },
  glacial_tyrant: {
    id: "glacial_tyrant",
    name: "Glacial Tyrant",
    level: 20,
    hp: 136,
    atk: 40,
    def: 7,
    speed: 5.0,
    aggroRange: 24,
    attackRange: 2.9,
    attackCooldownMs: 1450,
    xpReward: 195,
    goldReward: 56,
    color: "#f0f8ff",
  },
  permafrost_archon: {
    id: "permafrost_archon",
    name: "Permafrost Archon",
    level: 21,
    hp: 142,
    atk: 42,
    def: 7,
    speed: 5.2,
    aggroRange: 25,
    attackRange: 2.9,
    attackCooldownMs: 1400,
    xpReward: 205,
    goldReward: 58,
    color: "#e8f4ff",
  },
  rime_sovereign: {
    id: "rime_sovereign",
    name: "Rime Sovereign",
    level: 22,
    hp: 148,
    atk: 44,
    def: 8,
    speed: 5.4,
    aggroRange: 26,
    attackRange: 3.0,
    attackCooldownMs: 1350,
    xpReward: 215,
    goldReward: 60,
    color: "#f4fcff",
  },
  aurora_regent: {
    id: "aurora_regent",
    name: "Aurora Regent",
    level: 23,
    hp: 154,
    atk: 46,
    def: 8,
    speed: 5.6,
    aggroRange: 27,
    attackRange: 3.0,
    attackCooldownMs: 1300,
    xpReward: 225,
    goldReward: 62,
    color: "#f0f8ff",
  },
  void_ascendant: {
    id: "void_ascendant",
    name: "Void Ascendant",
    level: 24,
    hp: 160,
    atk: 48,
    def: 9,
    speed: 5.8,
    aggroRange: 28,
    attackRange: 3,
    attackCooldownMs: 1280,
    xpReward: 235,
    goldReward: 64,
    color: "#d8c8ff",
  },
  crystal_warden: {
    id: "crystal_warden",
    name: "Crystal Warden",
    level: 25,
    hp: 166,
    atk: 50,
    def: 9,
    speed: 5.9,
    aggroRange: 28,
    attackRange: 3,
    attackCooldownMs: 1260,
    xpReward: 245,
    goldReward: 66,
    color: "#c8e8ff",
  },
  frostbound_exarch: {
    id: "frostbound_exarch",
    name: "Frostbound Exarch",
    level: 26,
    hp: 172,
    atk: 52,
    def: 9,
    speed: 6,
    aggroRange: 29,
    attackRange: 3.1,
    attackCooldownMs: 1240,
    xpReward: 255,
    goldReward: 68,
    color: "#e0f4ff",
  },
  glacier_primarch: {
    id: "glacier_primarch",
    name: "Glacier Primarch",
    level: 27,
    hp: 178,
    atk: 54,
    def: 10,
    speed: 6.1,
    aggroRange: 29,
    attackRange: 3.1,
    attackCooldownMs: 1220,
    xpReward: 265,
    goldReward: 70,
    color: "#f0f8ff",
  },
  rime_avatar: {
    id: "rime_avatar",
    name: "Rime Avatar",
    level: 28,
    hp: 184,
    atk: 56,
    def: 10,
    speed: 6.2,
    aggroRange: 30,
    attackRange: 3.1,
    attackCooldownMs: 1200,
    xpReward: 275,
    goldReward: 72,
    color: "#f4fcff",
  },
  aurora_paragon: {
    id: "aurora_paragon",
    name: "Aurora Paragon",
    level: 29,
    hp: 190,
    atk: 58,
    def: 10,
    speed: 6.3,
    aggroRange: 30,
    attackRange: 3.2,
    attackCooldownMs: 1180,
    xpReward: 285,
    goldReward: 74,
    color: "#f8fcff",
  },
  eternal_frostlord: {
    id: "eternal_frostlord",
    name: "Eternal Frostlord",
    level: 30,
    hp: 196,
    atk: 60,
    def: 11,
    speed: 6.4,
    aggroRange: 31,
    attackRange: 3.2,
    attackCooldownMs: 1160,
    xpReward: 295,
    goldReward: 76,
    color: "#ffffff",
  },
  shard_titan: {
    id: "shard_titan",
    name: "Shard Titan",
    level: 31,
    hp: 202,
    atk: 62,
    def: 11,
    speed: 6.5,
    aggroRange: 31,
    attackRange: 3.2,
    attackCooldownMs: 1140,
    xpReward: 305,
    goldReward: 78,
    color: "#e8f8ff",
  },
  glacial_nemesis: {
    id: "glacial_nemesis",
    name: "Glacial Nemesis",
    level: 32,
    hp: 208,
    atk: 64,
    def: 11,
    speed: 6.6,
    aggroRange: 32,
    attackRange: 3.2,
    attackCooldownMs: 1120,
    xpReward: 315,
    goldReward: 80,
    color: "#f4fcff",
  },
  permafrost_devourer: { id: "permafrost_devourer", name: "Permafrost Devourer", level: 33, hp: 214, atk: 66, def: 11, speed: 6.7, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 1100, xpReward: 325, goldReward: 82, color: "#f0feff" },
  abyssal_harbinger: { id: "abyssal_harbinger", name: "Abyssal Harbinger", level: 34, hp: 220, atk: 68, def: 11, speed: 6.8, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 1080, xpReward: 335, goldReward: 84, color: "#f0feff" },
  voidbound_exile: { id: "voidbound_exile", name: "Voidbound Exile", level: 35, hp: 226, atk: 70, def: 11, speed: 6.9, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 1060, xpReward: 345, goldReward: 86, color: "#f0feff" },
  crystal_apex: { id: "crystal_apex", name: "Crystal Apex", level: 36, hp: 232, atk: 72, def: 11, speed: 7.0, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 1040, xpReward: 355, goldReward: 88, color: "#f0feff" },
  rime_voidlord: { id: "rime_voidlord", name: "Rime Voidlord", level: 37, hp: 238, atk: 74, def: 11, speed: 7.1, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 1020, xpReward: 365, goldReward: 90, color: "#f0feff" },
  aurora_titan: { id: "aurora_titan", name: "Aurora Titan", level: 38, hp: 244, atk: 76, def: 11, speed: 7.2, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 1000, xpReward: 375, goldReward: 92, color: "#f0feff" },
  eternal_shardlord: { id: "eternal_shardlord", name: "Eternal Shardlord", level: 39, hp: 250, atk: 78, def: 11, speed: 7.3, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 980, xpReward: 385, goldReward: 94, color: "#f0feff" },
  glacial_annihilator: { id: "glacial_annihilator", name: "Glacial Annihilator", level: 40, hp: 256, atk: 80, def: 11, speed: 7.4, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 960, xpReward: 395, goldReward: 96, color: "#f0feff" },
  absolute_zero: { id: "absolute_zero", name: "Absolute Zero", level: 41, hp: 262, atk: 82, def: 11, speed: 7.5, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 940, xpReward: 405, goldReward: 98, color: "#f0feff" },
  frostbound_colossus: { id: "frostbound_colossus", name: "Frostbound Colossus", level: 42, hp: 268, atk: 84, def: 11, speed: 7.6, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 920, xpReward: 415, goldReward: 100, color: "#f0feff" },
  void_apex: { id: "void_apex", name: "Void Apex", level: 43, hp: 274, atk: 86, def: 11, speed: 7.7, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 900, xpReward: 425, goldReward: 102, color: "#f0feff" },
  rime_cosmic: { id: "rime_cosmic", name: "Rime Cosmic", level: 44, hp: 280, atk: 88, def: 11, speed: 7.8, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 880, xpReward: 435, goldReward: 104, color: "#f0feff" },
  aurora_entropy: { id: "aurora_entropy", name: "Aurora Entropy", level: 45, hp: 286, atk: 90, def: 11, speed: 7.9, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 860, xpReward: 445, goldReward: 106, color: "#f0feff" },
  eternal_null: { id: "eternal_null", name: "Eternal Null", level: 46, hp: 292, atk: 92, def: 11, speed: 8.0, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 840, xpReward: 455, goldReward: 108, color: "#f0feff" },
  primordial_warden: { id: "primordial_warden", name: "Primordial Warden", level: 47, hp: 298, atk: 94, def: 11, speed: 8.1, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 820, xpReward: 465, goldReward: 110, color: "#f0feff" },
  abyssal_sovereign: { id: "abyssal_sovereign", name: "Abyssal Sovereign", level: 48, hp: 304, atk: 96, def: 11, speed: 8.2, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 800, xpReward: 475, goldReward: 112, color: "#f0feff" },
  void_eternal: { id: "void_eternal", name: "Void Eternal", level: 49, hp: 310, atk: 98, def: 11, speed: 8.3, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 780, xpReward: 485, goldReward: 114, color: "#f0feff" },
  rime_genesis: { id: "rime_genesis", name: "Rime Genesis", level: 50, hp: 316, atk: 100, def: 11, speed: 8.4, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 760, xpReward: 495, goldReward: 116, color: "#f0feff" },
  aurora_omega: { id: "aurora_omega", name: "Aurora Omega", level: 51, hp: 322, atk: 102, def: 11, speed: 8.5, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 740, xpReward: 505, goldReward: 118, color: "#f0feff" },
  frost_singularity: { id: "frost_singularity", name: "Frost Singularity", level: 52, hp: 328, atk: 104, def: 11, speed: 8.6, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 720, xpReward: 515, goldReward: 120, color: "#f0fcff" },
  void_catalyst: { id: "void_catalyst", name: "Void Catalyst", level: 53, hp: 334, atk: 106, def: 11, speed: 8.7, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 700, xpReward: 525, goldReward: 122, color: "#f0fcff" },
  rime_convergence: { id: "rime_convergence", name: "Rime Convergence", level: 54, hp: 340, atk: 108, def: 11, speed: 8.8, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 680, xpReward: 535, goldReward: 124, color: "#f0fcff" },
  aurora_nexus: { id: "aurora_nexus", name: "Aurora Nexus", level: 55, hp: 346, atk: 110, def: 11, speed: 8.9, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 660, xpReward: 545, goldReward: 126, color: "#f0fcff" },
  glacial_paradox: { id: "glacial_paradox", name: "Glacial Paradox", level: 56, hp: 352, atk: 112, def: 11, speed: 9.0, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 640, xpReward: 555, goldReward: 128, color: "#f0fcff" },
  abyssal_matrix: { id: "abyssal_matrix", name: "Abyssal Matrix", level: 57, hp: 358, atk: 114, def: 11, speed: 9.1, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 620, xpReward: 565, goldReward: 130, color: "#f0fcff" },
  eternal_riftborn: { id: "eternal_riftborn", name: "Eternal Riftborn", level: 58, hp: 364, atk: 116, def: 11, speed: 9.2, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 600, xpReward: 575, goldReward: 132, color: "#f0fcff" },
  primordial_echo: { id: "primordial_echo", name: "Primordial Echo", level: 59, hp: 370, atk: 118, def: 11, speed: 9.3, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 580, xpReward: 585, goldReward: 134, color: "#f0fcff" },
  absolute_horizon: { id: "absolute_horizon", name: "Absolute Horizon", level: 60, hp: 376, atk: 120, def: 11, speed: 9.4, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 560, xpReward: 595, goldReward: 136, color: "#f0fcff" },
  void_terminus: { id: "void_terminus", name: "Void Terminus", level: 61, hp: 382, atk: 122, def: 11, speed: 9.5, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 540, xpReward: 605, goldReward: 138, color: "#f0fcff" },
  frost_anomaly: { id: "frost_anomaly", name: "Frost Anomaly", level: 62, hp: 388, atk: 124, def: 11, speed: 9.6, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 520, xpReward: 625, goldReward: 140, color: "#f0faff" },
  void_singular: { id: "void_singular", name: "Void Singular", level: 63, hp: 394, atk: 126, def: 11, speed: 9.7, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 500, xpReward: 635, goldReward: 142, color: "#f0faff" },
  rime_obelisk: { id: "rime_obelisk", name: "Rime Obelisk", level: 64, hp: 400, atk: 128, def: 11, speed: 9.8, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 480, xpReward: 645, goldReward: 144, color: "#f0faff" },
  aurora_collapse: { id: "aurora_collapse", name: "Aurora Collapse", level: 65, hp: 406, atk: 130, def: 11, speed: 9.9, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 460, xpReward: 655, goldReward: 146, color: "#f0faff" },
  glacial_infinity: { id: "glacial_infinity", name: "Glacial Infinity", level: 66, hp: 412, atk: 132, def: 11, speed: 10.0, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 440, xpReward: 665, goldReward: 148, color: "#f0faff" },
  abyssal_fractal: { id: "abyssal_fractal", name: "Abyssal Fractal", level: 67, hp: 418, atk: 134, def: 11, speed: 10.1, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 420, xpReward: 675, goldReward: 150, color: "#f0faff" },
  eternal_apotheosis: { id: "eternal_apotheosis", name: "Eternal Apotheosis", level: 68, hp: 424, atk: 136, def: 11, speed: 10.2, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 400, xpReward: 685, goldReward: 152, color: "#f0faff" },
  primordial_void: { id: "primordial_void", name: "Primordial Void", level: 69, hp: 430, atk: 138, def: 11, speed: 10.3, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 380, xpReward: 695, goldReward: 154, color: "#f0faff" },
  absolute_nadir: { id: "absolute_nadir", name: "Absolute Nadir", level: 70, hp: 436, atk: 140, def: 11, speed: 10.4, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 360, xpReward: 705, goldReward: 156, color: "#f0faff" },
  void_apotheosis: { id: "void_apotheosis", name: "Void Apotheosis", level: 71, hp: 442, atk: 142, def: 11, speed: 10.5, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 340, xpReward: 715, goldReward: 158, color: "#f0faff" },
  frost_parallax: { id: "frost_parallax", name: "Frost Parallax", level: 72, hp: 448, atk: 144, def: 11, speed: 10.6, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 320, xpReward: 725, goldReward: 160, color: "#f0f6ff" },
  void_supernova: { id: "void_supernova", name: "Void Supernova", level: 73, hp: 454, atk: 146, def: 11, speed: 10.7, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 300, xpReward: 735, goldReward: 162, color: "#f0f6ff" },
  rime_oblivion: { id: "rime_oblivion", name: "Rime Oblivion", level: 74, hp: 460, atk: 148, def: 11, speed: 10.8, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 280, xpReward: 745, goldReward: 164, color: "#f0f6ff" },
  aurora_pinnacle: { id: "aurora_pinnacle", name: "Aurora Pinnacle", level: 75, hp: 466, atk: 150, def: 11, speed: 10.9, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 260, xpReward: 755, goldReward: 166, color: "#f0f6ff" },
  glacial_divergence: { id: "glacial_divergence", name: "Glacial Divergence", level: 76, hp: 472, atk: 152, def: 11, speed: 11.0, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 240, xpReward: 765, goldReward: 168, color: "#f0f6ff" },
  abyssal_axiom: { id: "abyssal_axiom", name: "Abyssal Axiom", level: 77, hp: 478, atk: 154, def: 11, speed: 11.1, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 220, xpReward: 775, goldReward: 170, color: "#f0f6ff" },
  eternal_synthesis: { id: "eternal_synthesis", name: "Eternal Synthesis", level: 78, hp: 484, atk: 156, def: 11, speed: 11.2, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 200, xpReward: 785, goldReward: 172, color: "#f0f6ff" },
  primordial_zenith: { id: "primordial_zenith", name: "Primordial Zenith", level: 79, hp: 490, atk: 158, def: 11, speed: 11.3, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 180, xpReward: 795, goldReward: 174, color: "#f0f6ff" },
  absolute_omega: { id: "absolute_omega", name: "Absolute Omega", level: 80, hp: 496, atk: 160, def: 11, speed: 11.4, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 160, xpReward: 805, goldReward: 176, color: "#f0f6ff" },
  void_synthesis: { id: "void_synthesis", name: "Void Synthesis", level: 81, hp: 502, atk: 162, def: 11, speed: 11.5, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 140, xpReward: 815, goldReward: 178, color: "#f0f6ff" },
  frost_quantum: { id: "frost_quantum", name: "Frost Quantum", level: 82, hp: 508, atk: 164, def: 11, speed: 11.6, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 120, xpReward: 825, goldReward: 180, color: "#f0f0ff" },
  void_nebula: { id: "void_nebula", name: "Void Nebula", level: 83, hp: 514, atk: 166, def: 11, speed: 11.7, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 114, xpReward: 835, goldReward: 182, color: "#f0f0ff" },
  rime_transcendent: { id: "rime_transcendent", name: "Rime Transcendent", level: 84, hp: 520, atk: 168, def: 11, speed: 11.8, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 108, xpReward: 845, goldReward: 184, color: "#f0f0ff" },
  aurora_singularity: { id: "aurora_singularity", name: "Aurora Singularity", level: 85, hp: 526, atk: 170, def: 11, speed: 11.9, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 102, xpReward: 855, goldReward: 186, color: "#f0f0ff" },
  glacial_oblivion: { id: "glacial_oblivion", name: "Glacial Oblivion", level: 86, hp: 532, atk: 172, def: 11, speed: 12.0, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 96, xpReward: 865, goldReward: 188, color: "#f0f0ff" },
  abyssal_zenith: { id: "abyssal_zenith", name: "Abyssal Zenith", level: 87, hp: 538, atk: 174, def: 11, speed: 12.1, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 90, xpReward: 875, goldReward: 190, color: "#f0f0ff" },
  eternal_parallax: { id: "eternal_parallax", name: "Eternal Parallax", level: 88, hp: 544, atk: 176, def: 11, speed: 12.2, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 84, xpReward: 885, goldReward: 192, color: "#f0f0ff" },
  primordial_nexus: { id: "primordial_nexus", name: "Primordial Nexus", level: 89, hp: 550, atk: 178, def: 11, speed: 12.3, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 78, xpReward: 895, goldReward: 194, color: "#f0f0ff" },
  absolute_synthesis: { id: "absolute_synthesis", name: "Absolute Synthesis", level: 90, hp: 556, atk: 180, def: 11, speed: 12.4, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 72, xpReward: 905, goldReward: 196, color: "#f0f0ff" },
  rime_terminus: { id: "rime_terminus", name: "Rime Terminus", level: 91, hp: 562, atk: 182, def: 11, speed: 12.5, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 66, xpReward: 915, goldReward: 198, color: "#f0f0ff" },
  frost_pinnacle: { id: "frost_pinnacle", name: "Frost Pinnacle", level: 92, hp: 568, atk: 184, def: 11, speed: 12.6, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 114, xpReward: 925, goldReward: 200, color: "#f0eaff" },
  void_transcendent: { id: "void_transcendent", name: "Void Transcendent", level: 93, hp: 574, atk: 186, def: 11, speed: 12.7, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 108, xpReward: 935, goldReward: 202, color: "#f0eaff" },
  rime_supernova: { id: "rime_supernova", name: "Rime Supernova", level: 94, hp: 580, atk: 188, def: 11, speed: 12.8, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 102, xpReward: 945, goldReward: 204, color: "#f0eaff" },
  aurora_oblivion: { id: "aurora_oblivion", name: "Aurora Oblivion", level: 95, hp: 586, atk: 190, def: 11, speed: 12.9, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 96, xpReward: 955, goldReward: 206, color: "#f0eaff" },
  glacial_axiom: { id: "glacial_axiom", name: "Glacial Axiom", level: 96, hp: 592, atk: 192, def: 11, speed: 13.0, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 90, xpReward: 965, goldReward: 208, color: "#f0eaff" },
  abyssal_synthesis: { id: "abyssal_synthesis", name: "Abyssal Synthesis", level: 97, hp: 598, atk: 194, def: 11, speed: 13.1, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 84, xpReward: 975, goldReward: 210, color: "#f0eaff" },
  eternal_quantum: { id: "eternal_quantum", name: "Eternal Quantum", level: 98, hp: 604, atk: 196, def: 11, speed: 13.2, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 78, xpReward: 985, goldReward: 212, color: "#f0eaff" },
  primordial_parallax: { id: "primordial_parallax", name: "Primordial Parallax", level: 99, hp: 610, atk: 198, def: 11, speed: 13.3, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 72, xpReward: 995, goldReward: 214, color: "#f0eaff" },
  absolute_nebula: { id: "absolute_nebula", name: "Absolute Nebula", level: 100, hp: 616, atk: 200, def: 11, speed: 13.4, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 66, xpReward: 1005, goldReward: 216, color: "#f0eaff" },
  frost_apotheosis: { id: "frost_apotheosis", name: "Frost Apotheosis", level: 101, hp: 622, atk: 202, def: 11, speed: 13.5, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 60, xpReward: 1015, goldReward: 218, color: "#f0eaff" },
  void_requiem: { id: "void_requiem", name: "Void Requiem", level: 102, hp: 628, atk: 204, def: 11, speed: 13.6, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 114, xpReward: 1025, goldReward: 220, color: "#f0eaff" },
  rime_cascade: { id: "rime_cascade", name: "Rime Cascade", level: 103, hp: 634, atk: 206, def: 11, speed: 13.7, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 108, xpReward: 1035, goldReward: 222, color: "#f0eaff" },
  aurora_catalyst: { id: "aurora_catalyst", name: "Aurora Catalyst", level: 104, hp: 640, atk: 208, def: 11, speed: 13.8, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 102, xpReward: 1045, goldReward: 224, color: "#f0eaff" },
  glacial_eclipse: { id: "glacial_eclipse", name: "Glacial Eclipse", level: 105, hp: 646, atk: 210, def: 11, speed: 13.9, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 96, xpReward: 1055, goldReward: 226, color: "#f0eaff" },
  abyssal_magnitude: { id: "abyssal_magnitude", name: "Abyssal Magnitude", level: 106, hp: 652, atk: 212, def: 11, speed: 14.0, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 90, xpReward: 1065, goldReward: 228, color: "#f0eaff" },
  eternal_singularity: { id: "eternal_singularity", name: "Eternal Singularity", level: 107, hp: 658, atk: 214, def: 11, speed: 14.1, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 84, xpReward: 1075, goldReward: 230, color: "#f0eaff" },
  primordial_fractal: { id: "primordial_fractal", name: "Primordial Fractal", level: 108, hp: 664, atk: 216, def: 11, speed: 14.2, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 78, xpReward: 1085, goldReward: 232, color: "#f0eaff" },
  absolute_infinity: { id: "absolute_infinity", name: "Absolute Infinity", level: 109, hp: 670, atk: 218, def: 11, speed: 14.3, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 72, xpReward: 1095, goldReward: 234, color: "#f0eaff" },
  void_infinity: { id: "void_infinity", name: "Void Infinity", level: 110, hp: 676, atk: 220, def: 11, speed: 14.4, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 66, xpReward: 1105, goldReward: 236, color: "#f0eaff" },
  frost_terminus: { id: "frost_terminus", name: "Frost Terminus", level: 111, hp: 682, atk: 222, def: 11, speed: 14.5, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 60, xpReward: 1115, goldReward: 238, color: "#f0eaff" },
  void_cascade: { id: "void_cascade", name: "Void Cascade", level: 112, hp: 688, atk: 224, def: 11, speed: 14.6, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 114, xpReward: 1125, goldReward: 240, color: "#f0eaff" },
  rime_eclipse: { id: "rime_eclipse", name: "Rime Eclipse", level: 113, hp: 694, atk: 226, def: 11, speed: 14.7, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 108, xpReward: 1135, goldReward: 242, color: "#f0eaff" },
  aurora_magnitude: { id: "aurora_magnitude", name: "Aurora Magnitude", level: 114, hp: 700, atk: 228, def: 11, speed: 14.8, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 102, xpReward: 1145, goldReward: 244, color: "#f0eaff" },
  glacial_singularity: { id: "glacial_singularity", name: "Glacial Singularity", level: 115, hp: 706, atk: 230, def: 11, speed: 14.9, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 96, xpReward: 1155, goldReward: 246, color: "#f0eaff" },
  abyssal_obelisk: { id: "abyssal_obelisk", name: "Abyssal Obelisk", level: 116, hp: 712, atk: 232, def: 11, speed: 15.0, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 90, xpReward: 1165, goldReward: 248, color: "#f0eaff" },
  eternal_requiem: { id: "eternal_requiem", name: "Eternal Requiem", level: 117, hp: 718, atk: 234, def: 11, speed: 15.1, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 84, xpReward: 1175, goldReward: 250, color: "#f0eaff" },
  primordial_cascade: { id: "primordial_cascade", name: "Primordial Cascade", level: 118, hp: 724, atk: 236, def: 11, speed: 15.2, aggroRange: 32, attackRange: 3.2, attackCooldownMs: 78, xpReward: 1185, goldReward: 252, color: "#f0eaff" },
};

export interface MobSpawnPoint {
  id: string;
  /** Mob id string — kept loose so spawn tables stay compilable as elite registry grows. */
  mobType: string;
  x: number;
  z: number;
  patrolRadius: number;
}

/** Soldiers for quest kill counters (includes captains). */
export function countsAsSoldier(mobType: string): boolean {
  return mobType === "frost_soldier" || mobType === "frost_captain";
}

export const BLIZZARD_INTERVAL_MS = 8 * 60 * 1000;
export const BLIZZARD_DURATION_MS = 60 * 1000;
export const BLIZZARD_SPEED_MULT = 1.12;
export const CAPTAIN_AURA_RANGE = 10;
export const CAPTAIN_AURA_DMG_MULT = 1.18;
export const SHAMAN_WARD_RANGE = 10;
export const SHAMAN_WARD_HEAL = 3;

/** Frost Revenant drains life on successful attacks */
export const REVENANT_LIFE_STEAL = 5;
/** Glacier Specter blinks away after striking */
export const SPECTER_PHASE_DIST = 4;
/** Aurora Banshee wail slows the target */
export const BANSHEE_WAIL_SLOW_MS = 2400;
export const BANSHEE_WAIL_SPEED_MULT = 0.65;
/** Rime Harbinger frost lash — target takes more damage briefly */
export const HARBINGER_VULN_MS = 2500;
export const HARBINGER_VULN_DMG_MULT = 1.12;
/** Void Phantom void step — blinks toward target after striking */
export const VOID_STEP_DIST = 3;
/** Shatter Colossus pulse — slows target after striking */
export const SHATTER_PULSE_SLOW_MS = 2200;
export const SHATTER_PULSE_SPEED_MULT = 0.68;
/** Frostveil Oracle — frost veil reduces target damage dealt briefly */
export const ORACLE_VEIL_MS = 2500;
export const ORACLE_VEIL_DMG_MULT = 0.88;
/** Glacial Tyrant roar — briefly locks class abilities */
export const TYRANT_ROAR_MS = 2200;
/** Permafrost Archon shackle — prevents dodge and block briefly */
export const ARCHON_SHACKLE_MS = 2200;
/** Rime Sovereign frost — reduces healing received briefly */
export const SOVEREIGN_FROST_MS = 2500;
export const SOVEREIGN_FROST_HEAL_MULT = 0.88;
/** Aurora Regent dazzle — reduces damage dealt briefly */
export const AURORA_DAZZLE_MS = 2500;
export const AURORA_DAZZLE_DMG_MULT = 0.86;
export const DRAKE_BREATH_SLOW_MS = 2200;
export const DRAKE_BREATH_SPEED_MULT = 0.72;
export const FROST_NOVA_SLOW_PCT = 0.45;
export const FROST_NOVA_SLOW_MS = 2800;
export const ALLY_REGEN_RANGE = 8;
export const ALLY_REGEN_MULT = 1.5;

/** Wolves for quest kill counters (includes alphas). */
export function countsAsWolf(mobType: string): boolean {
  return mobType === "ice_wolf" || mobType === "frost_alpha_wolf";
}

/** Deep rift — standing here drains HP without frost protection */
export const RIFT_HAZARD_MIN_Z = -48;

export function inRiftHazardZone(x: number, z: number): boolean {
  return z < RIFT_HAZARD_MIN_Z && Math.abs(x) < 12;
}

export const OUTSKIRTS_MIN_Z = 42;

/** Frostmere ruin village — east of the north path */
export const FROSTMERE_BOUNDS = { minX: 10, maxX: 32, minZ: 54, maxZ: 72 };

export function inFrostmereZone(x: number, z: number): boolean {
  const b = FROSTMERE_BOUNDS;
  return x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ;
}

/** Rift crack line — south hub approach */
export function inRiftZone(x: number, z: number): boolean {
  return z < -32 && Math.abs(x) < 16;
}

/** North of the hub sign, excluding Frostmere ruins */
export function inOutskirtsZone(x: number, z: number): boolean {
  return z >= OUTSKIRTS_MIN_Z && !inFrostmereZone(x, z);
}

/** Elite mobs for announcements / achievements */
const LEGACY_ELITE_MOBS = new Set([
  "frost_alpha_wolf", "frost_captain", "ice_wraith", "frost_sentinel", "frost_bear", "rime_golem",
  "frost_drake", "ice_warden", "frost_revenant", "glacier_specter", "aurora_banshee", "rime_harbinger",
  "void_phantom", "shatter_colossus", "frostveil_oracle", "glacial_tyrant", "permafrost_archon",
  "rime_sovereign", "aurora_regent", "frostbound_behemoth", "shard_titan", "glacial_nemesis",
]);

export function isEliteMob(mobType: string): boolean {
  return LEGACY_ELITE_MOBS.has(mobType) || !(mobType in MOB_TYPES);
}


export const WORLD_BOSS_ID = "world_boss";
export const WORLD_BOSS_SPAWN = { x: 0, z: -70 };
