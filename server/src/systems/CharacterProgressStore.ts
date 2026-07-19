import {
  addToInventory,
  parseInventory,
  serializeInventory,
  parseAchievements,
  parseMobKills,
  serializeMobKills,
  ACHIEVEMENTS,
  WOLF_SLAYER_KILLS,
  SOLDIER_SLAYER_KILLS,
  ALPHA_HUNTER_KILLS,
  CAPTAIN_HUNTER_KILLS,
  RIFT_DWELLER_SEC,
  BOSS_BATTER_DAMAGE,
  WRAITH_SLAYER_KILLS,
  SENTINEL_BREAKER_KILLS,
  ABILITY_ASSASSIN_KILLS,
  SHARD_GATHERER_COUNT,
  BLIZZARD_VETERAN_COUNT,
  CHAIN_BREAKER_KILLS,
  DAMAGE_DEALER_TOTAL,
  CAMPFIRE_REST_SEC,
  WISP_SLAYER_KILLS,
  BEAR_HUNTER_KILLS,
  CRIT_MASTER_KILLS,
  HEAL_GRACE_CASTS,
  NIGHT_OWL_COUNT,
  BOUNTY_HUNTER_COUNT,
  DODGE_ARTIST_COUNT,
  OILED_BLADE_COUNT,
  ELITE_SLAYER_KILLS,
  MARATHON_SESSION_MS,
  STALKER_SLAYER_KILLS,
  SHAMAN_SLAYER_KILLS,
  GOLEM_BREAKER_KILLS,
  RAPTOR_HUNTER_KILLS,
  AURORA_CHASER_COUNT,
  WHITEOUT_VETERAN_COUNT,
  IRON_GUARDIAN_BLOCKS,
  KILL_250_TOTAL,
  RUNE_COLLECTOR_COUNT,
  BANNER_RAISER_COUNT,
  DAMAGE_TITAN_TOTAL,
  VALE_LEGEND_ACHIEVEMENTS,
  COMBO_MASTER_HITS,
  COMBO_LEGEND_HITS,
  DRAKE_SLAYER_KILLS,
  EMBER_KEEPER_COUNT,
  CRYSTAL_COLLECTOR_COUNT,
  WARDEN_SLAYER_KILLS,
  FROZEN_DEVOTION_COUNT,
  COMBO_ASCENDANT_HITS,
  COMBO_GODLIKE_HITS,
  COMBO_TRANSCENDENT_HITS,
  REVENANT_SLAYER_KILLS,
  TOWER_KEEPER_COUNT,
  SPECTER_SLAYER_KILLS,
  BEACON_KEEPER_COUNT,
  BANSHEE_SLAYER_KILLS,
  CAIRN_KEEPER_COUNT,
  COMBO_CELESTIAL_HITS,
  HARBINGER_SLAYER_KILLS,
  ANVIL_SMITH_COUNT,
  COMBO_DIVINE_HITS,
  VOID_SLAYER_KILLS,
  OBELISK_KEEPER_COUNT,
  COMBO_ETERNAL_HITS,
  COLOSSUS_SLAYER_KILLS,
  MONOLITH_KEEPER_COUNT,
  COMBO_IMMORTAL_HITS,
  ORACLE_SLAYER_KILLS,
  FONT_KEEPER_COUNT,
  COMBO_ZENITH_HITS,
  TYRANT_SLAYER_KILLS,
  BRAZIER_KEEPER_COUNT,
  COMBO_SUPREME_HITS,
  ARCHON_SLAYER_KILLS,
  SIGIL_KEEPER_COUNT,
  COMBO_PARAGON_HITS,
  SOVEREIGN_SLAYER_KILLS,
  CROWN_KEEPER_COUNT,
  COMBO_EXALTED_HITS,
  REGENT_SLAYER_KILLS,
  PRISM_KEEPER_COUNT,
  COMBO_RADIANT_HITS,
  COMBO_LUMINOUS_HITS,
  COMBO_RESPLENDENT_HITS,
  COMBO_MAJESTIC_HITS,
  COMBO_IMPERIAL_HITS,
  COMBO_CATACLYSMIC_HITS,
  COMBO_MYTHIC_HITS,
  COMBO_ULTIMATE_HITS,
  COMBO_APOCALYPTIC_HITS,
  COMBO_SINGULAR_HITS,
  ELITE_BATCHES,
  REGISTRY_ELITE_SLAYER_KILLS,
  REGISTRY_KEEPER_COUNT,
  ASCENDANT_SLAYER_KILLS,
  CRYSTALWARDEN_SLAYER_KILLS,
  EXARCH_SLAYER_KILLS,
  PRIMARCH_SLAYER_KILLS,
  AVATAR_SLAYER_KILLS,
  PARAGON_SLAYER_KILLS,
  FROSTLORD_SLAYER_KILLS,
  TITAN_SLAYER_KILLS,
  SHARD_MONOLITH_KEEPER_COUNT,
  NEMESIS_SLAYER_KILLS,
  NEMESIS_SHRINE_KEEPER_COUNT,
  ANCHOR_KEEPER_COUNT,
  NEXUS_KEEPER_COUNT,
  RELIQUARY_KEEPER_COUNT,
  THRONE_KEEPER_COUNT,
  RIME_ORACLE_KEEPER_COUNT,
  AURORA_SANCTUM_KEEPER_COUNT,
  ETERNAL_FLAME_KEEPER_COUNT,
  dailyBountyMob,
  isEliteMob,
  inDeepRiftZone,
  type MobType,
  parsePlayerMeta,
  emptyPlayerMeta,
  type PlayerMeta,
  DAILY_QUESTS,
  STARTER_QUESTS,
  STORY_FINALE_BONUS,
  parseQuestProgress,
  emptyQuestProgress,
  todayDateStr,
  parseStarterProgress,
  starterComplete,
  questComplete,
  inFrostmereZone,
  inRiftZone,
  inOutskirtsZone,
  inGlacierPass,
  inFrozenLake,
  nearWatchtower,
  sellInventorySlot,
  sellAllCommonUncommon,
  levelFromXp,
  scaledStats,
  CLASSES,
  type Inventory,
  type QuestProgress,
  type StarterProgress,
  type CharacterClass,
} from "@realmfall/shared";
import { eq } from "drizzle-orm";
import { BP_XP_PER_KILL } from "@realmfall/shared";
import type { LootItem } from "@realmfall/shared";
import type { Player } from "../schema/WorldState.js";
import { db, characters, users } from "../db/init.js";
import { QuestSystem } from "./QuestSystem.js";

export interface SessionStats {
  xpEarned: number;
  goldEarned: number;
  kills: number;
  damageDealt: number;
  questsTurnedIn: number;
  startAt: number;
}

function parseStoredQuests(raw: string | null | undefined): { daily: QuestProgress; starter: StarterProgress; meta: PlayerMeta } {
  const today = todayDateStr();
  if (!raw) return { daily: emptyQuestProgress(today), starter: parseStarterProgress(null), meta: emptyPlayerMeta() };
  try {
    const parsed = JSON.parse(raw) as { daily?: QuestProgress; starter?: StarterProgress; meta?: unknown; date?: string };
    if (parsed.daily) {
      const daily = parsed.daily.date === today ? parsed.daily : emptyQuestProgress(today);
      return {
        daily,
        starter: parseStarterProgress(JSON.stringify(parsed.starter ?? {})),
        meta: parsePlayerMeta(parsed.meta),
      };
    }
    return { daily: parseQuestProgress(raw), starter: parseStarterProgress(null), meta: emptyPlayerMeta() };
  } catch {
    return { daily: emptyQuestProgress(today), starter: parseStarterProgress(null), meta: emptyPlayerMeta() };
  }
}

export class CharacterProgressStore {
  private data = new Map<string, {
    characterId: string;
    userId: string;
    inventory: Inventory;
    questProgress: QuestProgress;
    starterProgress: StarterProgress;
    achievements: string[];
    totalKills: number;
    mobKills: Record<string, number>;
    meta: PlayerMeta;
    session: SessionStats;
  }>();
  private questSystem = new QuestSystem();

  load(sessionId: string, characterId: string, userId: string, row: {
    inventory: string;
    questProgress: string;
    achievements: string;
    totalKills: number;
    mobKills: string;
  }) {
    const { daily, starter, meta } = parseStoredQuests(row.questProgress);
    this.data.set(sessionId, {
      characterId,
      userId,
      inventory: parseInventory(row.inventory),
      questProgress: daily,
      starterProgress: starter,
      achievements: parseAchievements(row.achievements),
      totalKills: row.totalKills,
      mobKills: parseMobKills(row.mobKills),
      meta,
      session: { xpEarned: 0, goldEarned: 0, kills: 0, damageDealt: 0, questsTurnedIn: 0, startAt: Date.now() },
    });
  }

  private readyQuestTitles(sessionId: string): string[] {
    const d = this.data.get(sessionId);
    if (!d) return [];
    const titles: string[] = [];
    for (const q of DAILY_QUESTS) {
      if (!d.questProgress.claimed.includes(q.id) && questComplete(d.questProgress, q)) {
        titles.push(q.title);
      }
    }
    for (const q of STARTER_QUESTS) {
      if (!d.starterProgress.claimed.includes(q.id) && starterComplete(d.starterProgress, q)) {
        titles.push(q.title);
      }
    }
    return titles;
  }

  popNewlyReadyQuests(sessionId: string, before: string[]): string[] {
    const after = this.readyQuestTitles(sessionId);
    const seen = new Set(before);
    return after.filter((t) => !seen.has(t));
  }

  clear(sessionId: string) {
    return this.data.get(sessionId)?.session;
  }

  remove(sessionId: string) {
    this.data.delete(sessionId);
  }

  get(sessionId: string) {
    return this.data.get(sessionId);
  }

  trackDamage(sessionId: string, amount: number, isBoss = false, player?: Player): { ready: string[]; achievements: string[] } {
    const d = this.data.get(sessionId);
    if (!d) return { ready: [], achievements: [] };
    const before = this.readyQuestTitles(sessionId);
    this.questSystem.trackDamage(d.questProgress, amount, isBoss);
    if (isBoss && amount > 0) d.meta.bossDamageTotal += amount;
    if (amount > 0) {
      d.meta.damageDealtTotal += amount;
      d.session.damageDealt += amount;
    }
    const ready = this.popNewlyReadyQuests(sessionId, before);
    const achievements = isBoss && player ? this.grantMetaAchievements(sessionId, player) : [];
    return { ready, achievements };
  }

  trackHealCast(sessionId: string): string[] {
    const d = this.data.get(sessionId);
    if (!d) return [];
    d.meta.healCasts += 1;
    const before = this.readyQuestTitles(sessionId);
    this.questSystem.trackHeal(d.questProgress);
    const ready = this.popNewlyReadyQuests(sessionId, before);
    return ready;
  }

  trackDodge(sessionId: string, player: Player): { ready: string[]; achievements: string[] } {
    const d = this.data.get(sessionId);
    if (!d) return { ready: [], achievements: [] };
    d.meta.dodgeCount += 1;
    const before = this.readyQuestTitles(sessionId);
    this.questSystem.trackDodge(d.questProgress);
    return {
      ready: this.popNewlyReadyQuests(sessionId, before),
      achievements: this.grantMetaAchievements(sessionId, player),
    };
  }

  trackOilApply(sessionId: string, player: Player): { ready: string[]; achievements: string[] } {
    const d = this.data.get(sessionId);
    if (!d) return { ready: [], achievements: [] };
    d.meta.oilUses += 1;
    const before = this.readyQuestTitles(sessionId);
    this.questSystem.trackCollect(d.questProgress, "collect_oil");
    return {
      ready: this.popNewlyReadyQuests(sessionId, before),
      achievements: this.grantMetaAchievements(sessionId, player),
    };
  }

  trackNightfallEnd(sessionId: string, player: Player): string[] {
    const d = this.data.get(sessionId);
    if (!d) return [];
    d.meta.nightfallSurvived += 1;
    return this.grantMetaAchievements(sessionId, player);
  }

  trackAuroraEnd(sessionId: string, player: Player): string[] {
    const d = this.data.get(sessionId);
    if (!d) return [];
    d.meta.aurorasSurvived += 1;
    return this.grantMetaAchievements(sessionId, player);
  }

  trackWhiteoutEnd(sessionId: string, player: Player): string[] {
    const d = this.data.get(sessionId);
    if (!d) return [];
    d.meta.whiteoutsSurvived += 1;
    return this.grantMetaAchievements(sessionId, player);
  }

  trackCombo(sessionId: string, combo: number, player: Player): { ready: string[]; achievements: string[] } {
    const d = this.data.get(sessionId);
    if (!d) return { ready: [], achievements: [] };
    d.meta.maxCombo = Math.max(d.meta.maxCombo, combo);
    const before = this.readyQuestTitles(sessionId);
    this.questSystem.trackCombo(d.questProgress, combo);
    return {
      ready: this.popNewlyReadyQuests(sessionId, before),
      achievements: this.grantMetaAchievements(sessionId, player),
    };
  }

  trackBlock(sessionId: string, player: Player): { ready: string[]; achievements: string[] } {
    const d = this.data.get(sessionId);
    if (!d) return { ready: [], achievements: [] };
    d.meta.blocksPerformed += 1;
    const before = this.readyQuestTitles(sessionId);
    this.questSystem.trackBlock(d.questProgress);
    return {
      ready: this.popNewlyReadyQuests(sessionId, before),
      achievements: this.grantMetaAchievements(sessionId, player),
    };
  }

  trackRuneCollect(sessionId: string, player: Player): { ready: string[]; achievements: string[] } {
    const d = this.data.get(sessionId);
    if (!d) return { ready: [], achievements: [] };
    d.meta.runesCollected += 1;
    const before = this.readyQuestTitles(sessionId);
    this.questSystem.trackCollect(d.questProgress, "collect_rune");
    return {
      ready: this.popNewlyReadyQuests(sessionId, before),
      achievements: this.grantMetaAchievements(sessionId, player),
    };
  }

  trackBannerRaise(sessionId: string, player: Player): { ready: string[]; achievements: string[] } {
    const d = this.data.get(sessionId);
    if (!d) return { ready: [], achievements: [] };
    d.meta.bannersRaised += 1;
    const before = this.readyQuestTitles(sessionId);
    this.questSystem.trackCollect(d.questProgress, "raise_banner");
    return {
      ready: this.popNewlyReadyQuests(sessionId, before),
      achievements: this.grantMetaAchievements(sessionId, player),
    };
  }

  trackEmberCollect(sessionId: string, player: Player): { ready: string[]; achievements: string[] } {
    const d = this.data.get(sessionId);
    if (!d) return { ready: [], achievements: [] };
    d.meta.embersCollected += 1;
    const before = this.readyQuestTitles(sessionId);
    this.questSystem.trackCollect(d.questProgress, "collect_ember");
    return {
      ready: this.popNewlyReadyQuests(sessionId, before),
      achievements: this.grantMetaAchievements(sessionId, player),
    };
  }

  trackCrystalCollect(sessionId: string, player: Player): { ready: string[]; achievements: string[] } {
    const d = this.data.get(sessionId);
    if (!d) return { ready: [], achievements: [] };
    d.meta.crystalsCollected += 1;
    const before = this.readyQuestTitles(sessionId);
    this.questSystem.trackCollect(d.questProgress, "collect_crystal");
    return {
      ready: this.popNewlyReadyQuests(sessionId, before),
      achievements: this.grantMetaAchievements(sessionId, player),
    };
  }

  trackShrineVisit(sessionId: string, player: Player): { ready: string[]; achievements: string[] } {
    const d = this.data.get(sessionId);
    if (!d) return { ready: [], achievements: [] };
    d.meta.shrinesVisited += 1;
    const before = this.readyQuestTitles(sessionId);
    this.questSystem.trackCollect(d.questProgress, "visit_shrine");
    return {
      ready: this.popNewlyReadyQuests(sessionId, before),
      achievements: this.grantMetaAchievements(sessionId, player),
    };
  }

  trackSanctumVisit(sessionId: string, player: Player): { ready: string[]; achievements: string[] } {
    const d = this.data.get(sessionId);
    if (!d) return { ready: [], achievements: [] };
    d.meta.sanctumVisits += 1;
    const before = this.readyQuestTitles(sessionId);
    this.questSystem.trackCollect(d.questProgress, "visit_sanctum");
    return {
      ready: this.popNewlyReadyQuests(sessionId, before),
      achievements: this.grantMetaAchievements(sessionId, player),
    };
  }

  trackBeaconLight(sessionId: string, player: Player): { ready: string[]; achievements: string[] } {
    const d = this.data.get(sessionId);
    if (!d) return { ready: [], achievements: [] };
    d.meta.beaconLights += 1;
    const before = this.readyQuestTitles(sessionId);
    this.questSystem.trackCollect(d.questProgress, "visit_beacon");
    return {
      ready: this.popNewlyReadyQuests(sessionId, before),
      achievements: this.grantMetaAchievements(sessionId, player),
    };
  }

  trackCairnVisit(sessionId: string, player: Player): { ready: string[]; achievements: string[] } {
    const d = this.data.get(sessionId);
    if (!d) return { ready: [], achievements: [] };
    d.meta.cairnVisits += 1;
    const before = this.readyQuestTitles(sessionId);
    this.questSystem.trackCollect(d.questProgress, "visit_cairn");
    return {
      ready: this.popNewlyReadyQuests(sessionId, before),
      achievements: this.grantMetaAchievements(sessionId, player),
    };
  }

  trackAnvilStrike(sessionId: string, player: Player): { ready: string[]; achievements: string[] } {
    const d = this.data.get(sessionId);
    if (!d) return { ready: [], achievements: [] };
    d.meta.anvilStrikes += 1;
    const before = this.readyQuestTitles(sessionId);
    this.questSystem.trackCollect(d.questProgress, "visit_anvil");
    return {
      ready: this.popNewlyReadyQuests(sessionId, before),
      achievements: this.grantMetaAchievements(sessionId, player),
    };
  }

  trackObeliskVisit(sessionId: string, player: Player): { ready: string[]; achievements: string[] } {
    const d = this.data.get(sessionId);
    if (!d) return { ready: [], achievements: [] };
    d.meta.obeliskVisits += 1;
    const before = this.readyQuestTitles(sessionId);
    this.questSystem.trackCollect(d.questProgress, "visit_obelisk");
    return {
      ready: this.popNewlyReadyQuests(sessionId, before),
      achievements: this.grantMetaAchievements(sessionId, player),
    };
  }

  trackMonolithVisit(sessionId: string, player: Player): { ready: string[]; achievements: string[] } {
    const d = this.data.get(sessionId);
    if (!d) return { ready: [], achievements: [] };
    d.meta.monolithVisits += 1;
    const before = this.readyQuestTitles(sessionId);
    this.questSystem.trackCollect(d.questProgress, "visit_monolith");
    return {
      ready: this.popNewlyReadyQuests(sessionId, before),
      achievements: this.grantMetaAchievements(sessionId, player),
    };
  }

  trackFontVisit(sessionId: string, player: Player): { ready: string[]; achievements: string[] } {
    const d = this.data.get(sessionId);
    if (!d) return { ready: [], achievements: [] };
    d.meta.fontVisits += 1;
    const before = this.readyQuestTitles(sessionId);
    this.questSystem.trackCollect(d.questProgress, "visit_font");
    return {
      ready: this.popNewlyReadyQuests(sessionId, before),
      achievements: this.grantMetaAchievements(sessionId, player),
    };
  }

  trackBrazierVisit(sessionId: string, player: Player): { ready: string[]; achievements: string[] } {
    const d = this.data.get(sessionId);
    if (!d) return { ready: [], achievements: [] };
    d.meta.brazierVisits += 1;
    const before = this.readyQuestTitles(sessionId);
    this.questSystem.trackCollect(d.questProgress, "visit_brazier");
    return {
      ready: this.popNewlyReadyQuests(sessionId, before),
      achievements: this.grantMetaAchievements(sessionId, player),
    };
  }

  trackSigilVisit(sessionId: string, player: Player): { ready: string[]; achievements: string[] } {
    const d = this.data.get(sessionId);
    if (!d) return { ready: [], achievements: [] };
    d.meta.sigilVisits += 1;
    const before = this.readyQuestTitles(sessionId);
    this.questSystem.trackCollect(d.questProgress, "visit_sigil");
    return {
      ready: this.popNewlyReadyQuests(sessionId, before),
      achievements: this.grantMetaAchievements(sessionId, player),
    };
  }

  trackCrownVisit(sessionId: string, player: Player): { ready: string[]; achievements: string[] } {
    const d = this.data.get(sessionId);
    if (!d) return { ready: [], achievements: [] };
    d.meta.crownVisits += 1;
    const before = this.readyQuestTitles(sessionId);
    this.questSystem.trackCollect(d.questProgress, "visit_crown");
    return {
      ready: this.popNewlyReadyQuests(sessionId, before),
      achievements: this.grantMetaAchievements(sessionId, player),
    };
  }

  trackPrismVisit(sessionId: string, player: Player): { ready: string[]; achievements: string[] } {
    const d = this.data.get(sessionId);
    if (!d) return { ready: [], achievements: [] };
    d.meta.prismVisits += 1;
    const before = this.readyQuestTitles(sessionId);
    this.questSystem.trackCollect(d.questProgress, "visit_prism");
    return {
      ready: this.popNewlyReadyQuests(sessionId, before),
      achievements: this.grantMetaAchievements(sessionId, player),
    };
  }

  trackRegistryPickupVisit(sessionId: string, player: Player, visitMetaKey: string, dailyVisitId: string): { ready: string[]; achievements: string[] } {
    const d = this.data.get(sessionId);
    if (!d) return { ready: [], achievements: [] };
    const metaKey = visitMetaKey as keyof PlayerMeta;
    if (typeof d.meta[metaKey] === "number") (d.meta[metaKey] as number) += 1;
    const before = this.readyQuestTitles(sessionId);
    this.questSystem.trackCollect(d.questProgress, dailyVisitId);
    return {
      ready: this.popNewlyReadyQuests(sessionId, before),
      achievements: this.grantMetaAchievements(sessionId, player),
    };
  }

  getBountyMob(): MobType {
    return dailyBountyMob(todayDateStr());
  }

  trackAbilityUse(sessionId: string): string[] {
    const d = this.data.get(sessionId);
    if (!d) return [];
    const before = this.readyQuestTitles(sessionId);
    this.questSystem.trackAbility(d.questProgress);
    return this.popNewlyReadyQuests(sessionId, before);
  }

  trackShardCollect(sessionId: string, player: Player): { ready: string[]; achievements: string[] } {
    const d = this.data.get(sessionId);
    if (!d) return { ready: [], achievements: [] };
    const before = this.readyQuestTitles(sessionId);
    d.meta.shardsCollected += 1;
    this.questSystem.trackCollect(d.questProgress);
    const ready = this.popNewlyReadyQuests(sessionId, before);
    const achievements = this.grantMetaAchievements(sessionId, player);
    return { ready, achievements };
  }

  trackTreasureOpen(sessionId: string, player: Player): string[] {
    const d = this.data.get(sessionId);
    if (!d || d.meta.treasureOpened) return [];
    d.meta.treasureOpened = true;
    return this.grantMetaAchievements(sessionId, player);
  }

  trackBlizzardEnd(sessionId: string, player: Player): string[] {
    const d = this.data.get(sessionId);
    if (!d) return [];
    d.meta.blizzardsSurvived += 1;
    return this.grantMetaAchievements(sessionId, player);
  }

  trackCampfireRest(sessionId: string, deltaSec: number, player: Player): string[] {
    const d = this.data.get(sessionId);
    if (!d || deltaSec <= 0) return [];
    d.meta.campfireRestSec += deltaSec;
    return this.grantMetaAchievements(sessionId, player);
  }

  trackRiftExposure(sessionId: string, deltaSec: number, player: Player): string[] {
    const d = this.data.get(sessionId);
    if (!d || deltaSec <= 0) return [];
    d.meta.riftExposureSec += deltaSec;
    return this.grantMetaAchievements(sessionId, player);
  }

  private grantMetaAchievements(sessionId: string, player: Player): string[] {
    const d = this.data.get(sessionId);
    if (!d) return [];
    const captainKills = d.mobKills["frost_captain"] || 0;
    const wraithKills = d.mobKills["ice_wraith"] || 0;
    const sentinelKills = d.mobKills["frost_sentinel"] || 0;
    const wispKills = d.mobKills["frost_wisp"] || 0;
    const bearKills = d.mobKills["frost_bear"] || 0;
    const stalkerKills = d.mobKills["ice_stalker"] || 0;
    const shamanKills = d.mobKills["frost_shaman"] || 0;
    const golemKills = d.mobKills["rime_golem"] || 0;
    const raptorKills = d.mobKills["snow_raptor"] || 0;
    const drakeKills = d.mobKills["frost_drake"] || 0;
    const wardenKills = d.mobKills["ice_warden"] || 0;
    const revenantKills = d.mobKills["frost_revenant"] || 0;
    const specterKills = d.mobKills["glacier_specter"] || 0;
    const bansheeKills = d.mobKills["aurora_banshee"] || 0;
    const harbingerKills = d.mobKills["rime_harbinger"] || 0;
    const voidKills = d.mobKills["void_phantom"] || 0;
    const colossusKills = d.mobKills["shatter_colossus"] || 0;
    const oracleKills = d.mobKills["frostveil_oracle"] || 0;
    const tyrantKills = d.mobKills["glacial_tyrant"] || 0;
    const archonKills = d.mobKills["permafrost_archon"] || 0;
    const sovereignKills = d.mobKills["rime_sovereign"] || 0;
    const regentKills = d.mobKills["aurora_regent"] || 0;
    const ascendantKills = d.mobKills["void_ascendant"] || 0;
    const crystalwardenKills = d.mobKills["crystal_warden"] || 0;
    const exarchKills = d.mobKills["frostbound_exarch"] || 0;
    const primarchKills = d.mobKills["glacier_primarch"] || 0;
    const avatarKills = d.mobKills["rime_avatar"] || 0;
    const paragonKills = d.mobKills["aurora_paragon"] || 0;
    const frostlordKills = d.mobKills["eternal_frostlord"] || 0;
    const titanKills = d.mobKills["shard_titan"] || 0;
    const nemesisKills = d.mobKills["glacial_nemesis"] || 0;
    const newAchievements: string[] = [];
    for (const c of [
      { id: "captain_hunter", ok: captainKills >= CAPTAIN_HUNTER_KILLS },
      { id: "rift_dweller", ok: d.meta.riftExposureSec >= RIFT_DWELLER_SEC },
      { id: "boss_batter", ok: d.meta.bossDamageTotal >= BOSS_BATTER_DAMAGE },
      { id: "wraith_slayer", ok: wraithKills >= WRAITH_SLAYER_KILLS },
      { id: "sentinel_breaker", ok: sentinelKills >= SENTINEL_BREAKER_KILLS },
      { id: "wisp_slayer", ok: wispKills >= WISP_SLAYER_KILLS },
      { id: "bear_hunter", ok: bearKills >= BEAR_HUNTER_KILLS },
      { id: "ability_assassin", ok: d.meta.abilityKills >= ABILITY_ASSASSIN_KILLS },
      { id: "shard_gatherer", ok: d.meta.shardsCollected >= SHARD_GATHERER_COUNT },
      { id: "treasure_hunter", ok: d.meta.treasureOpened },
      { id: "blizzard_veteran", ok: d.meta.blizzardsSurvived >= BLIZZARD_VETERAN_COUNT },
      { id: "night_owl", ok: d.meta.nightfallSurvived >= NIGHT_OWL_COUNT },
      { id: "chain_breaker", ok: d.meta.chainBreakerKills >= CHAIN_BREAKER_KILLS },
      { id: "damage_dealer", ok: d.meta.damageDealtTotal >= DAMAGE_DEALER_TOTAL },
      { id: "campfire_rest", ok: d.meta.campfireRestSec >= CAMPFIRE_REST_SEC },
      { id: "crit_master", ok: d.meta.critKills >= CRIT_MASTER_KILLS },
      { id: "heal_grace", ok: d.meta.healCasts >= HEAL_GRACE_CASTS },
      { id: "bounty_hunter", ok: d.meta.bountiesCompleted >= BOUNTY_HUNTER_COUNT },
      { id: "dodge_artist", ok: d.meta.dodgeCount >= DODGE_ARTIST_COUNT },
      { id: "oiled_blade", ok: d.meta.oilUses >= OILED_BLADE_COUNT },
      { id: "depths_explorer", ok: d.meta.depthsVisited },
      { id: "elite_slayer", ok: d.meta.eliteKills >= ELITE_SLAYER_KILLS },
      { id: "party_up", ok: d.meta.partyKillBonus },
      { id: "stalker_slayer", ok: stalkerKills >= STALKER_SLAYER_KILLS },
      { id: "shaman_slayer", ok: shamanKills >= SHAMAN_SLAYER_KILLS },
      { id: "golem_breaker", ok: golemKills >= GOLEM_BREAKER_KILLS },
      { id: "raptor_hunter", ok: raptorKills >= RAPTOR_HUNTER_KILLS },
      { id: "aurora_chaser", ok: d.meta.aurorasSurvived >= AURORA_CHASER_COUNT },
      { id: "whiteout_veteran", ok: d.meta.whiteoutsSurvived >= WHITEOUT_VETERAN_COUNT },
      { id: "combo_master", ok: d.meta.maxCombo >= COMBO_MASTER_HITS },
      { id: "iron_guardian", ok: d.meta.blocksPerformed >= IRON_GUARDIAN_BLOCKS },
      { id: "rune_collector", ok: d.meta.runesCollected >= RUNE_COLLECTOR_COUNT },
      { id: "banner_raiser", ok: d.meta.bannersRaised >= BANNER_RAISER_COUNT },
      { id: "damage_titan", ok: d.meta.damageDealtTotal >= DAMAGE_TITAN_TOTAL },
      { id: "vale_legend", ok: d.achievements.length >= VALE_LEGEND_ACHIEVEMENTS },
      { id: "drake_slayer", ok: drakeKills >= DRAKE_SLAYER_KILLS },
      { id: "warden_slayer", ok: wardenKills >= WARDEN_SLAYER_KILLS },
      { id: "combo_legend", ok: d.meta.maxCombo >= COMBO_LEGEND_HITS },
      { id: "combo_ascendant", ok: d.meta.maxCombo >= COMBO_ASCENDANT_HITS },
      { id: "ember_keeper", ok: d.meta.embersCollected >= EMBER_KEEPER_COUNT },
      { id: "crystal_collector", ok: d.meta.crystalsCollected >= CRYSTAL_COLLECTOR_COUNT },
      { id: "frozen_devotion", ok: d.meta.shrinesVisited >= FROZEN_DEVOTION_COUNT },
      { id: "revenant_slayer", ok: revenantKills >= REVENANT_SLAYER_KILLS },
      { id: "tower_keeper", ok: d.meta.sanctumVisits >= TOWER_KEEPER_COUNT },
      { id: "combo_godlike", ok: d.meta.maxCombo >= COMBO_GODLIKE_HITS },
      { id: "specter_slayer", ok: specterKills >= SPECTER_SLAYER_KILLS },
      { id: "beacon_keeper", ok: d.meta.beaconLights >= BEACON_KEEPER_COUNT },
      { id: "combo_transcendent", ok: d.meta.maxCombo >= COMBO_TRANSCENDENT_HITS },
      { id: "banshee_slayer", ok: bansheeKills >= BANSHEE_SLAYER_KILLS },
      { id: "cairn_keeper", ok: d.meta.cairnVisits >= CAIRN_KEEPER_COUNT },
      { id: "combo_celestial", ok: d.meta.maxCombo >= COMBO_CELESTIAL_HITS },
      { id: "harbinger_slayer", ok: harbingerKills >= HARBINGER_SLAYER_KILLS },
      { id: "anvil_smith", ok: d.meta.anvilStrikes >= ANVIL_SMITH_COUNT },
      { id: "combo_divine", ok: d.meta.maxCombo >= COMBO_DIVINE_HITS },
      { id: "void_slayer", ok: voidKills >= VOID_SLAYER_KILLS },
      { id: "obelisk_keeper", ok: d.meta.obeliskVisits >= OBELISK_KEEPER_COUNT },
      { id: "combo_eternal", ok: d.meta.maxCombo >= COMBO_ETERNAL_HITS },
      { id: "colossus_slayer", ok: colossusKills >= COLOSSUS_SLAYER_KILLS },
      { id: "monolith_keeper", ok: d.meta.monolithVisits >= MONOLITH_KEEPER_COUNT },
      { id: "combo_immortal", ok: d.meta.maxCombo >= COMBO_IMMORTAL_HITS },
      { id: "oracle_slayer", ok: oracleKills >= ORACLE_SLAYER_KILLS },
      { id: "font_keeper", ok: d.meta.fontVisits >= FONT_KEEPER_COUNT },
      { id: "combo_zenith", ok: d.meta.maxCombo >= COMBO_ZENITH_HITS },
      { id: "tyrant_slayer", ok: tyrantKills >= TYRANT_SLAYER_KILLS },
      { id: "brazier_keeper", ok: d.meta.brazierVisits >= BRAZIER_KEEPER_COUNT },
      { id: "combo_supreme", ok: d.meta.maxCombo >= COMBO_SUPREME_HITS },
      { id: "archon_slayer", ok: archonKills >= ARCHON_SLAYER_KILLS },
      { id: "sigil_keeper", ok: d.meta.sigilVisits >= SIGIL_KEEPER_COUNT },
      { id: "combo_paragon", ok: d.meta.maxCombo >= COMBO_PARAGON_HITS },
      { id: "sovereign_slayer", ok: sovereignKills >= SOVEREIGN_SLAYER_KILLS },
      { id: "crown_keeper", ok: d.meta.crownVisits >= CROWN_KEEPER_COUNT },
      { id: "combo_exalted", ok: d.meta.maxCombo >= COMBO_EXALTED_HITS },
      { id: "regent_slayer", ok: regentKills >= REGENT_SLAYER_KILLS },
      { id: "prism_keeper", ok: d.meta.prismVisits >= PRISM_KEEPER_COUNT },
      { id: "combo_radiant", ok: d.meta.maxCombo >= COMBO_RADIANT_HITS },
      { id: "ascendant_slayer", ok: ascendantKills >= ASCENDANT_SLAYER_KILLS },
      { id: "anchor_keeper", ok: d.meta.anchorVisits >= ANCHOR_KEEPER_COUNT },
      { id: "combo_luminous", ok: d.meta.maxCombo >= COMBO_LUMINOUS_HITS },
      { id: "crystalwarden_slayer", ok: crystalwardenKills >= CRYSTALWARDEN_SLAYER_KILLS },
      { id: "nexus_keeper", ok: d.meta.nexusVisits >= NEXUS_KEEPER_COUNT },
      { id: "combo_resplendent", ok: d.meta.maxCombo >= COMBO_RESPLENDENT_HITS },
      { id: "exarch_slayer", ok: exarchKills >= EXARCH_SLAYER_KILLS },
      { id: "reliquary_keeper", ok: d.meta.reliquaryVisits >= RELIQUARY_KEEPER_COUNT },
      { id: "combo_majestic", ok: d.meta.maxCombo >= COMBO_MAJESTIC_HITS },
      { id: "primarch_slayer", ok: primarchKills >= PRIMARCH_SLAYER_KILLS },
      { id: "throne_keeper", ok: d.meta.throneVisits >= THRONE_KEEPER_COUNT },
      { id: "combo_imperial", ok: d.meta.maxCombo >= COMBO_IMPERIAL_HITS },
      { id: "avatar_slayer", ok: avatarKills >= AVATAR_SLAYER_KILLS },
      { id: "rime_oracle_keeper", ok: d.meta.oracleVisits >= RIME_ORACLE_KEEPER_COUNT },
      { id: "combo_cataclysmic", ok: d.meta.maxCombo >= COMBO_CATACLYSMIC_HITS },
      { id: "paragon_slayer", ok: paragonKills >= PARAGON_SLAYER_KILLS },
      { id: "aurora_sanctum_keeper", ok: d.meta.auroraSanctumVisits >= AURORA_SANCTUM_KEEPER_COUNT },
      { id: "combo_mythic", ok: d.meta.maxCombo >= COMBO_MYTHIC_HITS },
      { id: "frostlord_slayer", ok: frostlordKills >= FROSTLORD_SLAYER_KILLS },
      { id: "eternal_flame_keeper", ok: d.meta.eternalFlameVisits >= ETERNAL_FLAME_KEEPER_COUNT },
      { id: "combo_ultimate", ok: d.meta.maxCombo >= COMBO_ULTIMATE_HITS },
      { id: "titan_slayer", ok: titanKills >= TITAN_SLAYER_KILLS },
      { id: "shard_monolith_keeper", ok: d.meta.shardMonolithVisits >= SHARD_MONOLITH_KEEPER_COUNT },
      { id: "combo_apocalyptic", ok: d.meta.maxCombo >= COMBO_APOCALYPTIC_HITS },
      { id: "nemesis_slayer", ok: nemesisKills >= NEMESIS_SLAYER_KILLS },
      { id: "nemesis_shrine_keeper", ok: d.meta.nemesisShrineVisits >= NEMESIS_SHRINE_KEEPER_COUNT },
      { id: "combo_singular", ok: d.meta.maxCombo >= COMBO_SINGULAR_HITS },
      ...ELITE_BATCHES.filter((b) => b.firstStage >= 636).map((b) => ({ id: b.mob.slayerAchievementId, ok: (d.mobKills[b.mob.id] || 0) >= REGISTRY_ELITE_SLAYER_KILLS })),
      ...ELITE_BATCHES.filter((b) => b.firstStage >= 636).map((b) => ({ id: b.pickup.keeperAchievementId, ok: ((d.meta[b.pickup.visitMetaKey as keyof PlayerMeta] as number) || 0) >= REGISTRY_KEEPER_COUNT })),
      ...ELITE_BATCHES.filter((b) => b.firstStage >= 636).map((b) => ({ id: b.combo.achievementId, ok: d.meta.maxCombo >= b.combo.hits })),
    ]) {
      if (c.ok && !d.achievements.includes(c.id)) {
        d.achievements.push(c.id);
        const ach = ACHIEVEMENTS.find((a) => a.id === c.id);
        if (ach) {
          player.gold += ach.rewardGold;
          newAchievements.push(c.id);
        }
      }
    }
    return newAchievements;
  }

  trackZoneVisit(sessionId: string, x: number, z: number, player: Player): { updated: boolean; newReady: string[]; newAchievements: string[] } {
    const d = this.data.get(sessionId);
    if (!d) return { updated: false, newReady: [], newAchievements: [] };
    const beforeReady = this.readyQuestTitles(sessionId);
    const beforeQuests = JSON.stringify(d.questProgress.quests);
    this.questSystem.trackVisit(d.questProgress, x, z);
    if (inDeepRiftZone(x, z)) d.meta.depthsVisited = true;
    if (inGlacierPass(x, z)) d.meta.glacierVisited = true;
    if (inFrozenLake(x, z)) d.meta.frozenLakeVisited = true;
    if (nearWatchtower(x, z)) d.meta.watchtowerVisited = true;
    const ach = [
      ...this.grantZoneAchievements(sessionId, x, z, player),
      ...(inDeepRiftZone(x, z) || inGlacierPass(x, z) || inFrozenLake(x, z) || nearWatchtower(x, z)
        ? this.grantMetaAchievements(sessionId, player) : []),
    ];
    return {
      updated: JSON.stringify(d.questProgress.quests) !== beforeQuests,
      newReady: this.popNewlyReadyQuests(sessionId, beforeReady),
      newAchievements: ach,
    };
  }

  /** One-time zone discovery achievements */
  grantZoneAchievements(sessionId: string, x: number, z: number, player: Player): string[] {
    const d = this.data.get(sessionId);
    if (!d) return [];
    const newAchievements: string[] = [];
    const checks: { id: string; ok: boolean }[] = [
      { id: "frostmere_explorer", ok: inFrostmereZone(x, z) },
      { id: "outskirts_scout", ok: inOutskirtsZone(x, z) },
      { id: "rift_watcher", ok: inRiftZone(x, z) },
      { id: "glacier_explorer", ok: inGlacierPass(x, z) },
      { id: "lake_wanderer", ok: inFrozenLake(x, z) },
      { id: "watchtower_scout", ok: nearWatchtower(x, z) },
    ];
    for (const c of checks) {
      if (c.ok && !d.achievements.includes(c.id)) {
        d.achievements.push(c.id);
        const ach = ACHIEVEMENTS.find((a) => a.id === c.id);
        if (ach) {
          player.gold += ach.rewardGold;
          newAchievements.push(c.id);
        }
      }
    }
    return newAchievements;
  }

  applyXp(player: Player): boolean {
    const prev = player.level;
    player.level = levelFromXp(player.xp);
    if (player.level > prev) {
      const cls = CLASSES[player.characterClass as CharacterClass] ?? CLASSES.warrior;
      const stats = scaledStats(cls, player.level);
      player.maxHp = stats.hp;
      player.hp = player.maxHp;
      return true;
    }
    return false;
  }

  async onKill(
    sessionId: string,
    player: Player,
    mobType: string,
    loot: LootItem | null,
    xpGain: number,
    goldGain: number,
    isBoss: boolean,
    mobX = 0,
    mobZ = 0,
    opts: { escortedCaptain?: boolean; abilityKill?: boolean; critKill?: boolean; hadParty?: boolean; bountyMob?: MobType } = {},
  ) {
    const d = this.data.get(sessionId);
    if (!d) return { newAchievements: [] as string[], inventoryFull: false, newQuestReady: [] as string[] };

    const beforeReady = this.readyQuestTitles(sessionId);

    d.session.kills += 1;
    d.session.xpEarned += xpGain;
    d.session.goldEarned += goldGain;
    d.totalKills += 1;
    d.mobKills[mobType] = (d.mobKills[mobType] || 0) + 1;
    if (opts.abilityKill) d.meta.abilityKills += 1;
    if (opts.critKill) d.meta.critKills += 1;
    if (opts.hadParty) d.meta.partyKillBonus = true;
    if (opts.escortedCaptain && mobType === "frost_captain") d.meta.chainBreakerKills += 1;
    if (isEliteMob(mobType)) d.meta.eliteKills += 1;
    const bounty = opts.bountyMob ?? dailyBountyMob(todayDateStr());
    if (mobType === bounty) d.meta.bountiesCompleted += 1;
    this.questSystem.trackKill(d.questProgress, mobType, mobX, mobZ, isBoss, Boolean(opts.escortedCaptain), bounty);
    this.questSystem.trackStarterKill(d.starterProgress, mobType, isBoss, mobX, mobZ);
    const newQuestReady = this.popNewlyReadyQuests(sessionId, beforeReady);

    let inventoryFull = false;
    if (loot) {
      if (!addToInventory(d.inventory, loot)) inventoryFull = true;
    }

    const wolfKills = (d.mobKills["ice_wolf"] || 0) + (d.mobKills["frost_alpha_wolf"] || 0);
    const alphaKills = d.mobKills["frost_alpha_wolf"] || 0;
    const soldierKills = (d.mobKills["frost_soldier"] || 0) + (d.mobKills["frost_captain"] || 0);
    const captainKills = d.mobKills["frost_captain"] || 0;
    const newAchievements: string[] = [];
    const streak = player.killStreak;
    const checks: { id: string; ok: boolean }[] = [
      { id: "first_blood", ok: d.totalKills >= 1 },
      { id: "wolf_slayer", ok: wolfKills >= WOLF_SLAYER_KILLS },
      { id: "alpha_hunter", ok: alphaKills >= ALPHA_HUNTER_KILLS },
      { id: "soldier_slayer", ok: soldierKills >= SOLDIER_SLAYER_KILLS },
      { id: "level_5", ok: player.level >= 5 },
      { id: "level_10", ok: player.level >= 10 },
      { id: "level_15", ok: player.level >= 15 },
      { id: "level_20", ok: player.level >= 20 },
      { id: "kill_100", ok: d.totalKills >= 100 },
      { id: "boss_slayer", ok: isBoss },
      { id: "kill_streak_5", ok: streak >= 5 },
      { id: "kill_streak_10", ok: streak >= 10 },
      { id: "kill_streak_15", ok: streak >= 15 },
      { id: "kill_streak_20", ok: streak >= 20 },
      { id: "kill_streak_25", ok: streak >= 25 },
      { id: "kill_streak_30", ok: streak >= 30 },
      { id: "kill_streak_35", ok: streak >= 35 },
      { id: "kill_streak_40", ok: streak >= 40 },
      { id: "kill_streak_45", ok: streak >= 45 },
      { id: "kill_streak_50", ok: streak >= 50 },
      { id: "kill_streak_55", ok: streak >= 55 },
      { id: "kill_streak_60", ok: streak >= 60 },
      { id: "kill_streak_65", ok: streak >= 65 },
      { id: "kill_streak_70", ok: streak >= 70 },
      { id: "kill_streak_75", ok: streak >= 75 },
      { id: "kill_streak_80", ok: streak >= 80 },
      ...ELITE_BATCHES.map((b) => ({ id: b.killStreak.achievementId, ok: streak >= b.killStreak.kills })),
      { id: "kill_250", ok: d.totalKills >= KILL_250_TOTAL },
    ];
    for (const c of checks) {
      if (c.ok && !d.achievements.includes(c.id)) {
        d.achievements.push(c.id);
        const ach = ACHIEVEMENTS.find((a) => a.id === c.id);
        if (ach) {
          player.gold += ach.rewardGold;
          newAchievements.push(c.id);
        }
      }
    }
    if (Date.now() - d.session.startAt >= MARATHON_SESSION_MS && !d.achievements.includes("marathon")) {
      d.achievements.push("marathon");
      const ach = ACHIEVEMENTS.find((a) => a.id === "marathon");
      if (ach) {
        player.gold += ach.rewardGold;
        newAchievements.push("marathon");
      }
    }

    newAchievements.push(...this.grantMetaAchievements(sessionId, player));

    await this.persist(sessionId, player);

    if (d.userId) {
      const urows = await db.select({ bp: users.battlePassXp }).from(users).where(eq(users.id, d.userId)).limit(1);
      await db.update(users).set({ battlePassXp: (urows[0]?.bp ?? 0) + BP_XP_PER_KILL }).where(eq(users.id, d.userId));
    }

    return { newAchievements, inventoryFull, newQuestReady };
  }

  claimQuest(sessionId: string, questId: string, player: Player): boolean {
    const d = this.data.get(sessionId);
    if (!d) return false;
    const q = this.questSystem.claim(d.questProgress, questId);
    if (!q) return false;
    player.gold += q.rewardGold;
    player.xp += q.rewardXp;
    this.applyXp(player);
    return true;
  }

  claimStarterQuest(sessionId: string, questId: string, player: Player): boolean {
    const d = this.data.get(sessionId);
    if (!d) return false;
    const q = this.questSystem.claimStarter(d.starterProgress, questId);
    if (!q) return false;
    player.gold += q.rewardGold;
    player.xp += q.rewardXp;
    this.applyXp(player);
    return true;
  }

  /** Grant story/daily meta achievements after quest turn-in. */
  grantQuestAchievements(sessionId: string, player: Player): string[] {
    const d = this.data.get(sessionId);
    if (!d) return [];
    const newAchievements: string[] = [];
    const allStarter = STARTER_QUESTS.every((q) => d.starterProgress.claimed.includes(q.id));
    const allDaily = DAILY_QUESTS.every((q) => d.questProgress.claimed.includes(q.id));
    for (const c of [
      { id: "story_complete", ok: allStarter },
      { id: "daily_sweep", ok: allDaily },
    ]) {
      if (c.ok && !d.achievements.includes(c.id)) {
        d.achievements.push(c.id);
        const ach = ACHIEVEMENTS.find((a) => a.id === c.id);
        if (ach) {
          player.gold += ach.rewardGold;
          newAchievements.push(c.id);
        }
      }
    }
    return newAchievements;
  }

  /** Claim every completed starter + daily quest (quest giver interact). */
  turnInAllQuests(
    sessionId: string,
    player: Player,
  ): {
    turned: { id: string; title: string; rewardGold: number; rewardXp: number; kind: "starter" | "daily" }[];
    storyFinale: boolean;
    newAchievements: string[];
  } {
    const d = this.data.get(sessionId);
    if (!d) return { turned: [], storyFinale: false, newAchievements: [] };
    const starterBefore = d.starterProgress.claimed.length;
    const turned: { id: string; title: string; rewardGold: number; rewardXp: number; kind: "starter" | "daily" }[] = [];

    for (const q of STARTER_QUESTS) {
      const claimed = this.questSystem.claimStarter(d.starterProgress, q.id);
      if (!claimed) continue;
      player.gold += claimed.rewardGold;
      player.xp += claimed.rewardXp;
      turned.push({
        id: claimed.id,
        title: claimed.title,
        rewardGold: claimed.rewardGold,
        rewardXp: claimed.rewardXp,
        kind: "starter",
      });
    }

    for (const q of DAILY_QUESTS) {
      const claimed = this.questSystem.claim(d.questProgress, q.id);
      if (!claimed) continue;
      player.gold += claimed.rewardGold;
      player.xp += claimed.rewardXp;
      turned.push({
        id: claimed.id,
        title: claimed.title,
        rewardGold: claimed.rewardGold,
        rewardXp: claimed.rewardXp,
        kind: "daily",
      });
    }

    let storyFinale = false;
    if (turned.length) {
      d.session.questsTurnedIn += turned.length;
      this.applyXp(player);
      const allStarterNow = STARTER_QUESTS.every((q) => d.starterProgress.claimed.includes(q.id));
      if (allStarterNow && starterBefore < STARTER_QUESTS.length) {
        player.gold += STORY_FINALE_BONUS.gold;
        player.xp += STORY_FINALE_BONUS.xp;
        this.applyXp(player);
        storyFinale = true;
      }
    }

    const newAchievements = turned.length ? this.grantQuestAchievements(sessionId, player) : [];
    return { turned, storyFinale, newAchievements };
  }

  sellSlot(sessionId: string, slotIndex: number, player: Player): number {
    const d = this.data.get(sessionId);
    if (!d) return 0;
    const result = sellInventorySlot(d.inventory, slotIndex);
    if (!result) return 0;
    d.inventory = result.inventory;
    player.gold += result.gold;
    return result.gold;
  }

  sellJunk(sessionId: string, player: Player): number {
    const d = this.data.get(sessionId);
    if (!d) return 0;
    const result = sellAllCommonUncommon(d.inventory);
    d.inventory = result.inventory;
    player.gold += result.gold;
    return result.gold;
  }

  getQuestSnapshot(sessionId: string) {
    const d = this.data.get(sessionId);
    if (!d) return null;
    return {
      progress: d.questProgress,
      quests: DAILY_QUESTS.map((q) => ({
        ...q,
        current: d.questProgress.quests[q.id] || 0,
        complete: (d.questProgress.quests[q.id] || 0) >= q.target,
        claimed: d.questProgress.claimed.includes(q.id),
      })),
      starter: STARTER_QUESTS.map((q) => ({
        ...q,
        current: d.starterProgress.quests[q.id] || 0,
        complete: starterComplete(d.starterProgress, q),
        claimed: d.starterProgress.claimed.includes(q.id),
      })),
    };
  }

  async persist(sessionId: string, player: Player) {
    const d = this.data.get(sessionId);
    if (!d) return;
    await db
      .update(characters)
      .set({
        level: player.level,
        xp: player.xp,
        gold: player.gold,
        totalKills: d.totalKills,
        mobKills: serializeMobKills(d.mobKills),
        inventory: serializeInventory(d.inventory),
        questProgress: JSON.stringify({ daily: d.questProgress, starter: d.starterProgress, meta: d.meta }),
        achievements: JSON.stringify(d.achievements),
        posX: Math.round(player.x),
        posZ: Math.round(player.z),
      })
      .where(eq(characters.id, d.characterId));
  }
}
