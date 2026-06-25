import {
  CLASSES,
  MOB_TYPES,
  scaledStats,
  levelFromXp,
  xpReward,
  calcPlayerDamage,
  calcMobDamage,
  streakMultiplier,
  rollCrit,
  rollLoot,
  goldDrop,
  ATTACK_COOLDOWN_MS,
  ATTACK_RANGE,
  KILL_STREAK_DECAY_MS,
  attackRangeForClass,
  attackCooldownForClass,
  abilityForClass,
  abilityCooldownForClass,
  HEAL_PCT,
  FROST_NOVA_RADIUS,
  type CharacterClass,
  type MobType,
  type AbilityId,
} from "@realmfall/shared";
import type { Client, Room } from "@colyseus/core";
import type { Player, Mob } from "../schema/WorldState.js";
import { db, characters } from "../db/init.js";
import { eq } from "drizzle-orm";
import { CharacterProgressStore } from "./CharacterProgressStore.js";

interface SessionRuntime {
  abilityCooldown: number;
  lastKillAt: number;
}

export interface AbilityHit {
  mobId: string;
  damage: number;
  crit: boolean;
  killed: boolean;
}

export interface AbilityResult {
  abilityId: AbilityId;
  healAmount?: number;
  hits?: AbilityHit[];
}

export class CombatSystem {
  private attackCooldown = new Map<string, number>();
  private runtime = new Map<string, SessionRuntime>();
  private rewardedKills = new Set<string>();
  private mobContributors = new Map<string, Set<string>>();

  constructor(private progressStore?: CharacterProgressStore) {}

  getAttackCooldown(sessionId: string): number {
    return this.attackCooldown.get(sessionId) || 0;
  }

  setAttackCooldown(sessionId: string, at: number) {
    this.attackCooldown.set(sessionId, at);
  }

  clearSession(sessionId: string) {
    this.attackCooldown.delete(sessionId);
    this.runtime.delete(sessionId);
  }

  clearMobContributors(mobId: string) {
    this.mobContributors.delete(mobId);
  }

  private getRuntime(sessionId: string): SessionRuntime {
    let rt = this.runtime.get(sessionId);
    if (!rt) {
      rt = { abilityCooldown: 0, lastKillAt: 0 };
      this.runtime.set(sessionId, rt);
    }
    return rt;
  }

  applyPlayerStats(player: Player) {
    const cls = CLASSES[player.characterClass as CharacterClass] ?? CLASSES.warrior;
    const stats = scaledStats(cls, player.level);
    player.maxHp = stats.hp;
    if (player.hp > player.maxHp) player.hp = player.maxHp;
  }

  tryAttack(
    player: Player,
    mob: Mob,
    sessionId: string,
    now: number
  ): { damage: number; killed: boolean; crit: boolean } | null {
    if (player.hp <= 0) return null;
    const last = this.attackCooldown.get(sessionId) || 0;
    const cd = attackCooldownForClass(player.characterClass);
    if (now - last < cd) return null;
    if (mob.hp <= 0) return null;

    const dist = Math.hypot(mob.x - player.x, mob.z - player.z);
    if (dist > attackRangeForClass(player.characterClass)) return null;

    const cls = CLASSES[player.characterClass as CharacterClass] ?? CLASSES.warrior;
    const stats = scaledStats(cls, player.level);
    const mobDef = MOB_TYPES[mob.mobType as MobType]?.def ?? 0;
    const isCrit = rollCrit(player.characterClass);
    const damage = calcPlayerDamage(stats.atk, player.level, mobDef, isCrit, player.characterClass);

    mob.hp = Math.max(0, mob.hp - damage);
    this.attackCooldown.set(sessionId, now);
    player.animation = "attack";
    setTimeout(() => {
      if (player.animation === "attack") player.animation = "idle";
    }, 380);

    if (!this.mobContributors.has(mob.id)) this.mobContributors.set(mob.id, new Set());
    this.mobContributors.get(mob.id)!.add(sessionId);

    if (this.progressStore) {
      this.progressStore.trackDamage(sessionId, damage);
    }

    const killed = mob.hp <= 0;
    if (killed) this.rewardedKills.add(mob.id);

    return { damage, killed, crit: isCrit };
  }

  shouldRewardKill(mobId: string): boolean {
    return this.rewardedKills.has(mobId);
  }

  clearKillReward(mobId: string) {
    this.rewardedKills.delete(mobId);
  }

  private applyMobDamage(
    player: Player,
    mob: Mob,
    sessionId: string,
    damage: number,
    crit: boolean,
  ): AbilityHit {
    mob.hp = Math.max(0, mob.hp - damage);
    if (!this.mobContributors.has(mob.id)) this.mobContributors.set(mob.id, new Set());
    this.mobContributors.get(mob.id)!.add(sessionId);
    if (this.progressStore) this.progressStore.trackDamage(sessionId, damage);
    const killed = mob.hp <= 0;
    if (killed) this.rewardedKills.add(mob.id);
    return { mobId: mob.id, damage, crit, killed };
  }

  tryAbility(
    player: Player,
    sessionId: string,
    now: number,
    mobId: string | undefined,
    mobs: Map<string, Mob>,
  ): AbilityResult | null {
    if (player.hp <= 0) return null;

    const ability = abilityForClass(player.characterClass);
    const rt = this.getRuntime(sessionId);
    if (now - rt.abilityCooldown < ability.cooldownMs) return null;

    const cls = CLASSES[player.characterClass as CharacterClass] ?? CLASSES.warrior;
    const stats = scaledStats(cls, player.level);

    if (ability.id === "renew") {
      if (player.hp >= player.maxHp) return null;
      const amount = Math.floor(player.maxHp * HEAL_PCT);
      player.hp = Math.min(player.maxHp, player.hp + amount);
      rt.abilityCooldown = now;
      player.animation = "heal";
      return { abilityId: "renew", healAmount: amount };
    }

    if (ability.id === "frost_nova") {
      rt.abilityCooldown = now;
      player.animation = "attack";
      setTimeout(() => {
        if (player.animation === "attack") player.animation = "idle";
      }, 420);
      const hits: AbilityHit[] = [];
      mobs.forEach((mob) => {
        if (mob.hp <= 0) return;
        const dist = Math.hypot(mob.x - player.x, mob.z - player.z);
        if (dist > FROST_NOVA_RADIUS) return;
        const mobDef = MOB_TYPES[mob.mobType as MobType]?.def ?? 0;
        const base = calcPlayerDamage(stats.atk, player.level, mobDef, false, player.characterClass);
        const damage = Math.max(1, Math.floor(base * 0.75));
        hits.push(this.applyMobDamage(player, mob, sessionId, damage, false));
      });
      return { abilityId: "frost_nova", hits };
    }

    if (!mobId) return null;
    const mob = mobs.get(mobId);
    if (!mob || mob.hp <= 0) return null;

    const dist = Math.hypot(mob.x - player.x, mob.z - player.z);
    const mobDef = MOB_TYPES[mob.mobType as MobType]?.def ?? 0;

    if (ability.id === "shield_bash") {
      if (dist > ATTACK_RANGE) return null;
      rt.abilityCooldown = now;
      player.animation = "attack";
      setTimeout(() => {
        if (player.animation === "attack") player.animation = "idle";
      }, 420);
      const base = calcPlayerDamage(stats.atk, player.level, mobDef, false, player.characterClass);
      const damage = Math.max(1, Math.floor(base * 2.2));
      return { abilityId: "shield_bash", hits: [this.applyMobDamage(player, mob, sessionId, damage, false)] };
    }

    if (ability.id === "shadow_strike") {
      if (dist > ATTACK_RANGE) return null;
      rt.abilityCooldown = now;
      player.animation = "attack";
      setTimeout(() => {
        if (player.animation === "attack") player.animation = "idle";
      }, 420);
      const damage = calcPlayerDamage(stats.atk, player.level, mobDef, true, player.characterClass);
      const boosted = Math.max(1, Math.floor(damage * 1.25));
      return { abilityId: "shadow_strike", hits: [this.applyMobDamage(player, mob, sessionId, boosted, true)] };
    }

    if (ability.id === "power_shot") {
      if (dist > attackRangeForClass(player.characterClass)) return null;
      rt.abilityCooldown = now;
      player.animation = "attack";
      setTimeout(() => {
        if (player.animation === "attack") player.animation = "idle";
      }, 420);
      const isCrit = rollCrit(player.characterClass);
      const base = calcPlayerDamage(stats.atk, player.level, mobDef, isCrit, player.characterClass);
      const damage = Math.max(1, Math.floor(base * 2));
      return { abilityId: "power_shot", hits: [this.applyMobDamage(player, mob, sessionId, damage, isCrit)] };
    }

    return null;
  }

  /** @deprecated use tryAbility */
  tryHeal(player: Player, sessionId: string, now: number): number | null {
    const result = this.tryAbility(player, sessionId, now, undefined, new Map());
    return result?.healAmount ?? null;
  }

  decayStreak(player: Player, sessionId: string, now: number) {
    const rt = this.getRuntime(sessionId);
    if (player.killStreak > 0 && rt.lastKillAt > 0 && now - rt.lastKillAt > KILL_STREAK_DECAY_MS) {
      player.killStreak = 0;
      rt.lastKillAt = 0;
    }
  }

  resetStreak(player: Player, sessionId: string) {
    player.killStreak = 0;
    const rt = this.getRuntime(sessionId);
    rt.lastKillAt = 0;
  }

  async onMobKilled(
    killerPlayer: Player,
    mob: Mob,
    killerSessionId: string,
    room: Room,
    killerClient: Client,
    now: number
  ) {
    if (!this.rewardedKills.has(mob.id)) return;
    this.rewardedKills.delete(mob.id);

    const contributors = this.mobContributors.get(mob.id) ?? new Set([killerSessionId]);
    this.mobContributors.delete(mob.id);

    const mobDef = MOB_TYPES[mob.mobType as MobType];
    const isBoss = mob.mobType === "frostbound_behemoth";
    const loot = rollLoot(mob.mobType as MobType);

    for (const sessionId of contributors) {
      const player = room.state.players.get(sessionId);
      const client = room.clients.find((c) => c.sessionId === sessionId);
      if (!player || !client || player.hp <= 0) continue;

      const auth = client.auth as { characterId?: string } | undefined;
      const characterId = auth?.characterId ?? "";

      const rt = this.getRuntime(sessionId);
      rt.lastKillAt = now;
      player.killStreak += 1;

      const mult = streakMultiplier(player.killStreak);
      const share = contributors.size > 1 ? 0.75 : 1;
      const xpGain = Math.max(1, Math.round(xpReward(mobDef?.level ?? mob.level, player.level, mult) * share));
      const goldGain = Math.max(1, Math.round(goldDrop(mob.mobType as MobType) * share));

      player.xp += xpGain;
      player.gold += goldGain;

      const prevLevel = player.level;
      player.level = levelFromXp(player.xp);
      if (player.level > prevLevel) {
        this.applyPlayerStats(player);
        player.hp = player.maxHp;
      }

      let inventoryFull = false;
      let newAchievements: string[] = [];
      const giveLoot = sessionId === killerSessionId && loot;
      if (this.progressStore) {
        const result = await this.progressStore.onKill(
          sessionId, player, mob.mobType, giveLoot ? loot : null, xpGain, goldGain, isBoss, mob.z
        );
        inventoryFull = result.inventoryFull;
        newAchievements = result.newAchievements;
      } else if (characterId) {
        await this.saveProgress(characterId, player);
      }

      client.send("combat", {
        type: "kill",
        mobId: mob.id,
        xp: xpGain,
        gold: goldGain,
        streak: player.killStreak,
        shared: contributors.size > 1,
      });

      if (player.level > prevLevel) {
        room.broadcast("combat", { type: "levelUp", name: player.name, level: player.level, maxHp: player.maxHp });
      }

      if (giveLoot && loot) {
        client.send("combat", {
          type: "loot",
          item: { name: loot.name, rarity: loot.rarity },
          mobId: mob.id,
          inventoryFull,
        });
      }

      if (newAchievements.length) {
        client.send("achievement", { ids: newAchievements });
      }

      if (this.progressStore) {
        const snap = this.progressStore.getQuestSnapshot(sessionId);
        if (snap) client.send("quests", snap);
        const prog = this.progressStore.get(sessionId);
        if (prog) client.send("inventory", { slots: prog.inventory });
      }
    }
  }

  calcMobToPlayerDamage(mob: Mob, player: Player): number {
    const cls = CLASSES[player.characterClass as CharacterClass] ?? CLASSES.warrior;
    const stats = scaledStats(cls, player.level);
    const mobAtk = MOB_TYPES[mob.mobType as MobType]?.atk ?? mob.level * 2;
    return calcMobDamage(mobAtk, stats.def, player.characterClass);
  }

  async saveProgress(characterId: string, player: Player) {
    await db
      .update(characters)
      .set({
        level: player.level,
        xp: player.xp,
        gold: player.gold,
        posX: Math.round(player.x),
        posZ: Math.round(player.z),
      })
      .where(eq(characters.id, characterId));
  }
}
