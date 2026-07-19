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
  OUT_OF_COMBAT_REGEN_MS,
  REGEN_PCT_PER_SEC,
  TICK_RATE,
  KILL_STREAK_DECAY_MS,
  ALLY_REGEN_RANGE,
  ALLY_REGEN_MULT,
  attackRangeForClass,
  attackCooldownForClass,
  abilityForClass,
  abilityCooldownForClass,
  HEAL_PCT,
  HEALER_HEAL_MULT,
  FROST_NOVA_RADIUS,
  inRiftZone,
  backstabMult,
  situationalDamageMult,
  DODGE_COOLDOWN_MS,
  DODGE_IFRAME_MS,
  FROST_OIL_DURATION_MS,
  PARTY_XP_BONUS,
  PARTY_RANGE,
  BOUNTY_GOLD_BONUS,
  AURORA_XP_BONUS,
  WHITEOUT_CRIT_BONUS,
  BLOCK_COOLDOWN_MS,
  BLOCK_DURATION_MS,
  BLOCK_DMG_MULT,
  RUNE_XP_BONUS,
  comboMultiplier,
  isEliteMob,
  DRAKE_BREATH_SLOW_MS,
  DRAKE_BREATH_SPEED_MULT,
  GLACIER_CRYSTAL_DURATION_MS,
  SANCTUM_BUFF_DURATION_MS,
  SANCTUM_DEF_BONUS,
  BEACON_BUFF_DURATION_MS,
  BEACON_XP_BONUS,
  CAIRN_BUFF_DURATION_MS,
  CAIRN_GOLD_BONUS,
  BANSHEE_WAIL_SLOW_MS,
  BANSHEE_WAIL_SPEED_MULT,
  SHATTER_PULSE_SLOW_MS,
  SHATTER_PULSE_SPEED_MULT,
  ORACLE_VEIL_MS,
  ORACLE_VEIL_DMG_MULT,
  TYRANT_ROAR_MS,
  ANVIL_BUFF_DURATION_MS,
  ANVIL_CRIT_BONUS,
  HARBINGER_VULN_MS,
  HARBINGER_VULN_DMG_MULT,
  CRIT_CHANCE,
  OBELISK_BUFF_DURATION_MS,
  OBELISK_ABILITY_BONUS,
  MONOLITH_BUFF_DURATION_MS,
  MONOLITH_SPEED_BONUS,
  FONT_BUFF_DURATION_MS,
  FONT_HEAL_BONUS,
  BRAZIER_BUFF_DURATION_MS,
  BRAZIER_DMG_BONUS,
  ARCHON_SHACKLE_MS,
  SOVEREIGN_FROST_MS,
  SOVEREIGN_FROST_HEAL_MULT,
  AURORA_DAZZLE_MS,
  AURORA_DAZZLE_DMG_MULT,
  SIGIL_BUFF_DURATION_MS,
  SIGIL_BLOCK_BONUS,
  CROWN_BUFF_DURATION_MS,
  CROWN_REGEN_BONUS,
  PRISM_BUFF_DURATION_MS,
  PRISM_DODGE_BONUS,
  type CharacterClass,
  type MobType,
  type AbilityId,
} from "@realmfall/shared";
import type { WorldPickupDef } from "@realmfall/shared";
import type { Client, Room } from "@colyseus/core";
import type { Player, Mob } from "../schema/WorldState.js";
import { db, characters } from "../db/init.js";
import { eq } from "drizzle-orm";
import { CharacterProgressStore } from "./CharacterProgressStore.js";
import { RegistryCombatState } from "./RegistryCombat.js";

interface SessionRuntime {
  abilityCooldown: number;
  lastKillAt: number;
  lastCombatAt: number;
  dodgeCooldown: number;
  invulnUntil: number;
  oilUntil: number;
  crystalUntil: number;
  drakeBreathUntil: number;
  blockUntil: number;
  blockCooldown: number;
  runeUntil: number;
  sanctumUntil: number;
  beaconUntil: number;
  cairnUntil: number;
  slowUntil: number;
  slowMult: number;
  anvilUntil: number;
  vulnUntil: number;
  obeliskUntil: number;
  monolithUntil: number;
  veilCurseUntil: number;
  fontUntil: number;
  abilityLockUntil: number;
  brazierUntil: number;
  shackleUntil: number;
  sigilUntil: number;
  sovereignFrostUntil: number;
  crownUntil: number;
  regentDazzleUntil: number;
  prismUntil: number;
}

export interface AbilityHit {
  mobId: string;
  damage: number;
  crit: boolean;
  killed: boolean;
  newQuestReady?: string[];
  newAchievements?: string[];
}

export interface AbilityResult {
  abilityId: AbilityId;
  healAmount?: number;
  hits?: AbilityHit[];
}

export class CombatSystem {
  private attackCooldown = new Map<string, number>();
  private runtime = new Map<string, SessionRuntime>();
  private registry = new RegistryCombatState();
  private rewardedKills = new Set<string>();
  private mobContributors = new Map<string, Set<string>>();
  private lastCritHit = new Map<string, boolean>();
  private lastAbilityHit = new Map<string, boolean>();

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
    this.registry.clearSession(sessionId);
  }

  clearMobContributors(mobId: string) {
    this.mobContributors.delete(mobId);
  }

  private getRuntime(sessionId: string): SessionRuntime {
    let rt = this.runtime.get(sessionId);
    if (!rt) {
      rt = { abilityCooldown: 0, lastKillAt: 0, lastCombatAt: 0, dodgeCooldown: 0, invulnUntil: 0, oilUntil: 0, crystalUntil: 0, drakeBreathUntil: 0, blockUntil: 0, blockCooldown: 0, runeUntil: 0, sanctumUntil: 0, beaconUntil: 0, cairnUntil: 0, slowUntil: 0, slowMult: 1, anvilUntil: 0, vulnUntil: 0, obeliskUntil: 0, monolithUntil: 0, veilCurseUntil: 0, fontUntil: 0, abilityLockUntil: 0, brazierUntil: 0, shackleUntil: 0, sigilUntil: 0, sovereignFrostUntil: 0, crownUntil: 0, regentDazzleUntil: 0, prismUntil: 0 };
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

  isInvulnerable(sessionId: string, now: number): boolean {
    return now < this.getRuntime(sessionId).invulnUntil;
  }

  hasOilBuff(sessionId: string, now: number): boolean {
    return now < this.getRuntime(sessionId).oilUntil;
  }

  hasCrystalBuff(sessionId: string, now: number): boolean {
    return now < this.getRuntime(sessionId).crystalUntil;
  }

  applyCrystalBuff(sessionId: string, now: number) {
    this.getRuntime(sessionId).crystalUntil = now + GLACIER_CRYSTAL_DURATION_MS;
  }

  applyDrakeBreath(sessionId: string, now: number) {
    this.applySlow(sessionId, now, DRAKE_BREATH_SLOW_MS, DRAKE_BREATH_SPEED_MULT);
  }

  applyBansheeWail(sessionId: string, now: number) {
    this.applySlow(sessionId, now, BANSHEE_WAIL_SLOW_MS, BANSHEE_WAIL_SPEED_MULT);
  }

  applyShatterPulse(sessionId: string, now: number) {
    this.applySlow(sessionId, now, SHATTER_PULSE_SLOW_MS, SHATTER_PULSE_SPEED_MULT);
  }

  applyOracleVeil(sessionId: string, now: number) {
    this.getRuntime(sessionId).veilCurseUntil = now + ORACLE_VEIL_MS;
  }

  hasOracleVeil(sessionId: string, now: number): boolean {
    return now < this.getRuntime(sessionId).veilCurseUntil;
  }

  playerDamageMult(sessionId: string, now: number): number {
    let mult = 1;
    if (this.hasOracleVeil(sessionId, now)) mult *= ORACLE_VEIL_DMG_MULT;
    if (this.hasRegentDazzle(sessionId, now)) mult *= AURORA_DAZZLE_DMG_MULT;
    if (this.hasBrazierBuff(sessionId, now)) mult *= 1 + BRAZIER_DMG_BONUS;
    mult *= this.registry.debuffMult(sessionId, now, "damageDealt");
    return mult;
  }

  applyTyrantRoar(sessionId: string, now: number) {
    this.getRuntime(sessionId).abilityLockUntil = now + TYRANT_ROAR_MS;
  }

  applyArchonShackle(sessionId: string, now: number) {
    this.getRuntime(sessionId).shackleUntil = now + ARCHON_SHACKLE_MS;
  }

  isShackled(sessionId: string, now: number): boolean {
    return now < this.getRuntime(sessionId).shackleUntil;
  }

  applySovereignFrost(sessionId: string, now: number) {
    this.getRuntime(sessionId).sovereignFrostUntil = now + SOVEREIGN_FROST_MS;
  }

  hasSovereignFrost(sessionId: string, now: number): boolean {
    return now < this.getRuntime(sessionId).sovereignFrostUntil;
  }

  healReceivedMult(sessionId: string, now: number): number {
    let mult = this.hasSovereignFrost(sessionId, now) ? SOVEREIGN_FROST_HEAL_MULT : 1;
    mult *= this.registry.debuffMult(sessionId, now, "healReceived");
    return mult;
  }

  applyRegentDazzle(sessionId: string, now: number) {
    this.getRuntime(sessionId).regentDazzleUntil = now + AURORA_DAZZLE_MS;
  }

  hasRegentDazzle(sessionId: string, now: number): boolean {
    return now < this.getRuntime(sessionId).regentDazzleUntil;
  }

  isAbilityLocked(sessionId: string, now: number): boolean {
    return now < this.getRuntime(sessionId).abilityLockUntil || this.registry.hasAbilityLock(sessionId, now);
  }

  private applySlow(sessionId: string, now: number, durationMs: number, speedMult: number) {
    const rt = this.getRuntime(sessionId);
    const until = now + durationMs;
    if (until > rt.slowUntil) {
      rt.slowUntil = until;
      rt.slowMult = speedMult;
    }
    rt.drakeBreathUntil = Math.max(rt.drakeBreathUntil, until);
  }

  getMoveSpeedMult(sessionId: string, now: number): number {
    const rt = this.getRuntime(sessionId);
    let mult = 1;
    if (now < rt.monolithUntil) mult *= 1 + MONOLITH_SPEED_BONUS;
    if (now < rt.slowUntil) mult *= rt.slowMult || DRAKE_BREATH_SPEED_MULT;
    mult *= this.registry.slowSpeedMult(sessionId, now);
    if (now - rt.lastCombatAt > OUT_OF_COMBAT_REGEN_MS) {
      mult *= 1 + this.registry.getBuffBonus(sessionId, now, "oocSpeed");
    }
    return mult;
  }

  tryDodge(sessionId: string, now: number): boolean {
    const rt = this.getRuntime(sessionId);
    if (now < rt.shackleUntil) return false;
    if (now - rt.dodgeCooldown < DODGE_COOLDOWN_MS) return false;
    rt.dodgeCooldown = now;
    const iframeMs = this.hasPrismBuff(sessionId, now)
      ? Math.floor(DODGE_IFRAME_MS * (1 + PRISM_DODGE_BONUS))
      : DODGE_IFRAME_MS;
    rt.invulnUntil = now + iframeMs;
    return true;
  }

  applyOilBuff(sessionId: string, now: number) {
    this.getRuntime(sessionId).oilUntil = now + FROST_OIL_DURATION_MS;
  }

  applyRuneBuff(sessionId: string, now: number, durationMs: number) {
    this.getRuntime(sessionId).runeUntil = now + durationMs;
  }

  hasRuneBuff(sessionId: string, now: number): boolean {
    return now < this.getRuntime(sessionId).runeUntil;
  }

  applySanctumBuff(sessionId: string, now: number) {
    this.getRuntime(sessionId).sanctumUntil = now + SANCTUM_BUFF_DURATION_MS;
  }

  hasSanctumBuff(sessionId: string, now: number): boolean {
    return now < this.getRuntime(sessionId).sanctumUntil;
  }

  applyBeaconBuff(sessionId: string, now: number) {
    this.getRuntime(sessionId).beaconUntil = now + BEACON_BUFF_DURATION_MS;
  }

  hasBeaconBuff(sessionId: string, now: number): boolean {
    return now < this.getRuntime(sessionId).beaconUntil;
  }

  applyCairnBuff(sessionId: string, now: number) {
    this.getRuntime(sessionId).cairnUntil = now + CAIRN_BUFF_DURATION_MS;
  }

  hasCairnBuff(sessionId: string, now: number): boolean {
    return now < this.getRuntime(sessionId).cairnUntil;
  }

  applyAnvilBuff(sessionId: string, now: number) {
    this.getRuntime(sessionId).anvilUntil = now + ANVIL_BUFF_DURATION_MS;
  }

  hasAnvilBuff(sessionId: string, now: number): boolean {
    return now < this.getRuntime(sessionId).anvilUntil;
  }

  applyHarbingerVuln(sessionId: string, now: number) {
    this.getRuntime(sessionId).vulnUntil = now + HARBINGER_VULN_MS;
  }

  hasHarbingerVuln(sessionId: string, now: number): boolean {
    return now < this.getRuntime(sessionId).vulnUntil;
  }

  applyObeliskBuff(sessionId: string, now: number) {
    this.getRuntime(sessionId).obeliskUntil = now + OBELISK_BUFF_DURATION_MS;
  }

  hasObeliskBuff(sessionId: string, now: number): boolean {
    return now < this.getRuntime(sessionId).obeliskUntil;
  }

  abilityDamageMult(sessionId: string, now: number): number {
    let mult = this.hasObeliskBuff(sessionId, now) ? 1 + OBELISK_ABILITY_BONUS : 1;
    mult *= this.registry.debuffMult(sessionId, now, "abilityDamage");
    return mult;
  }

  applyMonolithBuff(sessionId: string, now: number) {
    this.getRuntime(sessionId).monolithUntil = now + MONOLITH_BUFF_DURATION_MS;
  }

  hasMonolithBuff(sessionId: string, now: number): boolean {
    return now < this.getRuntime(sessionId).monolithUntil;
  }

  applyFontBuff(sessionId: string, now: number) {
    this.getRuntime(sessionId).fontUntil = now + FONT_BUFF_DURATION_MS;
  }

  hasFontBuff(sessionId: string, now: number): boolean {
    return now < this.getRuntime(sessionId).fontUntil;
  }

  healMult(sessionId: string, now: number): number {
    let mult = 1;
    if (this.hasFontBuff(sessionId, now)) mult *= 1 + FONT_HEAL_BONUS;
    mult *= this.healReceivedMult(sessionId, now);
    return mult;
  }

  applyBrazierBuff(sessionId: string, now: number) {
    this.getRuntime(sessionId).brazierUntil = now + BRAZIER_BUFF_DURATION_MS;
  }

  hasBrazierBuff(sessionId: string, now: number): boolean {
    return now < this.getRuntime(sessionId).brazierUntil;
  }

  applySigilBuff(sessionId: string, now: number) {
    this.getRuntime(sessionId).sigilUntil = now + SIGIL_BUFF_DURATION_MS;
  }

  hasSigilBuff(sessionId: string, now: number): boolean {
    return now < this.getRuntime(sessionId).sigilUntil;
  }

  applyCrownBuff(sessionId: string, now: number) {
    this.getRuntime(sessionId).crownUntil = now + CROWN_BUFF_DURATION_MS;
  }

  hasCrownBuff(sessionId: string, now: number): boolean {
    return now < this.getRuntime(sessionId).crownUntil;
  }

  applyPrismBuff(sessionId: string, now: number) {
    this.getRuntime(sessionId).prismUntil = now + PRISM_BUFF_DURATION_MS;
  }

  applyRegistryPickupBuff(sessionId: string, pickup: WorldPickupDef, now: number) {
    this.registry.applyPickupBuff(sessionId, pickup, now);
  }

  applyRegistryMobDebuff(sessionId: string, mobType: string, now: number): string | undefined {
    return this.registry.applyMobDebuff(sessionId, mobType, now);
  }

  activeRegistryDebuffId(sessionId: string, now: number): string | undefined {
    return this.registry.activeDebuffId(sessionId, now);
  }

  registryBuffUntil(sessionId: string, bonusKey: string): number {
    return this.registry.getBuffUntil(sessionId, bonusKey);
  }

  hasPrismBuff(sessionId: string, now: number): boolean {
    return now < this.getRuntime(sessionId).prismUntil;
  }

  rollCritForSession(sessionId: string, classId: string, now: number, whiteoutActive = false): boolean {
    const bonus = classId === "rogue" ? 0.1 : classId === "ranger" ? 0.05 : 0;
    const anvilBonus = this.hasAnvilBuff(sessionId, now) ? ANVIL_CRIT_BONUS : 0;
    const whiteoutBonus = whiteoutActive ? WHITEOUT_CRIT_BONUS : 0;
    return Math.random() < CRIT_CHANCE + bonus + anvilBonus + whiteoutBonus;
  }

  tryBlock(sessionId: string, now: number): boolean {
    const rt = this.getRuntime(sessionId);
    if (now < rt.shackleUntil) return false;
    if (now - rt.blockCooldown < BLOCK_COOLDOWN_MS) return false;
    rt.blockCooldown = now;
    const blockMs = Math.floor(BLOCK_DURATION_MS * (1 + this.registry.getBuffBonus(sessionId, now, "blockDuration")));
    rt.blockUntil = now + blockMs;
    return true;
  }

  isBlocking(sessionId: string, now: number): boolean {
    return now < this.getRuntime(sessionId).blockUntil;
  }

  resetCombo(player: Player) {
    player.hitCombo = 0;
  }

  bumpCombo(player: Player, sessionId: string): number {
    player.hitCombo += 1;
    return player.hitCombo;
  }

  tryAttack(
    player: Player,
    mob: Mob,
    sessionId: string,
    now: number,
    whiteoutActive = false,
  ): { damage: number; killed: boolean; crit: boolean; combo: number; newQuestReady: string[]; newAchievements: string[] } | null {
    if (player.hp <= 0) return null;
    const last = this.attackCooldown.get(sessionId) || 0;
    const cd = Math.floor(attackCooldownForClass(player.characterClass) / (1 + this.registry.getBuffBonus(sessionId, now, "attackSpeed")));
    if (now - last < cd) return null;
    if (mob.hp <= 0) return null;

    const dist = Math.hypot(mob.x - player.x, mob.z - player.z);
    if (dist > attackRangeForClass(player.characterClass)) return null;

    const cls = CLASSES[player.characterClass as CharacterClass] ?? CLASSES.warrior;
    const stats = scaledStats(cls, player.level);
    const mobDef = MOB_TYPES[mob.mobType as MobType]?.def ?? 0;
    const isCrit = this.rollCritForSession(sessionId, player.characterClass, now, whiteoutActive);
    const hpRatio = player.maxHp > 0 ? player.hp / player.maxHp : 1;
    const oil = this.hasOilBuff(sessionId, now);
    const crystal = this.hasCrystalBuff(sessionId, now);
    const combo = this.bumpCombo(player, sessionId);
    const situMult = situationalDamageMult(
      player.characterClass,
      mob.mobType,
      inRiftZone(player.x, player.z),
      hpRatio,
      oil,
      crystal,
    ) * backstabMult(player.x, player.z, mob.x, mob.z, mob.rotation) * comboMultiplier(combo) * (1 + this.registry.getBuffBonus(sessionId, now, "comboBonus")) * this.playerDamageMult(sessionId, now);
    let damage = calcPlayerDamage(stats.atk, player.level, mobDef, isCrit, player.characterClass, situMult);
    if (isCrit) {
      const critBonus = this.registry.getBuffBonus(sessionId, now, "critDamage");
      if (critBonus) damage = Math.floor(damage * (1 + critBonus));
    }

    mob.hp = Math.max(0, mob.hp - damage);
    this.attackCooldown.set(sessionId, now);
    this.markInCombat(sessionId, now);
    player.animation = "attack";
    setTimeout(() => {
      if (player.animation === "attack") player.animation = "idle";
    }, 380);

    if (!this.mobContributors.has(mob.id)) this.mobContributors.set(mob.id, new Set());
    this.mobContributors.get(mob.id)!.add(sessionId);

    let newQuestReady: string[] = [];
    let newAchievements: string[] = [];
    if (this.progressStore) {
      const isBoss = mob.mobType === "frostbound_behemoth";
      const tracked = this.progressStore.trackDamage(sessionId, damage, isBoss, player);
      newQuestReady = tracked.ready;
      newAchievements = tracked.achievements;
      const comboTracked = this.progressStore.trackCombo(sessionId, combo, player);
      newQuestReady.push(...comboTracked.ready);
      newAchievements.push(...comboTracked.achievements);
    }

    const killed = mob.hp <= 0;
    if (killed) {
      this.rewardedKills.add(mob.id);
      if (isCrit) this.lastCritHit.set(mob.id, true);
    }

    return { damage, killed, crit: isCrit, combo, newQuestReady, newAchievements };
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
    fromAbility = false,
  ): { mobId: string; damage: number; crit: boolean; killed: boolean; newQuestReady: string[]; newAchievements: string[] } {
    mob.hp = Math.max(0, mob.hp - damage);
    if (!this.mobContributors.has(mob.id)) this.mobContributors.set(mob.id, new Set());
    this.mobContributors.get(mob.id)!.add(sessionId);
    if (fromAbility) this.lastAbilityHit.set(mob.id, true);
    let newQuestReady: string[] = [];
    let newAchievements: string[] = [];
    if (this.progressStore) {
      const isBoss = mob.mobType === "frostbound_behemoth";
      const tracked = this.progressStore.trackDamage(sessionId, damage, isBoss, player);
      newQuestReady = tracked.ready;
      newAchievements = tracked.achievements;
    }
    const killed = mob.hp <= 0;
    if (killed) {
      this.rewardedKills.add(mob.id);
      if (crit) this.lastCritHit.set(mob.id, true);
    }
    return { mobId: mob.id, damage, crit, killed, newQuestReady, newAchievements };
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
    if (now < rt.abilityLockUntil || this.registry.hasAbilityLock(sessionId, now)) return null;
    if (now - rt.abilityCooldown < ability.cooldownMs) return null;

    this.markInCombat(sessionId, now);
    const cls = CLASSES[player.characterClass as CharacterClass] ?? CLASSES.warrior;
    const stats = scaledStats(cls, player.level);

    if (ability.id === "renew") {
      if (player.hp >= player.maxHp) return null;
      const healMult = (player.characterClass === "healer" ? HEALER_HEAL_MULT : 1)
        * this.healMult(sessionId, now)
        * (1 + this.registry.getBuffBonus(sessionId, now, "abilityHeal"));
      const amount = Math.floor(player.maxHp * HEAL_PCT * healMult);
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
        const damage = Math.max(1, Math.floor(base * 0.75 * this.abilityDamageMult(sessionId, now) * this.playerDamageMult(sessionId, now)));
        hits.push(this.applyMobDamage(player, mob, sessionId, damage, false, true));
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
      const damage = Math.max(1, Math.floor(base * 2.2 * this.abilityDamageMult(sessionId, now) * this.playerDamageMult(sessionId, now)));
      return { abilityId: "shield_bash", hits: [this.applyMobDamage(player, mob, sessionId, damage, false, true)] };
    }

    if (ability.id === "shadow_strike") {
      if (dist > ATTACK_RANGE) return null;
      rt.abilityCooldown = now;
      player.animation = "attack";
      setTimeout(() => {
        if (player.animation === "attack") player.animation = "idle";
      }, 420);
      const damage = calcPlayerDamage(stats.atk, player.level, mobDef, true, player.characterClass);
      const boosted = Math.max(1, Math.floor(damage * 1.25 * this.abilityDamageMult(sessionId, now) * this.playerDamageMult(sessionId, now)));
      return { abilityId: "shadow_strike", hits: [this.applyMobDamage(player, mob, sessionId, boosted, true, true)] };
    }

    if (ability.id === "power_shot") {
      if (dist > attackRangeForClass(player.characterClass)) return null;
      rt.abilityCooldown = now;
      player.animation = "attack";
      setTimeout(() => {
        if (player.animation === "attack") player.animation = "idle";
      }, 420);
      const isCrit = this.rollCritForSession(sessionId, player.characterClass, now);
      const base = calcPlayerDamage(stats.atk, player.level, mobDef, isCrit, player.characterClass);
      const wraithBonus = mob.mobType === "ice_wraith" ? 1.25 : 1;
      const drakeBonus = mob.mobType === "frost_drake" && player.characterClass === "ranger" ? 1.2 : 1;
      const damage = Math.max(1, Math.floor(base * 2 * wraithBonus * drakeBonus * this.abilityDamageMult(sessionId, now) * this.playerDamageMult(sessionId, now)));
      return { abilityId: "power_shot", hits: [this.applyMobDamage(player, mob, sessionId, damage, isCrit, true)] };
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

  markInCombat(sessionId: string, now: number) {
    this.getRuntime(sessionId).lastCombatAt = now;
  }

  /** Heal a slice of max HP when out of combat for REGEN_MS. Returns amount healed. */
  tryOutOfCombatRegen(
    player: Player,
    sessionId: string,
    now: number,
    allies: { sessionId: string; p: Player }[] = [],
  ): number {
    if (player.hp <= 0 || player.hp >= player.maxHp) return 0;
    const rt = this.getRuntime(sessionId);
    if (now - rt.lastCombatAt < OUT_OF_COMBAT_REGEN_MS) return 0;
    let allyMult = 1;
    for (const { sessionId: sid, p } of allies) {
      if (sid === sessionId || p.hp <= 0) continue;
      if (Math.hypot(p.x - player.x, p.z - player.z) <= ALLY_REGEN_RANGE) {
        allyMult = ALLY_REGEN_MULT;
        break;
      }
    }
    const crownMult = this.hasCrownBuff(sessionId, now) ? 1 + CROWN_REGEN_BONUS : 1;
    const receivedMult = this.healReceivedMult(sessionId, now);
    const heal = Math.max(1, Math.floor((player.maxHp * REGEN_PCT_PER_SEC * allyMult * crownMult * receivedMult) / TICK_RATE));
    player.hp = Math.min(player.maxHp, player.hp + heal);
    return heal;
  }

  /** Scale passive/world heals by sovereign frost debuff. */
  scaleIncomingHeal(sessionId: string, amount: number, now: number): number {
    return Math.max(1, Math.floor(amount * this.healReceivedMult(sessionId, now)));
  }

  async onMobKilled(
    killerPlayer: Player,
    mob: Mob,
    killerSessionId: string,
    room: Room,
    killerClient: Client,
    now: number,
    opts: { escortedCaptain?: boolean } = {},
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
      const partyMult = this.partyXpMult(player, sessionId, room);
      let eventXpMult = 1;
      if ((room.state as { auroraActive?: boolean }).auroraActive) eventXpMult += AURORA_XP_BONUS;
      if (this.hasRuneBuff(sessionId, now)) eventXpMult += RUNE_XP_BONUS;
      if (this.hasBeaconBuff(sessionId, now)) eventXpMult += BEACON_XP_BONUS;
      eventXpMult += this.registry.getBuffBonus(sessionId, now, "xpBonus");
      const xpGain = Math.max(1, Math.round(xpReward(mobDef?.level ?? mob.level, player.level, mult) * share * partyMult * eventXpMult));
      const bountyBonus = killerSessionId === sessionId
        ? this.bountyGoldBonus(mob.mobType, (room.state as { bountyMob?: string }).bountyMob ?? "")
        : 0;
      let goldGain = Math.max(1, Math.round(goldDrop(mob.mobType as MobType) * share) + bountyBonus);
      if (this.hasCairnBuff(sessionId, now)) goldGain = Math.max(1, Math.round(goldGain * (1 + CAIRN_GOLD_BONUS)));
      const registryGold = this.registry.getBuffBonus(sessionId, now, "goldBonus");
      if (registryGold) goldGain = Math.max(1, Math.round(goldGain * (1 + registryGold)));

      player.xp += xpGain;
      player.gold += goldGain;

      const prevLevel = player.level;
      player.level = levelFromXp(player.xp);
      if (player.level > prevLevel) {
        this.applyPlayerStats(player);
        player.hp = player.maxHp;
      }

      const abilityKill = this.lastAbilityHit.get(mob.id) ?? false;
      const critKill = this.lastCritHit.get(mob.id) ?? false;
      const hadParty = this.partyXpMult(player, sessionId, room) > 1;

      let inventoryFull = false;
      let newAchievements: string[] = [];
      let newQuestReady: string[] = [];
      const giveLoot = sessionId === killerSessionId && loot;
      if (this.progressStore) {
        const result = await this.progressStore.onKill(
          sessionId, player, mob.mobType, giveLoot ? loot : null, xpGain, goldGain, isBoss, mob.x, mob.z,
          {
            escortedCaptain: opts.escortedCaptain,
            abilityKill,
            critKill,
            hadParty,
            bountyMob: (room.state as { bountyMob?: MobType }).bountyMob as MobType,
          },
        );
        inventoryFull = result.inventoryFull;
        newAchievements = result.newAchievements;
        newQuestReady = result.newQuestReady;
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
        critKill,
      });
      if (sessionId === killerSessionId) {
        this.lastCritHit.delete(mob.id);
        this.lastAbilityHit.delete(mob.id);
      }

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
        if (loot.rarity === "epic") {
          room.broadcast("chat", {
            from: "System",
            text: `${player.name} looted epic ${loot.name}!`,
          });
        }
      }

      if (newAchievements.length) {
        client.send("achievement", { ids: newAchievements });
      }

      for (const title of newQuestReady) {
        client.send("questReady", { title });
      }

      if (this.progressStore) {
        const snap = this.progressStore.getQuestSnapshot(sessionId);
        if (snap) client.send("quests", snap);
        const prog = this.progressStore.get(sessionId);
        if (prog) client.send("inventory", { slots: prog.inventory });
      }
    }

    if (isBoss) {
      room.broadcast("announce", {
        text: `The Frostbound Behemoth falls! ${killerPlayer.name} struck the final blow.`,
      });
      room.broadcast("chat", {
        from: "System",
        text: `${killerPlayer.name} helped slay the Frostbound Behemoth — the vale exhales. Next spawn in ~2 hours.`,
      });
    } else if (mob.mobType === "frost_drake") {
      room.broadcast("announce", {
        text: `Frost Drake slain! ${killerPlayer.name} claims the hunt.`,
      });
      room.broadcast("chat", {
        from: "System",
        text: `${killerPlayer.name} felled a Frost Drake — Glacier Pass grows quieter.`,
      });
    } else if (mob.mobType === "ice_warden") {
      room.broadcast("announce", {
        text: `Ice Warden falls! ${killerPlayer.name} breaks the guard.`,
      });
      room.broadcast("chat", {
        from: "System",
        text: `${killerPlayer.name} shattered an Ice Warden — the glacier pass weakens.`,
      });
    } else if (mob.mobType === "frost_revenant") {
      room.broadcast("announce", {
        text: `Frost Revenant banished! ${killerPlayer.name} ends the haunt.`,
      });
      room.broadcast("chat", {
        from: "System",
        text: `${killerPlayer.name} laid a Frost Revenant to rest — Glacier Pass exhales.`,
      });
    } else if (mob.mobType === "glacier_specter") {
      room.broadcast("announce", {
        text: `Glacier Specter dispelled! ${killerPlayer.name} anchors the rift.`,
      });
      room.broadcast("chat", {
        from: "System",
        text: `${killerPlayer.name} shattered a Glacier Specter — the deep rift stills.`,
      });
    } else if (isEliteMob(mob.mobType)) {
      room.broadcast("chat", {
        from: "System",
        text: `${killerPlayer.name} slayed ${mob.name}!`,
      });
    }
    this.lastCritHit.delete(mob.id);
    this.lastAbilityHit.delete(mob.id);
  }

  calcMobToPlayerDamage(mob: Mob, player: Player, sessionId?: string, now = Date.now()): number {
    const cls = CLASSES[player.characterClass as CharacterClass] ?? CLASSES.warrior;
    const stats = scaledStats(cls, player.level);
    const mobAtk = MOB_TYPES[mob.mobType as MobType]?.atk ?? mob.level * 2;
    const hpRatio = player.maxHp > 0 ? player.hp / player.maxHp : 1;
    let dmg = calcMobDamage(mobAtk, stats.def, player.characterClass, hpRatio);
    if (sessionId && this.isBlocking(sessionId, now)) {
      let blockMult = BLOCK_DMG_MULT;
      if (this.hasSigilBuff(sessionId, now)) blockMult *= 1 - SIGIL_BLOCK_BONUS;
      dmg = Math.max(1, Math.floor(dmg * blockMult));
    }
    if (sessionId && this.hasSanctumBuff(sessionId, now)) {
      dmg = Math.max(1, Math.floor(dmg * (1 - SANCTUM_DEF_BONUS)));
    }
    if (sessionId && this.hasHarbingerVuln(sessionId, now)) {
      dmg = Math.max(1, Math.floor(dmg * HARBINGER_VULN_DMG_MULT));
    }
    if (sessionId) {
      dmg = Math.max(1, Math.floor(dmg * this.registry.debuffMult(sessionId, now, "damageTaken")));
      const dr = this.registry.getBuffBonus(sessionId, now, "damageReduction");
      if (dr) dmg = Math.max(1, Math.floor(dmg * (1 - dr)));
    }
    return dmg;
  }

  partyXpMult(player: Player, sessionId: string, room: Room): number {
    let others = 0;
    room.state.players.forEach((p: Player, sid: string) => {
      if (sid === sessionId || p.hp <= 0) return;
      if (Math.hypot(p.x - player.x, p.z - player.z) <= PARTY_RANGE) others += 1;
    });
    return others > 0 ? 1 + PARTY_XP_BONUS : 1;
  }

  bountyGoldBonus(mobType: string, bountyMob: string): number {
    return mobType === bountyMob ? BOUNTY_GOLD_BONUS : 0;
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
