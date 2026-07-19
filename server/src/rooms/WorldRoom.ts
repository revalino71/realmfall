import { Room, Client } from "@colyseus/core";
import { and, eq } from "drizzle-orm";
import { MOVE_SPEED, TICK_RATE, CLASSES, WORLD_BOSS_ID, parseAchievements, bpXpProgress, MOUNT_SPEED_MULT, MOUNT_ID, EMOTE_ID, nearQuestGiver, PLAYER_RESPAWN_MS, inFrostmereZone, inRiftZone, inRiftHazardZone, inDeepRiftZone, inGlacierPass, inFrozenLake, inFrozenLakeHazardZone, inGlacierHazardZone, inRiftVortexZone, inFrostmereBlizzardAlley, inFrozenLakeWhirlpoolZone, inDeepRiftStormZone, inGlacierBlizzardRidge, inFrozenLakeAuroraZone, inOutskirtsNightfallChill, inDeepRiftNightfallWhisper, inFrostmereWhiteoutFrost, inOutskirtsAuroraBloom, inOutskirtsZone, nearWatchtower, OUTSKIRTS_MIN_Z, BLIZZARD_INTERVAL_MS, BLIZZARD_DURATION_MS, NIGHTFALL_INTERVAL_MS, NIGHTFALL_DURATION_MS, AURORA_INTERVAL_MS, AURORA_DURATION_MS, WHITEOUT_INTERVAL_MS, WHITEOUT_DURATION_MS, DEEP_RIFT_HAZARD_DMG, FROZEN_LAKE_HAZARD_DMG, GLACIER_HAZARD_DMG, RIFT_VORTEX_DMG, FROSTMERE_ALLEY_HAZARD_DMG, LAKE_WHIRLPOOL_DMG, DEEP_RIFT_STORM_DMG, GLACIER_BLIZZARD_RIDGE_DMG, FROZEN_LAKE_AURORA_DMG, OUTSKIRTS_NIGHTFALL_DMG, DEEP_RIFT_NIGHTFALL_DMG, FROSTMERE_WHITEOUT_DMG, OUTSKIRTS_AURORA_DMG, DAILY_QUESTS, STARTER_QUESTS, questComplete, ACHIEVEMENTS, WOLF_SLAYER_KILLS, SOLDIER_SLAYER_KILLS, ALPHA_HUNTER_KILLS, CAPTAIN_HUNTER_KILLS, RIFT_DWELLER_SEC, BOSS_BATTER_DAMAGE, WRAITH_SLAYER_KILLS, SENTINEL_BREAKER_KILLS, ABILITY_ASSASSIN_KILLS, SHARD_GATHERER_COUNT, BLIZZARD_VETERAN_COUNT, CHAIN_BREAKER_KILLS, DAMAGE_DEALER_TOTAL, CAMPFIRE_REST_SEC, WISP_SLAYER_KILLS, BEAR_HUNTER_KILLS, CRIT_MASTER_KILLS, HEAL_GRACE_CASTS, NIGHT_OWL_COUNT, BOUNTY_HUNTER_COUNT, DODGE_ARTIST_COUNT, OILED_BLADE_COUNT, ELITE_SLAYER_KILLS, STALKER_SLAYER_KILLS, SHAMAN_SLAYER_KILLS, GOLEM_BREAKER_KILLS, RAPTOR_HUNTER_KILLS, AURORA_CHASER_COUNT, WHITEOUT_VETERAN_COUNT, IRON_GUARDIAN_BLOCKS, KILL_250_TOTAL, RUNE_COLLECTOR_COUNT, BANNER_RAISER_COUNT, DAMAGE_TITAN_TOTAL, COMBO_MASTER_HITS, VALE_LEGEND_ACHIEVEMENTS, COMBO_LEGEND_HITS, COMBO_ASCENDANT_HITS, COMBO_GODLIKE_HITS, COMBO_TRANSCENDENT_HITS, COMBO_CELESTIAL_HITS, DRAKE_SLAYER_KILLS, EMBER_KEEPER_COUNT, CRYSTAL_COLLECTOR_COUNT, WARDEN_SLAYER_KILLS, FROZEN_DEVOTION_COUNT, REVENANT_SLAYER_KILLS, TOWER_KEEPER_COUNT, SPECTER_SLAYER_KILLS, BEACON_KEEPER_COUNT, BANSHEE_SLAYER_KILLS, CAIRN_KEEPER_COUNT, HARBINGER_SLAYER_KILLS, ANVIL_SMITH_COUNT, COMBO_DIVINE_HITS, VOID_SLAYER_KILLS, OBELISK_KEEPER_COUNT, COMBO_ETERNAL_HITS, COLOSSUS_SLAYER_KILLS, MONOLITH_KEEPER_COUNT, COMBO_IMMORTAL_HITS, ORACLE_SLAYER_KILLS, FONT_KEEPER_COUNT, COMBO_ZENITH_HITS, TYRANT_SLAYER_KILLS, BRAZIER_KEEPER_COUNT, COMBO_SUPREME_HITS, ARCHON_SLAYER_KILLS, SIGIL_KEEPER_COUNT, COMBO_PARAGON_HITS, SOVEREIGN_SLAYER_KILLS, CROWN_KEEPER_COUNT, COMBO_EXALTED_HITS, REGENT_SLAYER_KILLS, PRISM_KEEPER_COUNT, COMBO_RADIANT_HITS, COMBO_LUMINOUS_HITS, COMBO_RESPLENDENT_HITS, COMBO_MAJESTIC_HITS, COMBO_IMPERIAL_HITS, COMBO_CATACLYSMIC_HITS, COMBO_MYTHIC_HITS, COMBO_ULTIMATE_HITS, ASCENDANT_SLAYER_KILLS, CRYSTALWARDEN_SLAYER_KILLS, EXARCH_SLAYER_KILLS, PRIMARCH_SLAYER_KILLS, AVATAR_SLAYER_KILLS, PARAGON_SLAYER_KILLS, FROSTLORD_SLAYER_KILLS, TITAN_SLAYER_KILLS, SHARD_MONOLITH_KEEPER_COUNT, NEMESIS_SLAYER_KILLS, NEMESIS_SHRINE_KEEPER_COUNT, COMBO_APOCALYPTIC_HITS, COMBO_SINGULAR_HITS, ANCHOR_KEEPER_COUNT, NEXUS_KEEPER_COUNT, RELIQUARY_KEEPER_COUNT, THRONE_KEEPER_COUNT, RIME_ORACLE_KEEPER_COUNT, AURORA_SANCTUM_KEEPER_COUNT, ETERNAL_FLAME_KEEPER_COUNT, nearRegistryPickup, registryPickupByKind, REGISTRY_CHAT_ALIASES, ELITE_BATCHES, REGISTRY_ELITE_SLAYER_KILLS, REGISTRY_KEEPER_COUNT, REGISTRY_HAZARDS, eliteMobById, ICE_SHARD_SPAWNS, ICE_SHARD_HEAL_PCT, ICE_SHARD_RESPAWN_MS, nearIceShard, nearTreasureChest, nearFrostOilForge, nearRuneAltar, nearWarBanner, nearSoulEmber, nearGlacierCrystal, nearFrozenShrine, nearWatchtowerSanctum, nearRiftBeacon, nearAuroraCairn, nearGlacierAnvil, nearRiftObelisk, nearShatterMonolith, nearVeilFont, nearTyrantBrazier, nearPermafrostSigil, nearRimeCrown, nearAuroraPrism, RUNE_BUFF_DURATION_MS, BANNER_HEAL_PCT, SOUL_EMBER_HEAL_PCT, FROZEN_SHRINE_HEAL_PCT, GLACIER_CRYSTAL_DURATION_MS, SANCTUM_BUFF_DURATION_MS, BEACON_BUFF_DURATION_MS, CAIRN_BUFF_DURATION_MS, ANVIL_BUFF_DURATION_MS, OBELISK_BUFF_DURATION_MS, MONOLITH_BUFF_DURATION_MS, FONT_BUFF_DURATION_MS, BRAZIER_BUFF_DURATION_MS, SIGIL_BUFF_DURATION_MS, CROWN_BUFF_DURATION_MS, PRISM_BUFF_DURATION_MS, TREASURE_REWARD_GOLD, TREASURE_REWARD_XP, inCampfireZone, CAMPFIRE_REGEN_PCT, dailyBountyMob, bountyLabel, MOB_TYPES, todayDateStr, type CharacterClass, type MobType } from "@realmfall/shared";
import { WorldState, Player, Mob } from "../schema/WorldState.js";
import { verifyToken } from "../lib/jwt.js";
import { db, characters, users } from "../db/init.js";
import { MobSystem } from "../systems/MobSystem.js";
import { CombatSystem } from "../systems/CombatSystem.js";
import { BossSystem } from "../systems/BossSystem.js";
import { CharacterProgressStore } from "../systems/CharacterProgressStore.js";

interface JoinOptions {
  token?: string;
  characterId?: string;
}

interface MoveMessage {
  dx: number;
  dz: number;
  rotation: number;
}

interface AuthData {
  characterId: string;
  userId: string;
  name: string;
  characterClass: CharacterClass;
  level: number;
  xp: number;
  gold: number;
  posX: number;
  posZ: number;
  inventory: string;
  questProgress: string;
  achievements: string;
  totalKills: number;
  mobKills: string;
  equippedCosmetics: string;
}

export class WorldRoom extends Room<WorldState> {
  maxClients = 50;
  private saveTimers = new Map<string, ReturnType<typeof setInterval>>();
  private mobSystem = new MobSystem();
  private bossSystem = new BossSystem();
  private progressStore = new CharacterProgressStore();
  private combat = new CombatSystem(this.progressStore);
  private playerRespawnAt = new Map<string, number>();
  private lastChatAt = new Map<string, number>();
  private emoteUntil = new Map<string, number>();
  private bossWarn5Sent = false;
  private bossWarn1Sent = false;
  private riftHazardTick = 0;
  private lakeHazardTick = 0;
  private glacierHazardTick = 0;
  private vortexHazardTick = 0;
  private frostmereAlleyHazardTick = 0;
  private glacierRidgeHazardTick = 0;
  private lakeAuroraHazardTick = 0;
  private outskirtsNightfallHazardTick = 0;
  private deepRiftNightfallHazardTick = 0;
  private frostmereWhiteoutHazardTick = 0;
  private outskirtsAuroraHazardTick = 0;
  private whirlpoolHazardTick = 0;
  private riftStormHazardTick = 0;
  private riftExposureTick = 0;
  private nextBlizzardAt = Date.now() + BLIZZARD_INTERVAL_MS;
  private blizzardUntil = 0;
  private blizzardWasActive = false;
  private shardRespawn = new Map<string, number>();
  private campfireTick = 0;
  private nextNightfallAt = Date.now() + NIGHTFALL_INTERVAL_MS;
  private nightfallUntil = 0;
  private nightfallWasActive = false;
  private nextAuroraAt = Date.now() + AURORA_INTERVAL_MS;
  private auroraUntil = 0;
  private auroraWasActive = false;
  private nextWhiteoutAt = Date.now() + WHITEOUT_INTERVAL_MS;
  private whiteoutUntil = 0;
  private whiteoutWasActive = false;
  private registryHazardTicks = new Map<string, number>();

  private killOpts(mob: { mobType: string; x: number; z: number }) {
    return {
      escortedCaptain: mob.mobType === "frost_captain"
        && this.mobSystem.countEscorts(mob.x, mob.z, this.state.mobs) >= 2,
    };
  }

  private formatBossCountdown(ms: number): string {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  }

  private achievementLines(sessionId: string, player: Player): string[] {
    const prog = this.progressStore.get(sessionId);
    if (!prog) return ["No progress loaded."];
    const unlocked = new Set(prog.achievements);
    const wolf = (prog.mobKills["ice_wolf"] ?? 0) + (prog.mobKills["frost_alpha_wolf"] ?? 0);
    const alpha = prog.mobKills["frost_alpha_wolf"] ?? 0;
    const soldier = (prog.mobKills["frost_soldier"] ?? 0) + (prog.mobKills["frost_captain"] ?? 0);
    const captain = prog.mobKills["frost_captain"] ?? 0;
    const progressFor = (id: string): string | null => {
      switch (id) {
        case "first_blood": return `${Math.min(prog.totalKills, 1)}/1`;
        case "wolf_slayer": return `${Math.min(wolf, WOLF_SLAYER_KILLS)}/${WOLF_SLAYER_KILLS}`;
        case "soldier_slayer": return `${Math.min(soldier, SOLDIER_SLAYER_KILLS)}/${SOLDIER_SLAYER_KILLS}`;
        case "alpha_hunter": return `${Math.min(alpha, ALPHA_HUNTER_KILLS)}/${ALPHA_HUNTER_KILLS}`;
        case "captain_hunter": return `${Math.min(captain, CAPTAIN_HUNTER_KILLS)}/${CAPTAIN_HUNTER_KILLS}`;
        case "rift_dweller": return `${Math.min(Math.floor(prog.meta.riftExposureSec), RIFT_DWELLER_SEC)}/${RIFT_DWELLER_SEC}s`;
        case "boss_batter": return `${Math.min(prog.meta.bossDamageTotal, BOSS_BATTER_DAMAGE)}/${BOSS_BATTER_DAMAGE} dmg`;
        case "wraith_slayer": return `${Math.min(prog.mobKills["ice_wraith"] ?? 0, WRAITH_SLAYER_KILLS)}/${WRAITH_SLAYER_KILLS}`;
        case "sentinel_breaker": return `${Math.min(prog.mobKills["frost_sentinel"] ?? 0, SENTINEL_BREAKER_KILLS)}/${SENTINEL_BREAKER_KILLS}`;
        case "ability_assassin": return `${Math.min(prog.meta.abilityKills, ABILITY_ASSASSIN_KILLS)}/${ABILITY_ASSASSIN_KILLS}`;
        case "shard_gatherer": return `${Math.min(prog.meta.shardsCollected, SHARD_GATHERER_COUNT)}/${SHARD_GATHERER_COUNT}`;
        case "treasure_hunter": return prog.meta.treasureOpened ? "done" : "open Frostmere chest";
        case "blizzard_veteran": return `${Math.min(prog.meta.blizzardsSurvived, BLIZZARD_VETERAN_COUNT)}/${BLIZZARD_VETERAN_COUNT}`;
        case "chain_breaker": return `${Math.min(prog.meta.chainBreakerKills, CHAIN_BREAKER_KILLS)}/${CHAIN_BREAKER_KILLS}`;
        case "damage_dealer": return `${Math.min(prog.meta.damageDealtTotal, DAMAGE_DEALER_TOTAL)}/${DAMAGE_DEALER_TOTAL} dmg`;
        case "campfire_rest": return `${Math.min(Math.floor(prog.meta.campfireRestSec), CAMPFIRE_REST_SEC)}/${CAMPFIRE_REST_SEC}s`;
        case "wisp_slayer": return `${Math.min(prog.mobKills["frost_wisp"] ?? 0, WISP_SLAYER_KILLS)}/${WISP_SLAYER_KILLS}`;
        case "bear_hunter": return `${Math.min(prog.mobKills["frost_bear"] ?? 0, BEAR_HUNTER_KILLS)}/${BEAR_HUNTER_KILLS}`;
        case "crit_master": return `${Math.min(prog.meta.critKills, CRIT_MASTER_KILLS)}/${CRIT_MASTER_KILLS}`;
        case "heal_grace": return `${Math.min(prog.meta.healCasts, HEAL_GRACE_CASTS)}/${HEAL_GRACE_CASTS}`;
        case "night_owl": return `${Math.min(prog.meta.nightfallSurvived, NIGHT_OWL_COUNT)}/${NIGHT_OWL_COUNT}`;
        case "bounty_hunter": return `${Math.min(prog.meta.bountiesCompleted, BOUNTY_HUNTER_COUNT)}/${BOUNTY_HUNTER_COUNT}`;
        case "dodge_artist": return `${Math.min(prog.meta.dodgeCount, DODGE_ARTIST_COUNT)}/${DODGE_ARTIST_COUNT}`;
        case "oiled_blade": return `${Math.min(prog.meta.oilUses, OILED_BLADE_COUNT)}/${OILED_BLADE_COUNT}`;
        case "depths_explorer": return prog.meta.depthsVisited ? "done" : "reach deep rift";
        case "elite_slayer": return `${Math.min(prog.meta.eliteKills, ELITE_SLAYER_KILLS)}/${ELITE_SLAYER_KILLS}`;
        case "party_up": return prog.meta.partyKillBonus ? "done" : "kill near ally";
        case "kill_streak_15": return `streak ${Math.min(player.killStreak, 15)}/15`;
        case "marathon": return `${Math.min(Math.floor((Date.now() - (prog.session?.startAt ?? Date.now())) / 60000), 30)}/30 min`;
        case "stalker_slayer": return `${Math.min(prog.mobKills["ice_stalker"] ?? 0, STALKER_SLAYER_KILLS)}/${STALKER_SLAYER_KILLS}`;
        case "shaman_slayer": return `${Math.min(prog.mobKills["frost_shaman"] ?? 0, SHAMAN_SLAYER_KILLS)}/${SHAMAN_SLAYER_KILLS}`;
        case "golem_breaker": return `${Math.min(prog.mobKills["rime_golem"] ?? 0, GOLEM_BREAKER_KILLS)}/${GOLEM_BREAKER_KILLS}`;
        case "raptor_hunter": return `${Math.min(prog.mobKills["snow_raptor"] ?? 0, RAPTOR_HUNTER_KILLS)}/${RAPTOR_HUNTER_KILLS}`;
        case "glacier_explorer": return prog.meta.glacierVisited ? "done" : "visit Glacier Pass";
        case "lake_wanderer": return prog.meta.frozenLakeVisited ? "done" : "visit Frozen Lake";
        case "watchtower_scout": return prog.meta.watchtowerVisited ? "done" : "reach watchtower";
        case "aurora_chaser": return `${Math.min(prog.meta.aurorasSurvived, AURORA_CHASER_COUNT)}/${AURORA_CHASER_COUNT}`;
        case "whiteout_veteran": return `${Math.min(prog.meta.whiteoutsSurvived, WHITEOUT_VETERAN_COUNT)}/${WHITEOUT_VETERAN_COUNT}`;
        case "combo_master": return `${Math.min(prog.meta.maxCombo, COMBO_MASTER_HITS)}/${COMBO_MASTER_HITS}`;
        case "iron_guardian": return `${Math.min(prog.meta.blocksPerformed, IRON_GUARDIAN_BLOCKS)}/${IRON_GUARDIAN_BLOCKS}`;
        case "kill_streak_20": return `streak ${Math.min(player.killStreak, 20)}/20`;
        case "kill_250": return `${Math.min(prog.totalKills, KILL_250_TOTAL)}/${KILL_250_TOTAL}`;
        case "rune_collector": return `${Math.min(prog.meta.runesCollected, RUNE_COLLECTOR_COUNT)}/${RUNE_COLLECTOR_COUNT}`;
        case "banner_raiser": return `${Math.min(prog.meta.bannersRaised, BANNER_RAISER_COUNT)}/${BANNER_RAISER_COUNT}`;
        case "damage_titan": return `${Math.min(prog.meta.damageDealtTotal, DAMAGE_TITAN_TOTAL)}/${DAMAGE_TITAN_TOTAL} dmg`;
        case "vale_legend": return `${prog.achievements.length}/${VALE_LEGEND_ACHIEVEMENTS} achievements`;
        case "drake_slayer": return `${Math.min(prog.mobKills["frost_drake"] ?? 0, DRAKE_SLAYER_KILLS)}/${DRAKE_SLAYER_KILLS}`;
        case "combo_legend": return `${Math.min(prog.meta.maxCombo, COMBO_LEGEND_HITS)}/${COMBO_LEGEND_HITS}`;
        case "ember_keeper": return `${Math.min(prog.meta.embersCollected, EMBER_KEEPER_COUNT)}/${EMBER_KEEPER_COUNT}`;
        case "crystal_collector": return `${Math.min(prog.meta.crystalsCollected, CRYSTAL_COLLECTOR_COUNT)}/${CRYSTAL_COLLECTOR_COUNT}`;
        case "warden_slayer": return `${Math.min(prog.mobKills["ice_warden"] ?? 0, WARDEN_SLAYER_KILLS)}/${WARDEN_SLAYER_KILLS}`;
        case "frozen_devotion": return `${Math.min(prog.meta.shrinesVisited, FROZEN_DEVOTION_COUNT)}/${FROZEN_DEVOTION_COUNT}`;
        case "combo_ascendant": return `${Math.min(prog.meta.maxCombo, COMBO_ASCENDANT_HITS)}/${COMBO_ASCENDANT_HITS}`;
        case "kill_streak_25": return `streak ${Math.min(player.killStreak, 25)}/25`;
        case "kill_streak_30": return `streak ${Math.min(player.killStreak, 30)}/30`;
        case "revenant_slayer": return `${Math.min(prog.mobKills["frost_revenant"] ?? 0, REVENANT_SLAYER_KILLS)}/${REVENANT_SLAYER_KILLS}`;
        case "tower_keeper": return `${Math.min(prog.meta.sanctumVisits, TOWER_KEEPER_COUNT)}/${TOWER_KEEPER_COUNT}`;
        case "combo_godlike": return `${Math.min(prog.meta.maxCombo, COMBO_GODLIKE_HITS)}/${COMBO_GODLIKE_HITS}`;
        case "kill_streak_35": return `streak ${Math.min(player.killStreak, 35)}/35`;
        case "specter_slayer": return `${Math.min(prog.mobKills["glacier_specter"] ?? 0, SPECTER_SLAYER_KILLS)}/${SPECTER_SLAYER_KILLS}`;
        case "beacon_keeper": return `${Math.min(prog.meta.beaconLights, BEACON_KEEPER_COUNT)}/${BEACON_KEEPER_COUNT}`;
        case "combo_transcendent": return `${Math.min(prog.meta.maxCombo, COMBO_TRANSCENDENT_HITS)}/${COMBO_TRANSCENDENT_HITS}`;
        case "banshee_slayer": return `${Math.min(prog.mobKills["aurora_banshee"] ?? 0, BANSHEE_SLAYER_KILLS)}/${BANSHEE_SLAYER_KILLS}`;
        case "cairn_keeper": return `${Math.min(prog.meta.cairnVisits, CAIRN_KEEPER_COUNT)}/${CAIRN_KEEPER_COUNT}`;
        case "kill_streak_40": return `streak ${Math.min(player.killStreak, 40)}/40`;
        case "combo_celestial": return `${Math.min(prog.meta.maxCombo, COMBO_CELESTIAL_HITS)}/${COMBO_CELESTIAL_HITS}`;
        case "harbinger_slayer": return `${Math.min(prog.mobKills["rime_harbinger"] ?? 0, HARBINGER_SLAYER_KILLS)}/${HARBINGER_SLAYER_KILLS}`;
        case "anvil_smith": return `${Math.min(prog.meta.anvilStrikes, ANVIL_SMITH_COUNT)}/${ANVIL_SMITH_COUNT}`;
        case "kill_streak_45": return `streak ${Math.min(player.killStreak, 45)}/45`;
        case "combo_divine": return `${Math.min(prog.meta.maxCombo, COMBO_DIVINE_HITS)}/${COMBO_DIVINE_HITS}`;
        case "void_slayer": return `${Math.min(prog.mobKills["void_phantom"] ?? 0, VOID_SLAYER_KILLS)}/${VOID_SLAYER_KILLS}`;
        case "obelisk_keeper": return `${Math.min(prog.meta.obeliskVisits, OBELISK_KEEPER_COUNT)}/${OBELISK_KEEPER_COUNT}`;
        case "kill_streak_50": return `streak ${Math.min(player.killStreak, 50)}/50`;
        case "combo_eternal": return `${Math.min(prog.meta.maxCombo, COMBO_ETERNAL_HITS)}/${COMBO_ETERNAL_HITS}`;
        case "colossus_slayer": return `${Math.min(prog.mobKills["shatter_colossus"] ?? 0, COLOSSUS_SLAYER_KILLS)}/${COLOSSUS_SLAYER_KILLS}`;
        case "monolith_keeper": return `${Math.min(prog.meta.monolithVisits, MONOLITH_KEEPER_COUNT)}/${MONOLITH_KEEPER_COUNT}`;
        case "kill_streak_55": return `streak ${Math.min(player.killStreak, 55)}/55`;
        case "combo_immortal": return `${Math.min(prog.meta.maxCombo, COMBO_IMMORTAL_HITS)}/${COMBO_IMMORTAL_HITS}`;
        case "oracle_slayer": return `${Math.min(prog.mobKills["frostveil_oracle"] ?? 0, ORACLE_SLAYER_KILLS)}/${ORACLE_SLAYER_KILLS}`;
        case "font_keeper": return `${Math.min(prog.meta.fontVisits, FONT_KEEPER_COUNT)}/${FONT_KEEPER_COUNT}`;
        case "kill_streak_60": return `streak ${Math.min(player.killStreak, 60)}/60`;
        case "combo_zenith": return `${Math.min(prog.meta.maxCombo, COMBO_ZENITH_HITS)}/${COMBO_ZENITH_HITS}`;
        case "tyrant_slayer": return `${Math.min(prog.mobKills["glacial_tyrant"] ?? 0, TYRANT_SLAYER_KILLS)}/${TYRANT_SLAYER_KILLS}`;
        case "brazier_keeper": return `${Math.min(prog.meta.brazierVisits, BRAZIER_KEEPER_COUNT)}/${BRAZIER_KEEPER_COUNT}`;
        case "kill_streak_65": return `streak ${Math.min(player.killStreak, 65)}/65`;
        case "combo_supreme": return `${Math.min(prog.meta.maxCombo, COMBO_SUPREME_HITS)}/${COMBO_SUPREME_HITS}`;
        case "archon_slayer": return `${Math.min(prog.mobKills["permafrost_archon"] ?? 0, ARCHON_SLAYER_KILLS)}/${ARCHON_SLAYER_KILLS}`;
        case "sigil_keeper": return `${Math.min(prog.meta.sigilVisits, SIGIL_KEEPER_COUNT)}/${SIGIL_KEEPER_COUNT}`;
        case "kill_streak_70": return `streak ${Math.min(player.killStreak, 70)}/70`;
        case "combo_paragon": return `${Math.min(prog.meta.maxCombo, COMBO_PARAGON_HITS)}/${COMBO_PARAGON_HITS}`;
        case "sovereign_slayer": return `${Math.min(prog.mobKills["rime_sovereign"] ?? 0, SOVEREIGN_SLAYER_KILLS)}/${SOVEREIGN_SLAYER_KILLS}`;
        case "crown_keeper": return `${Math.min(prog.meta.crownVisits, CROWN_KEEPER_COUNT)}/${CROWN_KEEPER_COUNT}`;
        case "regent_slayer": return `${Math.min(prog.mobKills["aurora_regent"] ?? 0, REGENT_SLAYER_KILLS)}/${REGENT_SLAYER_KILLS}`;
        case "prism_keeper": return `${Math.min(prog.meta.prismVisits, PRISM_KEEPER_COUNT)}/${PRISM_KEEPER_COUNT}`;
        case "kill_streak_80": return `streak ${Math.min(player.killStreak, 80)}/80`;
        case "combo_radiant": return `${Math.min(prog.meta.maxCombo, COMBO_RADIANT_HITS)}/${COMBO_RADIANT_HITS}`;
        case "ascendant_slayer": return `${Math.min(prog.mobKills["void_ascendant"] ?? 0, ASCENDANT_SLAYER_KILLS)}/${ASCENDANT_SLAYER_KILLS}`;
        case "anchor_keeper": return `${Math.min(prog.meta.anchorVisits, ANCHOR_KEEPER_COUNT)}/${ANCHOR_KEEPER_COUNT}`;
        case "kill_streak_85": return `streak ${Math.min(player.killStreak, 85)}/85`;
        case "combo_luminous": return `${Math.min(prog.meta.maxCombo, COMBO_LUMINOUS_HITS)}/${COMBO_LUMINOUS_HITS}`;
        case "crystalwarden_slayer": return `${Math.min(prog.mobKills["crystal_warden"] ?? 0, CRYSTALWARDEN_SLAYER_KILLS)}/${CRYSTALWARDEN_SLAYER_KILLS}`;
        case "nexus_keeper": return `${Math.min(prog.meta.nexusVisits, NEXUS_KEEPER_COUNT)}/${NEXUS_KEEPER_COUNT}`;
        case "kill_streak_90": return `streak ${Math.min(player.killStreak, 90)}/90`;
        case "combo_resplendent": return `${Math.min(prog.meta.maxCombo, COMBO_RESPLENDENT_HITS)}/${COMBO_RESPLENDENT_HITS}`;
        case "exarch_slayer": return `${Math.min(prog.mobKills["frostbound_exarch"] ?? 0, EXARCH_SLAYER_KILLS)}/${EXARCH_SLAYER_KILLS}`;
        case "reliquary_keeper": return `${Math.min(prog.meta.reliquaryVisits, RELIQUARY_KEEPER_COUNT)}/${RELIQUARY_KEEPER_COUNT}`;
        case "kill_streak_95": return `streak ${Math.min(player.killStreak, 95)}/95`;
        case "combo_majestic": return `${Math.min(prog.meta.maxCombo, COMBO_MAJESTIC_HITS)}/${COMBO_MAJESTIC_HITS}`;
        case "primarch_slayer": return `${Math.min(prog.mobKills["glacier_primarch"] ?? 0, PRIMARCH_SLAYER_KILLS)}/${PRIMARCH_SLAYER_KILLS}`;
        case "throne_keeper": return `${Math.min(prog.meta.throneVisits, THRONE_KEEPER_COUNT)}/${THRONE_KEEPER_COUNT}`;
        case "kill_streak_100": return `streak ${Math.min(player.killStreak, 100)}/100`;
        case "combo_imperial": return `${Math.min(prog.meta.maxCombo, COMBO_IMPERIAL_HITS)}/${COMBO_IMPERIAL_HITS}`;
        case "avatar_slayer": return `${Math.min(prog.mobKills["rime_avatar"] ?? 0, AVATAR_SLAYER_KILLS)}/${AVATAR_SLAYER_KILLS}`;
        case "rime_oracle_keeper": return `${Math.min(prog.meta.oracleVisits, RIME_ORACLE_KEEPER_COUNT)}/${RIME_ORACLE_KEEPER_COUNT}`;
        case "kill_streak_105": return `streak ${Math.min(player.killStreak, 105)}/105`;
        case "combo_cataclysmic": return `${Math.min(prog.meta.maxCombo, COMBO_CATACLYSMIC_HITS)}/${COMBO_CATACLYSMIC_HITS}`;
        case "paragon_slayer": return `${Math.min(prog.mobKills["aurora_paragon"] ?? 0, PARAGON_SLAYER_KILLS)}/${PARAGON_SLAYER_KILLS}`;
        case "aurora_sanctum_keeper": return `${Math.min(prog.meta.auroraSanctumVisits, AURORA_SANCTUM_KEEPER_COUNT)}/${AURORA_SANCTUM_KEEPER_COUNT}`;
        case "kill_streak_110": return `streak ${Math.min(player.killStreak, 110)}/110`;
        case "combo_mythic": return `${Math.min(prog.meta.maxCombo, COMBO_MYTHIC_HITS)}/${COMBO_MYTHIC_HITS}`;
        case "frostlord_slayer": return `${Math.min(prog.mobKills["eternal_frostlord"] ?? 0, FROSTLORD_SLAYER_KILLS)}/${FROSTLORD_SLAYER_KILLS}`;
        case "eternal_flame_keeper": return `${Math.min(prog.meta.eternalFlameVisits, ETERNAL_FLAME_KEEPER_COUNT)}/${ETERNAL_FLAME_KEEPER_COUNT}`;
        case "kill_streak_115": return `streak ${Math.min(player.killStreak, 115)}/115`;
        case "combo_ultimate": return `${Math.min(prog.meta.maxCombo, COMBO_ULTIMATE_HITS)}/${COMBO_ULTIMATE_HITS}`;
        case "titan_slayer": return `${Math.min(prog.mobKills["shard_titan"] ?? 0, TITAN_SLAYER_KILLS)}/${TITAN_SLAYER_KILLS}`;
        case "shard_monolith_keeper": return `${Math.min(prog.meta.shardMonolithVisits, SHARD_MONOLITH_KEEPER_COUNT)}/${SHARD_MONOLITH_KEEPER_COUNT}`;
        case "kill_streak_120": return `streak ${Math.min(player.killStreak, 120)}/120`;
        case "combo_apocalyptic": return `${Math.min(prog.meta.maxCombo, COMBO_APOCALYPTIC_HITS)}/${COMBO_APOCALYPTIC_HITS}`;
        case "nemesis_slayer": return `${Math.min(prog.mobKills["glacial_nemesis"] ?? 0, NEMESIS_SLAYER_KILLS)}/${NEMESIS_SLAYER_KILLS}`;
        case "nemesis_shrine_keeper": return `${Math.min(prog.meta.nemesisShrineVisits, NEMESIS_SHRINE_KEEPER_COUNT)}/${NEMESIS_SHRINE_KEEPER_COUNT}`;
        case "kill_streak_125": return `streak ${Math.min(player.killStreak, 125)}/125`;
        case "combo_singular": return `${Math.min(prog.meta.maxCombo, COMBO_SINGULAR_HITS)}/${COMBO_SINGULAR_HITS}`;
        case "kill_streak_75": return `streak ${Math.min(player.killStreak, 75)}/75`;
        case "combo_exalted": return `${Math.min(prog.meta.maxCombo, COMBO_EXALTED_HITS)}/${COMBO_EXALTED_HITS}`;
        case "level_5": return `Lv ${Math.min(player.level, 5)}/5`;
        case "level_10": return `Lv ${Math.min(player.level, 10)}/10`;
        case "level_15": return `Lv ${Math.min(player.level, 15)}/15`;
        case "level_20": return `Lv ${Math.min(player.level, 20)}/20`;
        case "kill_100": return `${Math.min(prog.totalKills, 100)}/100`;
        case "boss_slayer": return "slay Behemoth";
        case "kill_streak_5": return `streak ${Math.min(player.killStreak, 5)}/5`;
        case "kill_streak_10": return `streak ${Math.min(player.killStreak, 10)}/10`;
        case "frostmere_explorer": return "visit Frostmere";
        case "outskirts_scout": return "visit Outskirts";
        case "rift_watcher": return "visit the rift";
        case "story_complete": return "complete story chain";
        case "daily_sweep": return "complete all dailies";
        default: {
          for (const b of ELITE_BATCHES.filter((batch) => batch.firstStage >= 636)) {
            if (id === b.mob.slayerAchievementId) return `${Math.min(prog.mobKills[b.mob.id] ?? 0, REGISTRY_ELITE_SLAYER_KILLS)}/${REGISTRY_ELITE_SLAYER_KILLS}`;
            if (id === b.pickup.keeperAchievementId) return `${Math.min((prog.meta[b.pickup.visitMetaKey as keyof typeof prog.meta] as number) ?? 0, REGISTRY_KEEPER_COUNT)}/${REGISTRY_KEEPER_COUNT}`;
            if (id === b.killStreak.achievementId) return `streak ${Math.min(player.killStreak, b.killStreak.kills)}/${b.killStreak.kills}`;
            if (id === b.combo.achievementId) return `${Math.min(prog.meta.maxCombo, b.combo.hits)}/${b.combo.hits}`;
          }
          return null;
        }
      }
    };
    return ACHIEVEMENTS.map((a) => {
      if (unlocked.has(a.id)) return `✓ ${a.title}`;
      const p = progressFor(a.id);
      return p ? `· ${a.title} (${p})` : `· ${a.title}`;
    });
  }

  private parseEquipped(raw: string): Record<string, string> {
    try {
      return JSON.parse(raw || "{}") as Record<string, string>;
    } catch {
      return {};
    }
  }

  private applyEquippedCosmetics(player: Player, equipped: Record<string, string>) {
    player.equippedSkin = equipped.skin || "";
    player.equippedNameplate = equipped.nameplate || "";
    player.equippedWeapon = equipped.weapon_skin || "";
    player.equippedMount = equipped.mount === MOUNT_ID ? MOUNT_ID : "";
  }

  onCreate() {
    // Give clients more time while mobs initialize (default ~15s is too short at scale).
    this.setSeatReservationTime(60);
    this.setState(new WorldState());
    this.state.bountyMob = dailyBountyMob(todayDateStr());
    this.mobSystem.init(this.state.mobs);
    this.setSimulationInterval(() => this.update(), 1000 / TICK_RATE);

    this.onMessage("move", (client, msg: MoveMessage) => {
      const player = this.state.players.get(client.sessionId);
      if (!player || player.hp <= 0) return;
      const cls = CLASSES[player.characterClass as CharacterClass] ?? CLASSES.warrior;
      const mountMult = player.equippedMount === MOUNT_ID ? MOUNT_SPEED_MULT : 1;
      const breathMult = this.combat.getMoveSpeedMult(client.sessionId, Date.now());
      const speed = MOVE_SPEED * cls.speed * mountMult * breathMult * (1 / TICK_RATE);
      player.x += msg.dx * speed;
      player.z += msg.dz * speed;
      player.rotation = msg.rotation;
      player.animation = Math.abs(msg.dx) > 0.01 || Math.abs(msg.dz) > 0.01 ? "run" : "idle";
      const half = 95;
      player.x = Math.max(-half, Math.min(half, player.x));
      player.z = Math.max(-half, Math.min(half, player.z));
      const visit = this.progressStore.trackZoneVisit(client.sessionId, player.x, player.z, player);
      if (visit.newAchievements.length) {
        client.send("achievement", { ids: visit.newAchievements });
        void this.progressStore.persist(client.sessionId, player);
      }
      if (visit.updated || visit.newReady.length) {
        for (const title of visit.newReady) client.send("questReady", { title });
        if (visit.updated) {
          const snap = this.progressStore.getQuestSnapshot(client.sessionId);
          if (snap) client.send("quests", snap);
        }
      }
    });

    this.onMessage("attack", (client, msg: { mobId?: string }) => {
      const player = this.state.players.get(client.sessionId);
      if (!player || !msg.mobId) return;
      const mob = this.state.mobs.get(msg.mobId);
      if (!mob) return;

      const now = Date.now();
      const auth = client.auth as AuthData;
      const result = this.combat.tryAttack(player, mob, client.sessionId, now, this.state.whiteoutActive);
      if (!result) return;

      this.broadcast("combat", { type: "hit", mobId: msg.mobId, damage: result.damage, attacker: player.name, crit: result.crit, combo: result.combo });

      for (const title of result.newQuestReady) {
        client.send("questReady", { title });
        const snap = this.progressStore.getQuestSnapshot(client.sessionId);
        if (snap) client.send("quests", snap);
      }
      if (result.newAchievements.length) {
        client.send("achievement", { ids: result.newAchievements });
        void this.progressStore.persist(client.sessionId, player);
      }

      if (result.killed) {
        void this.combat.onMobKilled(player, mob, client.sessionId, this, client, now, this.killOpts(mob));
      }
    });

    this.onMessage("heal", (client) => {
      const player = this.state.players.get(client.sessionId);
      if (!player) return;
      const now = Date.now();
      const result = this.combat.tryAbility(player, client.sessionId, now, undefined, this.state.mobs);
      if (!result?.healAmount) return;
      const ready = this.progressStore.trackHealCast(client.sessionId);
      const abilityReady = this.progressStore.trackAbilityUse(client.sessionId);
      for (const title of [...ready, ...abilityReady]) client.send("questReady", { title });
      if (ready.length || abilityReady.length) {
        const snap = this.progressStore.getQuestSnapshot(client.sessionId);
        if (snap) client.send("quests", snap);
      }
      this.broadcast("combat", {
        type: "heal",
        amount: result.healAmount,
        abilityId: result.abilityId,
        healer: player.name,
        x: player.x,
        z: player.z,
      });
    });

    this.onMessage("ability", (client, msg: { mobId?: string }) => {
      const player = this.state.players.get(client.sessionId);
      if (!player) return;
      const now = Date.now();
      const result = this.combat.tryAbility(player, client.sessionId, now, msg.mobId, this.state.mobs);
      if (!result) return;

      const abilityReady = this.progressStore.trackAbilityUse(client.sessionId);
      for (const title of abilityReady) client.send("questReady", { title });
      if (abilityReady.length) {
        const snap = this.progressStore.getQuestSnapshot(client.sessionId);
        if (snap) client.send("quests", snap);
      }

      if (result.healAmount) {
        const ready = this.progressStore.trackHealCast(client.sessionId);
        for (const title of ready) client.send("questReady", { title });
        if (ready.length) {
          const snap = this.progressStore.getQuestSnapshot(client.sessionId);
          if (snap) client.send("quests", snap);
        }
        this.broadcast("combat", {
          type: "heal",
          amount: result.healAmount,
          abilityId: result.abilityId,
          healer: player.name,
          x: player.x,
          z: player.z,
        });
        return;
      }

      this.broadcast("combat", {
        type: "ability",
        abilityId: result.abilityId,
        attacker: player.name,
        x: player.x,
        z: player.z,
        targetMobId: msg.mobId ?? "",
      });

      const readyFromAbility = new Set<string>();
      const achFromAbility = new Set<string>();
      for (const hit of result.hits ?? []) {
        if (result.abilityId === "frost_nova") {
          this.mobSystem.applySlow(hit.mobId, this.state.mobs, now);
        }
        if (result.abilityId === "shield_bash") {
          const hitMob = this.state.mobs.get(hit.mobId);
          if (hitMob?.mobType === "frost_captain") {
            this.mobSystem.applySlow(hit.mobId, this.state.mobs, now, 0.55, 1600);
          }
        }
        this.broadcast("combat", {
          type: "hit",
          mobId: hit.mobId,
          damage: hit.damage,
          crit: hit.crit,
          attacker: player.name,
          ability: true,
        });
        for (const title of hit.newQuestReady ?? []) readyFromAbility.add(title);
        for (const id of hit.newAchievements ?? []) achFromAbility.add(id);
        const mob = this.state.mobs.get(hit.mobId);
        if (hit.killed && mob) {
          void this.combat.onMobKilled(player, mob, client.sessionId, this, client, now, this.killOpts(mob));
        }
      }
      if (readyFromAbility.size) {
        for (const title of readyFromAbility) client.send("questReady", { title });
        const snap = this.progressStore.getQuestSnapshot(client.sessionId);
        if (snap) client.send("quests", snap);
      }
      if (achFromAbility.size) {
        client.send("achievement", { ids: [...achFromAbility] });
        void this.progressStore.persist(client.sessionId, player);
      }
    });

    this.onMessage("claimQuest", (client, msg: { questId?: string }) => {
      const player = this.state.players.get(client.sessionId);
      if (!player || !msg.questId) return;
      const ok = this.progressStore.claimQuest(client.sessionId, msg.questId, player);
      if (!ok) return;
      void this.progressStore.persist(client.sessionId, player);
      const snap = this.progressStore.getQuestSnapshot(client.sessionId);
      if (snap) client.send("quests", snap);
    });

    this.onMessage("claimStarterQuest", (client, msg: { questId?: string }) => {
      const player = this.state.players.get(client.sessionId);
      if (!player || !msg.questId) return;
      const ok = this.progressStore.claimStarterQuest(client.sessionId, msg.questId, player);
      if (!ok) return;
      void this.progressStore.persist(client.sessionId, player);
      const snap = this.progressStore.getQuestSnapshot(client.sessionId);
      if (snap) client.send("quests", snap);
    });

    this.onMessage("interactQuestGiver", (client) => {
      const player = this.state.players.get(client.sessionId);
      if (!player) return;
      if (!nearQuestGiver(player.x, player.z)) {
        client.send("questGiver", { type: "noop", reason: "too_far" });
        return;
      }
      const turned = this.progressStore.turnInAllQuests(client.sessionId, player);
      if (!turned.turned.length) {
        client.send("questGiver", { type: "noop", reason: "nothing_ready" });
        return;
      }
      void this.progressStore.persist(client.sessionId, player);
      client.send("questGiver", { type: "turnIn", quests: turned.turned, storyFinale: turned.storyFinale });
      if (turned.storyFinale) {
        this.broadcast("announce", { text: `${player.name} completed the Vale story — the knight salutes their champion.` });
      }
      if (turned.newAchievements.length) {
        client.send("achievement", { ids: turned.newAchievements });
      }
      const snap = this.progressStore.getQuestSnapshot(client.sessionId);
      if (snap) client.send("quests", snap);
    });

    this.onMessage("sellInventory", (client, msg: { slotIndex?: number; sellAll?: boolean }) => {
      const player = this.state.players.get(client.sessionId);
      if (!player) return;
      let gold = 0;
      if (msg.sellAll) gold = this.progressStore.sellJunk(client.sessionId, player);
      else if (msg.slotIndex !== undefined) gold = this.progressStore.sellSlot(client.sessionId, msg.slotIndex, player);
      if (!gold) return;
      void this.progressStore.persist(client.sessionId, player);
      const prog = this.progressStore.get(client.sessionId);
      if (prog) client.send("inventory", { slots: prog.inventory, goldEarned: gold });
    });

    this.onMessage("chat", (client, msg: { text: string }) => {
      const player = this.state.players.get(client.sessionId);
      if (!player || !msg.text?.trim()) return;
      const now = Date.now();
      if (now - (this.lastChatAt.get(client.sessionId) ?? 0) < 2000) return;
      this.lastChatAt.set(client.sessionId, now);
      const text = msg.text.trim().slice(0, 200);

      if (text.startsWith("/")) {
        const cmd = text.slice(1).split(/\s+/)[0]?.toLowerCase();
        if (cmd === "help") {
          client.send("chat", {
            from: "System",
            text: "Commands: /help /events /zones /combo /drake /shaman /warden /revenant /specter /banshee /harbinger /void /colossus /oracle /tyrant /archon /sovereign /regent /ascendant /crystalwarden /exarch /primarch /avatar /paragon /frostlord /titan /nemesis /devourer /omega /singularity /terminus /anomaly /vapotheosis /parallax /vsynthesis /quantum /rterminus /fpinnacle /fapotheosis /vrequiem /fterminus /vcascade /fnexus /vobelisk /fapogee /vapogee /fculm /rculm /fzenith /aurzen /frobel /glculm /finf /einf /fnebula /gltrans /ftrans /glexalt /fsupreme /gldom /fparagon /glman /favatar /glarch /fsovereign /glcol /ftitan /rmnem /fdev /glora /fprophet /rmanom /fcatalyst /glconv /fsynth /glfrac /fhor /gllum /flum /glrad /fresp /glspec /finc /glprism /firid /glveil /fopal /glnim /frefl /glpen /feff /gleeph /flust /glcor /fspl /glsci /faure /glphos /fcel /gleth /fsubl /glnum /ftran /glsanc /fbeat /glglor /fensh /glhall /fcons /glano /ford /glvest /finv /glem /fapex /glexl /fasc /gven /fmagn /glcrwn /fult /glev /fparam /gill /fgrand /greg /freno /gnobl /fmagnif /glem /fmajes /glsov /fimp /gldyn /fmon /glop /femp /gldiv /fomni /glmy /fgod /glcel /fhier /glsac /fhk /gltp /fwb /glom /faeon /glhyp /fepoch /glecl /fchr /glcon /ftime /glmae /fstorm /glemp /fsky /glnet /fvoid /glastr /fdawn /glsol /fday /gleq /fsun /glzen /fstar /glnoc /fmoon /glumb /fecl /glcre /fdusk /gllim /fgk /glten /fnf /glves /ftw /glnlx /fdrk /glnv /fuw /glrs /fsw /glmv /fmrn /glglv /fglw /gldsw /fdwk /glnsh /fshw /glsgl /fglm /glvgl /fglo /glstr /fstr /glghl /fhlw /gldem /femb /glwcd /fwrw /glsgm /fspw /glcbr /fchl /glbst /fblk /glfwn /fwin /glent /fnkp /glvdn /fdwn /glsvl /fsvl /glmvl /fmvl /gleclv /feclv /gldsk /fdsk /glngl /fngr /glvem /fvem /glsfl /fsfl /glsld /fsld /glgtd /fgtd /gldfl /fdfl /glcgl /fcgl /glfhl /fhld /glbmn /fbmn /glesh /fesh /glabm /fabm /glrtw /frtw /glgst /fgst /glvmi /fvmi /gldch /fdch /glfwr /ffwr /glsrm /fsrm /glvch /fvch /glbvd /fbvd /glert /fert /glcab /fcab /glrgl /frgl /glmsp /fmsp /glvhz /fvhz /glgvl /fgvl /glsch /fsch /gldrm /fdrm /glfvn /ffvn /glbem /fbem /glegl /fegl /glacl /facl /glrmn /frmn /glgve /fgve /glvsp /fvsp /glgsh /fgsh /glsdp /fsdp /gldgl /fdgl /glfwd /ffwd /glbrm /fbrm /glevl /fevl /glcfr /fcfr /glmgl /fmgl /glssc /fssc /glnvn /fnvn /glvdp /fvdp /glavl /favl /glrsh /frsh /glgch /fgch /glvrm /fvrm /glgdp /fgdp /glsve /fsve /gldwi /fdwi /glfgl /ffgl /glbsd /fbsd /glenw /fenw /glabv /fabv /glabc /fabc /glabs /fabs /glabd /fabd /glabr /fabr /glabg /fabg /glabm /fabm /glabh /fabh /glas1 /fas1 /glas2 /fas2 /glabf /fabf /glabt /fabt /glaf1 /faf1 /glabe /fabe /glas3 /fas3 /glam1 /fam1 /glag1 /fag1 /glabp /fabp /glav1 /fav1 /glar1 /far1 /glam2 /fam2 /glas4 /fas4 /glac1 /fac1 /glat1 /fat1 /glabn /fabn /glabw /fabw /glabb /fabb /glas5 /fas5 /glaw1 /faw1 /glad1 /fad1 /glaf2 /faf2 /glas6 /fas6 /glabi /fabi /glaw2 /faw2 /glas7 /fas7 /glabl /fabl /glad2 /fad2 /glav2 /fav2 /glar2 /far2 /glag2 /fag2 /glriv /friv /glric /fric /glris /fris /glrid /frid /glrir /frir /glrig /frig /glrim /frim /glrih /frih /glrs1 /frs1 /glrs2 /frs2 /glvmr /fvmr /glapk /fapk /glrvl /frvl /glgrh /fgrh /glgsp /fgsp /glsmr /fsmr /gldfr /fdfr /glfpk /ffpk /glbvl /fbvl /glemr /femr /glnsp /fnsp /glsrh /fsrh /glhzm /fhzm /glcfl /fcfl /globr /fobr /gltwp /ftwp /glfwt /ffwt /glsgn /fsgn /glcdp /fcdp /glntm /fntm /glagl /fagl /glrtn /frtn /glgfn /fgfn /glvcg /fvcg /glgrf /fgrf /glshf /fshf /gldtn /fdtn /glfcg /ffcg /glbfn /fbfn /glecr /fecr /glnfn /fnfn /glscg /fscg /glhtn /fhtn /glccg /fccg /globf /fobf /gltwf /ftwf /glftn /fftn /glsth /fsth /glcrg /fcrg /glncg /fncg /glafn /fafn /glrcg /frcg /glgtn /fgtn /glvfn /fvfn /glgrc /fgrc /glshc /fshc /gldcg /fdcg /glffn /fffn /glbcg /fbcg /gletn /fetn /glncr /fncr /glsfn /fsfn /glhcg /fhcg /glctn /fctn /glocg /focg /glttn /fttn /glfgl /ffgl /glsdc /fsdc /glcth /fcth /glnth /fnth /glacg /facg /glrfn /frfn /glgcg /fgcg /glvtn /fvtn /glgrt /fgrt /glstn /fstn /gldfn /fdfn /glfms /ffms /glblt /fblt /glefn /fefn /glntn /fntn /glstr /fstr /glhfn /fhfn /glcgl /fcgl /glotn /fotn /gltcg /ftcg /glglc /fglc /glsdg /fsdg /glcgn /fcgn /glngl /fngl /glatn /fatn /glrgn /frgn /glggn /fggn /glvgn /fvgn /glgmg /fgmg /glsgw /fsgw /gldgl /fdgl /glfmi /ffmi /glbgn /fbgn /glegn /fegn /glngn /fngn /glstg /fstg /glhgn /fhgn /glcms /fcms /glogn /fogn /gltgn /ftgn /glfhv /ffhv /glsdm /fsdm /glcrm /fcrm /glnms /fnms /glams /fams /glrms /frms /glgms /fgms /glvms /fvms /glgmm /fgmm /glssm /fssm /gldms /fdms /glfwl /ffwl /glbms /fbms /glems /fems /glnmr /fnmr /glstm /fstm /glhms /fhms /glcwl /fcwl /gloms /foms /gltms /ftms /glfbg /ffbg /glsbg /fsbg /glcbg /fcbg /glnbg /fnbg /glrbg /frbg /glgbg /fgbg /glvbg /fvbg /glgrb /fgrb /glshb /fshb /gldbg /fdbg /glfpl /ffpl /glbbg /fbbg /glebg /febg /glnbo /fnbo /glsbo /fsbo /glhbo /fhbo /glcpd /fcpd /globo /fobo /gltbo /ftbo /glfme /ffme /glspo /fspo /glcpo /fcpo /glnme /fnme /glame /fame /glrpd /frpd /glgme /fgme /glvme /fvme /glgmi /fgmi /glsme /fsme /gldme /fdme /glflk /fflk /glbme /fbme /gleme /feme /glnmi /fnmi /glslk /fslk /glhmr /fhmr /glclk /fclk /glomr /fomr /gltmr /ftmr /glfcr /ffcr /glshm /fshm /glcmr /fcmr /glnlk /fnlk /glalk /falk /glrlk /frlk /glglk /fglk /glvlk /fvlk /glgrl /fgrl /glshk /fshk /gldlk /fdlk /glfsa /ffsa /glbkl /fbkl /glelk /felk /glnlq /fnlq /glsse /fsse /glhlz /fhlz /glcsa /fcsa /glolk /folk /gltlk /ftlk /glfsh /ffsh /glsdk /fsdk /glckl /fckl /glnsh /fnsh /glash /fash /glrfs /frfs /glgsh /fgsh /glvsh /fvsh /glgsr /fgsr /glssh /fssh /gldsh /fdsh /glftd /fftd /glbsh /fbsh /glesr /fesr /glnsr /fnsr /glssr /fssr /glhsr /fhsr /glcsr /fcsr /glosr /fosr /gltsr /ftsr /glfbr /ffbr /glshs /fshs /glcys /fcys /glntd /fntd /glabm /fabm /glrpk /frpk /glgvl /fgvl /glvpk /fvpk /glgmo /fgmo /glspk /fspk /gldvl /fdvl /glfmo /ffmo /glbpk /fbpk /glepk /fepk /glnwl /fnwl /glsrg /fsrg /glgwl /fgwl /glcwd /fcwd /globm /fobm /gltwg /ftwg /glfkn /ffkn /glshp /fshp /glcym /fcym /glnkn /fnkn /glawr /fawr /glbrc /fbrc /gldrh /fdrh /glels /fels /glgvf /fgvf /glhlp /fhlp /glivl /fivl /gljng /fjng /glklw /fklw /gllmp /flmp /glmst /fmst /glngh /fngh /glopr /fopr /glplg /fplg /glqst /fqst /glrvn /frvn /glslv /fslv /gltnd /ftnd /gluvl /fuvl /glvwd /fvwd /glwhl /fwhl /glxmr /fxmr /glylk /fylk /glzcr /fzcr /glagr /fagr /glbmp /fbmp /glcfd /fcfd /gldhl /fdhl /glewd /fewd /glfld /ffld /glgld /fgld /glhrn /fhrn /glivw /fivw /gljwl /fjwl /glklm /fklm /gllrc /flrc /glmnt /fmnt /glnrc /fnrc /glprl /fprl /glqmr /fqmr /glrst /frst /glspr /fspr /gltbr /ftbr /gluvn /fuvn /glvlt /fvlt /glwld /fwld /glxnl /fxnl /glyrn /fyrn /glzph /fzph /glstw /fstw /glgpk /fgpk /glhzw /fhzw /gligl /figl /gljpf /fjpf /glkgm /fkgm /gllcg /flcg /glmrw /fmrw /glntw /fntw /glopg /fopg /glpfm /fpfm /glqpk /fqpk /glrbf /frbf /glspm /fspm /gltpc /ftpc /glupk /fupk /glvdw /fvdw /glwlf /fwlf /glxpk /fxpk /glyrg /fyrg /glzwd /fzwd /glaml /faml /glbrp /fbrp /glcbm /fcbm /gldwc /fdwc /glerg /ferg /glflw /fflw /glgnp /fgnp /glhcf /fhcf /glirm /firm /gljsc /fjsc /glksw /fksw /gllnp /flnp /glmtw /fmtw /glnbf /fnbf /globp /fobp /glpyw /fpyw /glqlf /fqlf /glrvc /frvc /glslm /fslm /glthp /fthp /gluvv /fuvv /glvgw /fvgw /glwsf /fwsf /glxyp /fxyp /glydc /fydc /glzpm /fzpm /glasw /fasw /glbkf /fbkf /glcdp /fcdp /gldrw /fdrw /gledc /fedc /glfnv /ffnv /glgrf /fgrf /glhtm /fhtm /glicw /ficw /gljpn /fjpn /glkpf /fkpf /gllhc /flhc /glmsp /fmsp /glngw /fngw /glorw /forw /glptf /fptf /glqlw /fqlw /glrsp /frsp /glshl /fshl /gltnw /ftnw /glumf /fumf /glvlp /fvlp /glwhs /fwhs /glxnm /fxnm /glyrf /fyrf /glzfw /fzfw /glarc /farc /glbkn /fbkn /glcrp /fcrp /gldmw /fdmw /glecp /fecp /glflm /fflm /glgrk /fgrk /glhlf /fhlf /glivc /fivc /gljsv /fjsv /glkyp /fkyp /gllzm /flzm /glmlc /fmlc /glnvc /fnvc /glopw /fopw /glptf /fptf /glqzv /fqzv /glrhp /frhp /glsod /fsod /gltpz /ftpz /glumw /fumw /glvmf /fvmf /glwfc /fwfc /glxlf /glytw /glzrp /glamb /glbsp /glcbc /gldmf /glfds /glhmv /glimf /gljtw /glkrp /gllzf /glmgc /glnph /glolf /glprd /glspw /gltlp /glulf /glvnc /glxnt /glyrp /glzlk /gladm /glbsw /glcrf /gldsp /gleum /glflt /glgln /glhkn /gliof /gljdv /glkrm /gllpd /glmzf /glntp /glofn /glonx /glpgf /glrtc /glspf /gltrm /glufn /glvsv /glwls /glxnf /glytv /glzsk /glact /glbrk /glcst /gldnb /glecf /glfch /glhld /glilk /gljdf /glkzk /gllbr /glmrg /glnpr /glork /glprg /glqtf /glrhn /glscp /gltnz /gluvr /glvsw /glwlm /glxlc /glspp /glthc /fxlf /fytw /fzrp /famb /fbsp /fcbc /fdmf /ffds /fhmv /fimf /fjtw /fkrp /flzf /fmgc /fnph /folf /fprd /ftlp /fulf /fvnc /fxnt /fyrp /fzlk /fadm /fbsw /fcrf /fdsp /feum /fflt /fgln /fhkn /fiof /fjdv /fkrm /flpd /fmzf /fntp /fofn /fonx /fpgf /frtc /fspf /ftrm /fufn /fvsv /fwls /fxnf /fytv /fzsk /fact /fbrk /fcst /fdnb /fecf /ffch /filk /fjdf /fkzk /flbr /fmrg /fnpr /fork /fprg /fqtf /frhn /fscp /ftnz /fuvr /fvsw /fwlm /fxlc /fspp /fthc /fbfg /fdfg /fffg /fgfg /fhfg /fjfg /fkfg /flfg /fmfg /fnfg /fpfg /frfg /fsfg /ftfg /fvfg /fwfg /fbgg /fdgg /ffgg /fggg /fhgg /fjgg /fkgg /flgg /fmgg /fngg /fpgg /frgg /fsgg /ftgg /fvgg /fwgg /fbhg /fdhg /ffhg /fghg /fhhg /fjhg /fkhg /flhg /fmhg /fnhg /fphg /frhg /fshg /fthg /fvhg /fwhg /fbjg /fdjg /ffjg /fgjg /fhjg /fjjg /fkjg /fljg /fmjg /fnjg /fpjg /frjg /fsjg /ftjg /fvjg /fwjg /fbkg /fdkg /ffkg /fgkg /fhkg /fjkg /fkkg /flkg /fmkg /fnkg /fpkg /frkg /fskg /ftkg /fvkg /fwkg /fblg /fdlg /fflg /fglg /fhlg /fjlg /fklg /fllg /fmlg /fnlg /frlg /fslg /ftlg /fvlg /fwlg /fbmg /fdmg /ffmg /fhmg /fjmg /fkmg /flmg /fmmg /fnmg /fpmg /frmg /fsmg /ftmg /fvmg /fwmg /fbng /fdng /ffng /fgng /fhng /fkng /flng /fmng /fnng /fpng /frng /fsng /ftng /fvng /fwng /fbpg /fdpg /ffpg /fgpg /fhpg /fjpg /fkpg /flpg /fmpg /fnpg /fppg /frpg /fspg /ftpg /fvpg /fwpg /fbrg /fdrg /ffrg /fgrg /fhrg /fjrg /fkrg /flrg /fnrg /frrg /ftrg /fvrg /fwrg /fbsg /fdsg /ffsg /fgsg /fhsg /fjsg /fksg /flsg /fmsg /fnsg /fpsg /frsg /fssg /ftsg /fvsg /fwsg /fbtg /fdtg /fftg /fgtg /fhtg /fjtg /fktg /fltg /fmtg /fntg /fptg /frtg /fttg /fvtg /fwtg /fbvg /fdvg /ffvg /fgvg /fhvg /fjvg /fkvg /flvg /fmvg /fnvg /fpvg /frvg /fsvg /ftvg /fvvg /fwvg /fbwg /fdwg /ffwg /fgwg /fhwg /fjwg /fkwg /flwg /fmwg /fnwg /fpwg /frwg /fswg /fvwg /fwwg /fbbh /fdbh /ffbh /fgbh /fhbh /fjbh /fkbh /flbh /fmbh /fnbh /fpbh /frbh /fsbh /ftbh /fvbh /fwbh /fbdh /fddh /ffdh /fgdh /fhdh /fjdh /fkdh /fldh /fmdh /fndh /fpdh /frdh /fsdh /ftdh /fvdh /fwdh /fbfh /fdfh /fffh /fgfh /fhfh /fjfh /fkfh /flfh /fmfh /fnfh /fpfh /frfh /fsfh /ftfh /fvfh /fwfh /fbgh /fdgh /ffgh /fggh /fhgh /fjgh /fkgh /flgh /fmgh /fpgh /frgh /fsgh /ftgh /fvgh /fwgh /fbhh /fdhh /ffhh /fghh /fhhh /fjhh /fkhh /flhh /fmhh /fnhh /fphh /frhh /fshh /fthh /fvhh /fwhh /fbjh /fdjh /ffjh /fgjh /fhjh /fjjh /fkjh /fljh /fmjh /fnjh /fpjh /frjh /fsjh /ftjh /fvjh /fwjh /fbkh /fdkh /ffkh /fgkh /fhkh /fjkh /fkkh /flkh /fmkh /fnkh /fpkh /frkh /fskh /ftkh /fvkh /fwkh /fblh /fdlh /fflh /fglh /fhlh /fjlh /fklh /fllh /fmlh /fnlh /fplh /frlh /fslh /ftlh /fvlh /fwlh /fbmh /fdmh /ffmh /fgmh /fhmh /fjmh /fkmh /flmh /fmmh /fnmh /fpmh /frmh /fsmh /ftmh /fvmh /fwmh /fbnh /fdnh /ffnh /fgnh /fhnh /fjnh /fknh /flnh /fmnh /fnnh /fpnh /frnh /fsnh /ftnh /fvnh /fwnh /fbph /fdph /ffph /fgph /fhph /fjph /fkph /flph /fmph /fpph /frph /fsph /ftph /fvph /fwph /fbrh /ffrh /fhrh /fjrh /fkrh /flrh /fmrh /fnrh /fprh /frrh /ftrh /fvrh /fwrh /fhsh /fjsh /fksh /flsh /fmsh /fpsh /ftsh /fwsh /fbth /fdth /ffth /fgth /fhth /fjth /fkth /flth /fmth /fpth /frth /ftth /fvth /fwth /fbvh /fdvh /ffvh /fgvh /fhvh /fjvh /fkvh /flvh /fmvh /fnvh /fpvh /frvh /fsvh /ftvh /fvvh /fwvh /fbwh /fdwh /ffwh /fgwh /fhwh /fjwh /fkwh /flwh /fmwh /fnwh /fpwh /frwh /fswh /ftwh /fvwh /fwwh /fbbj /fdbj /ffbj /fgbj /fhbj /fjbj /fkbj /flbj /fmbj /fnbj /fpbj /frbj /fsbj /ftbj /fvbj /fwbj /fbdj /fddj /ffdj /fgdj /fhdj /fjdj /fkdj /fldj /fmdj /fndj /fpdj /frdj /fsdj /ftdj /fvdj /fwdj /fbfj /fdfj /fffj /fgfj /fhfj /fjfj /fkfj /flfj /fmfj /fnfj /fpfj /frfj /fsfj /ftfj /fvfj /fwfj /fbgj /fdgj /ffgj /fggj /fhgj /fjgj /fkgj /flgj /fmgj /fngj /fpgj /frgj /fsgj /ftgj /fvgj /fwgj /fbhj /fdhj /ffhj /fghj /fhhj /fjhj /fkhj /flhj /fmhj /fnhj /fphj /frhj /fshj /fthj /fvhj /fwhj /fbjj /fdjj /ffjj /fgjj /fhjj /fjjj /fkjj /fljj /fmjj /fnjj /fpjj /frjj /fsjj /ftjj /fvjj /fwjj /fbkj /fdkj /ffkj /fgkj /fhkj /fjkj /fkkj /flkj /fmkj /fnkj /fpkj /frkj /fskj /ftkj /fvkj /fwkj /fblj /fdlj /fflj /fglj /fhlj /fjlj /fklj /fllj /fsfbd /ftfbd /fvfbd /fwfbd /fbgbd /fdgbd /ffgbd /fggbd /fhgbd /fjgbd /fkgbd /flgbd /fmgbd /fngbd /fpgbd /frgbd /fsgbd /ftgbd /fvgbd /fwgbd /fbhbd /fdhbd /ffhbd /fghbd /fhhbd /fjhbd /fkhbd /flhbd /fmhbd /fnhbd /fphbd /frhbd /fshbd /fthbd /fvhbd /fwhbd /fbjbd /fdjbd /ffjbd /fgjbd /fhjbd /fjjbd /fkjbd /fljbd /fmjbd /fnjbd /fpjbd /frjbd /fsjbd /ftjbd /fvjbd /fwjbd /fbkbd /fdkbd /ffkbd /fgkbd /fhkbd /fjkbd /fkkbd /flkbd /fmkbd /fnkbd /fpkbd /frkbd /fskbd /ftkbd /fvkbd /fwkbd /fblbd /fdlbd /fflbd /fglbd /fhlbd /fjlbd /fklbd /fllbd /fmlbd /fnlbd /fplbd /frlbd /fslbd /ftlbd /fvlbd /fwlbd /fbmbd /fdmbd /ffmbd /fgmbd /fhmbd /fjmbd /fkmbd /flmbd /fmmbd /fnmbd /fpmbd /frmbd /fsmbd /ftmbd /fvmbd /fwmbd /fbnbd /fdnbd /ffnbd /fgnbd /fhnbd /fjnbd /fknbd /flnbd /fmnbd /fnnbd /fpnbd /frnbd /fsnbd /ftnbd /fvnbd /fwnbd /fbpbd /fdpbd /ffpbd /fgpbd /fhpbd /fjpbd /fkpbd /flpbd /fmpbd /fnpbd /fppbd /frpbd /fspbd /ftpbd /fvpbd /fwpbd /fbrbd /fdrbd /ffrbd /fgrbd /fhrbd /fjrbd /fkrbd /flrbd /fmrbd /fnrbd /fprbd /frrbd /fsrbd /ftrbd /fvrbd /fwrbd /fbsbd /fdsbd /ffsbd /fgsbd /fhsbd /fjsbd /fksbd /flsbd /fmsbd /fnsbd /fpsbd /frsbd /fssbd /ftsbd /fvsbd /fwsbd /fbtbd /fdtbd /fftbd /fgtbd /fhtbd /fjtbd /fktbd /fltbd /fmtbd /fntbd /fptbd /frtbd /fstbd /fttbd /fvtbd /fwtbd /fbvbd /fdvbd /ffvbd /fgvbd /fhvbd /fjvbd /fkvbd /flvbd /fmvbd /fnvbd /fpvbd /frvbd /fsvbd /ftvbd /fvvbd /fwvbd /fbwbd /fdwbd /ffwbd /fgwbd /fhwbd /fjwbd /fkwbd /flwbd /fmwbd /fnwbd /fpwbd /frwbd /fswbd /ftwbd /fvwbd /fwwbd /fbbdd /fdbdd /ffbdd /fgbdd /fhbdd /fjbdd /fkbdd /flbdd /fmbdd /fnbdd /fpbdd /frbdd /fsbdd /ftbdd /fvbdd /fwbdd /fbddd /fdddd /ffddd /fgddd /fhddd /fjddd /fkddd /flddd /fmddd /fnddd /fpddd /frddd /fsddd /ftddd /fvddd /fwddd /fbfdd /fdfdd /fffdd /fgfdd /fhfdd /fjfdd /fkfdd /flfdd /fmfdd /fnfdd /fpfdd /frfdd /fsfdd /ftfdd /fvfdd /fwfdd /fbgdd /fdgdd /ffgdd /fggdd /fhgdd /fjgdd /fkgdd /flgdd /fmgdd /fngdd /fpgdd /frgdd /fsgdd /ftgdd /fvgdd /fwgdd /fbhdd /fdhdd /ffhdd /fghdd /fhhdd /fjhdd /fkhdd /flhdd /fmhdd /fnhdd /fphdd /frhdd /fshdd /fthdd /fvhdd /fwhdd /fbjdd /fdjdd /ffjdd /fgjdd /fhjdd /fjjdd /fkjdd /fljdd /fmjdd /fnjdd /fpjdd /frjdd /fsjdd /ftjdd /fvjdd /fwjdd /fbkdd /fdkdd /ffkdd /fgkdd /fhkdd /fjkdd /fkkdd /flkdd /fmkdd /fnkdd /fpkdd /frkdd /fskdd /ftkdd /fvkdd /fwkdd /fbldd /fdldd /ffldd /fgldd /fhldd /fjldd /fkldd /flldd /fmldd /fnldd /fpldd /frldd /fsldd /ftldd /fvldd /fwldd /fbmdd /fdmdd /ffmdd /fgmdd /fhmdd /fjmdd /fkmdd /flmdd /fmmdd /fnmdd /fpmdd /frmdd /fsmdd /ftmdd /fvmdd /fwmdd /fbndd /fdndd /ffndd /fgndd /fhndd /fjndd /fkndd /flndd /fmndd /fnndd /fpndd /frndd /fsndd /ftndd /fvndd /fwndd /fbpdd /fdpdd /ffpdd /fgpdd /fhpdd /fjpdd /fkpdd /flpdd /fmpdd /fnpdd /fppdd /frpdd /fspdd /ftpdd /fvpdd /fwpdd /fbrdd /fdrdd /ffrdd /fgrdd /fhrdd /fjrdd /fkrdd /flrdd /fmrdd /fnrdd /fprdd /frrdd /fsrdd /ftrdd /fvrdd /fwrdd /fbsdd /fdsdd /ffsdd /fgsdd /fhsdd /fjsdd /fksdd /flsdd /fmsdd /fnsdd /fpsdd /frsdd /fssdd /ftsdd /fvsdd /fwsdd /fbtdd /fdtdd /fftdd /fgtdd /fhtdd /fjtdd /fktdd /fltdd /fmtdd /fntdd /fptdd /frtdd /fstdd /fttdd /fvtdd /fwtdd /fbvdd /fdvdd /ffvdd /fgvdd /fhvdd /fjvdd /fkvdd /flvdd /fmvdd /fnvdd /fpvdd /frvdd /fsvdd /ftvdd /fvvdd /fwvdd /fbwdd /fdwdd /ffwdd /fgwdd /fhwdd /fjwdd /fkwdd /flwdd /fmwdd /fnwdd /fpwdd /frwdd /fswdd /ftwdd /fvwdd /fwwdd /fbbfd /fdbfd /ffbfd /fgbfd /fhbfd /fjbfd /fkbfd /flbfd /fmbfd /fnbfd /fpbfd /frbfd /fsbfd /ftbfd /fvbfd /fwbfd /fbdfd /fddfd /ffdfd /fgdfd /fhdfd /fjdfd /fkdfd /fldfd /fmdfd /fndfd /fpdfd /frdfd /fsdfd /ftdfd /fvdfd /fwdfd /fbffd /fdffd /ffffd /fgffd /fhffd /fjffd /fkffd /flffd /fmffd /fnffd /fpffd /frffd /fsffd /ftffd /fvffd /fwffd /fbgfd /fdgfd /ffgfd /fggfd /fhgfd /fjgfd /fkgfd /flgfd /fmgfd /fngfd /fpgfd /frgfd /fsgfd /ftgfd /fvgfd /fwgfd /fbhfd /fdhfd /ffhfd /fghfd /fhhfd /fjhfd /fkhfd /flhfd /fmhfd /fnhfd /fphfd /frhfd /fshfd /fthfd /fvhfd /fwhfd /fbjfd /fdjfd /ffjfd /fgjfd /fhjfd /fjjfd /fkjfd /fljfd /fmjfd /fnjfd /fpjfd /frjfd /fsjfd /ftjfd /fvjfd /fwjfd /fbkfd /fdkfd /ffkfd /fgkfd /fhkfd /fjkfd /fkkfd /flkfd /fmkfd /fnkfd /fpkfd /frkfd /fskfd /ftkfd /fvkfd /fwkfd /fblfd /fdlfd /fflfd /fglfd /fhlfd /fjlfd /fklfd /fllfd /fmlfd /fnlfd /fplfd /frlfd /fslfd /ftlfd /fvlfd /fwlfd /fbmfd /fdmfd /ffmfd /fgmfd /fhmfd /fjmfd /fkmfd /flmfd /fmmfd /fnmfd /fpmfd /frmfd /fsmfd /ftmfd /fvmfd /fwmfd /fbnfd /fdnfd /ffnfd /fgnfd /fhnfd /fjnfd /fknfd /flnfd /fmnfd /fnnfd /fpnfd /frnfd /fsnfd /ftnfd /fvnfd /fwnfd /fbpfd /fdpfd /ffpfd /fgpfd /fhpfd /fjpfd /fkpfd /flpfd /fmpfd /fnpfd /fppfd /frpfd /fspfd /ftpfd /fvpfd /fwpfd /fbrfd /fdrfd /ffrfd /fgrfd /fhrfd /fjrfd /fkrfd /flrfd /fmrfd /fnrfd /fprfd /frrfd /fsrfd /ftrfd /fvrfd /fwrfd /fbsfd /fdsfd /ffsfd /fgsfd /fhsfd /fjsfd /fksfd /flsfd /fmsfd /fnsfd /fpsfd /frsfd /fssfd /ftsfd /fvsfd /fwsfd /fbtfd /fdtfd /fftfd /fgtfd /fhtfd /fjtfd /fktfd /fltfd /fmtfd /fntfd /fptfd /frtfd /fstfd /fttfd /fvtfd /fwtfd /fbvfd /fdvfd /ffvfd /fgvfd /fhvfd /fjvfd /fkvfd /flvfd /fmvfd /fnvfd /fpvfd /frvfd /fsvfd /ftvfd /fvvfd /fwvfd /fbwfd /fdwfd /ffwfd /fgwfd /fhwfd /fjwfd /fkwfd /flwfd /fmwfd /fnwfd /fpwfd /frwfd /fswfd /ftwfd /fvwfd /fwwfd /fbbgd /fdbgd /ffbgd /fgbgd /fhbgd /fjbgd /fkbgd /flbgd /fmbgd /fnbgd /fpbgd /frbgd /fsbgd /ftbgd /fvbgd /fwbgd /fbdgd /fddgd /ffdgd /fgdgd /fhdgd /fjdgd /fkdgd /fldgd /fmdgd /fndgd /fpdgd /frdgd /fsdgd /ftdgd /fvdgd /fwdgd /fbfgd /fdfgd /fffgd /fgfgd /fhfgd /fjfgd /fkfgd /flfgd /fmfgd /fnfgd /fpfgd /frfgd /fsfgd /ftfgd /fvfgd /fwfgd /fbggd /fdggd /ffggd /fgggd /fhggd /fjggd /fkggd /flggd /fmggd /fnggd /fpggd /frggd /fsggd /ftggd /fvggd /fwggd /fbhgd /fdhgd /ffhgd /fghgd /fhhgd /fjhgd /fkhgd /flhgd /fmhgd /fnhgd /fphgd /frhgd /fshgd /fthgd /fvhgd /fwhgd /fbjgd /fdjgd /ffjgd /fgjgd /fhjgd /fjjgd /fkjgd /fljgd /fmjgd /fnjgd /fpjgd /frjgd /fsjgd /ftjgd /fvjgd /fwjgd /fbkgd /fdkgd /ffkgd /fgkgd /fhkgd /fjkgd /fkkgd /flkgd /fmkgd /fnkgd /fpkgd /frkgd /fskgd /ftkgd /fvkgd /fwkgd /fblgd /fdlgd /fflgd /fglgd /fhlgd /fjlgd /fklgd /fllgd /fmlgd /fnlgd /fplgd /frlgd /fslgd /ftlgd /fvlgd /fwlgd /fbmgd /fdmgd /ffmgd /fgmgd /fhmgd /fjmgd /fkmgd /flmgd /fmmgd /fnmgd /fpmgd /frmgd /fsmgd /ftmgd /fvmgd /fwmgd /fbngd /fdngd /ffngd /fgngd /fhngd /fjngd /fkngd /flngd /fmngd /fnngd /fpngd /frngd /fsngd /ftngd /fvngd /fwngd /fbpgd /fdpgd /ffpgd /fgpgd /fhpgd /fjpgd /fkpgd /flpgd /fmpgd /fnpgd /fppgd /frpgd /fspgd /ftpgd /fvpgd /fwpgd /fbrgd /fdrgd /ffrgd /fgrgd /fhrgd /fjrgd /fkrgd /flrgd /fmrgd /fnrgd /fprgd /frrgd /fsrgd /ftrgd /fvrgd /fwrgd /fbsgd /fdsgd /ffsgd /fgsgd /fhsgd /fjsgd /fksgd /flsgd /fmsgd /fnsgd /fpsgd /frsgd /fssgd /ftsgd /fvsgd /fwsgd /fbtgd /fdtgd /fftgd /fgtgd /fhtgd /fjtgd /fktgd /fltgd /fmtgd /fntgd /fptgd /frtgd /fstgd /fttgd /fvtgd /fwtgd /fbvgd /fdvgd /ffvgd /fgvgd /fhvgd /fjvgd /fkvgd /flvgd /fmvgd /fnvgd /fpvgd /frvgd /fsvgd /ftvgd /fvvgd /fwvgd /fbwgd /fdwgd /ffwgd /fgwgd /fhwgd /fjwgd /fkwgd /flwgd /fmwgd /fnwgd /fpwgd /frwgd /fswgd /ftwgd /fvwgd /fwwgd /fbbhd /fdbhd /ffbhd /fgbhd /fhbhd /fjbhd /fkbhd /flbhd /fmbhd /fnbhd /fpbhd /frbhd /fsbhd /ftbhd /fvbhd /fwbhd /fbdhd /fddhd /ffdhd /fgdhd /fhdhd /fjdhd /fkdhd /fldhd /fmdhd /fndhd /fpdhd /frdhd /fsdhd /ftdhd /fmljb /fnljb /fpljb /frljb /fsljb /ftljb /fvljb /fwljb /fbmjb /fdmjb /ffmjb /fgmjb /fhmjb /fjmjb /fkmjb /flmjb /fmmjb /fnmjb /fpmjb /frmjb /fsmjb /ftmjb /fvmjb /fwmjb /fbnjb /fdnjb /ffnjb /fgnjb /fhnjb /fjnjb /fknjb /flnjb /fmnjb /fnnjb /fpnjb /frnjb /fsnjb /ftnjb /fvnjb /fwnjb /fbpjb /fdpjb /ffpjb /fgpjb /fhpjb /fjpjb /fkpjb /flpjb /fmpjb /fnpjb /fppjb /frpjb /fspjb /ftpjb /fvpjb /fwpjb /fbrjb /fdrjb /ffrjb /fgrjb /fhrjb /fjrjb /fkrjb /flrjb /fmrjb /fnrjb /fprjb /frrjb /fsrjb /ftrjb /fvrjb /fwrjb /fbsjb /fdsjb /ffsjb /fgsjb /fhsjb /fjsjb /fksjb /flsjb /fmsjb /fnsjb /fpsjb /frsjb /fssjb /ftsjb /fvsjb /fwsjb /fbtjb /fdtjb /fftjb /fgtjb /fhtjb /fjtjb /fktjb /fltjb /fmtjb /fntjb /fptjb /frtjb /fstjb /fttjb /fvtjb /fwtjb /fbvjb /fdvjb /ffvjb /fgvjb /fhvjb /fjvjb /fkvjb /flvjb /fmvjb /fnvjb /fpvjb /frvjb /fsvjb /ftvjb /fvvjb /fwvjb /fbwjb /fdwjb /ffwjb /fgwjb /fhwjb /fjwjb /fkwjb /flwjb /fmwjb /fnwjb /fpwjb /frwjb /fswjb /ftwjb /fvwjb /fwwjb /fbbkb /fdbkb /ffbkb /fgbkb /fhbkb /fjbkb /fkbkb /flbkb /fmbkb /fnbkb /fpbkb /frbkb /fsbkb /ftbkb /fvbkb /fwbkb /fbdkb /fddkb /ffdkb /fgdkb /fhdkb /fjdkb /fkdkb /fldkb /fmdkb /fndkb /fpdkb /frdkb /fsdkb /ftdkb /fvdkb /fwdkb /fbfkb /fdfkb /fffkb /fgfkb /fhfkb /fjfkb /fkfkb /flfkb /fmfkb /fnfkb /fpfkb /frfkb /fsfkb /ftfkb /fvfkb /fwfkb /fbgkb /fdgkb /ffgkb /fggkb /fhgkb /fjgkb /fkgkb /flgkb /fmgkb /fngkb /fpgkb /frgkb /fsgkb /ftgkb /fvgkb /fwgkb /fbhkb /fdhkb /ffhkb /fghkb /fhhkb /fjhkb /fkhkb /flhkb /fmhkb /fnhkb /fphkb /frhkb /fshkb /fthkb /fvhkb /fwhkb /fbjkb /fdjkb /ffjkb /fgjkb /fhjkb /fjjkb /fkjkb /fljkb /fmjkb /fnjkb /fpjkb /frjkb /fsjkb /ftjkb /fvjkb /fwjkb /fbkkb /fdkkb /ffkkb /fgkkb /fhkkb /fjkkb /fkkkb /flkkb /fmkkb /fnkkb /fpkkb /frkkb /fskkb /ftkkb /fvkkb /fwkkb /fblkb /fdlkb /fflkb /fglkb /fhlkb /fjlkb /fklkb /fllkb /fmlkb /fnlkb /fplkb /frlkb /fslkb /ftlkb /fvlkb /fwlkb /fbmkb /fdmkb /ffmkb /fgmkb /fhmkb /fjmkb /fkmkb /flmkb /fmmkb /fnmkb /fpmkb /frmkb /fsmkb /ftmkb /fvmkb /fwmkb /fbnkb /fdnkb /ffnkb /fgnkb /fhnkb /fjnkb /fknkb /flnkb /fmnkb /fnnkb /fpnkb /frnkb /fsnkb /ftnkb /fvnkb /fwnkb /fbpkb /fdpkb /ffpkb /fgpkb /fhpkb /fjpkb /fkpkb /flpkb /fmpkb /fnpkb /fppkb /frpkb /fspkb /ftpkb /fvpkb /fwpkb /fbrkb /fdrkb /ffrkb /fgrkb /fhrkb /fjrkb /fkrkb /flrkb /fmrkb /fnrkb /fprkb /frrkb /fsrkb /ftrkb /fvrkb /fwrkb /fbskb /fdskb /ffskb /fgskb /fhskb /fjskb /fkskb /flskb /fmskb /fnskb /fpskb /frskb /fsskb /ftskb /fvskb /fwskb /fbtkb /fdtkb /fftkb /fgtkb /fhtkb /fjtkb /fktkb /fltkb /fmtkb /fntkb /fptkb /frtkb /fstkb /fttkb /fvtkb /fwtkb /fbvkb /fdvkb /ffvkb /fgvkb /fhvkb /fjvkb /fkvkb /flvkb /fmvkb /fnvkb /fpvkb /frvkb /fsvkb /ftvkb /fvvkb /fwvkb /fbwkb /fdwkb /ffwkb /fgwkb /fhwkb /fjwkb /fkwkb /flwkb /fmwkb /fnwkb /fpwkb /frwkb /fswkb /ftwkb /fvwkb /fwwkb /fbblb /fdblb /ffblb /fgblb /fhblb /fjblb /fkblb /flblb /fmblb /fnblb /fpblb /frblb /fsblb /ftblb /fvblb /fwblb /fbdlb /fddlb /ffdlb /fgdlb /fhdlb /fjdlb /fkdlb /fldlb /fmdlb /fndlb /fpdlb /frdlb /fsdlb /ftdlb /fvdlb /fwdlb /fbflb /fdflb /ffflb /fgflb /fhflb /fjflb /fkflb /flflb /fmflb /fnflb /fpflb /frflb /fsflb /ftflb /fvflb /fwflb /fbglb /fdglb /ffglb /fgglb /fhglb /fjglb /fkglb /flglb /fmglb /fnglb /fpglb /frglb /fsglb /ftglb /fvglb /fwglb /fbhlb /fdhlb /ffhlb /fghlb /fhhlb /fjhlb /fkhlb /flhlb /fmhlb /fnhlb /fphlb /frhlb /fshlb /fthlb /fvhlb /fwhlb /fbjlb /fdjlb /ffjlb /fgjlb /fhjlb /fjjlb /fkjlb /fljlb /fmjlb /fnjlb /fpjlb /frjlb /fsjlb /ftjlb /fvjlb /fwjlb /fbklb /fdklb /ffklb /fgklb /fhklb /fjklb /fkklb /flklb /fmklb /fnklb /fpklb /frklb /fsklb /ftklb /fvklb /fwklb /fbllb /fdllb /ffllb /fgllb /fhllb /fjllb /fkllb /flllb /fmllb /fnllb /fpllb /frllb /fsllb /ftllb /fvllb /fwllb /fbmlb /fdmlb /ffmlb /fgmlb /fhmlb /fjmlb /fkmlb /flmlb /fmmlb /fnmlb /fpmlb /frmlb /fsmlb /ftmlb /fvmlb /fwmlb /fbnlb /fdnlb /ffnlb /fgnlb /fhnlb /fjnlb /fknlb /flnlb /fmnlb /fnnlb /fpnlb /frnlb /fsnlb /ftnlb /fvnlb /fwnlb /fbplb /fdplb /ffplb /fgplb /fhplb /fjplb /fkplb /flplb /fmplb /fnplb /fpplb /frplb /fsplb /ftplb /fvplb /fwplb /fbrlb /fdrlb /ffrlb /fgrlb /fhrlb /fjrlb /fkrlb /flrlb /fmrlb /fnrlb /fprlb /frrlb /fsrlb /ftrlb /fvrlb /fwrlb /fbslb /fdslb /ffslb /fgslb /fhslb /fjslb /fkslb /flslb /fmslb /fnslb /fpslb /frslb /fsslb /ftslb /fvslb /fwslb /fbtlb /fdtlb /fftlb /fgtlb /fhtlb /fjtlb /fktlb /fltlb /fmtlb /fntlb /fptlb /frtlb /fstlb /fttlb /fvtlb /fwtlb /fbvlb /fdvlb /ffvlb /fgvlb /fhvlb /fjvlb /fkvlb /flvlb /fmvlb /fnvlb /fpvlb /frvlb /fsvlb /ftvlb /fvvlb /fwvlb /fbwlb /fdwlb /ffwlb /fgwlb /fhwlb /fjwlb /fkwlb /flwlb /fmwlb /fnwlb /fpwlb /frwlb /fswlb /ftwlb /fvwlb /fwwlb /fbbmb /fdbmb /ffbmb /fgbmb /fhbmb /fjbmb /fkbmb /flbmb /fmbmb /fnbmb /fpbmb /frbmb /fsbmb /ftbmb /fvbmb /fwbmb /fbdmb /fddmb /ffdmb /fgdmb /fhdmb /fjdmb /fkdmb /fldmb /fmdmb /fndmb /fpdmb /frdmb /fsdmb /ftdmb /fvdmb /fwdmb /fbfmb /fdfmb /fffmb /fgfmb /fhfmb /fjfmb /fkfmb /flfmb /fmfmb /fnfmb /fpfmb /frfmb /fsfmb /ftfmb /fvfmb /fwfmb /fbgmb /fdgmb /ffgmb /fggmb /fhgmb /fjgmb /fkgmb /flgmb /fmgmb /fngmb /fpgmb /frgmb /fsgmb /ftgmb /fvgmb /fwgmb /fbhmb /fdhmb /ffhmb /fghmb /fhhmb /fjhmb /fkhmb /flhmb /fmhmb /fnhmb /fphmb /frhmb /fshmb /fthmb /fvhmb /fwhmb /fbjmb /fdjmb /ffjmb /fgjmb /fhjmb /fjjmb /fkjmb /fljmb /fmjmb /fnjmb /fpjmb /frjmb /fsjmb /ftjmb /fvjmb /fwjmb /fbkmb /fdkmb /ffkmb /fgkmb /fhkmb /fjkmb /fkkmb /flkmb /fmkmb /fnkmb /fpkmb /frkmb /fskmb /ftkmb /fvkmb /fwkmb /fblmb /fdlmb /fflmb /fglmb /fhlmb /fjlmb /fklmb /fllmb /fmlmb /fnlmb /fplmb /frlmb /fslmb /ftlmb /fvlmb /fwlmb /fbmmb /fdmmb /ffmmb /fgmmb /fhmmb /fjmmb /fkmmb /flmmb /fmmmb /fnmmb /fpmmb /frmmb /fsmmb /ftmmb /fvmmb /fwmmb /fbnmb /fdnmb /ffnmb /fgnmb /fhnmb /fjnmb /fknmb /flnmb /fmnmb /fnnmb /fpnmb /frnmb /fsnmb /ftnmb /fvnmb /fwnmb /fbpmb /fdpmb /ffpmb /fgpmb /fhpmb /fjpmb /fkpmb /flpmb /fmpmb /fnpmb /fppmb /frpmb /fspmb /ftpmb /fvpmb /fwpmb /fbrmb /fdrmb /ffrmb /fgrmb /fhrmb /fjrmb /fkrmb /flrmb /fmrmb /fnrmb /fprmb /frrmb /fsrmb /ftrmb /fvrmb /fwrmb /fbsmb /fdsmb /ffsmb /fgsmb /fhsmb /fjsmb /fksmb /flsmb /fmsmb /fnsmb /fpsmb /frsmb /fssmb /ftsmb /fvsmb /fwsmb /fbtmb /fdtmb /fftmb /fgtmb /fhtmb /fjtmb /fktmb /fltmb /fmtmb /fntmb /fptmb /frtmb /fstmb /fttmb /fvtmb /fwtmb /fbvmb /fdvmb /ffvmb /fgvmb /fhvmb /fjvmb /fkvmb /flvmb /fmvmb /fnvmb /fpvmb /frvmb /fsvmb /ftvmb /fvvmb /fwvmb /fbwmb /fdwmb /ffwmb /fgwmb /fhwmb /fjwmb /fkwmb /flwmb /fmwmb /fnwmb /fpwmb /frwmb /fswmb /ftwmb /fvwmb /fwwmb /fbbnb /fdbnb /ffbnb /fgbnb /fhbnb /fjbnb /fkbnb /flbnb /fmbnb /fnbnb /fpbnb /frbnb /fsbnb /ftbnb /fvbnb /fwbnb /fbdnb /fddnb /ffdnb /fgdnb /fhdnb /fjdnb /fkdnb /fldnb /fmdnb /fndnb /fpdnb /frdnb /fsdnb /ftdnb /fvdnb /fwdnb /fbfnb /fdfnb /fffnb /fgfnb /fhfnb /fjfnb /fkfnb /flfnb /fmfnb /fnfnb /fpfnb /frfnb /fsfnb /ftfnb /fvfnb /fwfnb /fbgnb /fdgnb /ffgnb /fggnb /fhgnb /fjgnb /fkgnb /flgnb /fmgnb /fngnb /fpgnb /frgnb /fsgnb /ftgnb /fvgnb /fwgnb /fbhnb /fdhnb /ffhnb /fghnb /fhhnb /fjhnb /fkhnb /flhnb /fmhnb /fnhnb /fphnb /frhnb /fshnb /fthnb /fvhnb /fwhnb /fbjnb /fdjnb /ffjnb /fgjnb /fhjnb /fjjnb /fkjnb /fljnb /fmjnb /fnjnb /fpjnb /frjnb /fsjnb /ftjnb /fvjnb /fwjnb /fbknb /fdknb /ffknb /fgknb /fhknb /fjknb /fkknb /flknb /fmknb /fnknb /fpknb /frknb /fsknb /ftknb /fvknb /fwknb /fblnb /fdlnb /fflnb /fglnb /fhlnb /fjlnb /fklnb /fllnb /fmlnb /fnlnb /fplnb /frlnb /fslnb /ftlnb /fvlnb /fwlnb /fbmnb /fdmnb /ffmnb /fgmnb /fhmnb /fjmnb /fkmnb /flmnb /fmmnb /fnmnb /fpmnb /frmnb /fsmnb /ftmnb /fvmnb /fwmnb /fbnnb /fdnnb /ffnnb /fgnnb /fhnnb /fjnnb /fknnb /flnnb /fmnnb /fnnnb /fpnnb /frnnb /fsnnb /ftnnb /fvnnb /fwnnb /fbpnb /fdpnb /ffpnb /fgpnb /fhpnb /fjpnb /fkpnb /flpnb /fmpnb /fnpnb /fppnb /frpnb /fspnb /ftpnb /fvpnb /fwpnb /fbrnb /fdrnb /ffrnb /fgrnb /fhrnb /fjrnb /fkrnb /flrnb /fmrnb /fnrnb /fprnb /frrnb /fsrnb /ftrnb /fvrnb /fwrnb /fbsnb /fdsnb /ffsnb /fgsnb /fhsnb /fjsnb /fksnb /flsnb /fmsnb /fnsnb /fpsnb /frsnb /fssnb /ftsnb /fvsnb /fwsnb /fbtnb /fdtnb /fftnb /fgtnb /fhtnb /fjtnb /fktnb /fltnb /fmtnb /fntnb /fptnb /frtnb /fstnb /fttnb /fvtnb /fwtnb /fbvnb /fdvnb /ffvnb /fgvnb /fhvnb /fjvnb /fkvnb /flvnb /fmvnb /fnvnb /fpvnb /frvnb /fsvnb /ftvnb /fvvnb /fwvnb /fbwnb /fdwnb /ffwnb /fgwnb /fhwnb /fjwnb /fkwnb /flwnb /fmwnb /fnwnb /fpwnb /frwnb /fswnb /ftwnb /fvwnb /fwwnb /fbbpb /fdbpb /ffbpb /fgbpb /fhbpb /fjbpb /fkbpb /flbpb /fmbpb /fnbpb /fpbpb /frbpb /fsbpb /ftbpb /fvbpb /fwbpb /fbdpb /fddpb /ffdpb /fgdpb /fhdpb /fjdpb /fkdpb /fldpb /fmdpb /fndpb /fpdpb /frdpb /fsdpb /ftdpb /fvdpb /fwdpb /fbfpb /fdfpb /fffpb /fgfpb /fhfpb /fjfpb /fkfpb /flfpb /fmfpb /fnfpb /fpfpb /frfpb /fsfpb /ftfpb /fvfpb /fwfpb /fbgpb /fdgpb /ffgpb /fggpb /fhgpb /fjgpb /fkgpb /flgpb /fmgpb /fngpb /fpgpb /frgpb /fsgpb /ftgpb /fvgpb /fwgpb /fbhpb /fdhpb /ffhpb /fghpb /fhhpb /fjhpb /fkhpb /flhpb /fmhpb /fnhpb /fphpb /frhpb /fshpb /fthpb /fvhpb /fwhpb /fbjpb /fdjpb /ffjpb /fgjpb /fhjpb /fjjpb /fkjpb /fljpb /fmjpb /fnjpb /fpjpb /frjpb /fsjpb /ftjpb /fvjpb /fwjpb /fbkpb /fdkpb /ffkpb /fgkpb /fhkpb /fjkpb /fkkpb /flkpb /fmkpb /fnkpb /fpkpb /frkpb /fskpb /ftkpb /fvkpb /fwkpb /fblpb /fdlpb /fflpb /fglpb /fhlpb /fjlpb /fklpb /fllpb /fmlpb /fnlpb /fplpb /frlpb /fslpb /ftlpb /fvlpb /fwlpb /fbmpb /fdmpb /ffmpb /fgmpb /fhmpb /fjmpb /fkmpb /flmpb /fmmpb /fnmpb /fpmpb /frmpb /fsmpb /ftmpb /fvmpb /fwmpb /fbnpb /fdnpb /ffnpb /fgnpb /fhnpb /fjnpb /fknpb /flnpb /fmnpb /fnnpb /fpnpb /frnpb /fsnpb /ftnpb /fvnpb /fwnpb /fbppb /fdppb /ffppb /fgppb /fhppb /fjppb /fkppb /flppb /fmppb /fnppb /fpppb /frppb /fsppb /ftppb /fvppb /fwppb /fbrpb /fdrpb /ffrpb /fgrpb /fhrpb /fjrpb /fkrpb /flrpb /fmrpb /fnrpb /fprpb /frrpb /fsrpb /ftrpb /fvrpb /fwrpb /fbspb /fdspb /ffspb /fgspb /fhspb /fjspb /fkspb /flspb /fmspb /fnspb /fpspb /frspb /fsspb /ftspb /fvspb /fwspb /fbtpb /fdtpb /fftpb /fgtpb /fhtpb /fjtpb /fktpb /fltpb /fmtpb /fntpb /fptpb /frtpb /fstpb /fttpb /fvtpb /fwtpb /fbvpb /fdvpb /ffvpb /fgvpb /fhvpb /fjvpb /fkvpb /flvpb /fmvpb /fnvpb /fpvpb /frvpb /fsvpb /ftvpb /fvvpb /fwvpb /fbwpb /fdwpb /ffwpb /fgwpb /fhwpb /fjwpb /fkwpb /flwpb /fmwpb /fnwpb /fpwpb /frwpb /fswpb /ftwpb /fvwpb /fwwpb /fbbrb /fdbrb /ffbrb /fgbrb /fhbrb /fjbrb /fkbrb /flbrb /fmbrb /fnbrb /fpbrb /frbrb /fsbrb /ftbrb /fvbrb /fwbrb /fbdrb /fddrb /ffdrb /fgdrb /fhdrb /fjdrb /fkdrb /fldrb /fmdrb /fndrb /fpdrb /frdrb /fsdrb /ftdrb /fvdrb /fwdrb /fbfrb /fdfrb /fffrb /fgfrb /fhfrb /fjfrb /fkfrb /flfrb /fmfrb /fnfrb /fpfrb /frfrb /fsfrb /ftfrb /fvfrb /fwfrb /fbgrb /fdgrb /ffgrb /fggrb /fhgrb /fjgrb /fkgrb /flgrb /fmgrb /fngrb /fpgrb /frgrb /fsgrb /ftgrb /fvgrb /fwgrb /fbhrb /fdhrb /ffhrb /fghrb /fhhrb /fjhrb /fkhrb /flhrb /fmhrb /fnhrb /fphrb /frhrb /fshrb /fthrb /fvhrb /fwhrb /fbjrb /fdjrb /ffjrb /fgjrb /fhjrb /fjjrb /fkjrb /fljrb /fmjrb /fnjrb /fpjrb /frjrb /fsjrb /ftjrb /fvjrb /fwjrb /fbkrb /fdkrb /ffkrb /fgkrb /fhkrb /fjkrb /fkkrb /flkrb /fmkrb /fnkrb /fpkrb /frkrb /fskrb /ftkrb /fvkrb /fwkrb /fblrb /fdlrb /fflrb /fglrb /fhlrb /fjlrb /fklrb /fllrb /fmlrb /fnlrb /fplrb /frlrb /fslrb /ftlrb /fvlrb /fwlrb /fbmrb /fdmrb /ffmrb /fgmrb /fhmrb /fjmrb /fkmrb /flmrb /fmmrb /fnmrb /fpmrb /frmrb /fsmrb /ftmrb /fvmrb /fwmrb /fbnrb /fdnrb /ffnrb /fgnrb /fhnrb /fjnrb /fknrb /flnrb /fmnrb /fnnrb /fpnrb /frnrb /fsnrb /ftnrb /fvnrb /fwnrb /fbprb /fdprb /ffprb /fgprb /fhprb /fjprb /fkprb /flprb /fmprb /fnprb /fpprb /frprb /fsprb /ftprb /fvprb /fwprb /fbrrb /fdrrb /ffrrb /fgrrb /fhrrb /fjrrb /fkrrb /flrrb /fmrrb /fnrrb /fprrb /frrrb /fsrrb /ftrrb /fvrrb /fwrrb /fbsrb /fdsrb /ffsrb /fgsrb /fhsrb /fjsrb /fksrb /flsrb /fmsrb /fnsrb /fpsrb /frsrb /fssrb /ftsrb /fvsrb /fwsrb /fbtrb /fdtrb /fftrb /fgtrb /fhtrb /fjtrb /fktrb /fltrb /fmtrb /fntrb /fptrb /frtrb /fstrb /fttrb /fvtrb /fwtrb /fbvrb /fdvrb /ffvrb /fgvrb /fhvrb /fjvrb /fkvrb /flvrb /fmvrb /fnvrb /fpvrb /frvrb /fsvrb /ftvrb /fvvrb /fwvrb /fbwrb /fdwrb /ffwrb /fgwrb /fhwrb /fjwrb /fkwrb /flwrb /fmwrb /fnwrb /fpwrb /frwrb /fswrb /ftwrb /fvwrb /fwwrb /fbbsb /fdbsb /ffbsb /fgbsb /fhbsb /fjbsb /fkbsb /flbsb /fmbsb /fnbsb /fpbsb /frbsb /fsbsb /ftbsb /fvbsb /fwbsb /fbdsb /fddsb /ffdsb /fgdsb /fhdsb /fjdsb /fkdsb /fldsb /fmdsb /fndsb /fpdsb /frdsb /fsdsb /ftdsb /fvdsb /fwdsb /fbfsb /fdfsb /fffsb /fgfsb /fhfsb /fjfsb /fkfsb /flfsb /fmfsb /fnfsb /fpfsb /frfsb /fsfsb /ftfsb /fvfsb /fwfsb /fbgsb /fdgsb /ffgsb /fggsb /fhgsb /fjgsb /fkgsb /flgsb /fmgsb /fngsb /fpgsb /frgsb /fsgsb /ftgsb /fvgsb /fwgsb /fbhsb /fdhsb /ffhsb /fghsb /fhhsb /fjhsb /fkhsb /flhsb /fmhsb /fnhsb /fphsb /frhsb /fshsb /fthsb /fvhsb /fwhsb /fbjsb /fdjsb /ffjsb /fgjsb /fhjsb /fjjsb /fkjsb /fljsb /fmjsb /fnjsb /fpjsb /frjsb /fsjsb /ftjsb /fvjsb /fwjsb /fbksb /fdksb /ffksb /fgksb /fhksb /fjksb /fkksb /flksb /fmksb /fnksb /fpksb /frksb /fsksb /ftksb /fvksb /fwksb /fblsb /fdlsb /fflsb /fglsb /fhlsb /fjlsb /fklsb /fllsb /fmlsb /fnlsb /fplsb /frlsb /fslsb /ftlsb /fvlsb /fwlsb /fbmsb /fdmsb /ffmsb /fgmsb /fhmsb /fjmsb /fkmsb /flmsb /fmmsb /fnmsb /fpmsb /frmsb /fsmsb /ftmsb /fvmsb /fwmsb /fbnsb /fdnsb /ffnsb /fgnsb /fhnsb /fjnsb /fknsb /flnsb /fmnsb /fnnsb /fpnsb /frnsb /fsnsb /ftnsb /fvnsb /fwnsb /fbpsb /fdpsb /ffpsb /fgpsb /fhpsb /fjpsb /fkpsb /flpsb /fmpsb /fnpsb /fppsb /frpsb /fspsb /ftpsb /fvpsb /fwpsb /fbrsb /fdrsb /ffrsb /fgrsb /fhrsb /fjrsb /fkrsb /flrsb /fmrsb /fnrsb /fprsb /frrsb /fsrsb /ftrsb /fvrsb /fwrsb /fbssb /fdssb /ffssb /fgssb /fhssb /fjssb /fkssb /flssb /fmssb /fnssb /fpssb /frssb /fsssb /ftssb /fvssb /fwssb /fbtsb /fdtsb /fftsb /fgtsb /fhtsb /fjtsb /fktsb /fltsb /fmtsb /fntsb /fptsb /frtsb /fstsb /fttsb /fvtsb /fwtsb /fbvsb /fdvsb /ffvsb /fgvsb /fhvsb /fjvsb /fkvsb /flvsb /fmvsb /fnvsb /fpvsb /frvsb /fsvsb /ftvsb /fvvsb /fwvsb /fbwsb /fdwsb /ffwsb /fgwsb /fhwsb /fjwsb /fkwsb /flwsb /fmwsb /fnwsb /fpwsb /frwsb /fswsb /ftwsb /fvwsb /fwwsb /fbbtb /fdbtb /ffbtb /fgbtb /fhbtb /fjbtb /fkbtb /flbtb /fmbtb /fnbtb /fpbtb /frbtb /fsbtb /ftbtb /fvbtb /fwbtb /fbdtb /fddtb /ffdtb /fgdtb /fhdtb /fjdtb /fkdtb /fldtb /fmdtb /fndtb /fpdtb /frdtb /fsdtb /ftdtb /fvdtb /fwdtb /fbftb /fdftb /ffftb /fgftb /fhftb /fjftb /fkftb /flftb /fmftb /fnftb /fpftb /frftb /fsftb /ftftb /fvftb /fwftb /fbgtb /fdgtb /ffgtb /fggtb /fhgtb /fjgtb /fkgtb /flgtb /fmgtb /fngtb /fpgtb /frgtb /fsgtb /ftgtb /fvgtb /fwgtb /fbhtb /fdhtb /ffhtb /fghtb /fhhtb /fjhtb /fkhtb /flhtb /fmhtb /fnhtb /fphtb /frhtb /fshtb /fthtb /fvhtb /fwhtb /fbjtb /fdjtb /ffjtb /fgjtb /fhjtb /fjjtb /fkjtb /fljtb /fmjtb /fnjtb /fpjtb /frjtb /fsjtb /ftjtb /fvjtb /fwjtb /fbktb /fdktb /ffktb /fgktb /fhktb /fjktb /fkktb /flktb /fmktb /fnktb /fpktb /frktb /fsktb /ftktb /fvktb /fwktb /fbltb /fdltb /ffltb /fgltb /fhltb /fjltb /fkltb /flltb /fmltb /fnltb /fpltb /frltb /fsltb /ftltb /fvltb /fwltb /fbmtb /fdmtb /ffmtb /fgmtb /fhmtb /fjmtb /fkmtb /flmtb /fmmtb /fnmtb /fpmtb /frmtb /fsmtb /ftmtb /fvmtb /fwmtb /fbntb /fdntb /ffntb /fgntb /fhntb /fjntb /fkntb /flntb /fmntb /fnntb /fpntb /frntb /fsntb /ftntb /fvntb /fwntb /fbptb /fdptb /ffptb /fgptb /fhptb /fjptb /fkptb /flptb /fmptb /fnptb /fpptb /frptb /fsptb /ftptb /fvptb /fwptb /fbrtb /fdrtb /ffrtb /fgrtb /fhrtb /fjrtb /fkrtb /flrtb /fmrtb /fnrtb /fprtb /frrtb /fsrtb /ftrtb /fvrtb /fwrtb /fbstb /fdstb /ffstb /fgstb /fhstb /fjstb /fkstb /flstb /fmstb /fnstb /fpstb /frstb /fsstb /ftstb /fvstb /fwstb /fbttb /fdttb /ffttb /fgttb /fhttb /fjttb /fkttb /flttb /fmttb /fnttb /fpttb /frttb /fsttb /ftttb /fvttb /fwttb /fbvtb /fdvtb /ffvtb /fgvtb /fhvtb /fjvtb /fkvtb /flvtb /fmvtb /fnvtb /fpvtb /frvtb /fsvtb /ftvtb /fvvtb /fwvtb /fbwtb /fdwtb /ffwtb /fgwtb /fhwtb /fjwtb /fkwtb /flwtb /fmwtb /fnwtb /fpwtb /frwtb /fswtb /ftwtb /fvwtb /fwwtb /fbbvb /fdbvb /ffbvb /fgbvb /fhbvb /fjbvb /fkbvb /flbvb /fmbvb /fnbvb /fpbvb /frbvb /fsbvb /ftbvb /fvbvb /fwbvb /fbdvb /fddvb /ffdvb /fgdvb /fhdvb /fjdvb /fkdvb /fldvb /fmdvb /fndvb /fpdvb /frdvb /fsdvb /ftdvb /fvdvb /fwdvb /fbfvb /fdfvb /fffvb /fgfvb /fhfvb /fjfvb /fkfvb /flfvb /fmfvb /fnfvb /fpfvb /frfvb /fsfvb /ftfvb /fvfvb /fwfvb /fbgvb /fdgvb /ffgvb /fggvb /fhgvb /fjgvb /fkgvb /flgvb /fmgvb /fngvb /fpgvb /frgvb /fsgvb /ftgvb /fvgvb /fwgvb /fbhvb /fdhvb /ffhvb /fghvb /fhhvb /fjhvb /fkhvb /flhvb /fmhvb /fnhvb /fphvb /frhvb /fshvb /fthvb /fvhvb /fwhvb /fbjvb /fdjvb /ffjvb /fgjvb /fhjvb /fjjvb /fkjvb /fljvb /fmjvb /fnjvb /fpjvb /frjvb /fsjvb /ftjvb /fvjvb /fwjvb /fbkvb /fdkvb /ffkvb /fgkvb /fhkvb /fjkvb /fkkvb /flkvb /fmkvb /fnkvb /fpkvb /frkvb /fskvb /ftkvb /fvkvb /fwkvb /fblvb /fdlvb /fflvb /fglvb /fhlvb /fjlvb /fklvb /fllvb /fmlvb /fnlvb /fplvb /frlvb /fslvb /ftlvb /fvlvb /fwlvb /fbmvb /fdmvb /ffmvb /fgmvb /fhmvb /fjmvb /fkmvb /flmvb /fmmvb /fnmvb /fpmvb /frmvb /fsmvb /ftmvb /fvmvb /fwmvb /fbnvb /fdnvb /ffnvb /fgnvb /fhnvb /fjnvb /fknvb /flnvb /fmnvb /fnnvb /fpnvb /frnvb /fsnvb /ftnvb /fvnvb /fwnvb /fbpvb /fdpvb /ffpvb /fgpvb /fhpvb /fjpvb /fkpvb /flpvb /fmpvb /fnpvb /fppvb /frpvb /fspvb /ftpvb /fvpvb /fwpvb /fbrvb /fdrvb /ffrvb /fgrvb /fhrvb /fjrvb /fkrvb /flrvb /fmrvb /fnrvb /fprvb /frrvb /fsrvb /ftrvb /fvrvb /fwrvb /fbsvb /fdsvb /ffsvb /fgsvb /fhsvb /fjsvb /fksvb /flsvb /fmsvb /fnsvb /fpsvb /frsvb /fssvb /ftsvb /fvsvb /fwsvb /fbtvb /fdtvb /fftvb /fgtvb /fhtvb /fjtvb /fktvb /fltvb /fmtvb /fntvb /fptvb /frtvb /fstvb /fttvb /fvtvb /fwtvb /fbvvb /fdvvb /ffvvb /fgvvb /fhvvb /fjvvb /fkvvb /flvvb /fmvvb /fnvvb /fpvvb /frvvb /fsvvb /ftvvb /fvvvb /fwvvb /fbwvb /fdwvb /ffwvb /fgwvb /fhwvb /fjwvb /fkwvb /flwvb /fmwvb /fnwvb /fpwvb /frwvb /fswvb /ftwvb /fvwvb /fwwvb /fbbwb /fdbwb /ffbwb /fgbwb /fhbwb /fjbwb /fkbwb /flbwb /fmbwb /fnbwb /fpbwb /frbwb /fsbwb /ftbwb /fvbwb /fwbwb /fbdwb /fddwb /ffdwb /fgdwb /fhdwb /fjdwb /fkdwb /fldwb /fmdwb /fndwb /fpdwb /frdwb /fsdwb /ftdwb /fvdwb /fwdwb /fbfwb /fdfwb /fffwb /fgfwb /fhfwb /fjfwb /fkfwb /flfwb /fmfwb /fnfwb /fpfwb /frfwb /fsfwb /ftfwb /fvfwb /fwfwb /fbgwb /fdgwb /ffgwb /fggwb /fhgwb /fjgwb /fkgwb /flgwb /fmgwb /fngwb /fpgwb /frgwb /fsgwb /ftgwb /fvgwb /fwgwb /fbhwb /fdhwb /ffhwb /fghwb /fhhwb /fjhwb /fkhwb /flhwb /fmhwb /fnhwb /fphwb /frhwb /fshwb /fthwb /fvhwb /fwhwb /fbjwb /fdjwb /ffjwb /fgjwb /fhjwb /fjjwb /fkjwb /fljwb /fmjwb /fnjwb /fpjwb /frjwb /fsjwb /ftjwb /fvjwb /fwjwb /fbkwb /fdkwb /ffkwb /fgkwb /fhkwb /fjkwb /fkkwb /flkwb /fmkwb /fnkwb /fpkwb /frkwb /fskwb /ftkwb /fvkwb /fwkwb /fblwb /fdlwb /fflwb /fglwb /fhlwb /fjlwb /fklwb /fllwb /fmlwb /fnlwb /fplwb /frlwb /fslwb /ftlwb /fvlwb /fwlwb /fbmwb /fdmwb /ffmwb /fgmwb /fhmwb /fjmwb /fkmwb /flmwb /fmmwb /fnmwb /fpmwb /frmwb /fsmwb /ftmwb /fvmwb /fwmwb /fbnwb /fdnwb /ffnwb /fgnwb /fhnwb /fjnwb /fknwb /flnwb /fmnwb /fnnwb /fpnwb /frnwb /fsnwb /ftnwb /fvnwb /fwnwb /fbpwb /fdpwb /ffpwb /fgpwb /fhpwb /fjpwb /fkpwb /flpwb /fmpwb /fnpwb /fppwb /frpwb /fspwb /ftpwb /fvpwb /fwpwb /fbrwb /fdrwb /ffrwb /fgrwb /fhrwb /fjrwb /fkrwb /flrwb /fmrwb /fnrwb /fprwb /frrwb /fsrwb /ftrwb /fvrwb /fwrwb /fbswb /fdswb /ffswb /fgswb /fhswb /fjswb /fkswb /flswb /fmswb /fnswb /fpswb /frswb /fsswb /ftswb /fvswb /fwswb /fbtwb /fdtwb /fftwb /fgtwb /fhtwb /fjtwb /fktwb /fltwb /fmtwb /fntwb /fptwb /frtwb /fstwb /fttwb /fvtwb /fwtwb /fbvwb /fdvwb /ffvwb /fgvwb /fhvwb /fjvwb /fkvwb /flvwb /fmvwb /fnvwb /fpvwb /frvwb /fsvwb /ftvwb /fvvwb /fwvwb /fbwwb /fdwwb /ffwwb /fgwwb /fhwwb /fjwwb /fkwwb /flwwb /fmwwb /fnwwb /fpwwb /frwwb /fswwb /ftwwb /fvwwb /fwwwb /fbbbd /fdbbd /ffbbd /fgbbd /fhbbd /fjbbd /fkbbd /flbbd /fmbbd /fnbbd /fpbbd /frbbd /fsbbd /ftbbd /fvbbd /fwbbd /fbdbd /fddbd /ffdbd /fgdbd /fhdbd /fjdbd /fkdbd /fldbd /fmdbd /fndbd /fpdbd /frdbd /fsdbd /ftdbd /fvdbd /fwdbd /fbfbd /fdfbd /fffbd /fgfbd /fhfbd /fjfbd /fkfbd /flfbd /fmfbd /fnfbd /fpfbd /frfbd /dailies /bounty /mobs /time /kills /nearby /achievements — E interact · Shift dodge · F block · Shift+E sell",
          });
          return;
        }
        if (cmd === "who") {
          const names = [...this.state.players.values()].map((p) => `${p.name} (Lv${p.level})`);
          client.send("chat", {
            from: "System",
            text: names.length ? `${names.length} online: ${names.join(", ")}` : "No one else in the vale.",
          });
          return;
        }
        if (cmd === "stats") {
          const prog = this.progressStore.get(client.sessionId);
          client.send("chat", {
            from: "System",
            text: `${player.name} · Lv${player.level} · ${player.gold}g · streak ${player.killStreak} · ${prog?.session.kills ?? 0} kills this session`,
          });
          return;
        }
        if (cmd === "session") {
          const prog = this.progressStore.get(client.sessionId);
          const elapsed = prog ? Date.now() - prog.session.startAt : 0;
          const mins = Math.floor(elapsed / 60000);
          const secs = Math.floor((elapsed % 60000) / 1000);
          client.send("chat", {
            from: "System",
            text: `Session (${mins}m ${secs}s): ${prog?.session.kills ?? 0} kills · ${prog?.session.damageDealt ?? 0} dmg · +${prog?.session.goldEarned ?? 0}g · +${prog?.session.xpEarned ?? 0} XP · ${prog?.session.questsTurnedIn ?? 0} quests · streak ${player.killStreak}`,
          });
          return;
        }
        if (cmd === "inventory") {
          const prog = this.progressStore.get(client.sessionId);
          if (!prog) {
            client.send("chat", { from: "System", text: "No inventory loaded." });
            return;
          }
          const filled = prog.inventory.filter(Boolean);
          if (!filled.length) {
            client.send("chat", { from: "System", text: "Inventory empty." });
            return;
          }
          const lines = filled.map((item, i) => `${i + 1}. ${item!.name} (${item!.rarity})`);
          client.send("chat", { from: "System", text: lines.join(" | ") });
          return;
        }
        if (cmd === "zone") {
          let zone = "Hub";
          if (inRiftZone(player.x, player.z)) zone = "The Rift";
          else if (inFrostmereZone(player.x, player.z)) zone = "Frostmere Ruins";
          else if (player.z >= OUTSKIRTS_MIN_Z) zone = "Rift Outskirts";
          client.send("chat", { from: "System", text: `You are in: ${zone} (${player.x.toFixed(0)}, ${player.z.toFixed(0)})` });
          return;
        }
        if (cmd === "story") {
          const prog = this.progressStore.get(client.sessionId);
          if (!prog) {
            client.send("chat", { from: "System", text: "No quest data loaded." });
            return;
          }
          const lines: string[] = [];
          for (const q of STARTER_QUESTS) {
            if (prog.starterProgress.claimed.includes(q.id)) {
              lines.push(`✓ [Story] ${q.title}`);
              continue;
            }
            const cur = prog.starterProgress.quests[q.id] || 0;
            const mark = cur >= q.target ? "★" : "·";
            lines.push(`${mark} [Story] ${q.title} ${Math.min(cur, q.target)}/${q.target}`);
          }
          const done = prog.starterProgress.claimed.length;
          client.send("chat", {
            from: "System",
            text: lines.length
              ? `${done}/${STARTER_QUESTS.length} story quests claimed — ${lines.join(" | ")}`
              : "Story complete!",
          });
          return;
        }
        if (cmd === "dailies") {
          const prog = this.progressStore.get(client.sessionId);
          if (!prog) {
            client.send("chat", { from: "System", text: "No quest data loaded." });
            return;
          }
          const lines: string[] = [];
          for (const q of DAILY_QUESTS) {
            if (prog.questProgress.claimed.includes(q.id)) {
              lines.push(`✓ ${q.title}`);
              continue;
            }
            const cur = prog.questProgress.quests[q.id] || 0;
            const mark = questComplete(prog.questProgress, q) ? "★" : "·";
            lines.push(`${mark} ${q.title} ${Math.min(cur, q.target)}/${q.target}`);
          }
          const claimed = prog.questProgress.claimed.length;
          client.send("chat", {
            from: "System",
            text: `${claimed}/${DAILY_QUESTS.length} dailies claimed — ${lines.join(" | ")}`,
          });
          return;
        }
        if (cmd === "quests") {
          const prog = this.progressStore.get(client.sessionId);
          if (!prog) {
            client.send("chat", { from: "System", text: "No quest data loaded." });
            return;
          }
          const lines: string[] = [];
          for (const q of STARTER_QUESTS) {
            if (prog.starterProgress.claimed.includes(q.id)) continue;
            const cur = prog.starterProgress.quests[q.id] || 0;
            const mark = cur >= q.target ? "✓" : "·";
            lines.push(`${mark} [Story] ${q.title} ${Math.min(cur, q.target)}/${q.target}`);
          }
          for (const q of DAILY_QUESTS) {
            if (prog.questProgress.claimed.includes(q.id)) continue;
            const cur = prog.questProgress.quests[q.id] || 0;
            const mark = questComplete(prog.questProgress, q) ? "✓" : "·";
            lines.push(`${mark} [Daily] ${q.title} ${Math.min(cur, q.target)}/${q.target}`);
          }
          client.send("chat", {
            from: "System",
            text: lines.length ? lines.join(" | ") : "All quests complete for today!",
          });
          return;
        }
        if (cmd === "boss") {
          const boss = this.state.mobs.get(WORLD_BOSS_ID);
          if (boss && boss.hp > 0) {
            client.send("chat", {
              from: "System",
              text: `Frostbound Behemoth is active at the rift (${boss.hp}/${boss.maxHp} HP) — head south from the hub!`,
            });
          } else {
            const ms = this.bossSystem.msUntilSpawn(Date.now());
            client.send("chat", {
              from: "System",
              text: ms > 0
                ? `Behemoth spawns in ${this.formatBossCountdown(ms)} (south rift path)`
                : "Behemoth spawn imminent — watch for the rift tremor.",
            });
          }
          return;
        }
        if (cmd === "mobs") {
          const nearby = [...this.state.mobs.values()]
            .filter((m) => m.hp > 0 && Math.hypot(m.x - player.x, m.z - player.z) < 80)
            .slice(0, 8)
            .map((m) => `${MOB_TYPES[m.mobType as MobType]?.name ?? m.mobType} (${Math.round(m.hp)}/${m.maxHp})`);
          client.send("chat", {
            from: "System",
            text: nearby.length ? nearby.join(" | ") : "No mobs within 80m.",
          });
          return;
        }
        if (cmd === "time") {
          const parts: string[] = [];
          if (this.state.blizzardActive) parts.push("Blizzard active");
          if (this.state.nightfallActive) parts.push("Nightfall active");
          if (this.state.auroraActive) parts.push("Aurora active");
          if (this.state.whiteoutActive) parts.push("Whiteout active");
          if (!parts.length) parts.push("Clear skies");
          client.send("chat", { from: "System", text: parts.join(" · ") });
          return;
        }
        if (cmd === "events") {
          const ev: string[] = [];
          if (this.state.blizzardActive) ev.push("Blizzard");
          if (this.state.nightfallActive) ev.push("Nightfall");
          if (this.state.auroraActive) ev.push("Aurora (+10% XP)");
          if (this.state.whiteoutActive) ev.push("Whiteout (+crit)");
          client.send("chat", {
            from: "System",
            text: ev.length ? ev.join(" · ") : "No world events active.",
          });
          return;
        }
        if (cmd === "zones") {
          const zones: string[] = ["Hub"];
          if (inOutskirtsZone(player.x, player.z)) zones.push("Outskirts");
          if (inFrostmereZone(player.x, player.z)) zones.push("Frostmere");
          if (inRiftZone(player.x, player.z)) zones.push("Rift");
          if (inDeepRiftZone(player.x, player.z)) zones.push("Deep Rift");
          if (inGlacierPass(player.x, player.z)) zones.push("Glacier Pass");
          if (inFrozenLake(player.x, player.z)) zones.push("Frozen Lake");
          if (nearWatchtower(player.x, player.z)) zones.push("Watchtower");
          client.send("chat", { from: "System", text: zones.join(" · ") });
          return;
        }
        if (cmd === "combo") {
          client.send("chat", {
            from: "System",
            text: `Hit combo: ${player.hitCombo} (max ${this.progressStore.get(client.sessionId)?.meta.maxCombo ?? 0}) — tiers at 3/5/7/10/15/20 hits`,
          });
          return;
        }
        if (cmd === "drake") {
          const drakes = [...this.state.mobs.values()].filter((m) => m.mobType === "frost_drake" && m.hp > 0);
          if (drakes.length) {
            const d = drakes[0];
            client.send("chat", {
              from: "System",
              text: `Frost Drake spotted near (${Math.round(d.x)}, ${Math.round(d.z)}) — Glacier Pass or deep rift.`,
            });
          } else {
            client.send("chat", {
              from: "System",
              text: "No Frost Drakes alive — check Glacier Pass (west) or the deep rift.",
            });
          }
          return;
        }
        if (cmd === "shaman") {
          const shamans = [...this.state.mobs.values()].filter((m) => m.mobType === "frost_shaman" && m.hp > 0);
          if (shamans.length) {
            const s = shamans[0];
            client.send("chat", {
              from: "System",
              text: `Frost Shaman near (${Math.round(s.x)}, ${Math.round(s.z)}) — beware the frost ward healing allies.`,
            });
          } else {
            client.send("chat", {
              from: "System",
              text: "No Frost Shamans alive — check Glacier Pass or the deep rift.",
            });
          }
          return;
        }
        if (cmd === "warden") {
          const wardens = [...this.state.mobs.values()].filter((m) => m.mobType === "ice_warden" && m.hp > 0);
          if (wardens.length) {
            const w = wardens[0];
            client.send("chat", {
              from: "System",
              text: `Ice Warden near (${Math.round(w.x)}, ${Math.round(w.z)}) — heavily armored, Glacier Pass.`,
            });
          } else {
            client.send("chat", {
              from: "System",
              text: "No Ice Wardens alive — patrol Glacier Pass (west ridge).",
            });
          }
          return;
        }
        if (cmd === "revenant") {
          const revenants = [...this.state.mobs.values()].filter((m) => m.mobType === "frost_revenant" && m.hp > 0);
          if (revenants.length) {
            const r = revenants[0];
            client.send("chat", {
              from: "System",
              text: `Frost Revenant near (${Math.round(r.x)}, ${Math.round(r.z)}) — fast phantom, life-steals on hit.`,
            });
          } else {
            client.send("chat", {
              from: "System",
              text: "No Frost Revenants alive — haunt Glacier Pass ridges.",
            });
          }
          return;
        }
        if (cmd === "specter") {
          const specters = [...this.state.mobs.values()].filter((m) => m.mobType === "glacier_specter" && m.hp > 0);
          if (specters.length) {
            const s = specters[0];
            client.send("chat", {
              from: "System",
              text: `Glacier Specter near (${Math.round(s.x)}, ${Math.round(s.z)}) — phases away after each strike.`,
            });
          } else {
            client.send("chat", {
              from: "System",
              text: "No Glacier Specters alive — check the deep rift or Frozen Lake.",
            });
          }
          return;
        }
        if (cmd === "banshee") {
          const banshees = [...this.state.mobs.values()].filter((m) => m.mobType === "aurora_banshee" && m.hp > 0);
          if (banshees.length) {
            const b = banshees[0];
            client.send("chat", {
              from: "System",
              text: `Aurora Banshee near (${Math.round(b.x)}, ${Math.round(b.z)}) — wail slows you on hit.`,
            });
          } else {
            client.send("chat", {
              from: "System",
              text: "No Aurora Banshees alive — check Frostmere ruins or the deep rift.",
            });
          }
          return;
        }
        if (cmd === "harbinger") {
          const harbingers = [...this.state.mobs.values()].filter((m) => m.mobType === "rime_harbinger" && m.hp > 0);
          if (harbingers.length) {
            const h = harbingers[0];
            client.send("chat", {
              from: "System",
              text: `Rime Harbinger near (${Math.round(h.x)}, ${Math.round(h.z)}) — frost lash leaves you vulnerable.`,
            });
          } else {
            client.send("chat", {
              from: "System",
              text: "No Rime Harbingers alive — check Glacier Pass or the Frozen Lake.",
            });
          }
          return;
        }
        if (cmd === "void") {
          const phantoms = [...this.state.mobs.values()].filter((m) => m.mobType === "void_phantom" && m.hp > 0);
          if (phantoms.length) {
            const p = phantoms[0];
            client.send("chat", {
              from: "System",
              text: `Void Phantom near (${Math.round(p.x)}, ${Math.round(p.z)}) — void steps toward you after each strike.`,
            });
          } else {
            client.send("chat", {
              from: "System",
              text: "No Void Phantoms alive — check the deep rift or Glacier Pass.",
            });
          }
          return;
        }
        if (cmd === "colossus") {
          const colossuses = [...this.state.mobs.values()].filter((m) => m.mobType === "shatter_colossus" && m.hp > 0);
          if (colossuses.length) {
            const c = colossuses[0];
            client.send("chat", {
              from: "System",
              text: `Shatter Colossus near (${Math.round(c.x)}, ${Math.round(c.z)}) — shatter pulse slows you after each strike.`,
            });
          } else {
            client.send("chat", {
              from: "System",
              text: "No Shatter Colossuses alive — check the watchtower ridge or deep rift.",
            });
          }
          return;
        }
        if (cmd === "oracle") {
          const oracles = [...this.state.mobs.values()].filter((m) => m.mobType === "frostveil_oracle" && m.hp > 0);
          if (oracles.length) {
            const o = oracles[0];
            client.send("chat", {
              from: "System",
              text: `Frostveil Oracle near (${Math.round(o.x)}, ${Math.round(o.z)}) — frost veil weakens your strikes.`,
            });
          } else {
            client.send("chat", {
              from: "System",
              text: "No Frostveil Oracles alive — check Frostmere or the Frozen Lake.",
            });
          }
          return;
        }
        if (cmd === "tyrant") {
          const tyrants = [...this.state.mobs.values()].filter((m) => m.mobType === "glacial_tyrant" && m.hp > 0);
          if (tyrants.length) {
            const t = tyrants[0];
            client.send("chat", {
              from: "System",
              text: `Glacial Tyrant near (${Math.round(t.x)}, ${Math.round(t.z)}) — tyrant roar silences your abilities.`,
            });
          } else {
            client.send("chat", {
              from: "System",
              text: "No Glacial Tyrants alive — check Glacier Pass or the Outskirts ridge.",
            });
          }
          return;
        }
        if (cmd === "archon") {
          const archons = [...this.state.mobs.values()].filter((m) => m.mobType === "permafrost_archon" && m.hp > 0);
          if (archons.length) {
            const a = archons[0];
            client.send("chat", {
              from: "System",
              text: `Permafrost Archon near (${Math.round(a.x)}, ${Math.round(a.z)}) — archon shackle binds dodge and block.`,
            });
          } else {
            client.send("chat", {
              from: "System",
              text: "No Permafrost Archons alive — check Frostmere, Frozen Lake, or the deep rift.",
            });
          }
          return;
        }
        if (cmd === "sovereign") {
          const sovereigns = [...this.state.mobs.values()].filter((m) => m.mobType === "rime_sovereign" && m.hp > 0);
          if (sovereigns.length) {
            const s = sovereigns[0];
            client.send("chat", {
              from: "System",
              text: `Rime Sovereign near (${Math.round(s.x)}, ${Math.round(s.z)}) — sovereign frost weakens your healing.`,
            });
          } else {
            client.send("chat", {
              from: "System",
              text: "No Rime Sovereigns alive — check Glacier Pass, the Outskirts ridge, or the deep rift.",
            });
          }
          return;
        }
        if (cmd === "regent") {
          const regents = [...this.state.mobs.values()].filter((m) => m.mobType === "aurora_regent" && m.hp > 0);
          if (regents.length) {
            const r = regents[0];
            client.send("chat", {
              from: "System",
              text: `Aurora Regent near (${Math.round(r.x)}, ${Math.round(r.z)}) — regent dazzle weakens your damage.`,
            });
          } else {
            client.send("chat", {
              from: "System",
              text: "No Aurora Regents alive — check Frozen Lake, Frostmere, or the deep rift.",
            });
          }
          return;
        }
        const registryAlias = REGISTRY_CHAT_ALIASES.find((a) => a.alias === cmd);
        if (registryAlias) {
          const found = [...this.state.mobs.values()].filter((m) => m.mobType === registryAlias.mobType && m.hp > 0);
          if (found.length) {
            const m = found[0];
            client.send("chat", {
              from: "System",
              text: `${registryAlias.name} near (${Math.round(m.x)}, ${Math.round(m.z)}) — ${registryAlias.hint}.`,
            });
          } else {
            client.send("chat", {
              from: "System",
              text: `No ${registryAlias.name}s alive — scour the vale's elite hunting grounds.`,
            });
          }
          return;
        }
        if (cmd === "bounty") {
          const mob = this.state.bountyMob as MobType;
          client.send("chat", {
            from: "System",
            text: `Today's bounty: hunt ${bountyLabel(mob)} for bonus gold.`,
          });
          return;
        }
        if (cmd === "kills") {
          const prog = this.progressStore.get(client.sessionId);
          if (!prog) {
            client.send("chat", { from: "System", text: "No kill data loaded." });
            return;
          }
          const lines = Object.entries(prog.mobKills)
            .filter(([, n]) => n > 0)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .map(([type, n]) => `${MOB_TYPES[type as MobType]?.name ?? type}: ${n}`);
          client.send("chat", {
            from: "System",
            text: lines.length ? lines.join(" | ") : "No kills yet.",
          });
          return;
        }
        if (cmd === "nearby") {
          const allies: string[] = [];
          this.state.players.forEach((p, sid) => {
            if (sid === client.sessionId || p.hp <= 0) return;
            if (Math.hypot(p.x - player.x, p.z - player.z) < 40) {
              allies.push(`${p.name} Lv${p.level}`);
            }
          });
          client.send("chat", {
            from: "System",
            text: allies.length ? allies.join(" | ") : "No players within 40m.",
          });
          return;
        }
        if (cmd === "achievements") {
          const lines = this.achievementLines(client.sessionId, player);
          const unlocked = this.progressStore.get(client.sessionId)?.achievements.length ?? 0;
          client.send("chat", {
            from: "System",
            text: `${unlocked}/${ACHIEVEMENTS.length} unlocked — ${lines.join(" | ")}`,
          });
          return;
        }
        client.send("chat", { from: "System", text: "Unknown command. Try /help" });
        return;
      }

      const filtered = text.replace(/\b(fuck|shit|asshole|bitch)\b/gi, "***");
      this.broadcast("chat", { from: player.name, text: filtered });
    });

    this.onMessage("dodge", (client) => {
      const player = this.state.players.get(client.sessionId);
      if (!player || player.hp <= 0) return;
      const now = Date.now();
      if (!this.combat.tryDodge(client.sessionId, now)) return;
      const { ready, achievements } = this.progressStore.trackDodge(client.sessionId, player);
      for (const title of ready) client.send("questReady", { title });
      if (achievements.length) client.send("achievement", { ids: achievements });
      void this.progressStore.persist(client.sessionId, player);
      client.send("combat", { type: "dodge", x: player.x, z: player.z });
    });

    this.onMessage("interactWorld", (client, msg: { kind?: string; shardId?: string }) => {
      const player = this.state.players.get(client.sessionId);
      if (!player || player.hp <= 0) return;
      const now = Date.now();

      if (msg.kind === "shard" && msg.shardId) {
        const shard = ICE_SHARD_SPAWNS.find((s) => s.id === msg.shardId);
        if (!shard || !nearIceShard(player.x, player.z, shard)) return;
        if (now < (this.shardRespawn.get(msg.shardId) ?? 0)) return;
        this.shardRespawn.set(msg.shardId, now + ICE_SHARD_RESPAWN_MS);
        const heal = this.combat.scaleIncomingHeal(client.sessionId, Math.max(1, Math.floor(player.maxHp * ICE_SHARD_HEAL_PCT)), now);
        player.hp = Math.min(player.maxHp, player.hp + heal);
        const { ready, achievements } = this.progressStore.trackShardCollect(client.sessionId, player);
        for (const title of ready) client.send("questReady", { title });
        if (achievements.length) client.send("achievement", { ids: achievements });
        void this.progressStore.persist(client.sessionId, player);
        client.send("combat", { type: "shardPickup", shardId: msg.shardId, heal, x: shard.x, z: shard.z });
        return;
      }

      if (msg.kind === "treasure") {
        if (!nearTreasureChest(player.x, player.z)) return;
        const prog = this.progressStore.get(client.sessionId);
        if (!prog || prog.meta.treasureOpened) return;
        player.gold += TREASURE_REWARD_GOLD;
        player.xp += TREASURE_REWARD_XP;
        const ach = this.progressStore.trackTreasureOpen(client.sessionId, player);
        if (ach.length) client.send("achievement", { ids: ach });
        void this.progressStore.persist(client.sessionId, player);
        client.send("combat", {
          type: "treasureOpen",
          gold: TREASURE_REWARD_GOLD,
          xp: TREASURE_REWARD_XP,
        });
        return;
      }

      if (msg.kind === "oil") {
        if (!nearFrostOilForge(player.x, player.z)) return;
        this.combat.applyOilBuff(client.sessionId, now);
        const { ready, achievements } = this.progressStore.trackOilApply(client.sessionId, player);
        for (const title of ready) client.send("questReady", { title });
        if (achievements.length) client.send("achievement", { ids: achievements });
        void this.progressStore.persist(client.sessionId, player);
        client.send("combat", { type: "oilBuff", durationMs: 60000 });
        return;
      }

      if (msg.kind === "rune") {
        if (!nearRuneAltar(player.x, player.z)) return;
        this.combat.applyRuneBuff(client.sessionId, now, RUNE_BUFF_DURATION_MS);
        const { ready, achievements } = this.progressStore.trackRuneCollect(client.sessionId, player);
        for (const title of ready) client.send("questReady", { title });
        if (achievements.length) client.send("achievement", { ids: achievements });
        void this.progressStore.persist(client.sessionId, player);
        client.send("combat", { type: "runeBuff", durationMs: RUNE_BUFF_DURATION_MS });
        return;
      }

      if (msg.kind === "banner") {
        if (!nearWarBanner(player.x, player.z)) return;
        const healAmt = this.combat.scaleIncomingHeal(client.sessionId, Math.floor(player.maxHp * BANNER_HEAL_PCT), now);
        player.hp = Math.min(player.maxHp, player.hp + healAmt);
        const { ready, achievements } = this.progressStore.trackBannerRaise(client.sessionId, player);
        for (const title of ready) client.send("questReady", { title });
        if (achievements.length) client.send("achievement", { ids: achievements });
        void this.progressStore.persist(client.sessionId, player);
        client.send("combat", { type: "bannerRaise", amount: healAmt });
        return;
      }

      if (msg.kind === "ember") {
        if (!nearSoulEmber(player.x, player.z)) return;
        const healAmt = this.combat.scaleIncomingHeal(client.sessionId, Math.floor(player.maxHp * SOUL_EMBER_HEAL_PCT), now);
        player.hp = Math.min(player.maxHp, player.hp + healAmt);
        const { ready, achievements } = this.progressStore.trackEmberCollect(client.sessionId, player);
        for (const title of ready) client.send("questReady", { title });
        if (achievements.length) client.send("achievement", { ids: achievements });
        void this.progressStore.persist(client.sessionId, player);
        client.send("combat", { type: "emberHeal", amount: healAmt });
        return;
      }

      if (msg.kind === "crystal") {
        if (!nearGlacierCrystal(player.x, player.z)) return;
        this.combat.applyCrystalBuff(client.sessionId, now);
        const { ready, achievements } = this.progressStore.trackCrystalCollect(client.sessionId, player);
        for (const title of ready) client.send("questReady", { title });
        if (achievements.length) client.send("achievement", { ids: achievements });
        void this.progressStore.persist(client.sessionId, player);
        client.send("combat", { type: "crystalBuff", durationMs: GLACIER_CRYSTAL_DURATION_MS });
        return;
      }

      if (msg.kind === "shrine") {
        if (!nearFrozenShrine(player.x, player.z)) return;
        const healAmt = this.combat.scaleIncomingHeal(client.sessionId, Math.floor(player.maxHp * FROZEN_SHRINE_HEAL_PCT), now);
        player.hp = Math.min(player.maxHp, player.hp + healAmt);
        const { ready, achievements } = this.progressStore.trackShrineVisit(client.sessionId, player);
        for (const title of ready) client.send("questReady", { title });
        if (achievements.length) client.send("achievement", { ids: achievements });
        void this.progressStore.persist(client.sessionId, player);
        client.send("combat", { type: "shrineHeal", amount: healAmt });
        return;
      }

      if (msg.kind === "sanctum") {
        if (!nearWatchtowerSanctum(player.x, player.z)) return;
        this.combat.applySanctumBuff(client.sessionId, now);
        const { ready, achievements } = this.progressStore.trackSanctumVisit(client.sessionId, player);
        for (const title of ready) client.send("questReady", { title });
        if (achievements.length) client.send("achievement", { ids: achievements });
        void this.progressStore.persist(client.sessionId, player);
        client.send("combat", { type: "sanctumBuff", durationMs: SANCTUM_BUFF_DURATION_MS });
        return;
      }

      if (msg.kind === "beacon") {
        if (!nearRiftBeacon(player.x, player.z)) return;
        this.combat.applyBeaconBuff(client.sessionId, now);
        const { ready, achievements } = this.progressStore.trackBeaconLight(client.sessionId, player);
        for (const title of ready) client.send("questReady", { title });
        if (achievements.length) client.send("achievement", { ids: achievements });
        void this.progressStore.persist(client.sessionId, player);
        client.send("combat", { type: "beaconBuff", durationMs: BEACON_BUFF_DURATION_MS });
        return;
      }

      if (msg.kind === "cairn") {
        if (!nearAuroraCairn(player.x, player.z)) return;
        this.combat.applyCairnBuff(client.sessionId, now);
        const { ready, achievements } = this.progressStore.trackCairnVisit(client.sessionId, player);
        for (const title of ready) client.send("questReady", { title });
        if (achievements.length) client.send("achievement", { ids: achievements });
        void this.progressStore.persist(client.sessionId, player);
        client.send("combat", { type: "cairnBuff", durationMs: CAIRN_BUFF_DURATION_MS });
        return;
      }

      if (msg.kind === "anvil") {
        if (!nearGlacierAnvil(player.x, player.z)) return;
        this.combat.applyAnvilBuff(client.sessionId, now);
        const { ready, achievements } = this.progressStore.trackAnvilStrike(client.sessionId, player);
        for (const title of ready) client.send("questReady", { title });
        if (achievements.length) client.send("achievement", { ids: achievements });
        void this.progressStore.persist(client.sessionId, player);
        client.send("combat", { type: "anvilBuff", durationMs: ANVIL_BUFF_DURATION_MS });
        return;
      }

      if (msg.kind === "obelisk") {
        if (!nearRiftObelisk(player.x, player.z)) return;
        this.combat.applyObeliskBuff(client.sessionId, now);
        const { ready, achievements } = this.progressStore.trackObeliskVisit(client.sessionId, player);
        for (const title of ready) client.send("questReady", { title });
        if (achievements.length) client.send("achievement", { ids: achievements });
        void this.progressStore.persist(client.sessionId, player);
        client.send("combat", { type: "obeliskBuff", durationMs: OBELISK_BUFF_DURATION_MS });
        return;
      }

      if (msg.kind === "monolith") {
        if (!nearShatterMonolith(player.x, player.z)) return;
        this.combat.applyMonolithBuff(client.sessionId, now);
        const { ready, achievements } = this.progressStore.trackMonolithVisit(client.sessionId, player);
        for (const title of ready) client.send("questReady", { title });
        if (achievements.length) client.send("achievement", { ids: achievements });
        void this.progressStore.persist(client.sessionId, player);
        client.send("combat", { type: "monolithBuff", durationMs: MONOLITH_BUFF_DURATION_MS });
        return;
      }

      if (msg.kind === "font") {
        if (!nearVeilFont(player.x, player.z)) return;
        this.combat.applyFontBuff(client.sessionId, now);
        const { ready, achievements } = this.progressStore.trackFontVisit(client.sessionId, player);
        for (const title of ready) client.send("questReady", { title });
        if (achievements.length) client.send("achievement", { ids: achievements });
        void this.progressStore.persist(client.sessionId, player);
        client.send("combat", { type: "fontBuff", durationMs: FONT_BUFF_DURATION_MS });
        return;
      }

      if (msg.kind === "brazier") {
        if (!nearTyrantBrazier(player.x, player.z)) return;
        this.combat.applyBrazierBuff(client.sessionId, now);
        const { ready, achievements } = this.progressStore.trackBrazierVisit(client.sessionId, player);
        for (const title of ready) client.send("questReady", { title });
        if (achievements.length) client.send("achievement", { ids: achievements });
        void this.progressStore.persist(client.sessionId, player);
        client.send("combat", { type: "brazierBuff", durationMs: BRAZIER_BUFF_DURATION_MS });
        return;
      }

      if (msg.kind === "sigil") {
        if (!nearPermafrostSigil(player.x, player.z)) return;
        this.combat.applySigilBuff(client.sessionId, now);
        const { ready, achievements } = this.progressStore.trackSigilVisit(client.sessionId, player);
        for (const title of ready) client.send("questReady", { title });
        if (achievements.length) client.send("achievement", { ids: achievements });
        void this.progressStore.persist(client.sessionId, player);
        client.send("combat", { type: "sigilBuff", durationMs: SIGIL_BUFF_DURATION_MS });
        return;
      }

      if (msg.kind === "crown") {
        if (!nearRimeCrown(player.x, player.z)) return;
        this.combat.applyCrownBuff(client.sessionId, now);
        const { ready, achievements } = this.progressStore.trackCrownVisit(client.sessionId, player);
        for (const title of ready) client.send("questReady", { title });
        if (achievements.length) client.send("achievement", { ids: achievements });
        void this.progressStore.persist(client.sessionId, player);
        client.send("combat", { type: "crownBuff", durationMs: CROWN_BUFF_DURATION_MS });
        return;
      }

      if (msg.kind === "prism") {
        if (!nearAuroraPrism(player.x, player.z)) return;
        this.combat.applyPrismBuff(client.sessionId, now);
        const { ready, achievements } = this.progressStore.trackPrismVisit(client.sessionId, player);
        for (const title of ready) client.send("questReady", { title });
        if (achievements.length) client.send("achievement", { ids: achievements });
        void this.progressStore.persist(client.sessionId, player);
        client.send("combat", { type: "prismBuff", durationMs: PRISM_BUFF_DURATION_MS });
        return;
      }

      const registryPickup = msg.kind ? registryPickupByKind(msg.kind) : undefined;
      if (registryPickup && nearRegistryPickup(registryPickup.kind, player.x, player.z)) {
        this.combat.applyRegistryPickupBuff(client.sessionId, registryPickup, now);
        const { ready, achievements } = this.progressStore.trackRegistryPickupVisit(
          client.sessionId,
          player,
          registryPickup.visitMetaKey,
          registryPickup.dailyVisitId,
        );
        for (const title of ready) client.send("questReady", { title });
        if (achievements.length) client.send("achievement", { ids: achievements });
        void this.progressStore.persist(client.sessionId, player);
        client.send("combat", {
          type: "registryBuff",
          kind: registryPickup.kind,
          bonusKey: registryPickup.bonusKey,
          label: registryPickup.label,
          durationMs: registryPickup.durationMs,
        });
      }
    });

    this.onMessage("block", (client) => {
      const player = this.state.players.get(client.sessionId);
      if (!player || player.hp <= 0) return;
      if (!this.combat.tryBlock(client.sessionId, Date.now())) return;
      client.send("combat", { type: "block", x: player.x, z: player.z });
    });

    this.onMessage("emote", (client) => {
      const player = this.state.players.get(client.sessionId);
      const auth = client.auth as AuthData | undefined;
      if (!player || !auth) return;
      const now = Date.now();
      if (now < (this.emoteUntil.get(client.sessionId) ?? 0)) return;
      const equipped = this.parseEquipped(auth.equippedCosmetics);
      if (equipped.emote !== EMOTE_ID) return;
      this.emoteUntil.set(client.sessionId, now + 2500);
      player.animation = "emote";
      setTimeout(() => {
        const p = this.state.players.get(client.sessionId);
        if (p && p.animation === "emote") p.animation = "idle";
      }, 2500);
    });

    this.onMessage("refreshCosmetics", async (client) => {
      const auth = client.auth as AuthData | undefined;
      if (!auth) return;
      const rows = await db
        .select({ equippedCosmetics: characters.equippedCosmetics })
        .from(characters)
        .where(eq(characters.id, auth.characterId))
        .limit(1);
      const equipped = this.parseEquipped(rows[0]?.equippedCosmetics || "{}");
      auth.equippedCosmetics = JSON.stringify(equipped);
      const player = this.state.players.get(client.sessionId);
      if (!player) return;
      this.applyEquippedCosmetics(player, equipped);
    });
  }

  async onAuth(_client: Client, options: JoinOptions): Promise<AuthData> {
    if (!options.token || !options.characterId) throw new Error("Unauthorized");
    const payload = verifyToken(options.token);
    const rows = await db
      .select()
      .from(characters)
      .where(and(eq(characters.id, options.characterId), eq(characters.userId, payload.userId)))
      .limit(1);
    const char = rows[0];
    if (!char) throw new Error("Character not found");
    return {
      characterId: char.id,
      userId: payload.userId,
      name: char.name,
      characterClass: char.class as CharacterClass,
      level: char.level,
      xp: char.xp,
      gold: char.gold,
      posX: char.posX,
      posZ: char.posZ,
      inventory: char.inventory,
      questProgress: char.questProgress,
      achievements: char.achievements,
      totalKills: char.totalKills,
      mobKills: char.mobKills,
      equippedCosmetics: char.equippedCosmetics,
    };
  }

  onJoin(client: Client, _options: JoinOptions, auth?: AuthData) {
    if (!auth) return;
    const player = new Player();
    player.id = client.sessionId;
    player.name = auth.name;
    player.characterClass = auth.characterClass;
    player.level = auth.level;
    player.xp = auth.xp;
    player.gold = auth.gold;
    player.killStreak = 0;
    this.combat.applyPlayerStats(player);
    player.hp = player.maxHp;
    player.x = auth.posX || (Math.random() - 0.5) * 10;
    player.z = auth.posZ || (Math.random() - 0.5) * 10;
    const equipped = this.parseEquipped(auth.equippedCosmetics);
    this.applyEquippedCosmetics(player, equipped);
    this.state.players.set(client.sessionId, player);

    this.progressStore.load(client.sessionId, auth.characterId, auth.userId, {
      inventory: auth.inventory,
      questProgress: auth.questProgress,
      achievements: auth.achievements,
      totalKills: auth.totalKills,
      mobKills: auth.mobKills,
    });

    const inv = this.progressStore.get(client.sessionId);
    if (inv) client.send("inventory", { slots: inv.inventory });
    const snap = this.progressStore.getQuestSnapshot(client.sessionId);
    if (snap) client.send("quests", snap);
    client.send("achievements", { unlocked: parseAchievements(auth.achievements) });

    void db.select().from(users).where(eq(users.id, auth.userId)).limit(1).then((rows: Array<{ battlePassXp: number; battlePassPremium: boolean }>) => {
      const u = rows[0];
      if (!u) return;
      client.send("battlePass", {
        xp: u.battlePassXp,
        premium: u.battlePassPremium,
        progress: bpXpProgress(u.battlePassXp),
      });
    });

    const timer = setInterval(async () => {
      const p = this.state.players.get(client.sessionId);
      if (!p) return;
      await this.progressStore.persist(client.sessionId, p);
    }, 30000);
    this.saveTimers.set(client.sessionId, timer);
  }

  async onLeave(client: Client, _consented: boolean) {
    const player = this.state.players.get(client.sessionId);
    const auth = client.auth as AuthData | undefined;
    if (player && auth) {
      await this.progressStore.persist(client.sessionId, player);
      const session = this.progressStore.clear(client.sessionId);
      if (session) {
        client.send("sessionSummary", {
          xpEarned: session.xpEarned,
          goldEarned: session.goldEarned,
          kills: session.kills,
          questsTurnedIn: session.questsTurnedIn,
          durationMs: Date.now() - session.startAt,
        });
      }
    }
    const timer = this.saveTimers.get(client.sessionId);
    if (timer) clearInterval(timer);
    this.saveTimers.delete(client.sessionId);
    this.playerRespawnAt.delete(client.sessionId);
    this.combat.clearSession(client.sessionId);
    this.progressStore.remove(client.sessionId);
    this.state.players.delete(client.sessionId);
  }

  update() {
    const now = Date.now();
    const onPlayerHit = (sessionId: string, damage: number, mob: Mob) => {
      if (this.combat.isInvulnerable(sessionId, now)) {
        const client = this.clients.find((c) => c.sessionId === sessionId);
        client?.send("combat", { type: "dodgeSuccess" });
        return;
      }
      const player = this.state.players.get(sessionId);
      if (player) this.combat.resetCombo(player);
      const blocked = this.combat.isBlocking(sessionId, now);
      if (blocked && player) {
        const tracked = this.progressStore.trackBlock(sessionId, player);
        for (const title of tracked.ready) {
          const client = this.clients.find((c) => c.sessionId === sessionId);
          client?.send("questReady", { title });
        }
        if (tracked.achievements.length) {
          const client = this.clients.find((c) => c.sessionId === sessionId);
          client?.send("achievement", { ids: tracked.achievements });
          void this.progressStore.persist(sessionId, player);
        }
      }
      const frostSlow = mob.mobType === "frost_drake" || mob.mobType === "ice_warden";
      if (frostSlow) this.combat.applyDrakeBreath(sessionId, now);
      if (mob.mobType === "aurora_banshee") this.combat.applyBansheeWail(sessionId, now);
      if (mob.mobType === "rime_harbinger") this.combat.applyHarbingerVuln(sessionId, now);
      if (mob.mobType === "shatter_colossus") this.combat.applyShatterPulse(sessionId, now);
      if (mob.mobType === "frostveil_oracle") this.combat.applyOracleVeil(sessionId, now);
      if (mob.mobType === "glacial_tyrant") this.combat.applyTyrantRoar(sessionId, now);
      if (mob.mobType === "permafrost_archon") this.combat.applyArchonShackle(sessionId, now);
      if (mob.mobType === "rime_sovereign") this.combat.applySovereignFrost(sessionId, now);
      if (mob.mobType === "aurora_regent") this.combat.applyRegentDazzle(sessionId, now);
      const registryElite = eliteMobById(mob.mobType);
      const registryDebuff = registryElite ? this.combat.applyRegistryMobDebuff(sessionId, mob.mobType, now) : undefined;
      this.combat.markInCombat(sessionId, now);
      const client = this.clients.find((c) => c.sessionId === sessionId);
      client?.send("combat", {
        type: "playerHit",
        damage,
        blocked,
        drakeBreath: mob.mobType === "frost_drake",
        wardenStomp: mob.mobType === "ice_warden",
        revenantDrain: mob.mobType === "frost_revenant",
        specterPhase: mob.mobType === "glacier_specter",
        bansheeWail: mob.mobType === "aurora_banshee",
        harbingerLash: mob.mobType === "rime_harbinger",
        voidStep: mob.mobType === "void_phantom",
        shatterPulse: mob.mobType === "shatter_colossus",
        oracleVeil: mob.mobType === "frostveil_oracle",
        tyrantRoar: mob.mobType === "glacial_tyrant",
        archonShackle: mob.mobType === "permafrost_archon",
        sovereignFrost: mob.mobType === "rime_sovereign",
        regentDazzle: mob.mobType === "aurora_regent",
        registryDebuff,
      });
    };

    const onWardHeal = (shamanId: string, allyId: string) => {
      this.broadcast("combat", { type: "wardHeal", shamanId, allyId });
    };

    this.mobSystem.update(
      this.state.mobs,
      this.state.players,
      now,
      this.combat,
      WORLD_BOSS_ID,
      onPlayerHit,
      this.state.blizzardActive,
      this.state.nightfallActive,
      onWardHeal,
    );

    this.bossSystem.update(
      this.state.mobs,
      this.state.players,
      now,
      this.combat,
      () => {},
      (msg) => this.broadcast("announce", { text: msg }),
      onPlayerHit
    );

    this.state.bossMsUntilSpawn = this.bossSystem.msUntilSpawn(now);

    const boss = this.state.mobs.get(WORLD_BOSS_ID);
    const bossAlive = Boolean(boss && boss.hp > 0);
    if (bossAlive) {
      this.bossWarn5Sent = false;
      this.bossWarn1Sent = false;
    } else {
      const ms = this.state.bossMsUntilSpawn;
      if (!this.bossWarn5Sent && ms > 0 && ms <= 5 * 60 * 1000) {
        this.bossWarn5Sent = true;
        this.broadcast("announce", { text: "The rift trembles — Frostbound Behemoth awakens in 5 minutes." });
      }
      if (!this.bossWarn1Sent && ms > 0 && ms <= 60 * 1000) {
        this.bossWarn1Sent = true;
        this.broadcast("announce", { text: "Blizzard intensifies — the Behemoth rises in 1 minute!" });
      }
    }

    if (now >= this.nextBlizzardAt && this.blizzardUntil <= now) {
      this.blizzardUntil = now + BLIZZARD_DURATION_MS;
      this.nextBlizzardAt = now + BLIZZARD_INTERVAL_MS;
      this.broadcast("announce", { text: "A blizzard surge sweeps the Rift Outskirts — enemies grow bolder!" });
    }
    const wasBlizzard = this.blizzardWasActive;
    this.state.blizzardActive = now < this.blizzardUntil;
    if (wasBlizzard && !this.state.blizzardActive) {
      this.state.players.forEach((player, sessionId) => {
        const ach = this.progressStore.trackBlizzardEnd(sessionId, player);
        if (ach.length) {
          const client = this.clients.find((c) => c.sessionId === sessionId);
          client?.send("achievement", { ids: ach });
          void this.progressStore.persist(sessionId, player);
        }
      });
    }
    this.blizzardWasActive = this.state.blizzardActive;

    if (now >= this.nextNightfallAt && this.nightfallUntil <= now) {
      this.nightfallUntil = now + NIGHTFALL_DURATION_MS;
      this.nextNightfallAt = now + NIGHTFALL_INTERVAL_MS;
      this.broadcast("announce", { text: "Night falls over the vale — mobs grow restless." });
    }
    const wasNight = this.nightfallWasActive;
    this.state.nightfallActive = now < this.nightfallUntil;
    if (wasNight && !this.state.nightfallActive) {
      this.state.players.forEach((player, sessionId) => {
        const ach = this.progressStore.trackNightfallEnd(sessionId, player);
        if (ach.length) {
          const client = this.clients.find((c) => c.sessionId === sessionId);
          client?.send("achievement", { ids: ach });
          void this.progressStore.persist(sessionId, player);
        }
      });
    }
    this.nightfallWasActive = this.state.nightfallActive;

    if (now >= this.nextAuroraAt && this.auroraUntil <= now) {
      this.auroraUntil = now + AURORA_DURATION_MS;
      this.nextAuroraAt = now + AURORA_INTERVAL_MS;
      this.broadcast("announce", { text: "Aurora lights the vale — bonus XP while they shimmer." });
    }
    const wasAurora = this.auroraWasActive;
    this.state.auroraActive = now < this.auroraUntil;
    if (wasAurora && !this.state.auroraActive) {
      this.state.players.forEach((player, sessionId) => {
        const ach = this.progressStore.trackAuroraEnd(sessionId, player);
        if (ach.length) {
          const client = this.clients.find((c) => c.sessionId === sessionId);
          client?.send("achievement", { ids: ach });
          void this.progressStore.persist(sessionId, player);
        }
      });
    }
    this.auroraWasActive = this.state.auroraActive;

    if (now >= this.nextWhiteoutAt && this.whiteoutUntil <= now) {
      this.whiteoutUntil = now + WHITEOUT_DURATION_MS;
      this.nextWhiteoutAt = now + WHITEOUT_INTERVAL_MS;
      this.broadcast("announce", { text: "Whiteout descends — critical strikes come easier." });
    }
    const wasWhiteout = this.whiteoutWasActive;
    this.state.whiteoutActive = now < this.whiteoutUntil;
    if (wasWhiteout && !this.state.whiteoutActive) {
      this.state.players.forEach((player, sessionId) => {
        const ach = this.progressStore.trackWhiteoutEnd(sessionId, player);
        if (ach.length) {
          const client = this.clients.find((c) => c.sessionId === sessionId);
          client?.send("achievement", { ids: ach });
          void this.progressStore.persist(sessionId, player);
        }
      });
    }
    this.whiteoutWasActive = this.state.whiteoutActive;

    for (const hazard of REGISTRY_HAZARDS) {
      const eventActive =
        hazard.event === "blizzard" ? this.state.blizzardActive
          : hazard.event === "nightfall" ? this.state.nightfallActive
            : hazard.event === "whiteout" ? this.state.whiteoutActive
              : this.state.auroraActive;
      if (!eventActive) {
        this.registryHazardTicks.set(hazard.id, 0);
        continue;
      }
      const tick = (this.registryHazardTicks.get(hazard.id) ?? 0) + 1;
      this.registryHazardTicks.set(hazard.id, tick);
      if (tick < 50) continue;
      this.registryHazardTicks.set(hazard.id, 0);
      this.state.players.forEach((player, sessionId) => {
        if (player.hp <= 0 || !hazard.test(player.x, player.z)) return;
        player.hp = Math.max(0, player.hp - hazard.dmg);
        this.combat.markInCombat(sessionId, now);
        const client = this.clients.find((c) => c.sessionId === sessionId);
        client?.send("combat", { type: hazard.biteType, damage: hazard.dmg, floatText: hazard.floatText });
        if (player.hp <= 0 && !this.playerRespawnAt.has(sessionId)) {
          this.playerRespawnAt.set(sessionId, now + PLAYER_RESPAWN_MS);
          player.animation = "dead";
          this.combat.resetStreak(player, sessionId);
          client?.send("combat", { type: "playerDeath", respawnMs: PLAYER_RESPAWN_MS });
        }
      });
    }

    this.riftHazardTick += 1;
    if (this.riftHazardTick >= 40) {
      this.riftHazardTick = 0;
      this.state.players.forEach((player, sessionId) => {
        if (player.hp <= 0 || !inRiftHazardZone(player.x, player.z)) return;
        const dmg = inDeepRiftZone(player.x, player.z) ? DEEP_RIFT_HAZARD_DMG : 1;
        player.hp = Math.max(0, player.hp - dmg);
        this.combat.markInCombat(sessionId, now);
        const client = this.clients.find((c) => c.sessionId === sessionId);
        client?.send("combat", { type: "riftBite", damage: 1 });
        if (player.hp <= 0 && !this.playerRespawnAt.has(sessionId)) {
          this.playerRespawnAt.set(sessionId, now + PLAYER_RESPAWN_MS);
          player.animation = "dead";
          this.combat.resetStreak(player, sessionId);
          client?.send("combat", { type: "playerDeath", respawnMs: PLAYER_RESPAWN_MS });
        }
      });
    }

    this.lakeHazardTick += 1;
    if (this.lakeHazardTick >= 50) {
      this.lakeHazardTick = 0;
      this.state.players.forEach((player, sessionId) => {
        if (player.hp <= 0 || !inFrozenLakeHazardZone(player.x, player.z)) return;
        player.hp = Math.max(0, player.hp - FROZEN_LAKE_HAZARD_DMG);
        this.combat.markInCombat(sessionId, now);
        const client = this.clients.find((c) => c.sessionId === sessionId);
        client?.send("combat", { type: "lakeBite", damage: FROZEN_LAKE_HAZARD_DMG });
        if (player.hp <= 0 && !this.playerRespawnAt.has(sessionId)) {
          this.playerRespawnAt.set(sessionId, now + PLAYER_RESPAWN_MS);
          player.animation = "dead";
          this.combat.resetStreak(player, sessionId);
          client?.send("combat", { type: "playerDeath", respawnMs: PLAYER_RESPAWN_MS });
        }
      });
    }

    this.glacierHazardTick += 1;
    if (this.glacierHazardTick >= 50) {
      this.glacierHazardTick = 0;
      this.state.players.forEach((player, sessionId) => {
        if (player.hp <= 0 || !inGlacierHazardZone(player.x, player.z)) return;
        player.hp = Math.max(0, player.hp - GLACIER_HAZARD_DMG);
        this.combat.markInCombat(sessionId, now);
        const client = this.clients.find((c) => c.sessionId === sessionId);
        client?.send("combat", { type: "glacierBite", damage: GLACIER_HAZARD_DMG });
        if (player.hp <= 0 && !this.playerRespawnAt.has(sessionId)) {
          this.playerRespawnAt.set(sessionId, now + PLAYER_RESPAWN_MS);
          player.animation = "dead";
          this.combat.resetStreak(player, sessionId);
          client?.send("combat", { type: "playerDeath", respawnMs: PLAYER_RESPAWN_MS });
        }
      });
    }

    this.vortexHazardTick += 1;
    if (this.vortexHazardTick >= 50) {
      this.vortexHazardTick = 0;
      this.state.players.forEach((player, sessionId) => {
        if (player.hp <= 0 || !inRiftVortexZone(player.x, player.z)) return;
        player.hp = Math.max(0, player.hp - RIFT_VORTEX_DMG);
        this.combat.markInCombat(sessionId, now);
        const client = this.clients.find((c) => c.sessionId === sessionId);
        client?.send("combat", { type: "vortexBite", damage: RIFT_VORTEX_DMG });
        if (player.hp <= 0 && !this.playerRespawnAt.has(sessionId)) {
          this.playerRespawnAt.set(sessionId, now + PLAYER_RESPAWN_MS);
          player.animation = "dead";
          this.combat.resetStreak(player, sessionId);
          client?.send("combat", { type: "playerDeath", respawnMs: PLAYER_RESPAWN_MS });
        }
      });
    }

    if (this.state.blizzardActive) {
      this.frostmereAlleyHazardTick += 1;
      if (this.frostmereAlleyHazardTick >= 50) {
        this.frostmereAlleyHazardTick = 0;
        this.state.players.forEach((player, sessionId) => {
          if (player.hp <= 0 || !inFrostmereBlizzardAlley(player.x, player.z)) return;
          player.hp = Math.max(0, player.hp - FROSTMERE_ALLEY_HAZARD_DMG);
          this.combat.markInCombat(sessionId, now);
          const client = this.clients.find((c) => c.sessionId === sessionId);
          client?.send("combat", { type: "alleyBite", damage: FROSTMERE_ALLEY_HAZARD_DMG });
          if (player.hp <= 0 && !this.playerRespawnAt.has(sessionId)) {
            this.playerRespawnAt.set(sessionId, now + PLAYER_RESPAWN_MS);
            player.animation = "dead";
            this.combat.resetStreak(player, sessionId);
            client?.send("combat", { type: "playerDeath", respawnMs: PLAYER_RESPAWN_MS });
          }
        });
      }
      this.glacierRidgeHazardTick += 1;
      if (this.glacierRidgeHazardTick >= 50) {
        this.glacierRidgeHazardTick = 0;
        this.state.players.forEach((player, sessionId) => {
          if (player.hp <= 0 || !inGlacierBlizzardRidge(player.x, player.z)) return;
          player.hp = Math.max(0, player.hp - GLACIER_BLIZZARD_RIDGE_DMG);
          this.combat.markInCombat(sessionId, now);
          const client = this.clients.find((c) => c.sessionId === sessionId);
          client?.send("combat", { type: "ridgeBite", damage: GLACIER_BLIZZARD_RIDGE_DMG });
          if (player.hp <= 0 && !this.playerRespawnAt.has(sessionId)) {
            this.playerRespawnAt.set(sessionId, now + PLAYER_RESPAWN_MS);
            player.animation = "dead";
            this.combat.resetStreak(player, sessionId);
            client?.send("combat", { type: "playerDeath", respawnMs: PLAYER_RESPAWN_MS });
          }
        });
      }
    } else {
      this.frostmereAlleyHazardTick = 0;
      this.glacierRidgeHazardTick = 0;
    }

    if (this.state.auroraActive) {
      this.lakeAuroraHazardTick += 1;
      if (this.lakeAuroraHazardTick >= 50) {
        this.lakeAuroraHazardTick = 0;
        this.state.players.forEach((player, sessionId) => {
          if (player.hp <= 0 || !inFrozenLakeAuroraZone(player.x, player.z)) return;
          player.hp = Math.max(0, player.hp - FROZEN_LAKE_AURORA_DMG);
          this.combat.markInCombat(sessionId, now);
          const client = this.clients.find((c) => c.sessionId === sessionId);
          client?.send("combat", { type: "auroraBite", damage: FROZEN_LAKE_AURORA_DMG });
          if (player.hp <= 0 && !this.playerRespawnAt.has(sessionId)) {
            this.playerRespawnAt.set(sessionId, now + PLAYER_RESPAWN_MS);
            player.animation = "dead";
            this.combat.resetStreak(player, sessionId);
            client?.send("combat", { type: "playerDeath", respawnMs: PLAYER_RESPAWN_MS });
          }
        });
      }
    } else {
      this.lakeAuroraHazardTick = 0;
    }

    if (this.state.nightfallActive) {
      this.outskirtsNightfallHazardTick += 1;
      if (this.outskirtsNightfallHazardTick >= 50) {
        this.outskirtsNightfallHazardTick = 0;
        this.state.players.forEach((player, sessionId) => {
          if (player.hp <= 0 || !inOutskirtsNightfallChill(player.x, player.z)) return;
          player.hp = Math.max(0, player.hp - OUTSKIRTS_NIGHTFALL_DMG);
          this.combat.markInCombat(sessionId, now);
          const client = this.clients.find((c) => c.sessionId === sessionId);
          client?.send("combat", { type: "nightBite", damage: OUTSKIRTS_NIGHTFALL_DMG });
          if (player.hp <= 0 && !this.playerRespawnAt.has(sessionId)) {
            this.playerRespawnAt.set(sessionId, now + PLAYER_RESPAWN_MS);
            player.animation = "dead";
            this.combat.resetStreak(player, sessionId);
            client?.send("combat", { type: "playerDeath", respawnMs: PLAYER_RESPAWN_MS });
          }
        });
      }
    } else {
      this.outskirtsNightfallHazardTick = 0;
    }

    if (this.state.nightfallActive) {
      this.deepRiftNightfallHazardTick += 1;
      if (this.deepRiftNightfallHazardTick >= 50) {
        this.deepRiftNightfallHazardTick = 0;
        this.state.players.forEach((player, sessionId) => {
          if (player.hp <= 0 || !inDeepRiftNightfallWhisper(player.x, player.z)) return;
          player.hp = Math.max(0, player.hp - DEEP_RIFT_NIGHTFALL_DMG);
          this.combat.markInCombat(sessionId, now);
          const client = this.clients.find((c) => c.sessionId === sessionId);
          client?.send("combat", { type: "whisperBite", damage: DEEP_RIFT_NIGHTFALL_DMG });
          if (player.hp <= 0 && !this.playerRespawnAt.has(sessionId)) {
            this.playerRespawnAt.set(sessionId, now + PLAYER_RESPAWN_MS);
            player.animation = "dead";
            this.combat.resetStreak(player, sessionId);
            client?.send("combat", { type: "playerDeath", respawnMs: PLAYER_RESPAWN_MS });
          }
        });
      }
    } else {
      this.deepRiftNightfallHazardTick = 0;
    }

    if (this.state.whiteoutActive) {
      this.frostmereWhiteoutHazardTick += 1;
      if (this.frostmereWhiteoutHazardTick >= 50) {
        this.frostmereWhiteoutHazardTick = 0;
        this.state.players.forEach((player, sessionId) => {
          if (player.hp <= 0 || !inFrostmereWhiteoutFrost(player.x, player.z)) return;
          player.hp = Math.max(0, player.hp - FROSTMERE_WHITEOUT_DMG);
          this.combat.markInCombat(sessionId, now);
          const client = this.clients.find((c) => c.sessionId === sessionId);
          client?.send("combat", { type: "whiteoutBite", damage: FROSTMERE_WHITEOUT_DMG });
          if (player.hp <= 0 && !this.playerRespawnAt.has(sessionId)) {
            this.playerRespawnAt.set(sessionId, now + PLAYER_RESPAWN_MS);
            player.animation = "dead";
            this.combat.resetStreak(player, sessionId);
            client?.send("combat", { type: "playerDeath", respawnMs: PLAYER_RESPAWN_MS });
          }
        });
      }
    } else {
      this.frostmereWhiteoutHazardTick = 0;
    }

    if (this.state.auroraActive) {
      this.outskirtsAuroraHazardTick += 1;
      if (this.outskirtsAuroraHazardTick >= 50) {
        this.outskirtsAuroraHazardTick = 0;
        this.state.players.forEach((player, sessionId) => {
          if (player.hp <= 0 || !inOutskirtsAuroraBloom(player.x, player.z)) return;
          player.hp = Math.max(0, player.hp - OUTSKIRTS_AURORA_DMG);
          this.combat.markInCombat(sessionId, now);
          const client = this.clients.find((c) => c.sessionId === sessionId);
          client?.send("combat", { type: "auroraBite", damage: OUTSKIRTS_AURORA_DMG });
          if (player.hp <= 0 && !this.playerRespawnAt.has(sessionId)) {
            this.playerRespawnAt.set(sessionId, now + PLAYER_RESPAWN_MS);
            player.animation = "dead";
            this.combat.resetStreak(player, sessionId);
            client?.send("combat", { type: "playerDeath", respawnMs: PLAYER_RESPAWN_MS });
          }
        });
      }
    } else {
      this.outskirtsAuroraHazardTick = 0;
    }

    this.whirlpoolHazardTick += 1;
    if (this.whirlpoolHazardTick >= 50) {
      this.whirlpoolHazardTick = 0;
      this.state.players.forEach((player, sessionId) => {
        if (player.hp <= 0 || !inFrozenLakeWhirlpoolZone(player.x, player.z)) return;
        player.hp = Math.max(0, player.hp - LAKE_WHIRLPOOL_DMG);
        this.combat.markInCombat(sessionId, now);
        const client = this.clients.find((c) => c.sessionId === sessionId);
        client?.send("combat", { type: "whirlpoolBite", damage: LAKE_WHIRLPOOL_DMG });
        if (player.hp <= 0 && !this.playerRespawnAt.has(sessionId)) {
          this.playerRespawnAt.set(sessionId, now + PLAYER_RESPAWN_MS);
          player.animation = "dead";
          this.combat.resetStreak(player, sessionId);
          client?.send("combat", { type: "playerDeath", respawnMs: PLAYER_RESPAWN_MS });
        }
      });
    }

    if (this.state.whiteoutActive) {
      this.riftStormHazardTick += 1;
      if (this.riftStormHazardTick >= 50) {
        this.riftStormHazardTick = 0;
        this.state.players.forEach((player, sessionId) => {
          if (player.hp <= 0 || !inDeepRiftStormZone(player.x, player.z)) return;
          player.hp = Math.max(0, player.hp - DEEP_RIFT_STORM_DMG);
          this.combat.markInCombat(sessionId, now);
          const client = this.clients.find((c) => c.sessionId === sessionId);
          client?.send("combat", { type: "stormBite", damage: DEEP_RIFT_STORM_DMG });
          if (player.hp <= 0 && !this.playerRespawnAt.has(sessionId)) {
            this.playerRespawnAt.set(sessionId, now + PLAYER_RESPAWN_MS);
            player.animation = "dead";
            this.combat.resetStreak(player, sessionId);
            client?.send("combat", { type: "playerDeath", respawnMs: PLAYER_RESPAWN_MS });
          }
        });
      }
    } else {
      this.riftStormHazardTick = 0;
    }

    this.riftExposureTick += 1;
    if (this.riftExposureTick >= TICK_RATE) {
      this.riftExposureTick = 0;
      this.state.players.forEach((player, sessionId) => {
        if (player.hp <= 0 || !inRiftHazardZone(player.x, player.z)) return;
        const ach = this.progressStore.trackRiftExposure(sessionId, 1, player);
        if (ach.length) {
          const client = this.clients.find((c) => c.sessionId === sessionId);
          client?.send("achievement", { ids: ach });
          void this.progressStore.persist(sessionId, player);
        }
      });
    }

    this.campfireTick += 1;
    if (this.campfireTick >= TICK_RATE) {
      this.campfireTick = 0;
      this.state.players.forEach((player, sessionId) => {
        if (player.hp <= 0 || !inCampfireZone(player.x, player.z)) return;
        if (player.hp < player.maxHp) {
          const heal = Math.max(1, Math.floor(player.maxHp * CAMPFIRE_REGEN_PCT));
          player.hp = Math.min(player.maxHp, player.hp + heal);
        }
        const ach = this.progressStore.trackCampfireRest(sessionId, 1, player);
        if (ach.length) {
          const client = this.clients.find((c) => c.sessionId === sessionId);
          client?.send("achievement", { ids: ach });
          void this.progressStore.persist(sessionId, player);
        }
      });
    }

    const allyList: { sessionId: string; p: Player }[] = [];
    this.state.players.forEach((p, sessionId) => allyList.push({ sessionId, p }));

    this.state.players.forEach((player, sessionId) => {
      this.combat.decayStreak(player, sessionId, now);
      this.combat.tryOutOfCombatRegen(player, sessionId, now, allyList);

      if (player.hp <= 0 && !this.playerRespawnAt.has(sessionId)) {
        this.playerRespawnAt.set(sessionId, now + PLAYER_RESPAWN_MS);
        player.animation = "dead";
        this.combat.resetStreak(player, sessionId);
        const client = this.clients.find((c) => c.sessionId === sessionId);
        client?.send("combat", { type: "playerDeath", respawnMs: PLAYER_RESPAWN_MS });
      }
      const respawnAt = this.playerRespawnAt.get(sessionId);
      if (respawnAt && now >= respawnAt) {
        this.combat.applyPlayerStats(player);
        player.hp = player.maxHp;
        player.x = 0;
        player.z = 0;
        player.animation = "idle";
        this.playerRespawnAt.delete(sessionId);
        const client = this.clients.find((c) => c.sessionId === sessionId);
        client?.send("combat", { type: "playerRespawn" });
      }
    });
  }
}
