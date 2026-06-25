import { Client, Room } from "colyseus.js";

const COLYSEUS_URL = import.meta.env.VITE_COLYSEUS_URL || "ws://localhost:2567";

export interface PlayerState {
  id: string;
  name: string;
  characterClass: string;
  x: number;
  y: number;
  z: number;
  rotation: number;
  animation: string;
  hp: number;
  maxHp: number;
  level: number;
  xp: number;
  gold: number;
  killStreak: number;
  equippedSkin: string;
  equippedNameplate: string;
  equippedWeapon: string;
  equippedMount: string;
}

export interface MobState {
  id: string;
  mobType: string;
  name: string;
  x: number;
  y: number;
  z: number;
  rotation: number;
  animation: string;
  aiState: string;
  hp: number;
  maxHp: number;
  level: number;
}

/** Colyseus MapSchema uses assignable onAdd/onRemove handlers */
export type SchemaMap<T> = Map<string, T> & {
  onAdd: ((item: T, key: string) => void) | null;
  onRemove: ((item: T, key: string) => void) | null;
};

export interface WorldState {
  players: SchemaMap<PlayerState>;
  mobs: SchemaMap<MobState>;
  bossMsUntilSpawn: number;
}

export class GameNetwork {
  client = new Client(COLYSEUS_URL);
  room: Room<WorldState> | null = null;

  async join(token: string, characterId: string) {
    this.room = await this.client.joinOrCreate<WorldState>("world", { token, characterId });
    return this.room;
  }

  sendMove(dx: number, dz: number, rotation: number) {
    this.room?.send("move", { dx, dz, rotation });
  }

  sendAttack(mobId: string) {
    this.room?.send("attack", { mobId });
  }

  sendAbility(mobId?: string) {
    this.room?.send("ability", mobId ? { mobId } : {});
  }

  /** @deprecated use sendAbility */
  sendHeal() {
    this.room?.send("ability", {});
  }

  sendClaimQuest(questId: string) {
    this.room?.send("claimQuest", { questId });
  }

  sendChat(text: string) {
    this.room?.send("chat", { text });
  }

  sendClaimStarterQuest(questId: string) {
    this.room?.send("claimStarterQuest", { questId });
  }

  sellInventorySlot(slotIndex: number) {
    this.room?.send("sellInventory", { slotIndex });
  }

  sellAllJunk() {
    this.room?.send("sellInventory", { sellAll: true });
  }

  refreshCosmetics() {
    this.room?.send("refreshCosmetics", {});
  }

  sendEmote() {
    this.room?.send("emote", {});
  }

  leave() {
    this.room?.leave();
    this.room = null;
  }
}
