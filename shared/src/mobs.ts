export type MobType = "ice_wolf" | "frost_soldier" | "frostbound_behemoth";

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
  frostbound_behemoth: {
    id: "frostbound_behemoth",
    name: "Frostbound Behemoth",
    level: 10,
    hp: 500,
    atk: 22,
    def: 10,
    speed: 2.2,
    aggroRange: 30,
    attackRange: 3.5,
    attackCooldownMs: 3000,
    xpReward: 300,
    goldReward: 100,
    color: "#4dd0e1",
  },
};

export interface MobSpawnPoint {
  id: string;
  mobType: MobType;
  x: number;
  z: number;
  patrolRadius: number;
}

export const OUTSKIRTS_MIN_Z = 42;

export const MOB_SPAWNS: MobSpawnPoint[] = [
  { id: "w1", mobType: "ice_wolf", x: 25, z: 20, patrolRadius: 8 },
  { id: "w2", mobType: "ice_wolf", x: -30, z: 15, patrolRadius: 10 },
  { id: "w3", mobType: "ice_wolf", x: 35, z: -25, patrolRadius: 8 },
  { id: "w4", mobType: "ice_wolf", x: -20, z: -30, patrolRadius: 9 },
  { id: "w5", mobType: "ice_wolf", x: 50, z: 10, patrolRadius: 7 },
  { id: "w6", mobType: "ice_wolf", x: -45, z: 35, patrolRadius: 8 },
  { id: "s1", mobType: "frost_soldier", x: 15, z: -15, patrolRadius: 6 },
  { id: "s2", mobType: "frost_soldier", x: -35, z: -10, patrolRadius: 7 },
  { id: "s3", mobType: "frost_soldier", x: 40, z: 5, patrolRadius: 6 },
  { id: "s4", mobType: "frost_soldier", x: 0, z: -50, patrolRadius: 5 },
  { id: "s5", mobType: "frost_soldier", x: -15, z: 45, patrolRadius: 6 },
  { id: "s6", mobType: "frost_soldier", x: 55, z: -40, patrolRadius: 5 },
  // Rift Outskirts (north zone stub)
  { id: "o1", mobType: "frost_soldier", x: 15, z: 55, patrolRadius: 10 },
  { id: "o2", mobType: "frost_soldier", x: -20, z: 62, patrolRadius: 12 },
  { id: "o3", mobType: "frost_soldier", x: 35, z: 70, patrolRadius: 9 },
  { id: "o4", mobType: "ice_wolf", x: -35, z: 58, patrolRadius: 8 },
  { id: "o5", mobType: "ice_wolf", x: 0, z: 72, patrolRadius: 10 },
  { id: "o6", mobType: "frost_soldier", x: -40, z: 68, patrolRadius: 8 },
  { id: "o7", mobType: "frost_soldier", x: 45, z: 60, patrolRadius: 9 },
  { id: "o8", mobType: "ice_wolf", x: 25, z: 78, patrolRadius: 7 },
];

export const MOB_RESPAWN_MS = 30000;
export const WORLD_BOSS_ID = "world_boss";
export const WORLD_BOSS_INTERVAL_MS = 2 * 60 * 60 * 1000;
export const WORLD_BOSS_SPAWN = { x: 0, z: -70 };
export type MobAiState = "idle" | "patrol" | "chase" | "attack" | "return";
