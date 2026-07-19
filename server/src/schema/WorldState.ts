import { Schema, type, MapSchema } from "@colyseus/schema";

export class Player extends Schema {
  @type("string") id: string = "";
  @type("string") name: string = "";
  @type("string") characterClass: string = "warrior";
  @type("number") x: number = 0;
  @type("number") y: number = 0;
  @type("number") z: number = 0;
  @type("number") rotation: number = 0;
  @type("string") animation: string = "idle";
  @type("number") hp: number = 100;
  @type("number") maxHp: number = 100;
  @type("number") level: number = 1;
  @type("number") xp: number = 0;
  @type("number") gold: number = 0;
  @type("number") killStreak: number = 0;
  @type("number") hitCombo: number = 0;
  @type("string") equippedSkin: string = "";
  @type("string") equippedNameplate: string = "";
  @type("string") equippedWeapon: string = "";
  @type("string") equippedMount: string = "";
}

export class Mob extends Schema {
  @type("string") id: string = "";
  @type("string") mobType: string = "";
  @type("string") name: string = "";
  @type("number") x: number = 0;
  @type("number") y: number = 0;
  @type("number") z: number = 0;
  @type("number") rotation: number = 0;
  @type("string") animation: string = "idle";
  @type("string") aiState: string = "idle";
  @type("number") hp: number = 40;
  @type("number") maxHp: number = 40;
  @type("number") level: number = 1;
  @type("number") slowPct: number = 0;
}

export class WorldState extends Schema {
  @type({ map: Player }) players = new MapSchema<Player>();
  @type({ map: Mob }) mobs = new MapSchema<Mob>();
  @type("number") bossMsUntilSpawn: number = 0;
  @type("boolean") blizzardActive: boolean = false;
  @type("boolean") nightfallActive: boolean = false;
  @type("boolean") auroraActive: boolean = false;
  @type("boolean") whiteoutActive: boolean = false;
  @type("string") bountyMob: string = "frost_soldier";
}
