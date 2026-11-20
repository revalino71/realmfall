import { useCallback, useEffect, useRef, useState, lazy, Suspense, type ReactNode } from "react";
import { StandardMaterial, Color3, Vector3, TransformNode } from "@babylonjs/core";
import { GameEngine } from "../game/GameEngine";
import { GameNetwork, type PlayerState, type MobState } from "../game/network/ColyseusClient";
const ShopPanel = lazy(() => import("./ShopPanel").then((m) => ({ default: m.ShopPanel })));
const AchievementsPanel = lazy(() => import("./AchievementsPanel").then((m) => ({ default: m.AchievementsPanel })));
import { theme, MOB_TYPES, xpProgress, SHOP_BY_ID, ACHIEVEMENTS, streakMultiplier, KILL_STREAK_TIERS, MAX_LEVEL, attackRangeForClass, attackCooldownForClass, abilityForClass, abilityCooldownForClass, ATTACK_RANGE, OUTSKIRTS_MIN_Z, inFrostmereZone, inRiftZone, inRiftHazardZone, inDeepRiftZone, inDeepRiftStormZone, inGlacierPass, inFrozenLake, inFrozenLakeHazardZone, inGlacierHazardZone, inRiftVortexZone, inFrostmereBlizzardAlley, inGlacierBlizzardRidge, inFrozenLakeAuroraZone, inFrozenLakeWhirlpoolZone, inOutskirtsNightfallChill, inDeepRiftNightfallWhisper, inFrostmereWhiteoutFrost, inOutskirtsAuroraBloom, sellValueForRarity, PLAYER_RESPAWN_MS, nearWorldSign, nextQuestWaypoint, waypointBearing, waypointDistance, ALLY_REGEN_RANGE, OUT_OF_COMBAT_REGEN_MS, ICE_SHARD_SPAWNS, nearIceShard, nearTreasureChest, nearFrostOilForge, nearRuneAltar, nearWarBanner, nearSoulEmber, nearGlacierCrystal, nearFrozenShrine, nearWatchtowerSanctum, nearRiftBeacon, nearAuroraCairn, nearGlacierAnvil, nearRiftObelisk, nearShatterMonolith, nearVeilFont, nearTyrantBrazier, nearPermafrostSigil, nearRimeCrown, nearAuroraPrism, inCampfireZone, HUB_CAMPFIRE, FROST_OIL_FORGE, bountyLabel, PARTY_RANGE, RUNE_BUFF_DURATION_MS, COMBO_LEGEND_HITS, COMBO_ASCENDANT_HITS, COMBO_GODLIKE_HITS, COMBO_TRANSCENDENT_HITS, COMBO_CELESTIAL_HITS, COMBO_DIVINE_HITS, COMBO_ETERNAL_HITS, COMBO_IMMORTAL_HITS, COMBO_ZENITH_HITS, COMBO_SUPREME_HITS, COMBO_PARAGON_HITS, COMBO_EXALTED_HITS, COMBO_RADIANT_HITS, TYRANT_ROAR_MS, ARCHON_SHACKLE_MS, nearWatchtower, type CharacterClass, type MobType, type Rarity, type Inventory, MAX_INVENTORY_SLOTS } from "@realmfall/shared";
import { classAppearance, playSfx, playFootstep, resumeAudio, startAmbient, stopAmbient, updateZoneAmbience, glacierStingIntensity, iceGroanIntensity, packHowlEchoIntensity, hornEchoIntensity, iceChimeIntensity, glyphPulseIntensity, voidWhisperIntensity, crystalCrackIntensity, mothFlutterIntensity, ashHissIntensity } from "../game/audio";
import { feelWashLayers, type FeelWashLayer } from "../game/feelAmbience";
import { buildCharacter, buildMobMesh, applyCharacterLook, setMobAlpha, pulseBossEmissive, pulseEliteEmissive, flashMobHit, updateDeathDissolve, setMountVisual, applyEmotePose, animateMobIdle, animateCharacterMove } from "../game/meshes";
import { hideShard, hideTreasureChest } from "../game/worldPickups";
import { spawnHitSparks, spawnSlashArc, spawnFootstep, spawnFrostCrack, spawnSnowKickup, spawnLandingDust, spawnMountTrailDust, spawnMobFrostBreath, spawnHealBurst, spawnLootBeam, spawnDeathBurst, spawnXpMotes, spawnAbilityVfx, spawnQuestTurnIn, spawnLevelUpBurst, spawnRespawnBurst } from "../game/vfx";
import { onFrostCrust } from "../game/puddleFreeze";
import { coldIntensity } from "../game/breathFog";
import { auroraGlitterStrength } from "../game/auroraSnowGlitter";
import { tavernKettleProximity } from "../game/tavernKettle";
import { iceShelfProximity } from "../game/glacierIceShelf";
import { lakeFishHoleProximity } from "../game/lakeFishHole";
import { riftIceChimeStrength } from "../game/riftIceChime";
import { riftGlyphStrength } from "../game/riftGlyphPulse";
import { riftVoidWhisperStrength } from "../game/riftVoidWhisper";
import { glacierWindChimeStrength } from "../game/glacierWindChime";
import { riftCrystalCrackStrength } from "../game/riftCrystalCrack";
import { riftMothSwarmStrength } from "../game/riftMothSwarm";
import { riftAshFallStrength } from "../game/riftAshFall";
import { FootprintTrail } from "../game/footprints";
import { groundHeightAt } from "../game/environment";
import { preloadModels, upgradeMobWithGlb, upgradeCharacterWithGlb } from "../game/models";
import { loadVisualPreset, saveVisualPreset, characterTintStrength, type VisualPresetId } from "../game/visualPreset";
import { playGlbAnimation, hasGlbAnimations } from "../game/animations";
import { waitForServer, isProductionClient } from "../lib/api";
import { nearQuestGiver, questGiverDialog, QUEST_GIVER_X, QUEST_GIVER_Z } from "../game/npc";
import { TargetRing } from "../game/targetRing";
import { BossTelegraph } from "../game/bossTelegraph";
import { Minimap } from "./Minimap";
import {
  isEliteMob, nearRegistryPickup, REGISTRY_PICKUPS, REGISTRY_COMBO_TIERS, REGISTRY_ELITE_MOBS, eliteMobById, comboMultiplier,
  COMBO_LUMINOUS_HITS, COMBO_RESPLENDENT_HITS, COMBO_MAJESTIC_HITS, COMBO_IMPERIAL_HITS,
  COMBO_CATACLYSMIC_HITS, COMBO_MYTHIC_HITS, COMBO_ULTIMATE_HITS,
  inGlacierPassNightfallFrost, inDeepRiftBlizzardGust, inFrostmereNightfallChill, inFrozenLakeWhiteout,
  inGlacierPassWhiteout, inRiftAuroraSurge, inOutskirtsBlizzardFlurry,
} from "@realmfall/shared";

export interface SessionSummary {
  xpEarned: number;
  goldEarned: number;
  kills: number;
  questsTurnedIn?: number;
  durationMs?: number;
}

interface Props {
  token: string;
  characterId: string;
  name: string;
  characterClass: CharacterClass;
  onDisconnect: (summary?: SessionSummary) => void;
}

const TUTORIAL_KEY = "realmfall.tutorial.v49949";
const CLASS_COLORS: Record<string, string> = theme.class;
const ATTACK_LUNGE_MS = 350;

function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function playerNameColor(equippedNameplate: string | undefined): string {
  return equippedNameplate === "gold_nameplate" ? theme.accent.gold : theme.text.primary;
}

const HUD_PANEL_BG = "rgba(5,5,10,0.96)";
const HUD_SHADOW = "0 4px 24px rgba(0,0,0,0.6)";

function KeyChip({ keys, label, accent }: { keys: string; label: string; accent: string }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      padding: "4px 9px", marginRight: 6, marginBottom: 5,
      background: `${accent}20`, border: `1px solid ${accent}`,
      borderRadius: 5, fontSize: 11, lineHeight: 1.2,
      boxShadow: `inset 0 0 10px ${accent}15`,
    }}>
      <span style={{ color: accent, fontWeight: 700, fontFamily: "ui-monospace, monospace", fontSize: 11 }}>{keys}</span>
      <span style={{ color: theme.text.primary, fontWeight: 500 }}>{label}</span>
    </span>
  );
}

function CommandRow({ title, color, children }: { title: string; color: string; children: ReactNode }) {
  return (
    <div style={{ marginBottom: 6 }}>
      <div style={{ color, fontSize: 10, fontWeight: 700, letterSpacing: 0.8, textTransform: "uppercase", marginBottom: 4 }}>{title}</div>
      <div style={{ display: "flex", flexWrap: "wrap" }}>{children}</div>
    </div>
  );
}

interface Nameplate {
  id: string;
  name: string;
  level: number;
  hp?: number;
  maxHp?: number;
  x: number;
  y: number;
  visible: boolean;
  isMob?: boolean;
  nameColor?: string;
}

interface CombatFloat {
  id: number;
  text: string;
  x: number;
  y: number;
  until: number;
  color?: string;
  fontSize?: number;
  kind?: "damage" | "crit" | "ability" | "heal" | "info";
}

interface QuestHudItem {
  id: string;
  title: string;
  current: number;
  target: number;
  complete: boolean;
  claimed: boolean;
  rewardGold: number;
}

interface LootToast {
  id: number;
  name: string;
  rarity: Rarity;
  until: number;
}

interface AchievementToast {
  id: number;
  title: string;
  until: number;
}

type ZoneId = "hub" | "outskirts" | "frostmere" | "rift" | "glacier" | "lake" | "watchtower";

const ZONE_LABELS: Record<ZoneId, string> = {
  hub: "The Shattered Vale",
  outskirts: "Rift Outskirts",
  frostmere: "Frostmere Ruins",
  rift: "The Rift Crack",
  glacier: "Glacier Pass",
  lake: "Frozen Lake",
  watchtower: "Vale Watchtower",
};

const ZONE_SUBTITLES: Record<ZoneId, string> = {
  hub: "Warmth against the frost",
  outskirts: "Ruins of Frostmere lie ahead",
  frostmere: "The village sleeps under ice",
  rift: "Frozen power hums in the crack",
  glacier: "The west ridge howls with wind",
  lake: "Thin ice groans under the snow",
  watchtower: "Overlooks the northern path",
};

export function GameView({ token, characterId, name, characterClass, onDisconnect }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const networkRef = useRef(new GameNetwork());
  const keysRef = useRef<Record<string, boolean>>({});
  const remoteMeshesRef = useRef<Map<string, TransformNode>>(new Map());
  const mobMeshesRef = useRef<Map<string, TransformNode>>(new Map());
  const targetMobRef = useRef<string | null>(null);
  const [chatLog, setChatLog] = useState<{ from: string; text: string }[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [connected, setConnected] = useState(false);
  const [playerCount, setPlayerCount] = useState(0);
  const [nameplates, setNameplates] = useState<Nameplate[]>([]);
  const [combatFloats, setCombatFloats] = useState<CombatFloat[]>([]);
  const [playerStats, setPlayerStats] = useState({ hp: 100, maxHp: 100, level: 1, xp: 0, gold: 0, killStreak: 0 });
  const [targetMob, setTargetMob] = useState<string | null>(null);
  const [targetInfo, setTargetInfo] = useState<{ name: string; hp: number; maxHp: number; level: number } | null>(null);
  const targetInfoRef = useRef<{ name: string; hp: number; maxHp: number; level: number } | null>(null);
  const [error, setError] = useState("");
  const [levelUpBanner, setLevelUpBanner] = useState<number | null>(null);
  const [lootToasts, setLootToasts] = useState<LootToast[]>([]);
  const [achievementToasts, setAchievementToasts] = useState<AchievementToast[]>([]);
  const [inventory, setInventory] = useState<Inventory>(Array(MAX_INVENTORY_SLOTS).fill(null));
  const [showInventory, setShowInventory] = useState(false);
  const [quests, setQuests] = useState<QuestHudItem[]>([]);
  const [starterQuests, setStarterQuests] = useState<QuestHudItem[]>([]);
  const [showTutorial, setShowTutorial] = useState(() => !localStorage.getItem(TUTORIAL_KEY));
  const [visualPreset, setVisualPreset] = useState<VisualPresetId>(() => loadVisualPreset());
  const [battlePassHud, setBattlePassHud] = useState<{ tier: number; pct: number } | null>(null);
  const [announce, setAnnounce] = useState("");
  const [zoneTitle, setZoneTitle] = useState<{ name: string; sub: string; key: number } | null>(null);
  const [showShop, setShowShop] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [showCommands, setShowCommands] = useState(false);
  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>([]);
  const [bossHud, setBossHud] = useState({ ms: 0, active: false });
  const [bossBar, setBossBar] = useState<{ name: string; hp: number; maxHp: number } | null>(null);
  const [waking, setWaking] = useState(false);
  const [minimapEntities, setMinimapEntities] = useState<{ id: string; x: number; z: number; color: string; size?: number; pulse?: boolean }[]>([]);
  const [playerPos, setPlayerPos] = useState({ x: 0, z: 0 });
  const [playerRotation, setPlayerRotation] = useState(0);
  const [deathOverlay, setDeathOverlay] = useState<{ respawnAt: number } | null>(null);
  const [deathTick, setDeathTick] = useState(0);
  const [currentZone, setCurrentZone] = useState<ZoneId>("hub");
  const remoteAppearanceRef = useRef<Map<string, string>>(new Map());
  const equippedCosmeticsRef = useRef("");
  const equippedWeaponRef = useRef("");
  const attackUntilRef = useRef<Map<string, number>>(new Map());
  const mountTrackRef = useRef<Map<string, string>>(new Map());
  const lastAttackAtRef = useRef(0);
  const lastAbilityAtRef = useRef(0);
  const touchMoveRef = useRef({ dx: 0, dz: 0 });
  const attackNearestRef = useRef<() => void>(() => {});
  const castAbilityRef = useRef<() => void>(() => {});
  const lastFootstepRef = useRef(0);
  const wasRunningRef = useRef(false);
  const footprintsRef = useRef(new FootprintTrail());
  const deathFxRef = useRef<Set<string>>(new Set());
  const [cooldownTick, setCooldownTick] = useState(0);
  const bossHudRef = useRef({ ms: -1, active: false });
  const bossBarRef = useRef<{ name: string; hp: number; maxHp: number } | null>(null);
  const applySkinColorRef = useRef<(skinId: string) => void>(() => {});
  const sessionRef = useRef({ xp: 0, gold: 0, kills: 0, questsTurnedIn: 0, startAt: Date.now() });
  const localDeathRef = useRef(false);
  const floatId = useRef(0);
  const toastId = useRef(0);
  const achievementToastId = useRef(0);
  const attackCdMs = attackCooldownForClass(characterClass);
  const classAbility = abilityForClass(characterClass);
  const abilityCdMs = abilityCooldownForClass(characterClass);
  const zoneRef = useRef<ZoneId>("hub");
  const starterQuestsRef = useRef<QuestHudItem[]>([]);
  const questsRef = useRef<QuestHudItem[]>([]);
  const prevHpRef = useRef(0);
  const lastPlayerHitRef = useRef(0);
  const targetRingRef = useRef(new TargetRing());
  const bossTelegraphRef = useRef(new BossTelegraph());
  const [regenActive, setRegenActive] = useState(false);
  const [critFlash, setCritFlash] = useState(false);
  const [hitFlash, setHitFlash] = useState(false);
  const [abilityFlash, setAbilityFlash] = useState<string | null>(null);
  const [epicFlash, setEpicFlash] = useState(false);
  const [signHint, setSignHint] = useState<string | null>(null);
  const [riftHazardActive, setRiftHazardActive] = useState(false);
  const [blizzardActive, setBlizzardActive] = useState(false);
  const [nightfallActive, setNightfallActive] = useState(false);
  const [deepRiftActive, setDeepRiftActive] = useState(false);
  const [lakeHazardActive, setLakeHazardActive] = useState(false);
  const [glacierHazardActive, setGlacierHazardActive] = useState(false);
  const [vortexHazardActive, setVortexHazardActive] = useState(false);
  const [frostmereAlleyHazardActive, setFrostmereAlleyHazardActive] = useState(false);
  const [whirlpoolHazardActive, setWhirlpoolHazardActive] = useState(false);
  const [riftStormHazardActive, setRiftStormHazardActive] = useState(false);
  const [glacierRidgeHazardActive, setGlacierRidgeHazardActive] = useState(false);
  const [lakeAuroraHazardActive, setLakeAuroraHazardActive] = useState(false);
  const [outskirtsNightfallHazardActive, setOutskirtsNightfallHazardActive] = useState(false);
  const [deepRiftNightfallHazardActive, setDeepRiftNightfallHazardActive] = useState(false);
  const [frostmereWhiteoutHazardActive, setFrostmereWhiteoutHazardActive] = useState(false);
  const [outskirtsAuroraHazardActive, setOutskirtsAuroraHazardActive] = useState(false);
  const [oilBuffUntil, setOilBuffUntil] = useState(0);
  const [bountyMob, setBountyMob] = useState("");
  const [partyXpHint, setPartyXpHint] = useState(false);
  const [auroraActive, setAuroraActive] = useState(false);
  const [whiteoutActive, setWhiteoutActive] = useState(false);
  const [runeBuffUntil, setRuneBuffUntil] = useState(0);
  const [crystalBuffUntil, setCrystalBuffUntil] = useState(0);
  const [sanctumBuffUntil, setSanctumBuffUntil] = useState(0);
  const [beaconBuffUntil, setBeaconBuffUntil] = useState(0);
  const [cairnBuffUntil, setCairnBuffUntil] = useState(0);
  const [anvilBuffUntil, setAnvilBuffUntil] = useState(0);
  const [obeliskBuffUntil, setObeliskBuffUntil] = useState(0);
  const [monolithBuffUntil, setMonolithBuffUntil] = useState(0);
  const [fontBuffUntil, setFontBuffUntil] = useState(0);
  const [brazierBuffUntil, setBrazierBuffUntil] = useState(0);
  const [sigilBuffUntil, setSigilBuffUntil] = useState(0);
  const [crownBuffUntil, setCrownBuffUntil] = useState(0);
  const [sovereignFrostUntil, setSovereignFrostUntil] = useState(0);
  const [regentDazzleUntil, setRegentDazzleUntil] = useState(0);
  const [prismBuffUntil, setPrismBuffUntil] = useState(0);
  const [registryBuffs, setRegistryBuffs] = useState<Record<string, number>>({});
  const [registryDebuffUntil, setRegistryDebuffUntil] = useState(0);
  const [registryDebuffText, setRegistryDebuffText] = useState("");
  const [abilityLockUntil, setAbilityLockUntil] = useState(0);
  const abilityLockUntilRef = useRef(0);
  const [shackleUntil, setShackleUntil] = useState(0);
  const shackleUntilRef = useRef(0);
  const [drakeBreathUntil, setDrakeBreathUntil] = useState(0);
  const [hitCombo, setHitCombo] = useState(0);
  const [allyRegenBoost, setAllyRegenBoost] = useState(false);
  const [campfireRest, setCampfireRest] = useState(false);
  const [frostbiteStacks, setFrostbiteStacks] = useState(0);
  const [iceFogBreath, setIceFogBreath] = useState(0);
  const [campfireEmberGlow, setCampfireEmberGlow] = useState(0);
  const [glacierStingFlash, setGlacierStingFlash] = useState(0);
  const [iceGroanFlash, setIceGroanFlash] = useState(0);
  const [forgeHeatShimmer, setForgeHeatShimmer] = useState(0);
  const [packHowlWash, setPackHowlWash] = useState(0);
  const [auroraGlitterWash, setAuroraGlitterWash] = useState(0);
  const [kettleSteamWash, setKettleSteamWash] = useState(0);
  const [iceShelfCrackFlash, setIceShelfCrackFlash] = useState(0);
  const [fishHoleMist, setFishHoleMist] = useState(0);
  const [hornEchoWash, setHornEchoWash] = useState(0);
  const [iceChimeShimmer, setIceChimeShimmer] = useState(0);
  const [glyphPulseWash, setGlyphPulseWash] = useState(0);
  const [voidWhisperWash, setVoidWhisperWash] = useState(0);
  const [crystalCrackFlash, setCrystalCrackFlash] = useState(0);
  const [mothFlutterWash, setMothFlutterWash] = useState(0);
  const [ashHissWash, setAshHissWash] = useState(0);
  const [feelWashes, setFeelWashes] = useState<FeelWashLayer[]>([]);
  const [worldInteractHint, setWorldInteractHint] = useState<string | null>(null);
  const treasureOpenedRef = useRef(false);
  const frostbiteAccRef = useRef(0);
  const [streakToast, setStreakToast] = useState<{ id: number; text: string; until: number } | null>(null);
  const streakIdRef = useRef(0);
  const comboLegendToastAtRef = useRef(0);
  const comboAscendantToastAtRef = useRef(0);
  const comboGodlikeToastAtRef = useRef(0);
  const comboTranscendentToastAtRef = useRef(0);
  const comboCelestialToastAtRef = useRef(0);
  const comboDivineToastAtRef = useRef(0);
  const comboEternalToastAtRef = useRef(0);
  const comboImmortalToastAtRef = useRef(0);
  const comboZenithToastAtRef = useRef(0);
  const comboSupremeToastAtRef = useRef(0);
  const comboParagonToastAtRef = useRef(0);
  const comboExaltedToastAtRef = useRef(0);
  const comboRadiantToastAtRef = useRef(0);
  const registryComboToastAtRef = useRef<Record<number, number>>({});
  const [npcDialog, setNpcDialog] = useState<string | null>(null);
  const [npcBubble, setNpcBubble] = useState<{ x: number; y: number; visible: boolean } | null>(null);
  const [showNpcInteract, setShowNpcInteract] = useState(false);
  const showNpcInteractRef = useRef(false);
  const interactQuestGiverRef = useRef<() => void>(() => {});
  const npcDialogRef = useRef<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setCooldownTick(Date.now());
      const now = Date.now();
      setLootToasts((prev) => prev.filter((t) => t.until > now));
      setAchievementToasts((prev) => prev.filter((t) => t.until > now));
    }, 100);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!deathOverlay) return;
    const id = window.setInterval(() => setDeathTick(Date.now()), 100);
    return () => clearInterval(id);
  }, [deathOverlay]);

  useEffect(() => {
    let alive = true;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const game = new GameEngine(canvas);
    engineRef.current = game;
    game.setVisualPreset(visualPreset);
    game.localMesh.dispose();
    game.localMesh = buildCharacter(game.scene, "local", characterClass);
    const appearance = classAppearance(characterClass);
    game.applyClassAppearance(CLASS_COLORS[characterClass] || theme.class.warrior, appearance.emissive, appearance.height);

    const applyLocalLook = (skinId: string, weaponId: string) => {
      const url = game.localMesh.metadata?.modelUrl as string | undefined;
      const ts = characterTintStrength(game.getVisualPreset(), url);
      applyCharacterLook(game.localMesh, characterClass, skinId, weaponId, ts);
    };
    applySkinColorRef.current = (skinId: string) => applyLocalLook(skinId, equippedWeaponRef.current);

    void preloadModels(game.scene);
    void upgradeCharacterWithGlb(game.localMesh, game.scene, "local", characterClass).then((ok) => {
      if (ok) {
        game.registerShadowCasters(game.localMesh);
        applyLocalLook(equippedCosmeticsRef.current.split(":")[0] || "", equippedWeaponRef.current);
      }
    });

    const network = networkRef.current;

    const addMobMesh = (mob: MobState) => {
      if (mobMeshesRef.current.has(mob.id)) return;
      const root = buildMobMesh(game.scene, mob.id, mob.mobType);
      if (mob.hp <= 0) setMobAlpha(root, 0.35);
      mobMeshesRef.current.set(mob.id, root);
      game.registerShadowCasters(root);
      void upgradeMobWithGlb(root, game.scene, mob.mobType, mob.id).then((ok) => {
        if (ok) game.registerShadowCasters(root);
      });
    };

    const joinWorld = async () => {
      if (isProductionClient()) {
        setWaking(true);
        const ok = await waitForServer(90_000, () => {});
        setWaking(false);
        if (!ok) throw new Error("Game server unavailable — wait a minute and retry (free hosting cold start).");
      }
      return network.join(token, characterId);
    };

    joinWorld().then((room) => {
      if (!alive) return;
      setConnected(true);
      resumeAudio();
      startAmbient();

      room.onMessage("chat", (msg: { from: string; text: string }) => {
        setChatLog((prev) => [...prev.slice(-50), msg]);
      });

      room.onMessage("combat", (msg: Record<string, unknown>) => {
        const type = msg.type as string;
        if (type === "hit" && msg.mobId && msg.damage) {
          const mesh = mobMeshesRef.current.get(msg.mobId as string);
          if (!mesh) return;
          const isLocal = msg.attacker === name;
          const combo = typeof msg.combo === "number" ? msg.combo : 0;
          if (isLocal && combo >= COMBO_LEGEND_HITS && comboLegendToastAtRef.current < COMBO_LEGEND_HITS) {
            comboLegendToastAtRef.current = combo;
            setStreakToast({ id: ++streakIdRef.current, text: `Combo Legend! ×${combo} (1.18× damage)`, until: Date.now() + 2400 });
            playSfx("levelUp");
            game.shakeCamera(0.06, 160);
          }
          if (isLocal && combo >= COMBO_ASCENDANT_HITS && comboAscendantToastAtRef.current < COMBO_ASCENDANT_HITS) {
            comboAscendantToastAtRef.current = combo;
            setStreakToast({ id: ++streakIdRef.current, text: `Combo Ascendant! ×${combo} (1.22× damage)`, until: Date.now() + 2600 });
            playSfx("levelUp");
            game.shakeCamera(0.08, 180);
          }
          if (isLocal && combo >= COMBO_GODLIKE_HITS && comboGodlikeToastAtRef.current < COMBO_GODLIKE_HITS) {
            comboGodlikeToastAtRef.current = combo;
            setStreakToast({ id: ++streakIdRef.current, text: `Combo Godlike! ×${combo} (1.26× damage)`, until: Date.now() + 2800 });
            playSfx("levelUp");
            game.shakeCamera(0.1, 200);
          }
          if (isLocal && combo >= COMBO_TRANSCENDENT_HITS && comboTranscendentToastAtRef.current < COMBO_TRANSCENDENT_HITS) {
            comboTranscendentToastAtRef.current = combo;
            setStreakToast({ id: ++streakIdRef.current, text: `Combo Transcendent! ×${combo} (1.30× damage)`, until: Date.now() + 3000 });
            playSfx("levelUp");
            game.shakeCamera(0.12, 220);
          }
          if (isLocal && combo >= COMBO_CELESTIAL_HITS && comboCelestialToastAtRef.current < COMBO_CELESTIAL_HITS) {
            comboCelestialToastAtRef.current = combo;
            setStreakToast({ id: ++streakIdRef.current, text: `Combo Celestial! ×${combo} (1.34× damage)`, until: Date.now() + 3200 });
            playSfx("levelUp");
            game.shakeCamera(0.14, 240);
          }
          if (isLocal && combo >= COMBO_DIVINE_HITS && comboDivineToastAtRef.current < COMBO_DIVINE_HITS) {
            comboDivineToastAtRef.current = combo;
            setStreakToast({ id: ++streakIdRef.current, text: `Combo Divine! ×${combo} (1.38× damage)`, until: Date.now() + 3400 });
            playSfx("levelUp");
            game.shakeCamera(0.16, 260);
          }
          if (isLocal && combo >= COMBO_ETERNAL_HITS && comboEternalToastAtRef.current < COMBO_ETERNAL_HITS) {
            comboEternalToastAtRef.current = combo;
            setStreakToast({ id: ++streakIdRef.current, text: `Combo Eternal! ×${combo} (1.42× damage)`, until: Date.now() + 3600 });
            playSfx("levelUp");
            game.shakeCamera(0.18, 280);
          }
          if (isLocal && combo >= COMBO_IMMORTAL_HITS && comboImmortalToastAtRef.current < COMBO_IMMORTAL_HITS) {
            comboImmortalToastAtRef.current = combo;
            setStreakToast({ id: ++streakIdRef.current, text: `Combo Immortal! ×${combo} (1.46× damage)`, until: Date.now() + 3800 });
            playSfx("levelUp");
            game.shakeCamera(0.2, 300);
          }
          if (isLocal && combo >= COMBO_ZENITH_HITS && comboZenithToastAtRef.current < COMBO_ZENITH_HITS) {
            comboZenithToastAtRef.current = combo;
            setStreakToast({ id: ++streakIdRef.current, text: `Combo Zenith! ×${combo} (1.50× damage)`, until: Date.now() + 4000 });
            playSfx("levelUp");
            game.shakeCamera(0.22, 320);
          }
          if (isLocal && combo >= COMBO_SUPREME_HITS && comboSupremeToastAtRef.current < COMBO_SUPREME_HITS) {
            comboSupremeToastAtRef.current = combo;
            setStreakToast({ id: ++streakIdRef.current, text: `Combo Supreme! ×${combo} (1.54× damage)`, until: Date.now() + 4200 });
            playSfx("levelUp");
            game.shakeCamera(0.24, 340);
          }
          if (isLocal && combo >= COMBO_PARAGON_HITS && comboParagonToastAtRef.current < COMBO_PARAGON_HITS) {
            comboParagonToastAtRef.current = combo;
            setStreakToast({ id: ++streakIdRef.current, text: `Combo Paragon! ×${combo} (1.58× damage)`, until: Date.now() + 4400 });
            playSfx("levelUp");
            game.shakeCamera(0.26, 360);
          }
          if (isLocal && combo >= COMBO_EXALTED_HITS && comboExaltedToastAtRef.current < COMBO_EXALTED_HITS) {
            comboExaltedToastAtRef.current = combo;
            setStreakToast({ id: ++streakIdRef.current, text: `Combo Exalted! ×${combo} (1.62× damage)`, until: Date.now() + 4600 });
            playSfx("levelUp");
            game.shakeCamera(0.28, 380);
          }
          if (isLocal && combo >= COMBO_RADIANT_HITS && comboRadiantToastAtRef.current < COMBO_RADIANT_HITS) {
            comboRadiantToastAtRef.current = combo;
            setStreakToast({ id: ++streakIdRef.current, text: `Combo Radiant! ×${combo} (1.66× damage)`, until: Date.now() + 4800 });
            playSfx("levelUp");
            game.shakeCamera(0.3, 400);
          }
          for (const tier of REGISTRY_COMBO_TIERS) {
            if (isLocal && combo >= tier.hits && (registryComboToastAtRef.current[tier.hits] ?? 0) < tier.hits) {
              registryComboToastAtRef.current[tier.hits] = combo;
              setStreakToast({
                id: ++streakIdRef.current,
                text: `Combo tier! ×${combo} (${tier.mult.toFixed(2)}× damage)`,
                until: Date.now() + 5000,
              });
              playSfx("levelUp");
              game.shakeCamera(0.32, 420);
            }
          }
          const yOff = mesh.metadata?.mobType === "frostbound_behemoth" ? 4 : mesh.metadata?.mobType === "frost_drake" ? 2.5 : mesh.metadata?.mobType === "ice_wolf" ? 1 : 2;
          const head = mesh.position.add(new Vector3(0, yOff, 0));
          const screen = game.projectToScreen(head);
          const id = ++floatId.current;
          const isCrit = Boolean(msg.crit);
          const isAbility = Boolean(msg.ability);
          setCombatFloats((prev) => [...prev, {
            id,
            text: isCrit ? `-${msg.damage} CRIT` : isAbility ? `-${msg.damage}!` : `-${msg.damage}`,
            x: screen.x + (Math.random() - 0.5) * 28,
            y: screen.y,
            until: Date.now() + (isCrit ? 1100 : isAbility ? 950 : 850),
            color: isCrit ? theme.accent.gold : isAbility ? (CLASS_COLORS[characterClass] || theme.accent.gold) : "#ff7a7a",
            fontSize: isCrit ? 22 : isAbility ? 18 : 16,
            kind: isCrit ? "crit" : isAbility ? "ability" : "damage",
          }]);
          if (isLocal) {
            game.freezeFrame(isCrit ? 70 : 45);
            setHitFlash(true);
            window.setTimeout(() => setHitFlash(false), isCrit ? 100 : 70);
          }
          if (isCrit) {
            setCritFlash(true);
            window.setTimeout(() => setCritFlash(false), 140);
            if (isLocal) {
              game.punchCamera(1.35, 200);
              game.shakeCamera(0.16, 200);
            }
          }
          spawnHitSparks(game.scene, mesh.position, isCrit);
          flashMobHit(mesh, isCrit);
          playSfx("hit");
        }
        if (type === "playerHit" && msg.damage) {
          comboLegendToastAtRef.current = 0;
          comboAscendantToastAtRef.current = 0;
          comboGodlikeToastAtRef.current = 0;
          comboTranscendentToastAtRef.current = 0;
          comboCelestialToastAtRef.current = 0;
          comboDivineToastAtRef.current = 0;
          comboEternalToastAtRef.current = 0;
          comboImmortalToastAtRef.current = 0;
          comboZenithToastAtRef.current = 0;
          comboSupremeToastAtRef.current = 0;
          comboParagonToastAtRef.current = 0;
          comboExaltedToastAtRef.current = 0;
          comboRadiantToastAtRef.current = 0;
          registryComboToastAtRef.current = {};
          lastPlayerHitRef.current = Date.now();
          if (msg.drakeBreath) {
            setDrakeBreathUntil(Date.now() + 2200);
            setAnnounce("Frost breath slows you!");
            setTimeout(() => setAnnounce(""), 1800);
          }
          if (msg.wardenStomp) {
            setDrakeBreathUntil(Date.now() + 2200);
            setAnnounce("Warden stomp — frozen in place!");
            setTimeout(() => setAnnounce(""), 1800);
          }
          if (msg.revenantDrain) {
            setAnnounce("Life drained — the revenant feeds!");
            setTimeout(() => setAnnounce(""), 1800);
          }
          if (msg.specterPhase) {
            setAnnounce("Specter phase — it blinks away!");
            setTimeout(() => setAnnounce(""), 1800);
          }
          if (msg.bansheeWail) {
            setDrakeBreathUntil(Date.now() + 2400);
            setAnnounce("Banshee wail — movement slowed!");
            setTimeout(() => setAnnounce(""), 1800);
          }
          if (msg.harbingerLash) {
            setAnnounce("Frost lash — you feel vulnerable!");
            setTimeout(() => setAnnounce(""), 1800);
          }
          if (msg.voidStep) {
            setAnnounce("Void step — the phantom closes in!");
            setTimeout(() => setAnnounce(""), 1800);
          }
          if (msg.shatterPulse) {
            setDrakeBreathUntil(Date.now() + 2200);
            setAnnounce("Shatter pulse — movement slowed!");
            setTimeout(() => setAnnounce(""), 1800);
          }
          if (msg.oracleVeil) {
            setAnnounce("Frost veil — your strikes feel weaker!");
            setTimeout(() => setAnnounce(""), 1800);
          }
          if (msg.tyrantRoar) {
            const until = Date.now() + TYRANT_ROAR_MS;
            abilityLockUntilRef.current = until;
            setAbilityLockUntil(until);
            setAnnounce("Tyrant roar — abilities silenced!");
            setTimeout(() => setAnnounce(""), 1800);
          }
          if (msg.archonShackle) {
            const until = Date.now() + ARCHON_SHACKLE_MS;
            shackleUntilRef.current = until;
            setShackleUntil(until);
            setAnnounce("Archon shackle — dodge and block bound!");
            setTimeout(() => setAnnounce(""), 1800);
          }
          if (msg.sovereignFrost) {
            setSovereignFrostUntil(Date.now() + 2500);
            setAnnounce("Sovereign frost — your healing feels weaker!");
            setTimeout(() => setAnnounce(""), 1800);
          }
          if (msg.regentDazzle) {
            setRegentDazzleUntil(Date.now() + 2500);
            setAnnounce("Regent dazzle — your strikes feel weaker!");
            setTimeout(() => setAnnounce(""), 1800);
          }
          if (msg.registryDebuff) {
            const match = REGISTRY_ELITE_MOBS.find((m) => m.debuffId === msg.registryDebuff);
            const announce = match?.debuffAnnounce ?? "Elite debuff!";
            setRegistryDebuffUntil(Date.now() + 2500);
            setRegistryDebuffText(announce);
            setAnnounce(announce);
            setTimeout(() => setAnnounce(""), 1800);
          }
          game.shakeCamera(0.14, 180);
          const screen = game.projectToScreen(game.localMesh.position.add(new Vector3(0, 2.5, 0)));
          const id = ++floatId.current;
          setCombatFloats((prev) => [...prev, {
            id, text: `-${msg.damage}`, x: screen.x, y: screen.y,
            until: Date.now() + 700, color: "#ef4444",
          }]);
        }
        if (type === "riftBite") {
          lastPlayerHitRef.current = Date.now();
          playSfx("hit");
          game.shakeCamera(0.06, 120);
          const screen = game.projectToScreen(game.localMesh.position.add(new Vector3(0, 2, 0)));
          const id = ++floatId.current;
          setCombatFloats((prev) => [...prev, {
            id, text: "Frost bite", x: screen.x, y: screen.y,
            until: Date.now() + 700, color: theme.world.rift, fontSize: 12,
          }]);
        }
        if (type === "lakeBite") {
          lastPlayerHitRef.current = Date.now();
          playSfx("hit");
          game.shakeCamera(0.05, 100);
          const screen = game.projectToScreen(game.localMesh.position.add(new Vector3(0, 2, 0)));
          const id = ++floatId.current;
          setCombatFloats((prev) => [...prev, {
            id, text: "Thin ice", x: screen.x, y: screen.y,
            until: Date.now() + 700, color: "#b8e8ff", fontSize: 12,
          }]);
        }
        if (type === "glacierBite") {
          lastPlayerHitRef.current = Date.now();
          playSfx("hit");
          game.shakeCamera(0.05, 100);
          const screen = game.projectToScreen(game.localMesh.position.add(new Vector3(0, 2, 0)));
          const id = ++floatId.current;
          setCombatFloats((prev) => [...prev, {
            id, text: "Biting wind", x: screen.x, y: screen.y,
            until: Date.now() + 700, color: "#88d0f0", fontSize: 12,
          }]);
        }
        if (type === "vortexBite") {
          lastPlayerHitRef.current = Date.now();
          playSfx("hit");
          game.shakeCamera(0.06, 110);
          const screen = game.projectToScreen(game.localMesh.position.add(new Vector3(0, 2, 0)));
          const id = ++floatId.current;
          setCombatFloats((prev) => [...prev, {
            id, text: "Frost vortex", x: screen.x, y: screen.y,
            until: Date.now() + 700, color: theme.world.rift, fontSize: 12,
          }]);
        }
        if (type === "alleyBite") {
          lastPlayerHitRef.current = Date.now();
          playSfx("hit");
          game.shakeCamera(0.05, 100);
          const screen = game.projectToScreen(game.localMesh.position.add(new Vector3(0, 2, 0)));
          const id = ++floatId.current;
          setCombatFloats((prev) => [...prev, {
            id, text: "Blizzard gust", x: screen.x, y: screen.y,
            until: Date.now() + 700, color: "#e8d8ff", fontSize: 12,
          }]);
        }
        if (type === "whirlpoolBite") {
          lastPlayerHitRef.current = Date.now();
          playSfx("hit");
          game.shakeCamera(0.06, 110);
          const screen = game.projectToScreen(game.localMesh.position.add(new Vector3(0, 2, 0)));
          const id = ++floatId.current;
          setCombatFloats((prev) => [...prev, {
            id, text: "Icy whirlpool", x: screen.x, y: screen.y,
            until: Date.now() + 700, color: "#88d0f0", fontSize: 12,
          }]);
        }
        if (type === "stormBite") {
          lastPlayerHitRef.current = Date.now();
          playSfx("hit");
          game.shakeCamera(0.06, 110);
          const screen = game.projectToScreen(game.localMesh.position.add(new Vector3(0, 2, 0)));
          const id = ++floatId.current;
          setCombatFloats((prev) => [...prev, {
            id, text: "Rift storm", x: screen.x, y: screen.y,
            until: Date.now() + 700, color: "#8866cc", fontSize: 12,
          }]);
        }
        if (type === "ridgeBite") {
          lastPlayerHitRef.current = Date.now();
          playSfx("hit");
          game.shakeCamera(0.05, 100);
          const screen = game.projectToScreen(game.localMesh.position.add(new Vector3(0, 2, 0)));
          const id = ++floatId.current;
          setCombatFloats((prev) => [...prev, {
            id, text: "Ridge gust", x: screen.x, y: screen.y,
            until: Date.now() + 700, color: "#c8e8ff", fontSize: 12,
          }]);
        }
        if (type === "auroraBite") {
          lastPlayerHitRef.current = Date.now();
          playSfx("hit");
          game.shakeCamera(0.05, 100);
          const screen = game.projectToScreen(game.localMesh.position.add(new Vector3(0, 2, 0)));
          const id = ++floatId.current;
          setCombatFloats((prev) => [...prev, {
            id, text: "Aurora shimmer", x: screen.x, y: screen.y,
            until: Date.now() + 700, color: "#e0f0ff", fontSize: 12,
          }]);
        }
        if (type === "nightBite") {
          lastPlayerHitRef.current = Date.now();
          playSfx("hit");
          game.shakeCamera(0.05, 100);
          const screen = game.projectToScreen(game.localMesh.position.add(new Vector3(0, 2, 0)));
          const id = ++floatId.current;
          setCombatFloats((prev) => [...prev, {
            id, text: "Night chill", x: screen.x, y: screen.y,
            until: Date.now() + 700, color: "#c4b5fd", fontSize: 12,
          }]);
        }
        if (type === "whisperBite") {
          lastPlayerHitRef.current = Date.now();
          playSfx("hit");
          game.shakeCamera(0.05, 100);
          const screen = game.projectToScreen(game.localMesh.position.add(new Vector3(0, 2, 0)));
          const id = ++floatId.current;
          setCombatFloats((prev) => [...prev, {
            id, text: "Night whisper", x: screen.x, y: screen.y,
            until: Date.now() + 700, color: "#a78bfa", fontSize: 12,
          }]);
        }
        if (type === "whiteoutBite") {
          lastPlayerHitRef.current = Date.now();
          playSfx("hit");
          game.shakeCamera(0.05, 100);
          const screen = game.projectToScreen(game.localMesh.position.add(new Vector3(0, 2, 0)));
          const id = ++floatId.current;
          setCombatFloats((prev) => [...prev, {
            id, text: "Whiteout frost", x: screen.x, y: screen.y,
            until: Date.now() + 700, color: "#e0f0ff", fontSize: 12,
          }]);
        }
        if (type === "shrineHeal" && msg.amount) {
          spawnHealBurst(game.scene, game.localMesh.position);
          setAnnounce(`Frozen Shrine restored ${msg.amount} HP`);
          setTimeout(() => setAnnounce(""), 2200);
        }
        if (type === "playerDeath") {
          const respawnMs = typeof msg.respawnMs === "number" ? msg.respawnMs : PLAYER_RESPAWN_MS;
          if (!localDeathRef.current) {
            localDeathRef.current = true;
            setDeathOverlay({ respawnAt: Date.now() + respawnMs });
            spawnDeathBurst(game.scene, game.localMesh.position);
            playGlbAnimation(game.localMesh, "dead", characterClass);
            playSfx("hit");
            game.shakeCamera(0.22, 280);
          }
        }
        if (type === "playerRespawn") {
          localDeathRef.current = false;
          setDeathOverlay(null);
          spawnRespawnBurst(game.scene, game.localMesh.position);
          playGlbAnimation(game.localMesh, "idle", characterClass);
          setAnnounce("Respawned at the hub");
          setTimeout(() => setAnnounce(""), 2500);
        }
        if (type === "heal" && msg.amount) {
          const healerName = msg.healer as string | undefined;
          const isLocal = !healerName || healerName === name;
          if (isLocal) lastAbilityAtRef.current = Date.now();
          let healPos = game.localMesh.position;
          if (!isLocal && room) {
            let found = false;
            room.state.players.forEach((p: PlayerState, sid: string) => {
              if (p.name !== healerName) return;
              const mesh = sid === room.sessionId ? game.localMesh : remoteMeshesRef.current.get(sid);
              if (mesh) { healPos = mesh.position; found = true; }
            });
            if (!found && typeof msg.x === "number" && typeof msg.z === "number") {
              healPos = new Vector3(msg.x, 0, msg.z);
            }
          }
          const screen = game.projectToScreen(healPos.add(new Vector3(0, 2.5, 0)));
          const id = ++floatId.current;
          setCombatFloats((prev) => [...prev, {
            id, text: `+${msg.amount}`, x: screen.x, y: screen.y,
            until: Date.now() + 950, color: "#22c55e", fontSize: 17, kind: "heal",
          }]);
          spawnHealBurst(game.scene, healPos);
          if (isLocal) playSfx("heal");
        }
        if (type === "oilBuff") {
          setOilBuffUntil(Date.now() + ((msg.durationMs as number) || 60_000));
          setAnnounce("Frost Oil applied — +8% damage");
          setTimeout(() => setAnnounce(""), 2500);
        }
        if (type === "crystalBuff") {
          setCrystalBuffUntil(Date.now() + ((msg.durationMs as number) || 45_000));
          setAnnounce("Glacier Crystal channeled — +10% damage");
          setTimeout(() => setAnnounce(""), 2500);
        }
        if (type === "sanctumBuff") {
          setSanctumBuffUntil(Date.now() + ((msg.durationMs as number) || 45_000));
          setAnnounce("Watchtower Sanctum — +8% damage reduction");
          setTimeout(() => setAnnounce(""), 2500);
        }
        if (type === "beaconBuff") {
          setBeaconBuffUntil(Date.now() + ((msg.durationMs as number) || 45_000));
          setAnnounce("Rift Beacon lit — +10% XP on kills");
          setTimeout(() => setAnnounce(""), 2500);
        }
        if (type === "cairnBuff") {
          setCairnBuffUntil(Date.now() + ((msg.durationMs as number) || 45_000));
          setAnnounce("Aurora Cairn touched — +10% gold on kills");
          setTimeout(() => setAnnounce(""), 2500);
        }
        if (type === "anvilBuff") {
          setAnvilBuffUntil(Date.now() + ((msg.durationMs as number) || 45_000));
          setAnnounce("Glacier Anvil struck — +10% crit chance");
          setTimeout(() => setAnnounce(""), 2500);
        }
        if (type === "obeliskBuff") {
          setObeliskBuffUntil(Date.now() + ((msg.durationMs as number) || 45_000));
          setAnnounce("Rift Obelisk channeled — +10% ability damage");
          setTimeout(() => setAnnounce(""), 2500);
        }
        if (type === "monolithBuff") {
          setMonolithBuffUntil(Date.now() + ((msg.durationMs as number) || 45_000));
          setAnnounce("Shatter Monolith channeled — +10% movement speed");
          setTimeout(() => setAnnounce(""), 2500);
        }
        if (type === "fontBuff") {
          setFontBuffUntil(Date.now() + ((msg.durationMs as number) || 45_000));
          setAnnounce("Veil Font channeled — +10% healing");
          setTimeout(() => setAnnounce(""), 2500);
        }
        if (type === "brazierBuff") {
          setBrazierBuffUntil(Date.now() + ((msg.durationMs as number) || 45_000));
          setAnnounce("Tyrant Brazier lit — +10% damage");
          setTimeout(() => setAnnounce(""), 2500);
        }
        if (type === "sigilBuff") {
          setSigilBuffUntil(Date.now() + ((msg.durationMs as number) || 45_000));
          setAnnounce("Permafrost Sigil channeled — +10% block mitigation");
          setTimeout(() => setAnnounce(""), 2500);
        }
        if (type === "crownBuff") {
          setCrownBuffUntil(Date.now() + ((msg.durationMs as number) || 45_000));
          setAnnounce("Rime Crown touched — +10% out-of-combat regen");
          setTimeout(() => setAnnounce(""), 2500);
        }
        if (type === "prismBuff") {
          setPrismBuffUntil(Date.now() + ((msg.durationMs as number) || 45_000));
          setAnnounce("Aurora Prism channeled — +10% dodge iframes");
          setTimeout(() => setAnnounce(""), 2500);
        }
        if (type === "registryBuff" && msg.bonusKey) {
          const until = Date.now() + ((msg.durationMs as number) || 45_000);
          setRegistryBuffs((prev) => ({ ...prev, [msg.bonusKey as string]: until }));
          setAnnounce(`${msg.label ?? "Channel"} — bonus active`);
          setTimeout(() => setAnnounce(""), 2500);
        }
        if (type === "runeBuff") {
          setRuneBuffUntil(Date.now() + ((msg.durationMs as number) || RUNE_BUFF_DURATION_MS));
          setAnnounce("Frost Rune channeled — bonus XP on kills");
          setTimeout(() => setAnnounce(""), 2500);
        }
        if (type === "bannerRaise" && msg.amount) {
          spawnHealBurst(game.scene, game.localMesh.position);
        }
        if (type === "emberHeal" && msg.amount) {
          spawnHealBurst(game.scene, game.localMesh.position);
          setAnnounce(`Soul Ember restored ${msg.amount} HP`);
          setTimeout(() => setAnnounce(""), 2200);
        }
        if (type === "wardHeal" && msg.allyId) {
          const mesh = mobMeshesRef.current.get(msg.allyId as string);
          if (mesh) spawnHealBurst(game.scene, mesh.position);
        }
        if (type === "block") {
          spawnRespawnBurst(game.scene, game.localMesh.position);
        }
        if (type === "dodge") {
          const dx = typeof msg.x === "number" ? msg.x : game.localMesh.position.x;
          const dz = typeof msg.z === "number" ? msg.z : game.localMesh.position.z;
          const landY = groundHeightAt(dx, dz);
          spawnRespawnBurst(game.scene, new Vector3(dx, landY, dz));
          spawnLandingDust(game.scene, new Vector3(dx, landY, dz), inFrozenLake(dx, dz));
        }
        if (type === "ability" && msg.abilityId) {
          const ax = typeof msg.x === "number" ? msg.x : game.localMesh.position.x;
          const az = typeof msg.z === "number" ? msg.z : game.localMesh.position.z;
          const pos = new Vector3(ax, 0, az);
          const isLocal = msg.attacker === name;
          if (isLocal) lastAbilityAtRef.current = Date.now();
          let targetPos: Vector3 | undefined;
          if (msg.abilityId === "power_shot" && msg.targetMobId) {
            const tm = mobMeshesRef.current.get(msg.targetMobId as string);
            if (tm) targetPos = tm.position.clone();
          } else if (msg.abilityId === "power_shot" && targetMobRef.current) {
            const tm = mobMeshesRef.current.get(targetMobRef.current);
            if (tm) targetPos = tm.position.clone();
          }
          spawnAbilityVfx(game.scene, msg.abilityId as string, pos, targetPos);
          if (isLocal) {
            const flashColor = CLASS_COLORS[characterClass] || theme.accent.gold;
            setAbilityFlash(flashColor);
            window.setTimeout(() => setAbilityFlash(null), 320);
            game.shakeCamera(0.07, 140);
          }
        }
        if (type === "kill") {
          sessionRef.current.kills += 1;
          sessionRef.current.xp += (msg.xp as number) || 0;
          sessionRef.current.gold += (msg.gold as number) || 0;
          setPlayerStats((s) => ({ ...s, killStreak: msg.streak as number }));
          const streak = msg.streak as number;
          const tier = KILL_STREAK_TIERS.find((t) => t.kills === streak);
          if (tier) {
            setStreakToast({ id: ++streakIdRef.current, text: `${tier.kills}-kill streak! ${tier.mult}x XP`, until: Date.now() + 2200 });
            playSfx("levelUp");
            game.shakeCamera(0.08, 180);
          }
          if (msg.critKill) {
            setCritFlash(true);
            window.setTimeout(() => setCritFlash(false), 200);
            game.shakeCamera(0.12, 220);
            playSfx("levelUp");
            const mobId = msg.mobId as string | undefined;
            const mesh = mobId ? mobMeshesRef.current.get(mobId) : null;
            const pos = mesh?.position ?? game.localMesh.position;
            const screen = game.projectToScreen(pos.add(new Vector3(0, 2.8, 0)));
            const cid = ++floatId.current;
            setCombatFloats((prev) => [...prev, {
              id: cid, text: "CRITICAL FINISH!", x: screen.x, y: screen.y - 24,
              until: Date.now() + 1400, color: theme.accent.gold, fontSize: 17,
            }]);
          }
          const mobId = msg.mobId as string | undefined;
          const mesh = mobId ? mobMeshesRef.current.get(mobId) : null;
          const pos = mesh?.position ?? game.localMesh.position;
          spawnDeathBurst(game.scene, pos, mesh?.metadata?.mobType === "frostbound_behemoth");
          spawnXpMotes(game.scene, pos);
          playSfx("kill");
          const goldGain = (msg.gold as number) || 0;
          const xpGain = (msg.xp as number) || 0;
          const killedMob = mobId && room ? room.state.mobs.get(mobId) : undefined;
          if (room) {
            let alliesNear = 0;
            const me = room.state.players.get(room.sessionId);
            if (me) {
              room.state.players.forEach((p: PlayerState, sid: string) => {
                if (sid === room.sessionId || p.hp <= 0) return;
                if (Math.hypot(p.x - me.x, p.z - me.z) <= PARTY_RANGE) alliesNear += 1;
              });
            }
            if (alliesNear > 0) {
              setPartyXpHint(true);
              window.setTimeout(() => setPartyXpHint(false), 2200);
            }
            if (killedMob && killedMob.mobType === room.state.bountyMob) {
              setAnnounce(`Bounty target slain — +15g bonus`);
              window.setTimeout(() => setAnnounce(""), 2500);
            }
          }
          const rewardPos = pos.add(new Vector3(0, 2.2, 0));
          const screen = game.projectToScreen(rewardPos);
          if (goldGain > 0) {
            const gid = ++floatId.current;
            setCombatFloats((prev) => [...prev, {
              id: gid, text: `+${goldGain}g`, x: screen.x - 18, y: screen.y,
              until: Date.now() + 1100, color: theme.accent.gold, fontSize: 14,
            }]);
          }
          if (xpGain > 0) {
            const xid = ++floatId.current;
            setCombatFloats((prev) => [...prev, {
              id: xid, text: `+${xpGain} XP`, x: screen.x + 18, y: screen.y,
              until: Date.now() + 1100, color: theme.rarity.uncommon, fontSize: 13,
            }]);
          }
        }
        if (type === "levelUp" && msg.name === name) {
          setLevelUpBanner(msg.level as number);
          spawnLevelUpBurst(game.scene, game.localMesh.position);
          playSfx("levelUp");
          setTimeout(() => setLevelUpBanner(null), 2500);
        }
        if (type === "shardPickup") {
          const shardId = msg.shardId as string;
          hideShard(game.worldPickups, shardId);
          spawnHealBurst(game.scene, new Vector3(msg.x as number, 0, msg.z as number));
          playSfx("heal");
          setTimeout(() => {
            const root = game.worldPickups.shards.get(shardId);
            if (root) root.setEnabled(true);
          }, 90000);
        }
        if (type === "treasureOpen") {
          treasureOpenedRef.current = true;
          hideTreasureChest(game.worldPickups);
          playSfx("epic");
          setAnnounce(`Treasure! +${msg.gold}g +${msg.xp} XP`);
          setTimeout(() => setAnnounce(""), 3500);
        }
        if (type === "loot" && msg.item) {
          const item = msg.item as { name: string; rarity: Rarity };
          const mobId = msg.mobId as string | undefined;
          const mesh = mobId ? mobMeshesRef.current.get(mobId) : null;
          const pos = mesh?.position ?? game.localMesh.position;
          spawnLootBeam(game.scene, pos, item.rarity);
          const id = ++toastId.current;
          setLootToasts((prev) => [...prev, { id, name: item.name, rarity: item.rarity, until: Date.now() + 3000 }]);
          if (item.rarity === "epic") {
            setEpicFlash(true);
            window.setTimeout(() => setEpicFlash(false), 350);
            playSfx("epic");
          } else {
            playSfx("loot");
          }
          if (msg.inventoryFull) {
            setAnnounce("Inventory full — item lost!");
            setTimeout(() => setAnnounce(""), 3000);
          }
        }
      });

      room.onMessage("inventory", (msg: { slots: Inventory; goldEarned?: number }) => {
        setInventory(msg.slots);
        if (msg.goldEarned) {
          setPlayerStats((s) => ({ ...s, gold: s.gold + msg.goldEarned! }));
          setAnnounce(`Sold for +${msg.goldEarned} gold`);
          setTimeout(() => setAnnounce(""), 2000);
        }
      });

      room.onMessage("quests", (msg: { quests: QuestHudItem[]; starter?: QuestHudItem[] }) => {
        setQuests(msg.quests || []);
        questsRef.current = msg.quests || [];
        setStarterQuests(msg.starter || []);
        starterQuestsRef.current = msg.starter || [];
      });

      room.onMessage("questGiver", (msg: {
        type: string;
        reason?: string;
        storyFinale?: boolean;
        quests?: { title: string; rewardGold: number; rewardXp: number; kind?: string }[];
      }) => {
        if (msg.type === "noop") {
          const text = msg.reason === "too_far"
            ? "Move closer to the quest giver."
            : "No completed quests to turn in yet.";
          setAnnounce(text);
          setTimeout(() => setAnnounce(""), 2500);
          return;
        }
        if (msg.type !== "turnIn" || !msg.quests?.length) return;
        sessionRef.current.questsTurnedIn += msg.quests.length;
        spawnQuestTurnIn(game.scene, new Vector3(QUEST_GIVER_X, 1.6, QUEST_GIVER_Z));
        game.playQuestGiverTurnIn();
        playGlbAnimation(game.localMesh, "emote");
        playSfx("levelUp");
        game.punchCamera(0.7, 160);
        const story = msg.quests.filter((q) => q.kind === "starter");
        const daily = msg.quests.filter((q) => q.kind === "daily");
        const parts: string[] = [];
        if (story.length) parts.push(`${story.length} story`);
        if (daily.length) parts.push(`${daily.length} daily`);
        const totalGold = msg.quests.reduce((s, q) => s + q.rewardGold, 0);
        const finale = msg.storyFinale ? " · Story complete! +150g +250 XP bonus" : "";
        setAnnounce(`Turned in ${parts.join(" + ")} quest(s) (+${totalGold}g)${finale}`);
        if (msg.storyFinale) {
          playSfx("boss");
          game.shakeCamera(0.12, 280);
        }
        setTimeout(() => setAnnounce(""), 4500);
      });

      room.onMessage("questReady", (msg: { title?: string }) => {
        if (!msg.title) return;
        setAnnounce(`Quest ready: ${msg.title} — return to the Knight (E)`);
        setTimeout(() => setAnnounce(""), 4500);
        playSfx("loot");
      });

      room.onMessage("sessionSummary", (msg: SessionSummary) => {
        sessionRef.current = {
          xp: msg.xpEarned ?? sessionRef.current.xp,
          gold: msg.goldEarned ?? sessionRef.current.gold,
          kills: msg.kills ?? sessionRef.current.kills,
          questsTurnedIn: msg.questsTurnedIn ?? sessionRef.current.questsTurnedIn,
          startAt: sessionRef.current.startAt,
        };
      });

      room.onMessage("battlePass", (msg: { progress: { tier: number; pct: number } }) => {
        setBattlePassHud({ tier: msg.progress.tier, pct: msg.progress.pct });
      });

      room.onMessage("announce", (msg: { text: string }) => {
        setAnnounce(msg.text);
        if (msg.text.includes("Behemoth emerges")) {
          game.spawnBossEffect(0, -70);
          game.shakeCamera(0.28, 420);
          playSfx("boss");
        } else if (msg.text.includes("Behemoth falls")) {
          game.shakeCamera(0.12, 240);
          playSfx("epic");
        } else if (msg.text.includes("ENRAGES")) {
          game.shakeCamera(0.22, 380);
          game.punchCamera(1.1, 220);
          playSfx("boss");
          setEpicFlash(true);
          window.setTimeout(() => setEpicFlash(false), 400);
        } else if (msg.text.includes("Behemoth")) {
          game.shakeCamera(0.08, 160);
          playSfx("zone");
        }
        setTimeout(() => setAnnounce(""), 5000);
      });

      room.onMessage("achievement", (msg: { ids: string[] }) => {
        if (msg.ids?.length) {
          setUnlockedAchievements((prev) => [...new Set([...prev, ...msg.ids])]);
          const titles = msg.ids.map((id) => ACHIEVEMENTS.find((a) => a.id === id)?.title ?? id);
          for (const title of titles) {
            const id = ++achievementToastId.current;
            setAchievementToasts((prev) => [...prev, { id, title, until: Date.now() + 4500 }]);
          }
          playSfx("levelUp");
        }
      });

      room.onMessage("achievements", (msg: { unlocked: string[] }) => {
        setUnlockedAchievements(msg.unlocked || []);
      });

      room.onError((code, message) => {
        if (!alive) return;
        if (String(message).includes("requestAnimationFrame")) return;
        setError(`${code}: ${message}`);
      });

      room.state.players.onAdd = (player: PlayerState, sessionId: string) => {
        if (sessionId === room.sessionId) return;
        const root = buildCharacter(game.scene, `remote_${sessionId}`, player.characterClass as CharacterClass);
        applyCharacterLook(root, player.characterClass, player.equippedSkin, player.equippedWeapon);
        remoteMeshesRef.current.set(sessionId, root);
        game.registerShadowCasters(root);
        void upgradeCharacterWithGlb(root, game.scene, sessionId, player.characterClass as CharacterClass).then((ok) => {
          if (ok) game.registerShadowCasters(root);
        });
      };

      room.state.players.onRemove = (_p: PlayerState, sessionId: string) => {
        remoteMeshesRef.current.get(sessionId)?.dispose();
        remoteMeshesRef.current.delete(sessionId);
        remoteAppearanceRef.current.delete(sessionId);
      };

      room.state.mobs.onAdd = (mob: MobState) => addMobMesh(mob);
      room.state.mobs.onRemove = (_mob: MobState, id: string) => {
        mobMeshesRef.current.get(id)?.dispose();
        mobMeshesRef.current.delete(id);
      };
      room.state.mobs.forEach((mob: MobState) => addMobMesh(mob));

      const syncLoop = (frameTime: number) => {
        const room = network.room;
        if (!room) return;

        let dx = touchMoveRef.current.dx, dz = touchMoveRef.current.dz;
        if (keysRef.current["KeyW"] || keysRef.current["ArrowUp"]) dz += 1;
        if (keysRef.current["KeyS"] || keysRef.current["ArrowDown"]) dz -= 1;
        if (keysRef.current["KeyA"] || keysRef.current["ArrowLeft"]) dx -= 1;
        if (keysRef.current["KeyD"] || keysRef.current["ArrowRight"]) dx += 1;
        const len = Math.hypot(dx, dz) || 1;
        dx /= len; dz /= len;
        const rotation = Math.atan2(dx, dz);
        network.sendMove(dx, dz, rotation);

        const me = room.state.players.get(room.sessionId);
        if (me) {
          const cosmeticKey = `${me.equippedSkin}:${me.equippedWeapon}`;
          if (cosmeticKey !== equippedCosmeticsRef.current) {
            equippedCosmeticsRef.current = cosmeticKey;
            equippedWeaponRef.current = me.equippedWeapon || "";
            applyLocalLook(me.equippedSkin || "", me.equippedWeapon || "");
          }
          setPlayerStats({
            hp: me.hp,
            maxHp: me.maxHp,
            level: me.level,
            xp: me.xp,
            gold: me.gold,
            killStreak: me.killStreak,
          });
          if (me.hp > prevHpRef.current && me.hp < me.maxHp && Date.now() - lastPlayerHitRef.current > 3500) {
            setRegenActive(true);
            window.setTimeout(() => setRegenActive(false), 400);
          }
          prevHpRef.current = me.hp;
          setPlayerPos({ x: me.x, z: me.z });
          setPlayerRotation(me.rotation);
          const sign = nearWorldSign(me.x, me.z);
          setSignHint(sign?.text ?? null);
          setRiftHazardActive(inRiftHazardZone(me.x, me.z));
          setBlizzardActive(room.state.blizzardActive);
          game.setBlizzardSurge(room.state.blizzardActive);
          game.setAuroraEvent(room.state.auroraActive);
          setNightfallActive(room.state.nightfallActive);
          setDeepRiftActive(inDeepRiftZone(me.x, me.z));
          setLakeHazardActive(inFrozenLakeHazardZone(me.x, me.z));
          setGlacierHazardActive(inGlacierHazardZone(me.x, me.z));
          setVortexHazardActive(inRiftVortexZone(me.x, me.z));
          setFrostmereAlleyHazardActive(room.state.blizzardActive && inFrostmereBlizzardAlley(me.x, me.z));
          setWhirlpoolHazardActive(inFrozenLakeWhirlpoolZone(me.x, me.z));
          setRiftStormHazardActive(room.state.whiteoutActive && inDeepRiftStormZone(me.x, me.z));
          setGlacierRidgeHazardActive(room.state.blizzardActive && inGlacierBlizzardRidge(me.x, me.z));
          setLakeAuroraHazardActive(room.state.auroraActive && inFrozenLakeAuroraZone(me.x, me.z));
          setOutskirtsNightfallHazardActive(room.state.nightfallActive && inOutskirtsNightfallChill(me.x, me.z));
          setDeepRiftNightfallHazardActive(room.state.nightfallActive && inDeepRiftNightfallWhisper(me.x, me.z));
          setFrostmereWhiteoutHazardActive(room.state.whiteoutActive && inFrostmereWhiteoutFrost(me.x, me.z));
          setOutskirtsAuroraHazardActive(room.state.auroraActive && inOutskirtsAuroraBloom(me.x, me.z));
          setBountyMob(room.state.bountyMob);
          setAuroraActive(room.state.auroraActive);
          setWhiteoutActive(room.state.whiteoutActive);
          setHitCombo(me.hitCombo ?? 0);
          let allyNear = false;
          room.state.players.forEach((p: PlayerState, sid: string) => {
            if (sid === room.sessionId || p.hp <= 0) return;
            if (Math.hypot(p.x - me.x, p.z - me.z) <= ALLY_REGEN_RANGE) allyNear = true;
          });
          const oocRegen = me.hp < me.maxHp && Date.now() - lastPlayerHitRef.current > OUT_OF_COMBAT_REGEN_MS;
          setAllyRegenBoost(allyNear && oocRegen);
          setCampfireRest(inCampfireZone(me.x, me.z) && me.hp < me.maxHp);
          // Frostbite builds in rift hazard; slower on glacier ridge for HUD tint presence
          const frostZone = inRiftHazardZone(me.x, me.z) || inGlacierHazardZone(me.x, me.z);
          if (frostZone) {
            if (frostbiteAccRef.current < 0) frostbiteAccRef.current = 0;
            frostbiteAccRef.current += inRiftHazardZone(me.x, me.z) ? 1 : 0.55;
            if (frostbiteAccRef.current >= 40) {
              frostbiteAccRef.current = 0;
              setFrostbiteStacks((s) => Math.min(5, s + 1));
            }
          } else if (frostbiteStacks > 0) {
            // Slow thaw outside cold zones (~2s per stack)
            if (frostbiteAccRef.current > 0) frostbiteAccRef.current = 0;
            frostbiteAccRef.current -= 1;
            if (frostbiteAccRef.current <= -120) {
              frostbiteAccRef.current = 0;
              setFrostbiteStacks((s) => Math.max(0, s - 1));
            }
          } else {
            frostbiteAccRef.current = 0;
          }
          setIceFogBreath(coldIntensity(me.x, me.z));
          const campDist = Math.hypot(me.x - HUB_CAMPFIRE.x, me.z - HUB_CAMPFIRE.z);
          const campR = HUB_CAMPFIRE.range * 1.45;
          setCampfireEmberGlow(campDist < campR ? Math.max(0, 1 - campDist / campR) : 0);
          setGlacierStingFlash(glacierStingIntensity());
          setIceGroanFlash(iceGroanIntensity());
          const forgeDist = Math.hypot(me.x - FROST_OIL_FORGE.x, me.z - FROST_OIL_FORGE.z);
          const forgeR = FROST_OIL_FORGE.range * 2.2;
          setForgeHeatShimmer(forgeDist < forgeR ? Math.max(0, 1 - forgeDist / forgeR) : 0);
          setPackHowlWash(packHowlEchoIntensity());
          {
            const g = auroraGlitterStrength(me.x, me.z);
            setAuroraGlitterWash(
              Math.min(1, g * (room.state.auroraActive ? 1.45 : 1)),
            );
          }
          {
            const kd = tavernKettleProximity(me.x, me.z);
            setKettleSteamWash(kd < 10 ? Math.max(0, 1 - kd / 10) : 0);
          }
          {
            const sd = iceShelfProximity(me.x, me.z);
            // Soft persistent cool edge near shelves; crack SFX handles the bite
            setIceShelfCrackFlash(sd < 14 ? Math.max(0, 1 - sd / 14) * 0.55 : 0);
          }
          {
            const hd = lakeFishHoleProximity(me.x, me.z);
            setFishHoleMist(hd < 12 ? Math.max(0, 1 - hd / 12) : 0);
          }
          setHornEchoWash(hornEchoIntensity());
          {
            const ring = iceChimeIntensity();
            const prox = Math.max(
              riftIceChimeStrength(me.x, me.z),
              glacierWindChimeStrength(me.x, me.z),
            );
            setIceChimeShimmer(Math.max(ring, prox * 0.35));
          }
          {
            const pulse = glyphPulseIntensity();
            const prox = riftGlyphStrength(me.x, me.z);
            setGlyphPulseWash(Math.max(pulse, prox * 0.4));
          }
          {
            const pulse = voidWhisperIntensity();
            const prox = riftVoidWhisperStrength(me.x, me.z);
            setVoidWhisperWash(Math.max(pulse, prox * 0.4));
          }
          {
            const crack = crystalCrackIntensity();
            const prox = riftCrystalCrackStrength(me.x, me.z);
            setCrystalCrackFlash(Math.max(crack, prox * 0.25));
          }
          {
            const flutter = mothFlutterIntensity();
            const prox = riftMothSwarmStrength(me.x, me.z);
            setMothFlutterWash(Math.max(flutter, prox * 0.35));
          }
          {
            const hiss = ashHissIntensity();
            const prox = riftAshFallStrength(me.x, me.z);
            setAshHissWash(Math.max(hiss, prox * 0.3));
          }
          setFeelWashes(feelWashLayers(me.x, me.z, 3));
          let interactHint: string | null = null;
          for (const sp of ICE_SHARD_SPAWNS) {
            if (nearIceShard(me.x, me.z, sp)) { interactHint = "Press E — collect Ice Shard"; break; }
          }
          if (!interactHint && !treasureOpenedRef.current && nearTreasureChest(me.x, me.z)) {
            interactHint = "Press E — open treasure chest";
          }
          if (!interactHint && nearFrostOilForge(me.x, me.z)) {
            interactHint = "Press E — apply Frost Oil (+8% damage)";
          }
          if (!interactHint && nearRuneAltar(me.x, me.z)) {
            interactHint = "Press E — channel Frost Rune (+XP)";
          }
          if (!interactHint && nearWarBanner(me.x, me.z)) {
            interactHint = "Press E — raise Warmember banner (heal)";
          }
          if (!interactHint && nearSoulEmber(me.x, me.z)) {
            interactHint = "Press E — collect Soul Ember (heal + daily)";
          }
          if (!interactHint && nearGlacierCrystal(me.x, me.z)) {
            interactHint = "Press E — channel Glacier Crystal (+10% damage)";
          }
          if (!interactHint && nearFrozenShrine(me.x, me.z)) {
            interactHint = "Press E — pray at Frozen Shrine (heal + daily)";
          }
          if (!interactHint && nearWatchtowerSanctum(me.x, me.z)) {
            interactHint = "Press E — channel Watchtower Sanctum (+8% damage reduction)";
          }
          if (!interactHint && nearRiftBeacon(me.x, me.z)) {
            interactHint = "Press E — light the Rift Beacon (+10% XP)";
          }
          if (!interactHint && nearAuroraCairn(me.x, me.z)) {
            interactHint = "Press E — touch the Aurora Cairn (+10% gold)";
          }
          if (!interactHint && nearGlacierAnvil(me.x, me.z)) {
            interactHint = "Press E — strike the Glacier Anvil (+10% crit)";
          }
          if (!interactHint && nearRiftObelisk(me.x, me.z)) {
            interactHint = "Press E — channel the Rift Obelisk (+10% ability damage)";
          }
          if (!interactHint && nearShatterMonolith(me.x, me.z)) {
            interactHint = "Press E — channel the Shatter Monolith (+10% movement speed)";
          }
          if (!interactHint && nearVeilFont(me.x, me.z)) {
            interactHint = "Press E — channel the Veil Font (+10% healing)";
          }
          if (!interactHint && nearTyrantBrazier(me.x, me.z)) {
            interactHint = "Press E — light the Tyrant Brazier (+10% damage)";
          }
          if (!interactHint && nearPermafrostSigil(me.x, me.z)) {
            interactHint = "Press E — channel the Permafrost Sigil (+10% block mitigation)";
          }
          if (!interactHint && nearRimeCrown(me.x, me.z)) {
            interactHint = "Press E — touch the Rime Crown (+10% OOC regen)";
          }
          if (!interactHint && nearAuroraPrism(me.x, me.z)) {
            interactHint = "Press E — channel the Aurora Prism (+10% dodge iframes)";
          }
          for (const p of REGISTRY_PICKUPS) {
            if (!interactHint && nearRegistryPickup(p.kind, me.x, me.z)) {
              interactHint = `Press E — channel the ${p.label}`;
            }
          }
          setWorldInteractHint(interactHint);
          if (me.hp <= 0 && !localDeathRef.current) {
            localDeathRef.current = true;
            setDeathOverlay({ respawnAt: Date.now() + PLAYER_RESPAWN_MS });
            spawnDeathBurst(game.scene, game.localMesh.position);
            playGlbAnimation(game.localMesh, "dead", characterClass);
          } else if (me.hp > 0 && localDeathRef.current && !deathOverlay) {
            localDeathRef.current = false;
          }
          game.setEnvironmentPosition(
            me.x,
            me.z,
            game.localMesh.position.y,
            me.rotation,
            me.animation === "run" || me.animation === "walk",
          );
          updateZoneAmbience(
            me.x,
            me.z,
            me.animation === "run" || me.animation === "walk",
          );
          let nextZone: ZoneId = "hub";
          if (inRiftZone(me.x, me.z)) nextZone = "rift";
          else if (me.z <= OUTSKIRTS_MIN_Z) nextZone = "hub";
          else if (inGlacierPass(me.x, me.z)) nextZone = "glacier";
          else if (inFrozenLake(me.x, me.z)) nextZone = "lake";
          else if (nearWatchtower(me.x, me.z)) nextZone = "watchtower";
          else if (inFrostmereZone(me.x, me.z)) nextZone = "frostmere";
          else nextZone = "outskirts";

          if (nextZone !== zoneRef.current) {
            const prev = zoneRef.current;
            zoneRef.current = nextZone;
            setCurrentZone(nextZone);
            const showTitle =
              nextZone === "frostmere"
              || nextZone === "glacier"
              || nextZone === "lake"
              || nextZone === "watchtower"
              || nextZone === "rift"
              || (nextZone === "outskirts" && prev === "hub")
              || (nextZone === "hub" && prev !== "hub");
            if (showTitle) {
              setZoneTitle({
                name: ZONE_LABELS[nextZone],
                sub: ZONE_SUBTITLES[nextZone],
                key: Date.now(),
              });
              window.setTimeout(() => setZoneTitle(null), 3200);
              playSfx("zone");
            }
          }

          const sq = starterQuestsRef.current;
          const dq = questsRef.current;
          const nearNpc = nearQuestGiver(me.x, me.z);
          if (nearNpc !== showNpcInteractRef.current) {
            showNpcInteractRef.current = nearNpc;
            setShowNpcInteract(nearNpc);
          }
          if (nearNpc) {
            const starterClaimable = sq.some((q) => q.complete && !q.claimed);
            const dailyClaimable = dq.filter((q) => q.complete && !q.claimed).length;
            const starterUnclaimed = sq.filter((q) => !q.claimed).length;
            const allStarterClaimed = sq.length > 0 && sq.every((q) => q.claimed);
            const hasClaimable = starterClaimable || dailyClaimable > 0;
            const nextWp = nextQuestWaypoint(
              sq.map((q) => ({ id: q.id, complete: q.complete, claimed: q.claimed })),
              dq.map((q) => ({ id: q.id, complete: q.complete, claimed: q.claimed })),
            );
            const line = questGiverDialog(
              hasClaimable, dailyClaimable, starterClaimable, allStarterClaimed, starterUnclaimed,
              nextWp?.label ?? null,
            );
            const screen = game.projectToScreen(new Vector3(QUEST_GIVER_X, 2.5, QUEST_GIVER_Z));
            if (npcDialogRef.current !== line) {
              npcDialogRef.current = line;
              setNpcDialog(line);
            }
            setNpcBubble({ x: screen.x, y: screen.y, visible: screen.visible });
          } else if (npcDialogRef.current) {
            npcDialogRef.current = null;
            setNpcDialog(null);
            setNpcBubble(null);
          }
        }

        let bossActive = false;
        room.state.mobs.forEach((mob: MobState) => {
          if (mob.mobType === "frostbound_behemoth" && mob.hp > 0) bossActive = true;
        });
        const bossMs = room.state.bossMsUntilSpawn ?? 0;
        if (bossMs !== bossHudRef.current.ms || bossActive !== bossHudRef.current.active) {
          bossHudRef.current = { ms: bossMs, active: bossActive };
          setBossHud({ ms: bossMs, active: bossActive });
        }

        const bossMob = [...room.state.mobs.values()].find(
          (m) => m.mobType === "frostbound_behemoth" && m.hp > 0
        );
        const bar = bossMob
          ? { name: bossMob.name, hp: bossMob.hp, maxHp: bossMob.maxHp }
          : null;
        const prevBar = bossBarRef.current;
        if (bar?.hp !== prevBar?.hp || bar?.maxHp !== prevBar?.maxHp || Boolean(bar) !== Boolean(prevBar)) {
          bossBarRef.current = bar;
          setBossBar(bar);
        }

        room.state.players.forEach((player: PlayerState, sessionId: string) => {
          const root = sessionId === room.sessionId ? game.localMesh : remoteMeshesRef.current.get(sessionId);
          if (!root) return;

          if (player.animation === "attack" && !attackUntilRef.current.has(sessionId)) {
            attackUntilRef.current.set(sessionId, frameTime + ATTACK_LUNGE_MS);
            const slashColor = sessionId === room.sessionId
              ? CLASS_COLORS[characterClass]
              : CLASS_COLORS[player.characterClass];
            spawnSlashArc(game.scene, root.position, player.rotation, slashColor);
          }
          let lx = 0;
          let lz = 0;
          const until = attackUntilRef.current.get(sessionId);
          if (until && frameTime < until) {
            const t = 1 - (until - frameTime) / ATTACK_LUNGE_MS;
            const lunge = Math.sin(t * Math.PI) * 0.75;
            lx = Math.sin(player.rotation) * lunge;
            lz = Math.cos(player.rotation) * lunge;
          } else if (until) {
            attackUntilRef.current.delete(sessionId);
          }

          root.position.x = player.x + lx;
          root.position.z = player.z + lz;
          root.position.y = groundHeightAt(root.position.x, root.position.z);
          // Local boots sink into soft snowpack while moving
          if (sessionId === room.sessionId) {
            root.position.y -= game.getSnowSink() * 0.65;
          }
          root.rotation.y = player.rotation;

          if (sessionId !== room.sessionId) {
            const appearanceKey = `${player.characterClass}:${player.equippedSkin}:${player.equippedWeapon}`;
            if (remoteAppearanceRef.current.get(sessionId) !== appearanceKey) {
              applyCharacterLook(root, player.characterClass, player.equippedSkin, player.equippedWeapon);
              remoteAppearanceRef.current.set(sessionId, appearanceKey);
            }
          }

          const mountKey = player.equippedMount || "";
          if (mountTrackRef.current.get(sessionId) !== mountKey) {
            setMountVisual(root, mountKey, game.scene);
            mountTrackRef.current.set(sessionId, mountKey);
          }

          if (player.animation === "emote") {
            applyEmotePose(root, frameTime);
          } else if (!hasGlbAnimations(root)) {
            root.rotation.x = 0;
            const baseY = (root.metadata?.baseScaleY as number) ?? root.scaling.y;
            if (root.metadata) root.metadata.baseScaleY = baseY;
            root.scaling.y = baseY;
            animateCharacterMove(root, player.animation === "run", frameTime);
          } else {
            root.rotation.x = 0;
          }

          playGlbAnimation(root, player.animation);

          if (sessionId === room.sessionId) {
            const running = player.animation === "run";
            const moving = running || player.animation === "walk";
            game.setLocomotion(moving, frameTime);
            if (wasRunningRef.current && !running) {
              const landPos = root.position.clone();
              landPos.y = groundHeightAt(landPos.x, landPos.z);
              spawnLandingDust(game.scene, landPos, inFrozenLake(landPos.x, landPos.z));
            }
            wasRunningRef.current = running;
            if (running && frameTime - lastFootstepRef.current > 280) {
              lastFootstepRef.current = frameTime;
              const stepPos = root.position.clone();
              stepPos.y = groundHeightAt(stepPos.x, stepPos.z);
              spawnFootstep(game.scene, stepPos);
              const icy = inFrozenLake(stepPos.x, stepPos.z);
              const frost = !icy && onFrostCrust(stepPos.x, stepPos.z);
              if (frost) spawnFrostCrack(game.scene, stepPos);
              if (mountKey === "dire_wolf_mount") {
                spawnMountTrailDust(game.scene, stepPos, player.rotation, icy || frost);
              } else {
                spawnSnowKickup(game.scene, stepPos, player.rotation, icy || frost);
              }
              playFootstep(stepPos.x, stepPos.z);
            }
          }

          const moving = player.animation === "run" || player.animation === "walk";
          const footColor = sessionId === room.sessionId
            ? CLASS_COLORS[characterClass]
            : CLASS_COLORS[player.characterClass] || theme.text.muted;
          footprintsRef.current.track(
            game.scene, sessionId, root.position.x, root.position.z,
            player.rotation, moving, frameTime, footColor,
          );
        });

        footprintsRef.current.tick(frameTime);

        const targetId = targetMobRef.current;
        if (targetId) {
          const tm = room.state.mobs.get(targetId);
          if (tm && tm.hp > 0) {
            const nextTarget = { name: tm.name, hp: tm.hp, maxHp: tm.maxHp, level: tm.level };
            const prev = targetInfoRef.current;
            if (!prev || prev.hp !== nextTarget.hp || prev.maxHp !== nextTarget.maxHp || prev.name !== nextTarget.name) {
              targetInfoRef.current = nextTarget;
              setTargetInfo(nextTarget);
            }
          } else {
            targetMobRef.current = null;
            setTargetMob(null);
            if (targetInfoRef.current) {
              targetInfoRef.current = null;
              setTargetInfo(null);
            }
          }
        } else if (targetInfoRef.current) {
          targetInfoRef.current = null;
          setTargetInfo(null);
        }

        const targetMesh = targetId ? mobMeshesRef.current.get(targetId) : undefined;
        const targetMobState = targetId ? room.state.mobs.get(targetId) : undefined;
        if (targetId && targetMesh && targetMobState && targetMobState.hp > 0) {
          targetRingRef.current.update(game.scene, targetId, targetMesh, targetMobState.mobType, frameTime);
        } else {
          targetRingRef.current.hide();
        }

        let bossAttacking = false;
        let bossMesh: TransformNode | undefined;
        let bossHpPct = 1;
        room.state.mobs.forEach((mob: MobState, mobId: string) => {
          if (mob.mobType === "frostbound_behemoth" && mob.hp > 0) {
            bossHpPct = mob.hp / mob.maxHp;
            bossMesh = mobMeshesRef.current.get(mobId);
            if (mob.animation === "attack") bossAttacking = true;
          }
        });
        bossTelegraphRef.current.update(game.scene, bossMesh, bossAttacking, frameTime, bossHpPct);

        room.state.mobs.forEach((mob: MobState, mobId: string) => {
          const mesh = mobMeshesRef.current.get(mobId);
          if (!mesh || mob.hp <= 0) return;
          playGlbAnimation(mesh, mob.animation, mob.mobType);
          if (!hasGlbAnimations(mesh)) animateMobIdle(mesh, frameTime, mob.mobType);
          if (mob.mobType === "frostbound_behemoth") pulseBossEmissive(mesh, frameTime, mob.hp / mob.maxHp);

          // Occasional frost breath from cold-themed mobs near the player
          if (/frost|ice|rime|glacier|aurora|wraith|wolf|bear|wisp|specter|banshee/i.test(mob.mobType)) {
            const last = (mesh.metadata?.lastBreath as number) ?? 0;
            const period = 1600 + (mobId.charCodeAt(0) % 7) * 220;
            if (frameTime - last > period) {
              const dx = mesh.position.x - (me?.x ?? 0);
              const dz = mesh.position.z - (me?.z ?? 0);
              if (dx * dx + dz * dz < 42 * 42) {
                mesh.metadata = { ...(mesh.metadata || {}), lastBreath: frameTime };
                const scale = mob.mobType === "frostbound_behemoth" ? 2.2 : isEliteMob(mob.mobType) ? 1.35 : 1;
                spawnMobFrostBreath(game.scene, mesh.position.clone(), mob.rotation, scale);
              }
            }
          }
        });

        const mmEntities: { id: string; x: number; z: number; color: string; size?: number; pulse?: boolean }[] = [];
        room.state.mobs.forEach((mob: MobState, id: string) => {
          if (mob.hp <= 0) return;
          const boss = mob.mobType === "frostbound_behemoth";
          const elite = isEliteMob(mob.mobType);
          const notable = boss || elite
            || mob.mobType === "frost_captain"
            || mob.mobType === "frost_alpha_wolf"
            || mob.mobType === "ice_wraith"
            || mob.mobType === "frost_bear";
          mmEntities.push({
            id,
            x: mob.x,
            z: mob.z,
            color: boss
              ? theme.world.rift
              : (MOB_TYPES[mob.mobType as MobType]?.color ?? "#f87171"),
            size: boss
              ? 8
              : elite
                ? 7
                : mob.mobType === "frost_captain" || mob.mobType === "frost_alpha_wolf" || mob.mobType === "ice_wraith" || mob.mobType === "frost_bear"
                  ? 6
                  : mob.mobType === "frost_sentinel"
                    ? 5
                    : mob.mobType === "frost_wisp"
                      ? 3
                      : 4,
            pulse: notable,
          });
        });
        room.state.players.forEach((player: PlayerState, sessionId: string) => {
          if (sessionId === room.sessionId) return;
          mmEntities.push({
            id: `p_${sessionId}`,
            x: player.x,
            z: player.z,
            color: CLASS_COLORS[player.characterClass] || theme.class.mage,
            size: 5,
          });
        });
        setMinimapEntities(mmEntities);

        room.state.mobs.forEach((mob: MobState, id: string) => {
          let mesh = mobMeshesRef.current.get(id);
          if (!mesh) { addMobMesh(mob); mesh = mobMeshesRef.current.get(id); }
          if (mesh) {
            mesh.position.set(mob.x, groundHeightAt(mob.x, mob.z), mob.z);
            mesh.rotation.y = mob.rotation;
            if (mob.hp <= 0) {
              if (!deathFxRef.current.has(id)) {
                deathFxRef.current.add(id);
                playGlbAnimation(mesh, "dead", mob.mobType);
                mesh.metadata = {
                  ...(mesh.metadata || {}),
                  deathBorn: frameTime,
                  deathBaseY: mesh.position.y,
                  baseScaleY: mesh.scaling.y,
                };
              }
              const born = (mesh.metadata?.deathBorn as number) ?? frameTime;
              updateDeathDissolve(mesh, born, frameTime, 950);
            } else {
              if (deathFxRef.current.has(id)) {
                deathFxRef.current.delete(id);
                if (mesh.metadata?.baseScaleY != null) {
                  mesh.scaling.y = mesh.metadata.baseScaleY as number;
                }
                if (mesh.metadata) {
                  delete mesh.metadata.deathBorn;
                  delete mesh.metadata.deathBaseY;
                }
              }
              setMobAlpha(mesh, 1);
            }
          if (mob.mobType === "frostbound_behemoth" && mob.hp > 0) {
            pulseBossEmissive(mesh, frameTime, mob.hp / mob.maxHp);
          } else if (mob.hp > 0 && mob.slowPct > 0) {
            const mat = mesh.metadata?.mobMat as StandardMaterial | undefined;
            if (mat) mat.emissiveColor = Color3.FromHexString("#6ec8ff").scale(0.35 + Math.sin(frameTime * 0.01) * 0.1);
          } else if (mob.hp > 0 && isEliteMob(mob.mobType)) {
            const hpR = mob.hp / mob.maxHp;
            const tint = MOB_TYPES[mob.mobType as MobType]?.color ?? "#7a9ab8";
            pulseEliteEmissive(mesh, frameTime, hpR, tint);
          }
          }
        });

        const plates: Nameplate[] = [];
        room.state.players.forEach((player: PlayerState, sessionId: string) => {
          const pos = sessionId === room.sessionId
            ? game.localMesh.position.clone()
            : remoteMeshesRef.current.get(sessionId)?.position.clone() || new Vector3(player.x, 1, player.z);
          const screen = game.projectToScreen(pos.add(new Vector3(0, 2.2, 0)));
          plates.push({
            id: sessionId,
            name: player.name,
            level: player.level,
            x: screen.x,
            y: screen.y,
            visible: screen.visible,
            nameColor: playerNameColor(player.equippedNameplate),
          });
        });
        room.state.mobs.forEach((mob: MobState) => {
          if (mob.hp <= 0) return;
          const mesh = mobMeshesRef.current.get(mob.id);
          const pos = mesh?.position.clone() || new Vector3(mob.x, 1, mob.z);
          const screen = game.projectToScreen(pos.add(new Vector3(0, 2, 0)));
          plates.push({
            id: mob.id, name: mob.name, level: mob.level, hp: mob.hp, maxHp: mob.maxHp,
            x: screen.x, y: screen.y, visible: screen.visible, isMob: true,
          });
        });
        setNameplates(plates);
        setPlayerCount(room.state.players.size);
        const now = Date.now();
        setCombatFloats((prev) => prev.filter((f) => f.until > now));
        setLootToasts((prev) => prev.filter((t) => t.until > now));
      };

      if (!alive) return;
      game.start(syncLoop);
    }).catch((e) => {
      if (!alive) return;
      const isProd = !import.meta.env.DEV && !import.meta.env.VITE_API_URL?.includes("localhost");
      setError(
        isProd
          ? "Cannot reach game server — it may still be deploying. Try again soon or play locally with npm run play."
          : (e.message || "Connection failed — run npm run dev:server")
      );
    });

    const attackRange = attackRangeForClass(characterClass);
    const attackNearest = () => {
      const room = network.room;
      const me = room?.state.players.get(room.sessionId);
      if (!room || !me || me.hp <= 0) return;
      let bestId: string | null = null;
      let bestD = Infinity;
      room.state.mobs.forEach((mob: MobState, id: string) => {
        if (mob.hp <= 0) return;
        const d = Math.hypot(mob.x - me.x, mob.z - me.z);
        if (d <= attackRange && d < bestD) {
          bestD = d;
          bestId = id;
        }
      });
      if (targetMobRef.current) {
        const t = room.state.mobs.get(targetMobRef.current);
        if (t && t.hp > 0 && Math.hypot(t.x - me.x, t.z - me.z) <= attackRange) {
          lastAttackAtRef.current = Date.now();
          network.sendAttack(targetMobRef.current);
          return;
        }
      }
      if (bestId) {
        lastAttackAtRef.current = Date.now();
        network.sendAttack(bestId);
      }
    };
    attackNearestRef.current = attackNearest;

    const castAbility = () => {
      const room = network.room;
      const me = room?.state.players.get(room.sessionId);
      if (!me || me.hp <= 0) return;
      if (Date.now() < abilityLockUntilRef.current) {
        setAnnounce("Abilities silenced!");
        setTimeout(() => setAnnounce(""), 1200);
        return;
      }
      if (Date.now() - lastAbilityAtRef.current < abilityCdMs) return;

      if (!classAbility.needsTarget) {
        lastAbilityAtRef.current = Date.now();
        network.sendAbility();
        return;
      }

      const abilityRange = characterClass === "ranger" ? attackRangeForClass(characterClass) : ATTACK_RANGE;
      if (targetMobRef.current) {
        const t = room!.state.mobs.get(targetMobRef.current);
        if (t && t.hp > 0 && Math.hypot(t.x - me.x, t.z - me.z) <= abilityRange) {
          lastAbilityAtRef.current = Date.now();
          network.sendAbility(targetMobRef.current);
          return;
        }
      }
      let bestId: string | null = null;
      let bestDist = abilityRange;
      room!.state.mobs.forEach((mob: MobState, id: string) => {
        if (mob.hp <= 0) return;
        const d = Math.hypot(mob.x - me.x, mob.z - me.z);
        if (d <= bestDist) { bestDist = d; bestId = id; }
      });
      if (bestId) {
        lastAbilityAtRef.current = Date.now();
        network.sendAbility(bestId);
      }
    };

    castAbilityRef.current = castAbility;

    const interactWorld = () => {
      const room = network.room;
      const me = room?.state.players.get(room.sessionId);
      if (!me) return;
      for (const sp of ICE_SHARD_SPAWNS) {
        if (nearIceShard(me.x, me.z, sp)) {
          network.sendInteractWorld("shard", sp.id);
          return;
        }
      }
      if (!treasureOpenedRef.current && nearTreasureChest(me.x, me.z)) {
        network.sendInteractWorld("treasure");
        return;
      }
      if (nearFrostOilForge(me.x, me.z)) {
        network.sendInteractWorld("oil");
        return;
      }
      if (nearRuneAltar(me.x, me.z)) {
        network.sendInteractWorld("rune");
        return;
      }
      if (nearWarBanner(me.x, me.z)) {
        network.sendInteractWorld("banner");
        return;
      }
      if (nearSoulEmber(me.x, me.z)) {
        network.sendInteractWorld("ember");
        return;
      }
      if (nearGlacierCrystal(me.x, me.z)) {
        network.sendInteractWorld("crystal");
        return;
      }
      if (nearFrozenShrine(me.x, me.z)) {
        network.sendInteractWorld("shrine");
        return;
      }
      if (nearWatchtowerSanctum(me.x, me.z)) {
        network.sendInteractWorld("sanctum");
        return;
      }
      if (nearRiftBeacon(me.x, me.z)) {
        network.sendInteractWorld("beacon");
        return;
      }
      if (nearAuroraCairn(me.x, me.z)) {
        network.sendInteractWorld("cairn");
        return;
      }
      if (nearGlacierAnvil(me.x, me.z)) {
        network.sendInteractWorld("anvil");
        return;
      }
      if (nearRiftObelisk(me.x, me.z)) {
        network.sendInteractWorld("obelisk");
        return;
      }
      if (nearShatterMonolith(me.x, me.z)) {
        network.sendInteractWorld("monolith");
        return;
      }
      if (nearVeilFont(me.x, me.z)) {
        network.sendInteractWorld("font");
        return;
      }
      if (nearTyrantBrazier(me.x, me.z)) {
        network.sendInteractWorld("brazier");
        return;
      }
      if (nearPermafrostSigil(me.x, me.z)) {
        network.sendInteractWorld("sigil");
        return;
      }
      if (nearRimeCrown(me.x, me.z)) {
        network.sendInteractWorld("crown");
        return;
      }
      if (nearAuroraPrism(me.x, me.z)) {
        network.sendInteractWorld("prism");
        return;
      }
      for (const p of REGISTRY_PICKUPS) {
        if (nearRegistryPickup(p.kind, me.x, me.z)) {
          network.sendInteractWorld(p.kind as "anchor" | "nexus" | "reliquary" | "throne" | "rime_oracle" | "aurora_sanctum" | "eternalflame" | "shard_monolith" | "nemesis_shrine" | "omega_altar" | "genesis_shrine" | "void_monolith" | "abyssal_flame" | "primordial_sanctum" | "null_shrine" | "entropy_oracle" | "cosmic_throne" | "voidapex_reliquary" | "colossus_nexus" | "zero_shrine" | "annihilator_monolith" | "shardlord_flame" | "titan_sanctum" | "voidlord_oracle" | "apex_throne" | "exile_reliquary" | "harbinger_nexus" | "devourer_altar" | "terminus_altar" | "vapotheosis_altar" | "vsynthesis_altar" | "rterminus_altar" | "fapotheosis_altar" | "fterminus_altar" | "fnexus_altar" | "fapogee_altar" | "fculm_altar" | "fzenith_altar" | "frobel_altar" | "finf_altar" | "fnebula_altar" | "ftrans_altar" | "fsupreme_altar" | "fparagon_altar" | "favatar_altar" | "fsovereign_altar" | "ftitan_altar" | "fdev_altar" | "fprophet_altar" | "fcatalyst_altar" | "fsynth_altar" | "fhor_altar" | "fluminary_altar" | "fresp_altar" | "finc_altar" | "firid_altar" | "fopal_altar" | "frefl_altar" | "feff_altar" | "flust_altar" | "fspl_altar" | "faure_altar" | "fcel_altar" | "fsubl_altar" | "ftran_altar" | "fbeat_altar" | "fensh_altar" | "fcons_altar" | "ford_altar" | "finv_altar" | "fapex_altar" | "fasc_altar" | "fmagn_altar" | "fult_altar" | "fparam_altar" | "fgrand_altar" | "freno_altar" | "fmagnif_altar" | "fmajes_altar" | "fimp_altar" | "fmon_altar" | "femp_altar" | "fomni_altar" | "fgod_altar" | "fhier_altar" | "fhk_altar" | "fwb_altar" | "faeon_altar" | "fepoch_altar" | "fchr_altar" | "ftime_altar" | "fdawn_altar" | "fday_altar" | "fsun_altar" | "fstar_altar" | "fmoon_altar" | "fecl_altar" | "fdusk_altar" | "fgk_altar" | "fnf_altar" | "ftw_altar" | "fdrk_altar" | "fuw_altar" | "fsw_altar" | "fmrn_altar" | "fnkp_altar" | "fdwn_altar" | "fsvl_altar" | "fmvl_altar" | "feclv_altar" | "fdsk_altar" | "fesh_altar" | "fert_altar" | "fegl_altar" | "fvdp_altar" | "fenw_altar" | "frs2_altar" | "femr_altar" | "fntm_altar" | "fecr_altar" | "fncg_altar" | "fetn_altar" | "fnth_altar" | "fefn_altar" | "fngl_altar" | "fegn_altar" | "fnms_altar" | "fems_altar" | "fnbg_altar" | "febg_altar" | "fnme_altar" | "feme_altar" | "fnlk_altar" | "felk_altar" | "fnsh_altar" | "fesr_altar" | "fntd_altar" | "fepk_altar" | "fnkn_altar" | "flmp_altar" | "fvwd_altar" | "ffld_altar" | "fqmr_altar" | "fstw_altar" | "fpfm_altar" | "fzwd_altar" | "ferg_altar" | "fobp_altar" | "fydc_altar" | "ficw_altar" | "fshl_altar" | "fcrp_altar" | "fthc_altar" | "fnfg_altar" | "fggg_altar" | "ftgg_altar" | "flhg_altar" | "fdjg_altar" | "frjg_altar" | "fjkg_altar" | "fwkg_altar" | "fnlg_altar" | "ffmg_altar" | "frofmg_altar" | "abyfmg_monolith" | "rmfmg_shrine" | "vfmg_flame" | "absfmg_sanctum" | "prfmg_throne" | "etfmg_spire" | "aurfmg_altar" | "glfmg_nexus" | "fdmg_altar" | "frodmg_altar" | "abydmg_monolith" | "rmdmg_shrine" | "vdmg_flame" | "absdmg_sanctum" | "prdmg_throne" | "etdmg_spire" | "aurdmg_altar" | "gldmg_nexus" | "fbmg_altar" | "frobmg_altar" | "abybmg_monolith" | "rmbmg_shrine" | "vbmg_flame" | "absbmg_sanctum" | "prbmg_throne" | "etbmg_spire" | "aurbmg_altar" | "glbmg_nexus" | "fwlg_altar" | "frowlg_altar" | "abywlg_monolith" | "rmwlg_shrine" | "vwlg_flame" | "abswlg_sanctum" | "prwlg_throne" | "etwlg_spire" | "aurwlg_altar" | "glwlg_nexus" | "fvlg_altar" | "frovlg_altar" | "abyvlg_monolith" | "rmvlg_shrine" | "vvlg_flame" | "absvlg_sanctum" | "prvlg_throne" | "etvlg_spire" | "aurvlg_altar" | "glvlg_nexus" | "ftlg_altar" | "frotlg_altar" | "abytlg_monolith" | "rmtlg_shrine" | "vtlg_flame" | "abstlg_sanctum" | "prtlg_throne" | "ettlg_spire" | "aurtlg_altar" | "gltlg_nexus" | "fslg_altar" | "froslg_altar" | "abyslg_monolith" | "rmslg_shrine" | "vslg_flame" | "absslg_sanctum" | "prslg_throne" | "etslg_spire" | "aurslg_altar" | "glslg_nexus" | "frlg_altar" | "frorlg_altar" | "abyrlg_monolith" | "rmrlg_shrine" | "vrlg_flame" | "absrlg_sanctum" | "prrlg_throne" | "etrlg_spire" | "aurrlg_altar" | "glrlg_nexus" | "fronlg_altar" | "abynlg_monolith" | "rmnlg_shrine" | "vnlg_flame" | "absnlg_sanctum" | "prnlg_throne" | "etnlg_spire" | "aurnlg_altar" | "glnlg_nexus" | "fmlg_altar" | "fromlg_altar" | "abymlg_monolith" | "rmmlg_shrine" | "vmlg_flame" | "absmlg_sanctum" | "prmlg_throne" | "etmlg_spire" | "aurmlg_altar" | "glmlg_nexus" | "fllg_altar" | "frollg_altar" | "abyllg_monolith" | "rmllg_shrine" | "vllg_flame" | "absllg_sanctum" | "prllg_throne" | "etllg_spire" | "aurllg_altar" | "glllg_nexus" | "fklg_altar" | "froklg_altar" | "abyklg_monolith" | "rmklg_shrine" | "vklg_flame" | "absklg_sanctum" | "prklg_throne" | "etklg_spire" | "aurklg_altar" | "glklg_nexus" | "fjlg_altar" | "frojlg_altar" | "abyjlg_monolith" | "rmjlg_shrine" | "vjlg_flame" | "absjlg_sanctum" | "prjlg_throne" | "etjlg_spire" | "aurjlg_altar" | "gljlg_nexus" | "fhlg_altar" | "frohlg_altar" | "abyhlg_monolith" | "rmhlg_shrine" | "vhlg_flame" | "abshlg_sanctum" | "prhlg_throne" | "ethlg_spire" | "aurhlg_altar" | "glhlg_nexus" | "fglg_altar" | "froglg_altar" | "abyglg_monolith" | "rmglg_shrine" | "vglg_flame" | "absglg_sanctum" | "prglg_throne" | "etglg_spire" | "aurglg_altar" | "glglg_nexus" | "fflg_altar" | "froflg_altar" | "abyflg_monolith" | "rmflg_shrine" | "vflg_flame" | "absflg_sanctum" | "prflg_throne" | "etflg_spire" | "aurflg_altar" | "glflg_nexus" | "fdlg_altar" | "frodlg_altar" | "abydlg_monolith" | "rmdlg_shrine" | "vdlg_flame" | "absdlg_sanctum" | "prdlg_throne" | "etdlg_spire" | "aurdlg_altar" | "gldlg_nexus" | "fblg_altar" | "froblg_altar" | "abyblg_monolith" | "rmblg_shrine" | "vblg_flame" | "absblg_sanctum" | "prblg_throne" | "etblg_spire" | "aurblg_altar" | "glblg_nexus" | "frowkg_altar" | "abywkg_monolith" | "rmwkg_shrine" | "vwkg_flame" | "abswkg_sanctum" | "prwkg_throne" | "etwkg_spire" | "aurwkg_altar" | "glwkg_nexus" | "fvkg_altar" | "frovkg_altar" | "abyvkg_monolith" | "rmvkg_shrine" | "vvkg_flame" | "absvkg_sanctum" | "prvkg_throne" | "etvkg_spire" | "aurvkg_altar" | "glvkg_nexus" | "ftkg_altar" | "frotkg_altar" | "abytkg_monolith" | "rmtkg_shrine" | "vtkg_flame" | "abstkg_sanctum" | "prtkg_throne" | "ettkg_spire" | "aurtkg_altar" | "gltkg_nexus" | "fskg_altar" | "froskg_altar" | "abyskg_monolith" | "rmskg_shrine" | "vskg_flame" | "absskg_sanctum" | "prskg_throne" | "etskg_spire" | "aurskg_altar" | "glskg_nexus" | "frkg_altar" | "frorkg_altar" | "abyrkg_monolith" | "rmrkg_shrine" | "vrkg_flame" | "absrkg_sanctum" | "prrkg_throne" | "etrkg_spire" | "aurrkg_altar" | "glrkg_nexus" | "fpkg_altar" | "fropkg_altar" | "abypkg_monolith" | "rmpkg_shrine" | "vpkg_flame" | "abspkg_sanctum" | "prpkg_throne" | "etpkg_spire" | "aurpkg_altar" | "glpkg_nexus" | "fnkg_altar" | "fronkg_altar" | "abynkg_monolith" | "rmnkg_shrine" | "vnkg_flame" | "absnkg_sanctum" | "prnkg_throne" | "etnkg_spire" | "aurnkg_altar" | "glnkg_nexus" | "fmkg_altar" | "fromkg_altar" | "abymkg_monolith" | "rmmkg_shrine" | "vmkg_flame" | "absmkg_sanctum" | "prmkg_throne" | "etmkg_spire" | "aurmkg_altar" | "glmkg_nexus" | "flkg_altar" | "frolkg_altar" | "abylkg_monolith" | "rmlkg_shrine" | "vlkg_flame" | "abslkg_sanctum" | "prlkg_throne" | "etlkg_spire" | "aurlkg_altar" | "gllkg_nexus" | "fkkg_altar" | "frokkg_altar" | "abykkg_monolith" | "rmkkg_shrine" | "vkkg_flame" | "abskkg_sanctum" | "prkkg_throne" | "etkkg_spire" | "aurkkg_altar" | "glkkg_nexus" | "frojkg_altar" | "abyjkg_monolith" | "rmjkg_shrine" | "vjkg_flame" | "absjkg_sanctum" | "prjkg_throne" | "etjkg_spire" | "aurjkg_altar" | "gljkg_nexus" | "fhkg_altar" | "frohkg_altar" | "abyhkg_monolith" | "rmhkg_shrine" | "vhkg_flame" | "abshkg_sanctum" | "prhkg_throne" | "ethkg_spire" | "aurhkg_altar" | "glhkg_nexus" | "fgkg_altar" | "frogkg_altar" | "abygkg_monolith" | "rmgkg_shrine" | "vgkg_flame" | "absgkg_sanctum" | "prgkg_throne" | "etgkg_spire" | "aurgkg_altar" | "glgkg_nexus" | "ffkg_altar" | "frofkg_altar" | "abyfkg_monolith" | "rmfkg_shrine" | "vfkg_flame" | "absfkg_sanctum" | "prfkg_throne" | "etfkg_spire" | "aurfkg_altar" | "glfkg_nexus" | "fdkg_altar" | "frodkg_altar" | "abydkg_monolith" | "rmdkg_shrine" | "vdkg_flame" | "absdkg_sanctum" | "prdkg_throne" | "etdkg_spire" | "aurdkg_altar" | "gldkg_nexus" | "fbkg_altar" | "frobkg_altar" | "abybkg_monolith" | "rmbkg_shrine" | "vbkg_flame" | "absbkg_sanctum" | "prbkg_throne" | "etbkg_spire" | "aurbkg_altar" | "glbkg_nexus" | "fwjg_altar" | "frowjg_altar" | "abywjg_monolith" | "rmwjg_shrine" | "vwjg_flame" | "abswjg_sanctum" | "prwjg_throne" | "etwjg_spire" | "aurwjg_altar" | "glwjg_nexus" | "fvjg_altar" | "frovjg_altar" | "abyvjg_monolith" | "rmvjg_shrine" | "vvjg_flame" | "absvjg_sanctum" | "prvjg_throne" | "etvjg_spire" | "aurvjg_altar" | "glvjg_nexus" | "ftjg_altar" | "frotjg_altar" | "abytjg_monolith" | "rmtjg_shrine" | "vtjg_flame" | "abstjg_sanctum" | "prtjg_throne" | "ettjg_spire" | "aurtjg_altar" | "gltjg_nexus" | "fsjg_altar" | "frosjg_altar" | "abysjg_monolith" | "rmsjg_shrine" | "vsjg_flame" | "abssjg_sanctum" | "prsjg_throne" | "etsjg_spire" | "aursjg_altar" | "glsjg_nexus" | "frorjg_altar" | "abyrjg_monolith" | "rmrjg_shrine" | "vrjg_flame" | "absrjg_sanctum" | "prrjg_throne" | "etrjg_spire" | "aurrjg_altar" | "glrjg_nexus" | "fpjg_altar" | "fropjg_altar" | "abypjg_monolith" | "rmpjg_shrine" | "vpjg_flame" | "abspjg_sanctum" | "prpjg_throne" | "etpjg_spire" | "aurpjg_altar" | "glpjg_nexus" | "fnjg_altar" | "fronjg_altar" | "abynjg_monolith" | "rmnjg_shrine" | "vnjg_flame" | "absnjg_sanctum" | "prnjg_throne" | "etnjg_spire" | "aurnjg_altar" | "glnjg_nexus" | "fmjg_altar" | "fromjg_altar" | "abymjg_monolith" | "rmmjg_shrine" | "vmjg_flame" | "absmjg_sanctum" | "prmjg_throne" | "etmjg_spire" | "aurmjg_altar" | "glmjg_nexus" | "fljg_altar" | "froljg_altar" | "abyljg_monolith" | "rmljg_shrine" | "vljg_flame" | "absljg_sanctum" | "prljg_throne" | "etljg_spire" | "aurljg_altar" | "glljg_nexus" | "fkjg_altar" | "frokjg_altar" | "abykjg_monolith" | "rmkjg_shrine" | "vkjg_flame" | "abskjg_sanctum" | "prkjg_throne" | "etkjg_spire" | "aurkjg_altar" | "glkjg_nexus" | "fjjg_altar" | "frojjg_altar" | "abyjjg_monolith" | "rmjjg_shrine" | "vjjg_flame" | "absjjg_sanctum" | "prjjg_throne" | "etjjg_spire" | "aurjjg_altar" | "gljjg_nexus" | "fhjg_altar" | "frohjg_altar" | "abyhjg_monolith" | "rmhjg_shrine" | "vhjg_flame" | "abshjg_sanctum" | "prhjg_throne" | "ethjg_spire" | "aurhjg_altar" | "glhjg_nexus" | "fgjg_altar" | "frogjg_altar" | "abygjg_monolith" | "rmgjg_shrine" | "vgjg_flame" | "absgjg_sanctum" | "prgjg_throne" | "etgjg_spire" | "aurgjg_altar" | "glgjg_nexus" | "ffjg_altar" | "frofjg_altar" | "abyfjg_monolith" | "rmfjg_shrine" | "vfjg_flame" | "absfjg_sanctum" | "prfjg_throne" | "etfjg_spire" | "aurfjg_altar" | "glfjg_nexus" | "frodjg_altar" | "abydjg_monolith" | "rmdjg_shrine" | "vdjg_flame" | "absdjg_sanctum" | "prdjg_throne" | "etdjg_spire" | "aurdjg_altar" | "gldjg_nexus" | "fbjg_altar" | "frobjg_altar" | "abybjg_monolith" | "rmbjg_shrine" | "vbjg_flame" | "absbjg_sanctum" | "prbjg_throne" | "etbjg_spire" | "aurbjg_altar" | "glbjg_nexus" | "fwhg_altar" | "frowhg_altar" | "abywhg_monolith" | "rmwhg_shrine" | "vwhg_flame" | "abswhg_sanctum" | "prwhg_throne" | "etwhg_spire" | "aurwhg_altar" | "glwhg_nexus" | "fvhg_altar" | "frovhg_altar" | "abyvhg_monolith" | "rmvhg_shrine" | "vvhg_flame" | "absvhg_sanctum" | "prvhg_throne" | "etvhg_spire" | "aurvhg_altar" | "glvhg_nexus" | "fthg_altar" | "frothg_altar" | "abythg_monolith" | "rmthg_shrine" | "vthg_flame" | "absthg_sanctum" | "prthg_throne" | "etthg_spire" | "aurthg_altar" | "glthg_nexus" | "fshg_altar" | "froshg_altar" | "abyshg_monolith" | "rmshg_shrine" | "vshg_flame" | "absshg_sanctum" | "prshg_throne" | "etshg_spire" | "aurshg_altar" | "glshg_nexus" | "frhg_altar" | "frorhg_altar" | "abyrhg_monolith" | "rmrhg_shrine" | "vrhg_flame" | "absrhg_sanctum" | "prrhg_throne" | "etrhg_spire" | "aurrhg_altar" | "glrhg_nexus" | "fphg_altar" | "frophg_altar" | "abyphg_monolith" | "rmphg_shrine" | "vphg_flame" | "absphg_sanctum" | "prphg_throne" | "etphg_spire" | "aurphg_altar" | "glphg_nexus" | "fnhg_altar" | "fronhg_altar" | "abynhg_monolith" | "rmnhg_shrine" | "vnhg_flame" | "absnhg_sanctum" | "prnhg_throne" | "etnhg_spire" | "aurnhg_altar" | "glnhg_nexus" | "fmhg_altar" | "fromhg_altar" | "abymhg_monolith" | "rmmhg_shrine" | "vmhg_flame" | "absmhg_sanctum" | "prmhg_throne" | "etmhg_spire" | "aurmhg_altar" | "glmhg_nexus" | "frolhg_altar" | "abylhg_monolith" | "rmlhg_shrine" | "vlhg_flame" | "abslhg_sanctum" | "prlhg_throne" | "etlhg_spire" | "aurlhg_altar" | "gllhg_nexus" | "fkhg_altar" | "frokhg_altar" | "abykhg_monolith" | "rmkhg_shrine" | "vkhg_flame" | "abskhg_sanctum" | "prkhg_throne" | "etkhg_spire" | "aurkhg_altar" | "glkhg_nexus" | "fjhg_altar" | "frojhg_altar" | "abyjhg_monolith" | "rmjhg_shrine" | "vjhg_flame" | "absjhg_sanctum" | "prjhg_throne" | "etjhg_spire" | "aurjhg_altar" | "gljhg_nexus" | "fhhg_altar" | "frohhg_altar" | "abyhhg_monolith" | "rmhhg_shrine" | "vhhg_flame" | "abshhg_sanctum" | "prhhg_throne" | "ethhg_spire" | "aurhhg_altar" | "glhhg_nexus" | "fghg_altar" | "froghg_altar" | "abyghg_monolith" | "rmghg_shrine" | "vghg_flame" | "absghg_sanctum" | "prghg_throne" | "etghg_spire" | "aurghg_altar" | "glghg_nexus" | "ffhg_altar" | "frofhg_altar" | "abyfhg_monolith" | "rmfhg_shrine" | "vfhg_flame" | "absfhg_sanctum" | "prfhg_throne" | "etfhg_spire" | "aurfhg_altar" | "glfhg_nexus" | "fdhg_altar" | "frodhg_altar" | "abydhg_monolith" | "rmdhg_shrine" | "vdhg_flame" | "absdhg_sanctum" | "prdhg_throne" | "etdhg_spire" | "aurdhg_altar" | "gldhg_nexus" | "fbhg_altar" | "frobhg_altar" | "abybhg_monolith" | "rmbhg_shrine" | "vbhg_flame" | "absbhg_sanctum" | "prbhg_throne" | "etbhg_spire" | "aurbhg_altar" | "glbhg_nexus" | "fwgg_altar" | "frowgg_altar" | "abywgg_monolith" | "rmwgg_shrine" | "vwgg_flame" | "abswgg_sanctum" | "prwgg_throne" | "etwgg_spire" | "aurwgg_altar" | "glwgg_nexus" | "fvgg_altar" | "frovgg_altar" | "abyvgg_monolith" | "rmvgg_shrine" | "vvgg_flame" | "absvgg_sanctum" | "prvgg_throne" | "etvgg_spire" | "aurvgg_altar" | "glvgg_nexus" | "frotgg_altar" | "abytgg_monolith" | "rmtgg_shrine" | "vtgg_flame" | "abstgg_sanctum" | "prtgg_throne" | "ettgg_spire" | "aurtgg_altar" | "gltgg_nexus" | "fsgg_altar" | "frosgg_altar" | "abysgg_monolith" | "rmsgg_shrine" | "vsgg_flame" | "abssgg_sanctum" | "prsgg_throne" | "etsgg_spire" | "aursgg_altar" | "glsgg_nexus" | "frgg_altar" | "frorgg_altar" | "abyrgg_monolith" | "rmrgg_shrine" | "vrgg_flame" | "absrgg_sanctum" | "prrgg_throne" | "etrgg_spire" | "aurrgg_altar" | "glrgg_nexus" | "fpgg_altar" | "fropgg_altar" | "abypgg_monolith" | "rmpgg_shrine" | "vpgg_flame" | "abspgg_sanctum" | "prpgg_throne" | "etpgg_spire" | "aurpgg_altar" | "glpgg_nexus" | "fngg_altar" | "frongg_altar" | "abyngg_monolith" | "rmngg_shrine" | "vngg_flame" | "absngg_sanctum" | "prngg_throne" | "etngg_spire" | "aurngg_altar" | "glngg_nexus" | "fmgg_altar" | "fromgg_altar" | "abymgg_monolith" | "rmmgg_shrine" | "vmgg_flame" | "absmgg_sanctum" | "prmgg_throne" | "etmgg_spire" | "aurmgg_altar" | "glmgg_nexus" | "flgg_altar" | "frolgg_altar" | "abylgg_monolith" | "rmlgg_shrine" | "vlgg_flame" | "abslgg_sanctum" | "prlgg_throne" | "etlgg_spire" | "aurlgg_altar" | "gllgg_nexus" | "fkgg_altar" | "frokgg_altar" | "abykgg_monolith" | "rmkgg_shrine" | "vkgg_flame" | "abskgg_sanctum" | "prkgg_throne" | "etkgg_spire" | "aurkgg_altar" | "glkgg_nexus" | "fjgg_altar" | "frojgg_altar" | "abyjgg_monolith" | "rmjgg_shrine" | "vjgg_flame" | "absjgg_sanctum" | "prjgg_throne" | "etjgg_spire" | "aurjgg_altar" | "gljgg_nexus" | "fhgg_altar" | "frohgg_altar" | "abyhgg_monolith" | "rmhgg_shrine" | "vhgg_flame" | "abshgg_sanctum" | "prhgg_throne" | "ethgg_spire" | "aurhgg_altar" | "glhgg_nexus" | "froggg_altar" | "abyggg_monolith" | "rmggg_shrine" | "vggg_flame" | "absggg_sanctum" | "prggg_throne" | "etggg_spire" | "aurggg_altar" | "glggg_nexus" | "ffgg_altar" | "frofgg_altar" | "abyfgg_monolith" | "rmfgg_shrine" | "vfgg_flame" | "absfgg_sanctum" | "prfgg_throne" | "etfgg_spire" | "aurfgg_altar" | "glfgg_nexus" | "fdgg_altar" | "frodgg_altar" | "abydgg_monolith" | "rmdgg_shrine" | "vdgg_flame" | "absdgg_sanctum" | "prdgg_throne" | "etdgg_spire" | "aurdgg_altar" | "gldgg_nexus" | "fbgg_altar" | "frobgg_altar" | "abybgg_monolith" | "rmbgg_shrine" | "vbgg_flame" | "absbgg_sanctum" | "prbgg_throne" | "etbgg_spire" | "aurbgg_altar" | "glbgg_nexus" | "fwfg_altar" | "frowfg_altar" | "abywfg_monolith" | "rmwfg_shrine" | "vwfg_flame" | "abswfg_sanctum" | "prwfg_throne" | "etwfg_spire" | "aurwfg_altar" | "glwfg_nexus" | "fvfg_altar" | "frovfg_altar" | "abyvfg_monolith" | "rmvfg_shrine" | "vvfg_flame" | "absvfg_sanctum" | "prvfg_throne" | "etvfg_spire" | "aurvfg_altar" | "glvfg_nexus" | "ftfg_altar" | "frotfg_altar" | "abytfg_monolith" | "rmtfg_shrine" | "vtfg_flame" | "abstfg_sanctum" | "prtfg_throne" | "ettfg_spire" | "aurtfg_altar" | "gltfg_nexus" | "fsfg_altar" | "frosfg_altar" | "abysfg_monolith" | "rmsfg_shrine" | "vsfg_flame" | "abssfg_sanctum" | "prsfg_throne" | "etsfg_spire" | "aursfg_altar" | "glsfg_nexus" | "frfg_altar" | "frorfg_altar" | "abyrfg_monolith" | "rmrfg_shrine" | "vrfg_flame" | "absrfg_sanctum" | "prrfg_throne" | "etrfg_spire" | "aurrfg_altar" | "glrfg_nexus" | "fpfg_altar" | "fropfg_altar" | "abypfg_monolith" | "rmpfg_shrine" | "vpfg_flame" | "abspfg_sanctum" | "prpfg_throne" | "etpfg_spire" | "aurpfg_altar" | "glpfg_nexus" | "fronfg_altar" | "abynfg_monolith" | "rmnfg_shrine" | "vnfg_flame" | "absnfg_sanctum" | "prnfg_throne" | "etnfg_spire" | "aurnfg_altar" | "glnfg_nexus" | "fmfg_altar" | "fromfg_altar" | "abymfg_monolith" | "rmmfg_shrine" | "vmfg_flame" | "absmfg_sanctum" | "prmfg_throne" | "etmfg_spire" | "aurmfg_altar" | "glmfg_nexus" | "flfg_altar" | "frolfg_altar" | "abylfg_monolith" | "rmlfg_shrine" | "vlfg_flame" | "abslfg_sanctum" | "prlfg_throne" | "etlfg_spire" | "aurlfg_altar" | "gllfg_nexus" | "fkfg_altar" | "frokfg_altar" | "abykfg_monolith" | "rmkfg_shrine" | "vkfg_flame" | "abskfg_sanctum" | "prkfg_throne" | "etkfg_spire" | "aurkfg_altar" | "glkfg_nexus" | "fjfg_altar" | "frojfg_altar" | "abyjfg_monolith" | "rmjfg_shrine" | "vjfg_flame" | "absjfg_sanctum" | "prjfg_throne" | "etjfg_spire" | "aurjfg_altar" | "gljfg_nexus" | "fhfg_altar" | "frohfg_altar" | "abyhfg_monolith" | "rmhfg_shrine" | "vhfg_flame" | "abshfg_sanctum" | "prhfg_throne" | "ethfg_spire" | "aurhfg_altar" | "glhfg_nexus" | "fgfg_altar" | "frogfg_altar" | "abygfg_monolith" | "rmgfg_shrine" | "vgfg_flame" | "absgfg_sanctum" | "prgfg_throne" | "etgfg_spire" | "aurgfg_altar" | "glgfg_nexus" | "fffg_altar" | "froffg_altar" | "abyffg_monolith" | "rmffg_shrine" | "vffg_flame" | "absffg_sanctum" | "prffg_throne" | "etffg_spire" | "aurffg_altar" | "glffg_nexus" | "fdfg_altar" | "frodfg_altar" | "abydfg_monolith" | "rmdfg_shrine" | "vdfg_flame" | "absdfg_sanctum" | "prdfg_throne" | "etdfg_spire" | "aurdfg_altar" | "gldfg_nexus" | "fbfg_altar" | "frobfg_altar" | "abybfg_monolith" | "rmbfg_shrine" | "vbfg_flame" | "absbfg_sanctum" | "prbfg_throne" | "etbfg_spire" | "aurbfg_altar" | "glbfg_nexus" | "frothc_altar" | "abythc_monolith" | "rmthc_shrine" | "vthc_flame" | "absthc_sanctum" | "prthc_throne" | "etthc_spire" | "aurthc_altar" | "glthc_nexus" | "fspp_altar" | "frospp_altar" | "abyspp_monolith" | "rmspp_shrine" | "vspp_flame" | "absspp_sanctum" | "prspp_throne" | "etspp_spire" | "aurspp_altar" | "glspp_nexus" | "fmlc_altar" | "fwfc_altar" | "ffds_altar" | "frofds_altar" | "abyfds_monolith" | "rmfds_shrine" | "vfds_flame" | "absfds_sanctum" | "prfds_throne" | "etfds_spire" | "aurfds_altar" | "glfds_nexus" | "fdmf_altar" | "frodmf_altar" | "abydmf_monolith" | "rmdmf_shrine" | "vdmf_flame" | "absdmf_sanctum" | "prdmf_throne" | "etdmf_spire" | "aurdmf_altar" | "gldmf_nexus" | "fcbc_altar" | "frocbc_altar" | "abycbc_monolith" | "rmcbc_shrine" | "vcbc_flame" | "abscbc_sanctum" | "prcbc_throne" | "etcbc_spire" | "aurcbc_altar" | "glcbc_nexus" | "fbsp_altar" | "frobsp_altar" | "abybsp_monolith" | "rmbsp_shrine" | "vbsp_flame" | "absbsp_sanctum" | "prbsp_throne" | "etbsp_spire" | "aurbsp_altar" | "glbsp_nexus" | "famb_altar" | "froamb_altar" | "abyamb_monolith" | "rmamb_shrine" | "vamb_flame" | "absamb_sanctum" | "pramb_throne" | "etamb_spire" | "auramb_altar" | "glamb_nexus" | "fzrp_altar" | "frozrp_altar" | "abyzrp_monolith" | "rmzrp_shrine" | "vzrp_flame" | "abszrp_sanctum" | "przrp_throne" | "etzrp_spire" | "aurzrp_altar" | "glzrp_nexus" | "fytw_altar" | "froytw_altar" | "abyytw_monolith" | "rmytw_shrine" | "vytw_flame" | "absytw_sanctum" | "prytw_throne" | "etytw_spire" | "aurytw_altar" | "glytw_nexus" | "fxlf_altar" | "froxlf_altar" | "abyxlf_monolith" | "rmxlf_shrine" | "vxlf_flame" | "absxlf_sanctum" | "prxlf_throne" | "etxlf_spire" | "aurxlf_altar" | "glxlf_nexus" | "frowfc_altar" | "abywfc_monolith" | "rmwfc_shrine" | "vwfc_flame" | "abswfc_sanctum" | "prwfc_throne" | "etwfc_spire" | "aurwfc_altar" | "glwfc_nexus" | "fvmf_altar" | "frovmf_altar" | "abyvmf_monolith" | "rmvmf_shrine" | "vvmf_flame" | "absvmf_sanctum" | "prvmf_throne" | "etvmf_spire" | "aurvmf_altar" | "glvmf_nexus" | "fumw_altar" | "froumw_altar" | "abyumw_monolith" | "rmumw_shrine" | "vumw_flame" | "absumw_sanctum" | "prumw_throne" | "etumw_spire" | "aurumw_altar" | "glumw_nexus" | "ftpz_altar" | "frotpz_altar" | "abytpz_monolith" | "rmtpz_shrine" | "vtpz_flame" | "abstpz_sanctum" | "prtpz_throne" | "ettpz_spire" | "aurtpz_altar" | "gltpz_nexus" | "fsod_altar" | "frosod_altar" | "abysod_monolith" | "rmsod_shrine" | "vsod_flame" | "abssod_sanctum" | "prsod_throne" | "etsod_spire" | "aursod_altar" | "glsod_nexus" | "frhp_altar" | "frorhp_altar" | "abyrhp_monolith" | "rmrhp_shrine" | "vrhp_flame" | "absrhp_sanctum" | "prrhp_throne" | "etrhp_spire" | "aurrhp_altar" | "glrhp_nexus" | "fqzv_altar" | "froqzv_altar" | "abyqzv_monolith" | "rmqzv_shrine" | "vqzv_flame" | "absqzv_sanctum" | "prqzv_throne" | "etqzv_spire" | "aurqzv_altar" | "glqzv_nexus" | "fopw_altar" | "froopw_altar" | "abyopw_monolith" | "rmopw_shrine" | "vopw_flame" | "absopw_sanctum" | "propw_throne" | "etopw_spire" | "auropw_altar" | "glopw_nexus" | "fnvc_altar" | "fronvc_altar" | "abynvc_monolith" | "rmnvc_shrine" | "vnvc_flame" | "absnvc_sanctum" | "prnvc_throne" | "etnvc_spire" | "aurnvc_altar" | "glnvc_nexus" | "fromlc_altar" | "abymlc_monolith" | "rmmlc_shrine" | "vmlc_flame" | "absmlc_sanctum" | "prmlc_throne" | "etmlc_spire" | "aurmlc_altar" | "glmlc_nexus" | "flzm_altar" | "frolzm_altar" | "abylzm_monolith" | "rmlzm_shrine" | "vlzm_flame" | "abslzm_sanctum" | "prlzm_throne" | "etlzm_spire" | "aurlzm_altar" | "gllzm_nexus" | "fkyp_altar" | "frokyp_altar" | "abykyp_monolith" | "rmkyp_shrine" | "vkyp_flame" | "abskyp_sanctum" | "prkyp_throne" | "etkyp_spire" | "aurkyp_altar" | "glkyp_nexus" | "fjsv_altar" | "frojsv_altar" | "abyjsv_monolith" | "rmjsv_shrine" | "vjsv_flame" | "absjsv_sanctum" | "prjsv_throne" | "etjsv_spire" | "aurjsv_altar" | "gljsv_nexus" | "fivc_altar" | "froivc_altar" | "abyivc_monolith" | "rmivc_shrine" | "vivc_flame" | "absivc_sanctum" | "privc_throne" | "etivc_spire" | "aurivc_altar" | "glivc_nexus" | "fhlf_altar" | "frohlf_altar" | "abyhlf_monolith" | "rmhlf_shrine" | "vhlf_flame" | "abshlf_sanctum" | "prhlf_throne" | "ethlf_spire" | "aurhlf_altar" | "glhlf_nexus" | "fgrk_altar" | "frogrk_altar" | "abygrk_monolith" | "rmgrk_shrine" | "vgrk_flame" | "absgrk_sanctum" | "prgrk_throne" | "etgrk_spire" | "aurgrk_altar" | "glgrk_nexus" | "fflm_altar" | "froflm_altar" | "abyflm_monolith" | "rmflm_shrine" | "vflm_flame" | "absflm_sanctum" | "prflm_throne" | "etflm_spire" | "aurflm_altar" | "glflm_nexus" | "fecp_altar" | "froecp_altar" | "abyecp_monolith" | "rmecp_shrine" | "vecp_flame" | "absecp_sanctum" | "precp_throne" | "etecp_spire" | "aurecp_altar" | "glecp_nexus" | "fdmw_altar" | "frodmw_altar" | "abydmw_monolith" | "rmdmw_shrine" | "vdmw_flame" | "absdmw_sanctum" | "prdmw_throne" | "etdmw_spire" | "aurdmw_altar" | "gldmw_nexus" | "frocrp_altar" | "abycrp_monolith" | "rmcrp_shrine" | "vcrp_flame" | "abscrp_sanctum" | "prcrp_throne" | "etcrp_spire" | "aurcrp_altar" | "glcrp_nexus" | "fbkn_altar" | "frobkn_altar" | "abybkn_monolith" | "rmbkn_shrine" | "vbkn_flame" | "absbkn_sanctum" | "prbkn_throne" | "etbkn_spire" | "aurbkn_altar" | "glbkn_nexus" | "farc_altar" | "froarc_altar" | "abyarc_monolith" | "rmarc_shrine" | "varc_flame" | "absarc_sanctum" | "prarc_throne" | "etarc_spire" | "aurarc_altar" | "glarc_nexus" | "fzfw_altar" | "frozfw_altar" | "abyzfw_monolith" | "rmzfw_shrine" | "vzfw_flame" | "abszfw_sanctum" | "przfw_throne" | "etzfw_spire" | "aurzfw_altar" | "glzfw_nexus" | "fyrf_altar" | "froyrf_altar" | "abyyrf_monolith" | "rmyrf_shrine" | "vyrf_flame" | "absyrf_sanctum" | "pryrf_throne" | "etyrf_spire" | "auryrf_altar" | "glyrf_nexus" | "fxnm_altar" | "froxnm_altar" | "abyxnm_monolith" | "rmxnm_shrine" | "vxnm_flame" | "absxnm_sanctum" | "prxnm_throne" | "etxnm_spire" | "aurxnm_altar" | "glxnm_nexus" | "fwhs_altar" | "frowhs_altar" | "abywhs_monolith" | "rmwhs_shrine" | "vwhs_flame" | "abswhs_sanctum" | "prwhs_throne" | "etwhs_spire" | "aurwhs_altar" | "glwhs_nexus" | "fvlp_altar" | "frovlp_altar" | "abyvlp_monolith" | "rmvlp_shrine" | "vvlp_flame" | "absvlp_sanctum" | "prvlp_throne" | "etvlp_spire" | "aurvlp_altar" | "glvlp_nexus" | "fumf_altar" | "froumf_altar" | "abyumf_monolith" | "rmumf_shrine" | "vumf_flame" | "absumf_sanctum" | "prumf_throne" | "etumf_spire" | "aurumf_altar" | "glumf_nexus" | "ftnw_altar" | "frotnw_altar" | "abytnw_monolith" | "rmtnw_shrine" | "vtnw_flame" | "abstnw_sanctum" | "prtnw_throne" | "ettnw_spire" | "aurtnw_altar" | "gltnw_nexus" | "froshl_altar" | "abyshl_monolith" | "rmshl_shrine" | "vshl_flame" | "absshl_sanctum" | "prshl_throne" | "etshl_spire" | "aurshl_altar" | "glshl_nexus" | "frsp_altar" | "frorsp_altar" | "abyrsp_monolith" | "rmrsp_shrine" | "vrsp_flame" | "absrsp_sanctum" | "prrsp_throne" | "etrsp_spire" | "aurrsp_altar" | "glrsp_nexus" | "fqlw_altar" | "froqlw_altar" | "abyqlw_monolith" | "rmqlw_shrine" | "vqlw_flame" | "absqlw_sanctum" | "prqlw_throne" | "etqlw_spire" | "aurqlw_altar" | "glqlw_nexus" | "fptf_altar" | "froptf_altar" | "abyptf_monolith" | "rmptf_shrine" | "vptf_flame" | "absptf_sanctum" | "prptf_throne" | "etptf_spire" | "aurptf_altar" | "glptf_nexus" | "forw_altar" | "froorw_altar" | "abyorw_monolith" | "rmorw_shrine" | "vorw_flame" | "absorw_sanctum" | "prorw_throne" | "etorw_spire" | "aurorw_altar" | "glorw_nexus" | "fngw_altar" | "frongw_altar" | "abyngw_monolith" | "rmngw_shrine" | "vngw_flame" | "absngw_sanctum" | "prngw_throne" | "etngw_spire" | "aurngw_altar" | "glngw_nexus" | "flhc_altar" | "frolhc_altar" | "abylhc_monolith" | "rmlhc_shrine" | "vlhc_flame" | "abslhc_sanctum" | "prlhc_throne" | "etlhc_spire" | "aurlhc_altar" | "gllhc_nexus" | "fkpf_altar" | "frokpf_altar" | "abykpf_monolith" | "rmkpf_shrine" | "vkpf_flame" | "abskpf_sanctum" | "prkpf_throne" | "etkpf_spire" | "aurkpf_altar" | "glkpf_nexus" | "fjpn_altar" | "frojpn_altar" | "abyjpn_monolith" | "rmjpn_shrine" | "vjpn_flame" | "absjpn_sanctum" | "prjpn_throne" | "etjpn_spire" | "aurjpn_altar" | "gljpn_nexus" | "froicw_altar" | "abyicw_monolith" | "rmicw_shrine" | "vicw_flame" | "absicw_sanctum" | "pricw_throne" | "eticw_spire" | "auricw_altar" | "glicw_nexus" | "fhtm_altar" | "frohtm_altar" | "abyhtm_monolith" | "rmhtm_shrine" | "vhtm_flame" | "abshtm_sanctum" | "prhtm_throne" | "ethtm_spire" | "aurhtm_altar" | "glhtm_nexus" | "ffnv_altar" | "frofnv_altar" | "abyfnv_monolith" | "rmfnv_shrine" | "vfnv_flame" | "absfnv_sanctum" | "prfnv_throne" | "etfnv_spire" | "aurfnv_altar" | "glfnv_nexus" | "fedc_altar" | "froedc_altar" | "abyedc_monolith" | "rmedc_shrine" | "vedc_flame" | "absedc_sanctum" | "predc_throne" | "etedc_spire" | "auredc_altar" | "gledc_nexus" | "fdrw_altar" | "frodrw_altar" | "abydrw_monolith" | "rmdrw_shrine" | "vdrw_flame" | "absdrw_sanctum" | "prdrw_throne" | "etdrw_spire" | "aurdrw_altar" | "gldrw_nexus" | "fbkf_altar" | "frobkf_altar" | "abybkf_monolith" | "rmbkf_shrine" | "vbkf_flame" | "absbkf_sanctum" | "prbkf_throne" | "etbkf_spire" | "aurbkf_altar" | "glbkf_nexus" | "fasw_altar" | "froasw_altar" | "abyasw_monolith" | "rmasw_shrine" | "vasw_flame" | "absasw_sanctum" | "prasw_throne" | "etasw_spire" | "aurasw_altar" | "glasw_nexus" | "fzpm_altar" | "frozpm_altar" | "abyzpm_monolith" | "rmzpm_shrine" | "vzpm_flame" | "abszpm_sanctum" | "przpm_throne" | "etzpm_spire" | "aurzpm_altar" | "glzpm_nexus" | "froydc_altar" | "abyydc_monolith" | "rmydc_shrine" | "vydc_flame" | "absydc_sanctum" | "prydc_throne" | "etydc_spire" | "aurydc_altar" | "glydc_nexus" | "fxyp_altar" | "froxyp_altar" | "abyxyp_monolith" | "rmxyp_shrine" | "vxyp_flame" | "absxyp_sanctum" | "prxyp_throne" | "etxyp_spire" | "aurxyp_altar" | "glxyp_nexus" | "fwsf_altar" | "frowsf_altar" | "abywsf_monolith" | "rmwsf_shrine" | "vwsf_flame" | "abswsf_sanctum" | "prwsf_throne" | "etwsf_spire" | "aurwsf_altar" | "glwsf_nexus" | "fvgw_altar" | "frovgw_altar" | "abyvgw_monolith" | "rmvgw_shrine" | "vvgw_flame" | "absvgw_sanctum" | "prvgw_throne" | "etvgw_spire" | "aurvgw_altar" | "glvgw_nexus" | "fuvv_altar" | "frouvv_altar" | "abyuvv_monolith" | "rmuvv_shrine" | "vuvv_flame" | "absuvv_sanctum" | "pruvv_throne" | "etuvv_spire" | "auruvv_altar" | "gluvv_nexus" | "fthp_altar" | "frothp_altar" | "abythp_monolith" | "rmthp_shrine" | "vthp_flame" | "absthp_sanctum" | "prthp_throne" | "etthp_spire" | "aurthp_altar" | "glthp_nexus" | "fslm_altar" | "froslm_altar" | "abyslm_monolith" | "rmslm_shrine" | "vslm_flame" | "absslm_sanctum" | "prslm_throne" | "etslm_spire" | "aurslm_altar" | "glslm_nexus" | "frvc_altar" | "frorvc_altar" | "abyrvc_monolith" | "rmrvc_shrine" | "vrvc_flame" | "absrvc_sanctum" | "prrvc_throne" | "etrvc_spire" | "aurrvc_altar" | "glrvc_nexus" | "fqlf_altar" | "froqlf_altar" | "abyqlf_monolith" | "rmqlf_shrine" | "vqlf_flame" | "absqlf_sanctum" | "prqlf_throne" | "etqlf_spire" | "aurqlf_altar" | "glqlf_nexus" | "fpyw_altar" | "fropyw_altar" | "abypyw_monolith" | "rmpyw_shrine" | "vpyw_flame" | "abspyw_sanctum" | "prpyw_throne" | "etpyw_spire" | "aurpyw_altar" | "glpyw_nexus" | "froobp_altar" | "abyobp_monolith" | "rmobp_shrine" | "vobp_flame" | "absobp_sanctum" | "probp_throne" | "etobp_spire" | "aurobp_altar" | "globp_nexus" | "fnbf_altar" | "fronbf_altar" | "abynbf_monolith" | "rmnbf_shrine" | "vnbf_flame" | "absnbf_sanctum" | "prnbf_throne" | "etnbf_spire" | "aurnbf_altar" | "glnbf_nexus" | "fmtw_altar" | "fromtw_altar" | "abymtw_monolith" | "rmmtw_shrine" | "vmtw_flame" | "absmtw_sanctum" | "prmtw_throne" | "etmtw_spire" | "aurmtw_altar" | "glmtw_nexus" | "flnp_altar" | "frolnp_altar" | "abylnp_monolith" | "rmlnp_shrine" | "vlnp_flame" | "abslnp_sanctum" | "prlnp_throne" | "etlnp_spire" | "aurlnp_altar" | "gllnp_nexus" | "fksw_altar" | "froksw_altar" | "abyksw_monolith" | "rmksw_shrine" | "vksw_flame" | "absksw_sanctum" | "prksw_throne" | "etksw_spire" | "aurksw_altar" | "glksw_nexus" | "fjsc_altar" | "frojsc_altar" | "abyjsc_monolith" | "rmjsc_shrine" | "vjsc_flame" | "absjsc_sanctum" | "prjsc_throne" | "etjsc_spire" | "aurjsc_altar" | "gljsc_nexus" | "firm_altar" | "froirm_altar" | "abyirm_monolith" | "rmirm_shrine" | "virm_flame" | "absirm_sanctum" | "prirm_throne" | "etirm_spire" | "aurirm_altar" | "glirm_nexus" | "fhcf_altar" | "frohcf_altar" | "abyhcf_monolith" | "rmhcf_shrine" | "vhcf_flame" | "abshcf_sanctum" | "prhcf_throne" | "ethcf_spire" | "aurhcf_altar" | "glhcf_nexus" | "fgnp_altar" | "frognp_altar" | "abygnp_monolith" | "rmgnp_shrine" | "vgnp_flame" | "absgnp_sanctum" | "prgnp_throne" | "etgnp_spire" | "aurgnp_altar" | "glgnp_nexus" | "fflw_altar" | "froflw_altar" | "abyflw_monolith" | "rmflw_shrine" | "vflw_flame" | "absflw_sanctum" | "prflw_throne" | "etflw_spire" | "aurflw_altar" | "glflw_nexus" | "froerg_altar" | "abyerg_monolith" | "rmerg_shrine" | "verg_flame" | "abserg_sanctum" | "prerg_throne" | "eterg_spire" | "aurerg_altar" | "glerg_nexus" | "fdwc_altar" | "frodwc_altar" | "abydwc_monolith" | "rmdwc_shrine" | "vdwc_flame" | "absdwc_sanctum" | "prdwc_throne" | "etdwc_spire" | "aurdwc_altar" | "gldwc_nexus" | "fcbm_altar" | "frocbm_altar" | "abycbm_monolith" | "rmcbm_shrine" | "vcbm_flame" | "abscbm_sanctum" | "prcbm_throne" | "etcbm_spire" | "aurcbm_altar" | "glcbm_nexus" | "fbrp_altar" | "frobrp_altar" | "abybrp_monolith" | "rmbrp_shrine" | "vbrp_flame" | "absbrp_sanctum" | "prbrp_throne" | "etbrp_spire" | "aurbrp_altar" | "glbrp_nexus" | "faml_altar" | "froaml_altar" | "abyaml_monolith" | "rmaml_shrine" | "vaml_flame" | "absaml_sanctum" | "praml_throne" | "etaml_spire" | "auraml_altar" | "glaml_nexus" | "frozwd_altar" | "abyzwd_monolith" | "rmzwd_shrine" | "vzwd_flame" | "abszwd_sanctum" | "przwd_throne" | "etzwd_spire" | "aurzwd_altar" | "glzwd_nexus" | "fyrg_altar" | "froyrg_altar" | "abyyrg_monolith" | "rmyrg_shrine" | "vyrg_flame" | "absyrg_sanctum" | "pryrg_throne" | "etyrg_spire" | "auryrg_altar" | "glyrg_nexus" | "fxpk_altar" | "froxpk_altar" | "abyxpk_monolith" | "rmxpk_shrine" | "vxpk_flame" | "absxpk_sanctum" | "prxpk_throne" | "etxpk_spire" | "aurxpk_altar" | "glxpk_nexus" | "fwlf_altar" | "frowlf_altar" | "abywlf_monolith" | "rmwlf_shrine" | "vwlf_flame" | "abswlf_sanctum" | "prwlf_throne" | "etwlf_spire" | "aurwlf_altar" | "glwlf_nexus" | "fvdw_altar" | "frovdw_altar" | "abyvdw_monolith" | "rmvdw_shrine" | "vvdw_flame" | "absvdw_sanctum" | "prvdw_throne" | "etvdw_spire" | "aurvdw_altar" | "glvdw_nexus" | "fupk_altar" | "froupk_altar" | "abyupk_monolith" | "rmupk_shrine" | "vupk_flame" | "absupk_sanctum" | "prupk_throne" | "etupk_spire" | "aurupk_altar" | "glupk_nexus" | "ftpc_altar" | "frotpc_altar" | "abytpc_monolith" | "rmtpc_shrine" | "vtpc_flame" | "abstpc_sanctum" | "prtpc_throne" | "ettpc_spire" | "aurtpc_altar" | "gltpc_nexus" | "fspm_altar" | "frospm_altar" | "abyspm_monolith" | "rmspm_shrine" | "vspm_flame" | "absspm_sanctum" | "prspm_throne" | "etspm_spire" | "aurspm_altar" | "glspm_nexus" | "frbf_altar" | "fbsw_altar" | "flpd_altar" | "fvsv_altar" | "ffch_altar" | "fprg_altar" | "fxlc_altar" | "froxlc_altar" | "abyxlc_monolith" | "rmxlc_shrine" | "vxlc_flame" | "absxlc_sanctum" | "prxlc_throne" | "etxlc_spire" | "aurxlc_altar" | "glxlc_nexus" | "fwlm_altar" | "frowlm_altar" | "abywlm_monolith" | "rmwlm_shrine" | "vwlm_flame" | "abswlm_sanctum" | "prwlm_throne" | "etwlm_spire" | "aurwlm_altar" | "glwlm_nexus" | "fvsw_altar" | "frovsw_altar" | "abyvsw_monolith" | "rmvsw_shrine" | "vvsw_flame" | "absvsw_sanctum" | "prvsw_throne" | "etvsw_spire" | "aurvsw_altar" | "glvsw_nexus" | "fuvr_altar" | "frouvr_altar" | "abyuvr_monolith" | "rmuvr_shrine" | "vuvr_flame" | "absuvr_sanctum" | "pruvr_throne" | "etuvr_spire" | "auruvr_altar" | "gluvr_nexus" | "ftnz_altar" | "frotnz_altar" | "abytnz_monolith" | "rmtnz_shrine" | "vtnz_flame" | "abstnz_sanctum" | "prtnz_throne" | "ettnz_spire" | "aurtnz_altar" | "gltnz_nexus" | "fscp_altar" | "froscp_altar" | "abyscp_monolith" | "rmscp_shrine" | "vscp_flame" | "absscp_sanctum" | "prscp_throne" | "etscp_spire" | "aurscp_altar" | "glscp_nexus" | "frhn_altar" | "frorhn_altar" | "abyrhn_monolith" | "rmrhn_shrine" | "vrhn_flame" | "absrhn_sanctum" | "prrhn_throne" | "etrhn_spire" | "aurrhn_altar" | "glrhn_nexus" | "fqtf_altar" | "froqtf_altar" | "abyqtf_monolith" | "rmqtf_shrine" | "vqtf_flame" | "absqtf_sanctum" | "prqtf_throne" | "etqtf_spire" | "aurqtf_altar" | "glqtf_nexus" | "froprg_altar" | "abyprg_monolith" | "rmprg_shrine" | "vprg_flame" | "absprg_sanctum" | "prprg_throne" | "etprg_spire" | "aurprg_altar" | "glprg_nexus" | "fork_altar" | "froork_altar" | "abyork_monolith" | "rmork_shrine" | "vork_flame" | "absork_sanctum" | "prork_throne" | "etork_spire" | "aurork_altar" | "glork_nexus" | "fnpr_altar" | "fronpr_altar" | "abynpr_monolith" | "rmnpr_shrine" | "vnpr_flame" | "absnpr_sanctum" | "prnpr_throne" | "etnpr_spire" | "aurnpr_altar" | "glnpr_nexus" | "fmrg_altar" | "fromrg_altar" | "abymrg_monolith" | "rmmrg_shrine" | "vmrg_flame" | "absmrg_sanctum" | "prmrg_throne" | "etmrg_spire" | "aurmrg_altar" | "glmrg_nexus" | "flbr_altar" | "frolbr_altar" | "abylbr_monolith" | "rmlbr_shrine" | "vlbr_flame" | "abslbr_sanctum" | "prlbr_throne" | "etlbr_spire" | "aurlbr_altar" | "gllbr_nexus" | "fkzk_altar" | "frokzk_altar" | "abykzk_monolith" | "rmkzk_shrine" | "vkzk_flame" | "abskzk_sanctum" | "prkzk_throne" | "etkzk_spire" | "aurkzk_altar" | "glkzk_nexus" | "fjdf_altar" | "frojdf_altar" | "abyjdf_monolith" | "rmjdf_shrine" | "vjdf_flame" | "absjdf_sanctum" | "prjdf_throne" | "etjdf_spire" | "aurjdf_altar" | "gljdf_nexus" | "filk_altar" | "froilk_altar" | "abyilk_monolith" | "rmilk_shrine" | "vilk_flame" | "absilk_sanctum" | "prilk_throne" | "etilk_spire" | "aurilk_altar" | "glilk_nexus" | "frohld_altar" | "abyhld_monolith" | "rmhld_shrine" | "vhld_flame" | "abshld_sanctum" | "prhld_throne" | "ethld_spire" | "aurhld_altar" | "glhld_nexus" | "frofch_altar" | "abyfch_monolith" | "rmfch_shrine" | "vfch_flame" | "absfch_sanctum" | "prfch_throne" | "etfch_spire" | "aurfch_altar" | "glfch_nexus" | "fecf_altar" | "froecf_altar" | "abyecf_monolith" | "rmecf_shrine" | "vecf_flame" | "absecf_sanctum" | "precf_throne" | "etecf_spire" | "aurecf_altar" | "glecf_nexus" | "fdnb_altar" | "frodnb_altar" | "abydnb_monolith" | "rmdnb_shrine" | "vdnb_flame" | "absdnb_sanctum" | "prdnb_throne" | "etdnb_spire" | "aurdnb_altar" | "gldnb_nexus" | "fcst_altar" | "frocst_altar" | "abycst_monolith" | "rmcst_shrine" | "vcst_flame" | "abscst_sanctum" | "prcst_throne" | "etcst_spire" | "aurcst_altar" | "glcst_nexus" | "fbrk_altar" | "frobrk_altar" | "abybrk_monolith" | "rmbrk_shrine" | "vbrk_flame" | "absbrk_sanctum" | "prbrk_throne" | "etbrk_spire" | "aurbrk_altar" | "glbrk_nexus" | "fact_altar" | "froact_altar" | "abyact_monolith" | "rmact_shrine" | "vact_flame" | "absact_sanctum" | "pract_throne" | "etact_spire" | "auract_altar" | "glact_nexus" | "fzsk_altar" | "frozsk_altar" | "abyzsk_monolith" | "rmzsk_shrine" | "vzsk_flame" | "abszsk_sanctum" | "przsk_throne" | "etzsk_spire" | "aurzsk_altar" | "glzsk_nexus" | "fytv_altar" | "froytv_altar" | "abyytv_monolith" | "rmytv_shrine" | "vytv_flame" | "absytv_sanctum" | "prytv_throne" | "etytv_spire" | "aurytv_altar" | "glytv_nexus" | "fxnf_altar" | "froxnf_altar" | "abyxnf_monolith" | "rmxnf_shrine" | "vxnf_flame" | "absxnf_sanctum" | "prxnf_throne" | "etxnf_spire" | "aurxnf_altar" | "glxnf_nexus" | "fwls_altar" | "frowls_altar" | "abywls_monolith" | "rmwls_shrine" | "vwls_flame" | "abswls_sanctum" | "prwls_throne" | "etwls_spire" | "aurwls_altar" | "glwls_nexus" | "frovsv_altar" | "abyvsv_monolith" | "rmvsv_shrine" | "vvsv_flame" | "absvsv_sanctum" | "prvsv_throne" | "etvsv_spire" | "aurvsv_altar" | "glvsv_nexus" | "fufn_altar" | "froufn_altar" | "abyufn_monolith" | "rmufn_shrine" | "vufn_flame" | "absufn_sanctum" | "prufn_throne" | "etufn_spire" | "aurufn_altar" | "glufn_nexus" | "ftrm_altar" | "frotrm_altar" | "abytrm_monolith" | "rmtrm_shrine" | "vtrm_flame" | "abstrm_sanctum" | "prtrm_throne" | "ettrm_spire" | "aurtrm_altar" | "gltrm_nexus" | "fspf_altar" | "frospf_altar" | "abyspf_monolith" | "rmspf_shrine" | "vspf_flame" | "absspf_sanctum" | "prspf_throne" | "etspf_spire" | "aurspf_altar" | "glspf_nexus" | "frtc_altar" | "frortc_altar" | "abyrtc_monolith" | "rmrtc_shrine" | "vrtc_flame" | "absrtc_sanctum" | "prrtc_throne" | "etrtc_spire" | "aurrtc_altar" | "glrtc_nexus" | "fpgf_altar" | "fropgf_altar" | "abypgf_monolith" | "rmpgf_shrine" | "vpgf_flame" | "abspgf_sanctum" | "prpgf_throne" | "etpgf_spire" | "aurpgf_altar" | "glpgf_nexus" | "fonx_altar" | "froonx_altar" | "abyonx_monolith" | "rmonx_shrine" | "vonx_flame" | "absonx_sanctum" | "pronx_throne" | "etonx_spire" | "auronx_altar" | "glonx_nexus" | "fofn_altar" | "froofn_altar" | "abyofn_monolith" | "rmofn_shrine" | "vofn_flame" | "absofn_sanctum" | "profn_throne" | "etofn_spire" | "aurofn_altar" | "glofn_nexus" | "fntp_altar" | "frontp_altar" | "abyntp_monolith" | "rmntp_shrine" | "vntp_flame" | "absntp_sanctum" | "prntp_throne" | "etntp_spire" | "aurntp_altar" | "glntp_nexus" | "fmzf_altar" | "fromzf_altar" | "abymzf_monolith" | "rmmzf_shrine" | "vmzf_flame" | "absmzf_sanctum" | "prmzf_throne" | "etmzf_spire" | "aurmzf_altar" | "glmzf_nexus" | "frolpd_altar" | "abylpd_monolith" | "rmlpd_shrine" | "vlpd_flame" | "abslpd_sanctum" | "prlpd_throne" | "etlpd_spire" | "aurlpd_altar" | "gllpd_nexus" | "fkrm_altar" | "frokrm_altar" | "abykrm_monolith" | "rmkrm_shrine" | "vkrm_flame" | "abskrm_sanctum" | "prkrm_throne" | "etkrm_spire" | "aurkrm_altar" | "glkrm_nexus" | "fjdv_altar" | "frojdv_altar" | "abyjdv_monolith" | "rmjdv_shrine" | "vjdv_flame" | "absjdv_sanctum" | "prjdv_throne" | "etjdv_spire" | "aurjdv_altar" | "gljdv_nexus" | "fiof_altar" | "froiof_altar" | "abyiof_monolith" | "rmiof_shrine" | "viof_flame" | "absiof_sanctum" | "priof_throne" | "etiof_spire" | "auriof_altar" | "gliof_nexus" | "fhkn_altar" | "frohkn_altar" | "abyhkn_monolith" | "rmhkn_shrine" | "vhkn_flame" | "abshkn_sanctum" | "prhkn_throne" | "ethkn_spire" | "aurhkn_altar" | "glhkn_nexus" | "fgln_altar" | "frogln_altar" | "abygln_monolith" | "rmgln_shrine" | "vgln_flame" | "absgln_sanctum" | "prgln_throne" | "etgln_spire" | "aurgln_altar" | "glgln_nexus" | "fflt_altar" | "froflt_altar" | "abyflt_monolith" | "rmflt_shrine" | "vflt_flame" | "absflt_sanctum" | "prflt_throne" | "etflt_spire" | "aurflt_altar" | "glflt_nexus" | "feum_altar" | "froeum_altar" | "abyeum_monolith" | "rmeum_shrine" | "veum_flame" | "abseum_sanctum" | "preum_throne" | "eteum_spire" | "aureum_altar" | "gleum_nexus" | "fdsp_altar" | "frodsp_altar" | "abydsp_monolith" | "rmdsp_shrine" | "vdsp_flame" | "absdsp_sanctum" | "prdsp_throne" | "etdsp_spire" | "aurdsp_altar" | "gldsp_nexus" | "fcrf_altar" | "frocrf_altar" | "abycrf_monolith" | "rmcrf_shrine" | "vcrf_flame" | "abscrf_sanctum" | "prcrf_throne" | "etcrf_spire" | "aurcrf_altar" | "glcrf_nexus" | "frobsw_altar" | "abybsw_monolith" | "rmbsw_shrine" | "vbsw_flame" | "absbsw_sanctum" | "prbsw_throne" | "etbsw_spire" | "aurbsw_altar" | "glbsw_nexus" | "fadm_altar" | "froadm_altar" | "abyadm_monolith" | "rmadm_shrine" | "vadm_flame" | "absadm_sanctum" | "pradm_throne" | "etadm_spire" | "auradm_altar" | "gladm_nexus" | "fzlk_altar" | "frozlk_altar" | "abyzlk_monolith" | "rmzlk_shrine" | "vzlk_flame" | "abszlk_sanctum" | "przlk_throne" | "etzlk_spire" | "aurzlk_altar" | "glzlk_nexus" | "fyrp_altar" | "froyrp_altar" | "abyyrp_monolith" | "rmyrp_shrine" | "vyrp_flame" | "absyrp_sanctum" | "pryrp_throne" | "etyrp_spire" | "auryrp_altar" | "glyrp_nexus" | "fxnt_altar" | "froxnt_altar" | "abyxnt_monolith" | "rmxnt_shrine" | "vxnt_flame" | "absxnt_sanctum" | "prxnt_throne" | "etxnt_spire" | "aurxnt_altar" | "glxnt_nexus" | "fvnc_altar" | "frovnc_altar" | "abyvnc_monolith" | "rmvnc_shrine" | "vvnc_flame" | "absvnc_sanctum" | "prvnc_throne" | "etvnc_spire" | "aurvnc_altar" | "glvnc_nexus" | "fulf_altar" | "froulf_altar" | "abyulf_monolith" | "rmulf_shrine" | "vulf_flame" | "absulf_sanctum" | "prulf_throne" | "etulf_spire" | "aurulf_altar" | "glulf_nexus" | "ftlp_altar" | "frotlp_altar" | "abytlp_monolith" | "rmtlp_shrine" | "vtlp_flame" | "abstlp_sanctum" | "prtlp_throne" | "ettlp_spire" | "aurtlp_altar" | "gltlp_nexus" | "frospw_altar" | "abyspw_monolith" | "rmspw_shrine" | "vspw_flame" | "absspw_sanctum" | "prspw_throne" | "etspw_spire" | "aurspw_altar" | "glspw_nexus" | "frorbf_altar" | "abyrbf_monolith" | "rmrbf_shrine" | "vrbf_flame" | "absrbf_sanctum" | "prrbf_throne" | "etrbf_spire" | "aurrbf_altar" | "glrbf_nexus" | "fqpk_altar" | "froqpk_altar" | "abyqpk_monolith" | "rmqpk_shrine" | "vqpk_flame" | "absqpk_sanctum" | "prqpk_throne" | "etqpk_spire" | "aurqpk_altar" | "glqpk_nexus" | "fropfm_altar" | "abypfm_monolith" | "rmpfm_shrine" | "vpfm_flame" | "abspfm_sanctum" | "prpfm_throne" | "etpfm_spire" | "aurpfm_altar" | "glpfm_nexus" | "fopg_altar" | "froopg_altar" | "abyopg_monolith" | "rmopg_shrine" | "vopg_flame" | "absopg_sanctum" | "propg_throne" | "etopg_spire" | "auropg_altar" | "glopg_nexus" | "fntw_altar" | "frontw_altar" | "abyntw_monolith" | "rmntw_shrine" | "vntw_flame" | "absntw_sanctum" | "prntw_throne" | "etntw_spire" | "aurntw_altar" | "glntw_nexus" | "fmrw_altar" | "fromrw_altar" | "abymrw_monolith" | "rmmrw_shrine" | "vmrw_flame" | "absmrw_sanctum" | "prmrw_throne" | "etmrw_spire" | "aurmrw_altar" | "glmrw_nexus" | "flcg_altar" | "frolcg_altar" | "abylcg_monolith" | "rmlcg_shrine" | "vlcg_flame" | "abslcg_sanctum" | "prlcg_throne" | "etlcg_spire" | "aurlcg_altar" | "gllcg_nexus" | "fkgm_altar" | "frokgm_altar" | "abykgm_monolith" | "rmkgm_shrine" | "vkgm_flame" | "abskgm_sanctum" | "prkgm_throne" | "etkgm_spire" | "aurkgm_altar" | "glkgm_nexus" | "fjpf_altar" | "frojpf_altar" | "abyjpf_monolith" | "rmjpf_shrine" | "vjpf_flame" | "absjpf_sanctum" | "prjpf_throne" | "etjpf_spire" | "aurjpf_altar" | "gljpf_nexus" | "figl_altar" | "froigl_altar" | "abyigl_monolith" | "rmigl_shrine" | "vigl_flame" | "absigl_sanctum" | "prigl_throne" | "etigl_spire" | "aurigl_altar" | "gligl_nexus" | "fhzw_altar" | "frohzw_altar" | "abyhzw_monolith" | "rmhzw_shrine" | "vhzw_flame" | "abshzw_sanctum" | "prhzw_throne" | "ethzw_spire" | "aurhzw_altar" | "glhzw_nexus" | "fgpk_altar" | "frogpk_altar" | "abygpk_monolith" | "rmgpk_shrine" | "vgpk_flame" | "absgpk_sanctum" | "prgpk_throne" | "etgpk_spire" | "aurgpk_altar" | "glgpk_nexus" | "frostw_altar" | "abystw_monolith" | "rmstw_shrine" | "vstw_flame" | "absstw_sanctum" | "prstw_throne" | "etstw_spire" | "aurstw_altar" | "glstw_nexus" | "fzph_altar" | "frozph_altar" | "abyzph_monolith" | "rmzph_shrine" | "vzph_flame" | "abszph_sanctum" | "przph_throne" | "etzph_spire" | "aurzph_altar" | "glzph_nexus" | "fyrn_altar" | "froyrn_altar" | "abyyrn_monolith" | "rmyrn_shrine" | "vyrn_flame" | "absyrn_sanctum" | "pryrn_throne" | "etyrn_spire" | "auryrn_altar" | "glyrn_nexus" | "fxnl_altar" | "froxnl_altar" | "abyxnl_monolith" | "rmxnl_shrine" | "vxnl_flame" | "absxnl_sanctum" | "prxnl_throne" | "etxnl_spire" | "aurxnl_altar" | "glxnl_nexus" | "fwld_altar" | "frowld_altar" | "abywld_monolith" | "rmwld_shrine" | "vwld_flame" | "abswld_sanctum" | "prwld_throne" | "etwld_spire" | "aurwld_altar" | "glwld_nexus" | "fvlt_altar" | "frovlt_altar" | "abyvlt_monolith" | "rmvlt_shrine" | "vvlt_flame" | "absvlt_sanctum" | "prvlt_throne" | "etvlt_spire" | "aurvlt_altar" | "glvlt_nexus" | "fuvn_altar" | "frouvn_altar" | "abyuvn_monolith" | "rmuvn_shrine" | "vuvn_flame" | "absuvn_sanctum" | "pruvn_throne" | "etuvn_spire" | "auruvn_altar" | "gluvn_nexus" | "ftbr_altar" | "frotbr_altar" | "abytbr_monolith" | "rmtbr_shrine" | "vtbr_flame" | "abstbr_sanctum" | "prtbr_throne" | "ettbr_spire" | "aurtbr_altar" | "gltbr_nexus" | "fspr_altar" | "frospr_altar" | "abyspr_monolith" | "rmspr_shrine" | "vspr_flame" | "absspr_sanctum" | "prspr_throne" | "etspr_spire" | "aurspr_altar" | "glspr_nexus" | "frst_altar" | "frorst_altar" | "abyrst_monolith" | "rmrst_shrine" | "vrst_flame" | "absrst_sanctum" | "prrst_throne" | "etrst_spire" | "aurrst_altar" | "glrst_nexus" | "froqmr_altar" | "abyqmr_monolith" | "rmqmr_shrine" | "vqmr_flame" | "absqmr_sanctum" | "prqmr_throne" | "etqmr_spire" | "aurqmr_altar" | "glqmr_nexus" | "fprl_altar" | "froprl_altar" | "abyprl_monolith" | "rmprl_shrine" | "vprl_flame" | "absprl_sanctum" | "prprl_throne" | "etprl_spire" | "aurprl_altar" | "glprl_nexus" | "fnrc_altar" | "fronrc_altar" | "abynrc_monolith" | "rmnrc_shrine" | "vnrc_flame" | "absnrc_sanctum" | "prnrc_throne" | "etnrc_spire" | "aurnrc_altar" | "glnrc_nexus" | "fmnt_altar" | "fromnt_altar" | "abymnt_monolith" | "rmmnt_shrine" | "vmnt_flame" | "absmnt_sanctum" | "prmnt_throne" | "etmnt_spire" | "aurmnt_altar" | "glmnt_nexus" | "flrc_altar" | "frolrc_altar" | "abylrc_monolith" | "rmlrc_shrine" | "vlrc_flame" | "abslrc_sanctum" | "prlrc_throne" | "etlrc_spire" | "aurlrc_altar" | "gllrc_nexus" | "fklm_altar" | "froklm_altar" | "abyklm_monolith" | "rmklm_shrine" | "vklm_flame" | "absklm_sanctum" | "prklm_throne" | "etklm_spire" | "aurklm_altar" | "glklm_nexus" | "fjwl_altar" | "frojwl_altar" | "abyjwl_monolith" | "rmjwl_shrine" | "vjwl_flame" | "absjwl_sanctum" | "prjwl_throne" | "etjwl_spire" | "aurjwl_altar" | "gljwl_nexus" | "fivw_altar" | "froivw_altar" | "abyivw_monolith" | "rmivw_shrine" | "vivw_flame" | "absivw_sanctum" | "privw_throne" | "etivw_spire" | "aurivw_altar" | "glivw_nexus" | "fhrn_altar" | "frohrn_altar" | "abyhrn_monolith" | "rmhrn_shrine" | "vhrn_flame" | "abshrn_sanctum" | "prhrn_throne" | "ethrn_spire" | "aurhrn_altar" | "glhrn_nexus" | "fgld_altar" | "frogld_altar" | "abygld_monolith" | "rmgld_shrine" | "vgld_flame" | "absgld_sanctum" | "prgld_throne" | "etgld_spire" | "aurgld_altar" | "glgld_nexus" | "frofld_altar" | "abyfld_monolith" | "rmfld_shrine" | "vfld_flame" | "absfld_sanctum" | "prfld_throne" | "etfld_spire" | "aurfld_altar" | "glfld_nexus" | "fewd_altar" | "froewd_altar" | "abyewd_monolith" | "rmewd_shrine" | "vewd_flame" | "absewd_sanctum" | "prewd_throne" | "etewd_spire" | "aurewd_altar" | "glewd_nexus" | "fdhl_altar" | "frodhl_altar" | "abydhl_monolith" | "rmdhl_shrine" | "vdhl_flame" | "absdhl_sanctum" | "prdhl_throne" | "etdhl_spire" | "aurdhl_altar" | "gldhl_nexus" | "fcfd_altar" | "frocfd_altar" | "abycfd_monolith" | "rmcfd_shrine" | "vcfd_flame" | "abscfd_sanctum" | "prcfd_throne" | "etcfd_spire" | "aurcfd_altar" | "glcfd_nexus" | "fbmp_altar" | "frobmp_altar" | "abybmp_monolith" | "rmbmp_shrine" | "vbmp_flame" | "absbmp_sanctum" | "prbmp_throne" | "etbmp_spire" | "aurbmp_altar" | "glbmp_nexus" | "fagr_altar" | "froagr_altar" | "abyagr_monolith" | "rmagr_shrine" | "vagr_flame" | "absagr_sanctum" | "pragr_throne" | "etagr_spire" | "auragr_altar" | "glagr_nexus" | "fzcr_altar" | "frozcr_altar" | "abyzcr_monolith" | "rmzcr_shrine" | "vzcr_flame" | "abszcr_sanctum" | "przcr_throne" | "etzcr_spire" | "aurzcr_altar" | "glzcr_nexus" | "fylk_altar" | "froylk_altar" | "abyylk_monolith" | "rmylk_shrine" | "vylk_flame" | "absylk_sanctum" | "prylk_throne" | "etylk_spire" | "aurylk_altar" | "glylk_nexus" | "fxmr_altar" | "froxmr_altar" | "abyxmr_monolith" | "rmxmr_shrine" | "vxmr_flame" | "absxmr_sanctum" | "prxmr_throne" | "etxmr_spire" | "aurxmr_altar" | "glxmr_nexus" | "fwhl_altar" | "frowhl_altar" | "abywhl_monolith" | "rmwhl_shrine" | "vwhl_flame" | "abswhl_sanctum" | "prwhl_throne" | "etwhl_spire" | "aurwhl_altar" | "glwhl_nexus" | "frovwd_altar" | "abyvwd_monolith" | "rmvwd_shrine" | "vvwd_flame" | "absvwd_sanctum" | "prvwd_throne" | "etvwd_spire" | "aurvwd_altar" | "glvwd_nexus" | "fuvl_altar" | "frouvl_altar" | "abyuvl_monolith" | "rmuvl_shrine" | "vuvl_flame" | "absuvl_sanctum" | "pruvl_throne" | "etuvl_spire" | "auruvl_altar" | "gluvl_nexus" | "ftnd_altar" | "frotnd_altar" | "abytnd_monolith" | "rmtnd_shrine" | "vtnd_flame" | "abstnd_sanctum" | "prtnd_throne" | "ettnd_spire" | "aurtnd_altar" | "gltnd_nexus" | "fslv_altar" | "froslv_altar" | "abyslv_monolith" | "rmslv_shrine" | "vslv_flame" | "absslv_sanctum" | "prslv_throne" | "etslv_spire" | "aurslv_altar" | "glslv_nexus" | "frvn_altar" | "frorvn_altar" | "abyrvn_monolith" | "rmrvn_shrine" | "vrvn_flame" | "absrvn_sanctum" | "prrvn_throne" | "etrvn_spire" | "aurrvn_altar" | "glrvn_nexus" | "fqst_altar" | "froqst_altar" | "abyqst_monolith" | "rmqst_shrine" | "vqst_flame" | "absqst_sanctum" | "prqst_throne" | "etqst_spire" | "aurqst_altar" | "glqst_nexus" | "fplg_altar" | "froplg_altar" | "abyplg_monolith" | "rmplg_shrine" | "vplg_flame" | "absplg_sanctum" | "prplg_throne" | "etplg_spire" | "aurplg_altar" | "glplg_nexus" | "fopr_altar" | "froopr_altar" | "abyopr_monolith" | "rmopr_shrine" | "vopr_flame" | "absopr_sanctum" | "propr_throne" | "etopr_spire" | "auropr_altar" | "glopr_nexus" | "fngh_altar" | "frongh_altar" | "abyngh_monolith" | "rmngh_shrine" | "vngh_flame" | "absngh_sanctum" | "prngh_throne" | "etngh_spire" | "aurngh_altar" | "glngh_nexus" | "fmst_altar" | "fromst_altar" | "abymst_monolith" | "rmmst_shrine" | "vmst_flame" | "absmst_sanctum" | "prmst_throne" | "etmst_spire" | "aurmst_altar" | "glmst_nexus" | "frolmp_altar" | "abylmp_monolith" | "rmlmp_shrine" | "vlmp_flame" | "abslmp_sanctum" | "prlmp_throne" | "etlmp_spire" | "aurlmp_altar" | "gllmp_nexus" | "fklw_altar" | "froklw_altar" | "abyklw_monolith" | "rmklw_shrine" | "vklw_flame" | "absklw_sanctum" | "prklw_throne" | "etklw_spire" | "aurklw_altar" | "glklw_nexus" | "fjng_altar" | "frojng_altar" | "abyjng_monolith" | "rmjng_shrine" | "vjng_flame" | "absjng_sanctum" | "prjng_throne" | "etjng_spire" | "aurjng_altar" | "gljng_nexus" | "fivl_altar" | "froivl_altar" | "abyivl_monolith" | "rmivl_shrine" | "vivl_flame" | "absivl_sanctum" | "privl_throne" | "etivl_spire" | "aurivl_altar" | "glivl_nexus" | "fhlp_altar" | "frohlp_altar" | "abyhlp_monolith" | "rmhlp_shrine" | "vhlp_flame" | "abshlp_sanctum" | "prhlp_throne" | "ethlp_spire" | "aurhlp_altar" | "glhlp_nexus" | "fgvf_altar" | "frogvf_altar" | "abygvf_monolith" | "rmgvf_shrine" | "vgvf_flame" | "absgvf_sanctum" | "prgvf_throne" | "etgvf_spire" | "aurgvf_altar" | "glgvf_nexus" | "fels_altar" | "froels_altar" | "abyels_monolith" | "rmels_shrine" | "vels_flame" | "absels_sanctum" | "prels_throne" | "etels_spire" | "aurels_altar" | "glels_nexus" | "fdrh_altar" | "frodrh_altar" | "abydrh_monolith" | "rmdrh_shrine" | "vdrh_flame" | "absdrh_sanctum" | "prdrh_throne" | "etdrh_spire" | "aurdrh_altar" | "gldrh_nexus" | "fbrc_altar" | "frobrc_altar" | "abybrc_monolith" | "rmbrc_shrine" | "vbrc_flame" | "absbrc_sanctum" | "prbrc_throne" | "etbrc_spire" | "aurbrc_altar" | "glbrc_nexus" | "fawr_altar" | "froawr_altar" | "abyawr_monolith" | "rmawr_shrine" | "vawr_flame" | "absawr_sanctum" | "prawr_throne" | "etawr_spire" | "aurawr_altar" | "glawr_nexus" | "fronkn_altar" | "abynkn_monolith" | "rmnkn_shrine" | "vnkn_flame" | "absnkn_sanctum" | "prnkn_throne" | "etnkn_spire" | "aurnkn_altar" | "glnkn_nexus" | "fcym_altar" | "frocym_altar" | "abycym_monolith" | "rmcym_shrine" | "vcym_flame" | "abscym_sanctum" | "prcym_throne" | "etcym_spire" | "aurcym_altar" | "glcym_nexus" | "fshp_altar" | "froshp_altar" | "abyshp_monolith" | "rmshp_shrine" | "vshp_flame" | "absshp_sanctum" | "prshp_throne" | "etshp_spire" | "aurshp_altar" | "glshp_nexus" | "ffkn_altar" | "frofkn_altar" | "abyfkn_monolith" | "rmfkn_shrine" | "vfkn_flame" | "absfkn_sanctum" | "prfkn_throne" | "etfkn_spire" | "aurfkn_altar" | "glfkn_nexus" | "ftwg_altar" | "frotwg_altar" | "abytwg_monolith" | "rmtwg_shrine" | "vtwg_flame" | "abstwg_sanctum" | "prtwg_throne" | "ettwg_spire" | "aurtwg_altar" | "gltwg_nexus" | "fobm_altar" | "froobm_altar" | "abyobm_monolith" | "rmobm_shrine" | "vobm_flame" | "absobm_sanctum" | "probm_throne" | "etobm_spire" | "aurobm_altar" | "globm_nexus" | "fcwd_altar" | "frocwd_altar" | "abycwd_monolith" | "rmcwd_shrine" | "vcwd_flame" | "abscwd_sanctum" | "prcwd_throne" | "etcwd_spire" | "aurcwd_altar" | "glcwd_nexus" | "fgwl_altar" | "frogwl_altar" | "abygwl_monolith" | "rmgwl_shrine" | "vgwl_flame" | "absgwl_sanctum" | "prgwl_throne" | "etgwl_spire" | "aurgwl_altar" | "glgwl_nexus" | "fsrg_altar" | "frosrg_altar" | "abysrg_monolith" | "rmsrg_shrine" | "vsrg_flame" | "abssrg_sanctum" | "prsrg_throne" | "etsrg_spire" | "aursrg_altar" | "glsrg_nexus" | "fnwl_altar" | "fronwl_altar" | "abynwl_monolith" | "rmnwl_shrine" | "vnwl_flame" | "absnwl_sanctum" | "prnwl_throne" | "etnwl_spire" | "aurnwl_altar" | "glnwl_nexus" | "froepk_altar" | "abyepk_monolith" | "rmepk_shrine" | "vepk_flame" | "absepk_sanctum" | "prepk_throne" | "etepk_spire" | "aurepk_altar" | "glepk_nexus" | "fbpk_altar" | "frobpk_altar" | "abybpk_monolith" | "rmbpk_shrine" | "vbpk_flame" | "absbpk_sanctum" | "prbpk_throne" | "etbpk_spire" | "aurbpk_altar" | "glbpk_nexus" | "ffmo_altar" | "frofmo_altar" | "abyfmo_monolith" | "rmfmo_shrine" | "vfmo_flame" | "absfmo_sanctum" | "prfmo_throne" | "etfmo_spire" | "aurfmo_altar" | "glfmo_nexus" | "fdvl_altar" | "frodvl_altar" | "abydvl_monolith" | "rmdvl_shrine" | "vdvl_flame" | "absdvl_sanctum" | "prdvl_throne" | "etdvl_spire" | "aurdvl_altar" | "gldvl_nexus" | "fspk_altar" | "frospk_altar" | "abyspk_monolith" | "rmspk_shrine" | "vspk_flame" | "absspk_sanctum" | "prspk_throne" | "etspk_spire" | "aurspk_altar" | "glspk_nexus" | "fgmo_altar" | "frogmo_altar" | "abygmo_monolith" | "rmgmo_shrine" | "vgmo_flame" | "absgmo_sanctum" | "prgmo_throne" | "etgmo_spire" | "aurgmo_altar" | "glgmo_nexus" | "fvpk_altar" | "frovpk_altar" | "abyvpk_monolith" | "rmvpk_shrine" | "vvpk_flame" | "absvpk_sanctum" | "prvpk_throne" | "etvpk_spire" | "aurvpk_altar" | "glvpk_nexus" | "frpk_altar" | "frorpk_altar" | "abyrpk_monolith" | "rmrpk_shrine" | "vrpk_flame" | "absrpk_sanctum" | "prrpk_throne" | "etrpk_spire" | "aurrpk_altar" | "glrpk_nexus" | "frontd_altar" | "abyntd_monolith" | "rmntd_shrine" | "vntd_flame" | "absntd_sanctum" | "prntd_throne" | "etntd_spire" | "aurntd_altar" | "glntd_nexus" | "fcys_altar" | "frocys_altar" | "abycys_monolith" | "rmcys_shrine" | "vcys_flame" | "abscys_sanctum" | "prcys_throne" | "etcys_spire" | "aurcys_altar" | "glcys_nexus" | "fshs_altar" | "froshs_altar" | "abyshs_monolith" | "rmshs_shrine" | "vshs_flame" | "absshs_sanctum" | "prshs_throne" | "etshs_spire" | "aurshs_altar" | "glshs_nexus" | "ffbr_altar" | "frofbr_altar" | "abyfbr_monolith" | "rmfbr_shrine" | "vfbr_flame" | "absfbr_sanctum" | "prfbr_throne" | "etfbr_spire" | "aurfbr_altar" | "glfbr_nexus" | "ftsr_altar" | "frotsr_altar" | "abytsr_monolith" | "rmtsr_shrine" | "vtsr_flame" | "abstsr_sanctum" | "prtsr_throne" | "ettsr_spire" | "aurtsr_altar" | "gltsr_nexus" | "fosr_altar" | "froosr_altar" | "abyosr_monolith" | "rmosr_shrine" | "vosr_flame" | "absosr_sanctum" | "prosr_throne" | "etosr_spire" | "aurosr_altar" | "glosr_nexus" | "fcsr_altar" | "frocsr_altar" | "abycsr_monolith" | "rmcsr_shrine" | "vcsr_flame" | "abscsr_sanctum" | "prcsr_throne" | "etcsr_spire" | "aurcsr_altar" | "glcsr_nexus" | "fhsr_altar" | "frohsr_altar" | "abyhsr_monolith" | "rmhsr_shrine" | "vhsr_flame" | "abshsr_sanctum" | "prhsr_throne" | "ethsr_spire" | "aurhsr_altar" | "glhsr_nexus" | "fssr_altar" | "frossr_altar" | "abyssr_monolith" | "rmssr_shrine" | "vssr_flame" | "absssr_sanctum" | "prssr_throne" | "etssr_spire" | "aurssr_altar" | "glssr_nexus" | "fnsr_altar" | "fronsr_altar" | "abynsr_monolith" | "rmnsr_shrine" | "vnsr_flame" | "absnsr_sanctum" | "prnsr_throne" | "etnsr_spire" | "aurnsr_altar" | "glnsr_nexus" | "froesr_altar" | "abyesr_monolith" | "rmesr_shrine" | "vesr_flame" | "absesr_sanctum" | "presr_throne" | "etesr_spire" | "auresr_altar" | "glesr_nexus" | "fbsh_altar" | "frobsh_altar" | "abybsh_monolith" | "rmbsh_shrine" | "vbsh_flame" | "absbsh_sanctum" | "prbsh_throne" | "etbsh_spire" | "aurbsh_altar" | "glbsh_nexus" | "fftd_altar" | "froftd_altar" | "abyftd_monolith" | "rmftd_shrine" | "vftd_flame" | "absftd_sanctum" | "prftd_throne" | "etftd_spire" | "aurftd_altar" | "glftd_nexus" | "fdsh_altar" | "frodsh_altar" | "abydsh_monolith" | "rmdsh_shrine" | "vdsh_flame" | "absdsh_sanctum" | "prdsh_throne" | "etdsh_spire" | "aurdsh_altar" | "gldsh_nexus" | "fssh_altar" | "frossh_altar" | "abyssh_monolith" | "rmssh_shrine" | "vssh_flame" | "absssh_sanctum" | "prssh_throne" | "etssh_spire" | "aurssh_altar" | "glssh_nexus" | "fgsr_altar" | "frogsr_altar" | "abygsr_monolith" | "rmgsr_shrine" | "vgsr_flame" | "absgsr_sanctum" | "prgsr_throne" | "etgsr_spire" | "aurgsr_altar" | "glgsr_nexus" | "fvsh_altar" | "frovsh_altar" | "abyvsh_monolith" | "rmvsh_shrine" | "vvsh_flame" | "absvsh_sanctum" | "prvsh_throne" | "etvsh_spire" | "aurvsh_altar" | "glvsh_nexus" | "frfs_altar" | "frorfs_altar" | "abyrfs_monolith" | "rmrfs_shrine" | "vrfs_flame" | "absrfs_sanctum" | "prrfs_throne" | "etrfs_spire" | "aurrfs_altar" | "glrfs_nexus" | "fash_altar" | "froash_altar" | "abyash_monolith" | "rmash_shrine" | "vash_flame" | "absash_sanctum" | "prash_throne" | "etash_spire" | "aurash_altar" | "glash_nexus" | "fckl_altar" | "frockl_altar" | "abyckl_monolith" | "rmckl_shrine" | "vckl_flame" | "absckl_sanctum" | "prckl_throne" | "etckl_spire" | "aurckl_altar" | "glckl_nexus" | "fsdk_altar" | "frosdk_altar" | "abysdk_monolith" | "rmsdk_shrine" | "vsdk_flame" | "abssdk_sanctum" | "prsdk_throne" | "etsdk_spire" | "aursdk_altar" | "glsdk_nexus" | "ffsh_altar" | "frofsh_altar" | "abyfsh_monolith" | "rmfsh_shrine" | "vfsh_flame" | "absfsh_sanctum" | "prfsh_throne" | "etfsh_spire" | "aurfsh_altar" | "glfsh_nexus" | "ftlk_altar" | "frotlk_altar" | "abytlk_monolith" | "rmtlk_shrine" | "vtlk_flame" | "abstlk_sanctum" | "prtlk_throne" | "ettlk_spire" | "aurtlk_altar" | "gltlk_nexus" | "folk_altar" | "froolk_altar" | "abyolk_monolith" | "rmolk_shrine" | "volk_flame" | "absolk_sanctum" | "prolk_throne" | "etolk_spire" | "aurolk_altar" | "glolk_nexus" | "fcsa_altar" | "frocsa_altar" | "abycsa_monolith" | "rmcsa_shrine" | "vcsa_flame" | "abscsa_sanctum" | "prcsa_throne" | "etcsa_spire" | "aurcsa_altar" | "glcsa_nexus" | "fhlz_altar" | "frohlz_altar" | "abyhlz_monolith" | "rmhlz_shrine" | "vhlz_flame" | "abshlz_sanctum" | "prhlz_throne" | "ethlz_spire" | "aurhlz_altar" | "glhlz_nexus" | "fsse_altar" | "frosse_altar" | "abysse_monolith" | "rmsse_shrine" | "vsse_flame" | "abssse_sanctum" | "prsse_throne" | "etsse_spire" | "aursse_altar" | "glsse_nexus" | "fnlq_altar" | "fronlq_altar" | "abynlq_monolith" | "rmnlq_shrine" | "vnlq_flame" | "absnlq_sanctum" | "prnlq_throne" | "etnlq_spire" | "aurnlq_altar" | "glnlq_nexus" | "froelk_altar" | "abyelk_monolith" | "rmelk_shrine" | "velk_flame" | "abselk_sanctum" | "prelk_throne" | "etelk_spire" | "aurelk_altar" | "glelk_nexus" | "fbkl_altar" | "frobkl_altar" | "abybkl_monolith" | "rmbkl_shrine" | "vbkl_flame" | "absbkl_sanctum" | "prbkl_throne" | "etbkl_spire" | "aurbkl_altar" | "glbkl_nexus" | "ffsa_altar" | "frofsa_altar" | "abyfsa_monolith" | "rmfsa_shrine" | "vfsa_flame" | "absfsa_sanctum" | "prfsa_throne" | "etfsa_spire" | "aurfsa_altar" | "glfsa_nexus" | "fdlk_altar" | "frodlk_altar" | "abydlk_monolith" | "rmdlk_shrine" | "vdlk_flame" | "absdlk_sanctum" | "prdlk_throne" | "etdlk_spire" | "aurdlk_altar" | "gldlk_nexus" | "fshk_altar" | "froshk_altar" | "abyshk_monolith" | "rmshk_shrine" | "vshk_flame" | "absshk_sanctum" | "prshk_throne" | "etshk_spire" | "aurshk_altar" | "glshk_nexus" | "fgrl_altar" | "frogrl_altar" | "abygrl_monolith" | "rmgrl_shrine" | "vgrl_flame" | "absgrl_sanctum" | "prgrl_throne" | "etgrl_spire" | "aurgrl_altar" | "glgrl_nexus" | "fvlk_altar" | "frovlk_altar" | "abyvlk_monolith" | "rmvlk_shrine" | "vvlk_flame" | "absvlk_sanctum" | "prvlk_throne" | "etvlk_spire" | "aurvlk_altar" | "glvlk_nexus" | "fglk_altar" | "froglk_altar" | "abyglk_monolith" | "rmglk_shrine" | "vglk_flame" | "absglk_sanctum" | "prglk_throne" | "etglk_spire" | "aurglk_altar" | "glglk_nexus" | "frlk_altar" | "frorlk_altar" | "abyrlk_monolith" | "rmrlk_shrine" | "vrlk_flame" | "absrlk_sanctum" | "prrlk_throne" | "etrlk_spire" | "aurrlk_altar" | "glrlk_nexus" | "falk_altar" | "froalk_altar" | "abyalk_monolith" | "rmalk_shrine" | "valk_flame" | "absalk_sanctum" | "pralk_throne" | "etalk_spire" | "auralk_altar" | "glalk_nexus" | "fronlk_altar" | "abynlk_monolith" | "rmnlk_shrine" | "vnlk_flame" | "absnlk_sanctum" | "prnlk_throne" | "etnlk_spire" | "aurnlk_altar" | "glnlk_nexus" | "fcmr_altar" | "frocmr_altar" | "abycmr_monolith" | "rmcmr_shrine" | "vcmr_flame" | "abscmr_sanctum" | "prcmr_throne" | "etcmr_spire" | "aurcmr_altar" | "glcmr_nexus" | "fshm_altar" | "froshm_altar" | "abyshm_monolith" | "rmshm_shrine" | "vshm_flame" | "absshm_sanctum" | "prshm_throne" | "etshm_spire" | "aurshm_altar" | "glshm_nexus" | "ffcr_altar" | "frofcr_altar" | "abyfcr_monolith" | "rmfcr_shrine" | "vfcr_flame" | "absfcr_sanctum" | "prfcr_throne" | "etfcr_spire" | "aurfcr_altar" | "glfcr_nexus" | "ftmr_altar" | "frotmr_altar" | "abytmr_monolith" | "rmtmr_shrine" | "vtmr_flame" | "abstmr_sanctum" | "prtmr_throne" | "ettmr_spire" | "aurtmr_altar" | "gltmr_nexus" | "fomr_altar" | "froomr_altar" | "abyomr_monolith" | "rmomr_shrine" | "vomr_flame" | "absomr_sanctum" | "promr_throne" | "etomr_spire" | "auromr_altar" | "glomr_nexus" | "fclk_altar" | "froclk_altar" | "abyclk_monolith" | "rmclk_shrine" | "vclk_flame" | "absclk_sanctum" | "prclk_throne" | "etclk_spire" | "aurclk_altar" | "glclk_nexus" | "fhmr_altar" | "frohmr_altar" | "abyhmr_monolith" | "rmhmr_shrine" | "vhmr_flame" | "abshmr_sanctum" | "prhmr_throne" | "ethmr_spire" | "aurhmr_altar" | "glhmr_nexus" | "fslk_altar" | "froslk_altar" | "abyslk_monolith" | "rmslk_shrine" | "vslk_flame" | "absslk_sanctum" | "prslk_throne" | "etslk_spire" | "aurslk_altar" | "glslk_nexus" | "fnmi_altar" | "fronmi_altar" | "abynmi_monolith" | "rmnmi_shrine" | "vnmi_flame" | "absnmi_sanctum" | "prnmi_throne" | "etnmi_spire" | "aurnmi_altar" | "glnmi_nexus" | "froeme_altar" | "abyeme_monolith" | "rmeme_shrine" | "veme_flame" | "abseme_sanctum" | "preme_throne" | "eteme_spire" | "aureme_altar" | "gleme_nexus" | "fbme_altar" | "frobme_altar" | "abybme_monolith" | "rmbme_shrine" | "vbme_flame" | "absbme_sanctum" | "prbme_throne" | "etbme_spire" | "aurbme_altar" | "glbme_nexus" | "fflk_altar" | "froflk_altar" | "abyflk_monolith" | "rmflk_shrine" | "vflk_flame" | "absflk_sanctum" | "prflk_throne" | "etflk_spire" | "aurflk_altar" | "glflk_nexus" | "fdme_altar" | "frodme_altar" | "abydme_monolith" | "rmdme_shrine" | "vdme_flame" | "absdme_sanctum" | "prdme_throne" | "etdme_spire" | "aurdme_altar" | "gldme_nexus" | "fsme_altar" | "frosme_altar" | "abysme_monolith" | "rmsme_shrine" | "vsme_flame" | "abssme_sanctum" | "prsme_throne" | "etsme_spire" | "aursme_altar" | "glsme_nexus" | "fgmi_altar" | "frogmi_altar" | "abygmi_monolith" | "rmgmi_shrine" | "vgmi_flame" | "absgmi_sanctum" | "prgmi_throne" | "etgmi_spire" | "aurgmi_altar" | "glgmi_nexus" | "fvme_altar" | "frovme_altar" | "abyvme_monolith" | "rmvme_shrine" | "vvme_flame" | "absvme_sanctum" | "prvme_throne" | "etvme_spire" | "aurvme_altar" | "glvme_nexus" | "fgme_altar" | "frogme_altar" | "abygme_monolith" | "rmgme_shrine" | "vgme_flame" | "absgme_sanctum" | "prgme_throne" | "etgme_spire" | "aurgme_altar" | "glgme_nexus" | "frpd_altar" | "frorpd_altar" | "abyrpd_monolith" | "rmrpd_shrine" | "vrpd_flame" | "absrpd_sanctum" | "prrpd_throne" | "etrpd_spire" | "aurrpd_altar" | "glrpd_nexus" | "fame_altar" | "froame_altar" | "abyame_monolith" | "rmame_shrine" | "vame_flame" | "absame_sanctum" | "prame_throne" | "etame_spire" | "aurame_altar" | "glame_nexus" | "fronme_altar" | "abynme_monolith" | "rmnme_shrine" | "vnme_flame" | "absnme_sanctum" | "prnme_throne" | "etnme_spire" | "aurnme_altar" | "glnme_nexus" | "fcpo_altar" | "frocpo_altar" | "abycpo_monolith" | "rmcpo_shrine" | "vcpo_flame" | "abscpo_sanctum" | "prcpo_throne" | "etcpo_spire" | "aurcpo_altar" | "glcpo_nexus" | "fspo_altar" | "frospo_altar" | "abyspo_monolith" | "rmspo_shrine" | "vspo_flame" | "absspo_sanctum" | "prspo_throne" | "etspo_spire" | "aurspo_altar" | "glspo_nexus" | "ffme_altar" | "frofme_altar" | "abyfme_monolith" | "rmfme_shrine" | "vfme_flame" | "absfme_sanctum" | "prfme_throne" | "etfme_spire" | "aurfme_altar" | "glfme_nexus" | "ftbo_altar" | "frotbo_altar" | "abytbo_monolith" | "rmtbo_shrine" | "vtbo_flame" | "abstbo_sanctum" | "prtbo_throne" | "ettbo_spire" | "aurtbo_altar" | "gltbo_nexus" | "fobo_altar" | "froobo_altar" | "abyobo_monolith" | "rmobo_shrine" | "vobo_flame" | "absobo_sanctum" | "probo_throne" | "etobo_spire" | "aurobo_altar" | "globo_nexus" | "fcpd_altar" | "frocpd_altar" | "abycpd_monolith" | "rmcpd_shrine" | "vcpd_flame" | "abscpd_sanctum" | "prcpd_throne" | "etcpd_spire" | "aurcpd_altar" | "glcpd_nexus" | "fhbo_altar" | "frohbo_altar" | "abyhbo_monolith" | "rmhbo_shrine" | "vhbo_flame" | "abshbo_sanctum" | "prhbo_throne" | "ethbo_spire" | "aurhbo_altar" | "glhbo_nexus" | "fsbo_altar" | "frosbo_altar" | "abysbo_monolith" | "rmsbo_shrine" | "vsbo_flame" | "abssbo_sanctum" | "prsbo_throne" | "etsbo_spire" | "aursbo_altar" | "glsbo_nexus" | "fnbo_altar" | "fronbo_altar" | "abynbo_monolith" | "rmnbo_shrine" | "vnbo_flame" | "absnbo_sanctum" | "prnbo_throne" | "etnbo_spire" | "aurnbo_altar" | "glnbo_nexus" | "froebg_altar" | "abyebg_monolith" | "rmebg_shrine" | "vebg_flame" | "absebg_sanctum" | "prebg_throne" | "etebg_spire" | "aurebg_altar" | "glebg_nexus" | "fbbg_altar" | "frobbg_altar" | "abybbg_monolith" | "rmbbg_shrine" | "vbbg_flame" | "absbbg_sanctum" | "prbbg_throne" | "etbbg_spire" | "aurbbg_altar" | "glbbg_nexus" | "ffpl_altar" | "frofpl_altar" | "abyfpl_monolith" | "rmfpl_shrine" | "vfpl_flame" | "absfpl_sanctum" | "prfpl_throne" | "etfpl_spire" | "aurfpl_altar" | "glfpl_nexus" | "fdbg_altar" | "frodbg_altar" | "abydbg_monolith" | "rmdbg_shrine" | "vdbg_flame" | "absdbg_sanctum" | "prdbg_throne" | "etdbg_spire" | "aurdbg_altar" | "gldbg_nexus" | "fshb_altar" | "froshb_altar" | "abyshb_monolith" | "rmshb_shrine" | "vshb_flame" | "absshb_sanctum" | "prshb_throne" | "etshb_spire" | "aurshb_altar" | "glshb_nexus" | "fgrb_altar" | "frogrb_altar" | "abygrb_monolith" | "rmgrb_shrine" | "vgrb_flame" | "absgrb_sanctum" | "prgrb_throne" | "etgrb_spire" | "aurgrb_altar" | "glgrb_nexus" | "fvbg_altar" | "frovbg_altar" | "abyvbg_monolith" | "rmvbg_shrine" | "vvbg_flame" | "absvbg_sanctum" | "prvbg_throne" | "etvbg_spire" | "aurvbg_altar" | "glvbg_nexus" | "fgbg_altar" | "frogbg_altar" | "abygbg_monolith" | "rmgbg_shrine" | "vgbg_flame" | "absgbg_sanctum" | "prgbg_throne" | "etgbg_spire" | "aurgbg_altar" | "glgbg_nexus" | "frbg_altar" | "frorbg_altar" | "abyrbg_monolith" | "rmrbg_shrine" | "vrbg_flame" | "absrbg_sanctum" | "prrbg_throne" | "etrbg_spire" | "aurrbg_altar" | "glrbg_nexus" | "fronbg_altar" | "abynbg_monolith" | "rmnbg_shrine" | "vnbg_flame" | "absnbg_sanctum" | "prnbg_throne" | "etnbg_spire" | "aurnbg_altar" | "glnbg_nexus" | "fcbg_altar" | "frocbg_altar" | "abycbg_monolith" | "rmcbg_shrine" | "vcbg_flame" | "abscbg_sanctum" | "prcbg_throne" | "etcbg_spire" | "aurcbg_altar" | "glcbg_nexus" | "fsbg_altar" | "frosbg_altar" | "abysbg_monolith" | "rmsbg_shrine" | "vsbg_flame" | "abssbg_sanctum" | "prsbg_throne" | "etsbg_spire" | "aursbg_altar" | "glsbg_nexus" | "ffbg_altar" | "frofbg_altar" | "abyfbg_monolith" | "rmfbg_shrine" | "vfbg_flame" | "absfbg_sanctum" | "prfbg_throne" | "etfbg_spire" | "aurfbg_altar" | "glfbg_nexus" | "ftms_altar" | "frotms_altar" | "abytms_monolith" | "rmtms_shrine" | "vtms_flame" | "abstms_sanctum" | "prtms_throne" | "ettms_spire" | "aurtms_altar" | "gltms_nexus" | "foms_altar" | "frooms_altar" | "abyoms_monolith" | "rmoms_shrine" | "voms_flame" | "absoms_sanctum" | "proms_throne" | "etoms_spire" | "auroms_altar" | "gloms_nexus" | "fcwl_altar" | "frocwl_altar" | "abycwl_monolith" | "rmcwl_shrine" | "vcwl_flame" | "abscwl_sanctum" | "prcwl_throne" | "etcwl_spire" | "aurcwl_altar" | "glcwl_nexus" | "fhms_altar" | "frohms_altar" | "abyhms_monolith" | "rmhms_shrine" | "vhms_flame" | "abshms_sanctum" | "prhms_throne" | "ethms_spire" | "aurhms_altar" | "glhms_nexus" | "fstm_altar" | "frostm_altar" | "abystm_monolith" | "rmstm_shrine" | "vstm_flame" | "absstm_sanctum" | "prstm_throne" | "etstm_spire" | "aurstm_altar" | "glstm_nexus" | "fnmr_altar" | "fronmr_altar" | "abynmr_monolith" | "rmnmr_shrine" | "vnmr_flame" | "absnmr_sanctum" | "prnmr_throne" | "etnmr_spire" | "aurnmr_altar" | "glnmr_nexus" | "froems_altar" | "abyems_monolith" | "rmems_shrine" | "vems_flame" | "absems_sanctum" | "prems_throne" | "etems_spire" | "aurems_altar" | "glems_nexus" | "fbms_altar" | "frobms_altar" | "abybms_monolith" | "rmbms_shrine" | "vbms_flame" | "absbms_sanctum" | "prbms_throne" | "etbms_spire" | "aurbms_altar" | "glbms_nexus" | "ffwl_altar" | "frofwl_altar" | "abyfwl_monolith" | "rmfwl_shrine" | "vfwl_flame" | "absfwl_sanctum" | "prfwl_throne" | "etfwl_spire" | "aurfwl_altar" | "glfwl_nexus" | "fdms_altar" | "frodms_altar" | "abydms_monolith" | "rmdms_shrine" | "vdms_flame" | "absdms_sanctum" | "prdms_throne" | "etdms_spire" | "aurdms_altar" | "gldms_nexus" | "fssm_altar" | "frossm_altar" | "abyssm_monolith" | "rmssm_shrine" | "vssm_flame" | "absssm_sanctum" | "prssm_throne" | "etssm_spire" | "aurssm_altar" | "glssm_nexus" | "fgmm_altar" | "frogmm_altar" | "abygmm_monolith" | "rmgmm_shrine" | "vgmm_flame" | "absgmm_sanctum" | "prgmm_throne" | "etgmm_spire" | "aurgmm_altar" | "glgmm_nexus" | "fvms_altar" | "frovms_altar" | "abyvms_monolith" | "rmvms_shrine" | "vvms_flame" | "absvms_sanctum" | "prvms_throne" | "etvms_spire" | "aurvms_altar" | "glvms_nexus" | "fgms_altar" | "frogms_altar" | "abygms_monolith" | "rmgms_shrine" | "vgms_flame" | "absgms_sanctum" | "prgms_throne" | "etgms_spire" | "aurgms_altar" | "glgms_nexus" | "frms_altar" | "frorms_altar" | "abyrms_monolith" | "rmrms_shrine" | "vrms_flame" | "absrms_sanctum" | "prrms_throne" | "etrms_spire" | "aurrms_altar" | "glrms_nexus" | "fams_altar" | "froams_altar" | "abyams_monolith" | "rmams_shrine" | "vams_flame" | "absams_sanctum" | "prams_throne" | "etams_spire" | "aurams_altar" | "glams_nexus" | "fronms_altar" | "abynms_monolith" | "rmnms_shrine" | "vnms_flame" | "absnms_sanctum" | "prnms_throne" | "etnms_spire" | "aurnms_altar" | "glnms_nexus" | "fcrm_altar" | "frocrm_altar" | "abycrm_monolith" | "rmcrm_shrine" | "vcrm_flame" | "abscrm_sanctum" | "prcrm_throne" | "etcrm_spire" | "aurcrm_altar" | "glcrm_nexus" | "fsdm_altar" | "frosdm_altar" | "abysdm_monolith" | "rmsdm_shrine" | "vsdm_flame" | "abssdm_sanctum" | "prsdm_throne" | "etsdm_spire" | "aursdm_altar" | "glsdm_nexus" | "ffhv_altar" | "frofhv_altar" | "abyfhv_monolith" | "rmfhv_shrine" | "vfhv_flame" | "absfhv_sanctum" | "prfhv_throne" | "etfhv_spire" | "aurfhv_altar" | "glfhv_nexus" | "ftgn_altar" | "frotgn_altar" | "abytgn_monolith" | "rmtgn_shrine" | "vtgn_flame" | "abstgn_sanctum" | "prtgn_throne" | "ettgn_spire" | "aurtgn_altar" | "gltgn_nexus" | "fogn_altar" | "froogn_altar" | "abyogn_monolith" | "rmogn_shrine" | "vogn_flame" | "absogn_sanctum" | "progn_throne" | "etogn_spire" | "aurogn_altar" | "glogn_nexus" | "fcms_altar" | "frocms_altar" | "abycms_monolith" | "rmcms_shrine" | "vcms_flame" | "abscms_sanctum" | "prcms_throne" | "etcms_spire" | "aurcms_altar" | "glcms_nexus" | "fhgn_altar" | "frohgn_altar" | "abyhgn_monolith" | "rmhgn_shrine" | "vhgn_flame" | "abshgn_sanctum" | "prhgn_throne" | "ethgn_spire" | "aurhgn_altar" | "glhgn_nexus" | "fstg_altar" | "frostg_altar" | "abystg_monolith" | "rmstg_shrine" | "vstg_flame" | "absstg_sanctum" | "prstg_throne" | "etstg_spire" | "aurstg_altar" | "glstg_nexus" | "fngn_altar" | "frongn_altar" | "abyngn_monolith" | "rmngn_shrine" | "vngn_flame" | "absngn_sanctum" | "prngn_throne" | "etngn_spire" | "aurngn_altar" | "glngn_nexus" | "froegn_altar" | "abyegn_monolith" | "rmegn_shrine" | "vegn_flame" | "absegn_sanctum" | "pregn_throne" | "etegn_spire" | "auregn_altar" | "glegn_nexus" | "fbgn_altar" | "frobgn_altar" | "abybgn_monolith" | "rmbgn_shrine" | "vbgn_flame" | "absbgn_sanctum" | "prbgn_throne" | "etbgn_spire" | "aurbgn_altar" | "glbgn_nexus" | "ffmi_altar" | "frofmi_altar" | "abyfmi_monolith" | "rmfmi_shrine" | "vfmi_flame" | "absfmi_sanctum" | "prfmi_throne" | "etfmi_spire" | "aurfmi_altar" | "glfmi_nexus" | "fsgw_altar" | "frosgw_altar" | "abysgw_monolith" | "rmsgw_shrine" | "vsgw_flame" | "abssgw_sanctum" | "prsgw_throne" | "etsgw_spire" | "aursgw_altar" | "glsgw_nexus" | "fgmg_altar" | "ftmg_altar" | "flng_altar" | "fdpg_altar" | "frpg_altar" | "fjrg_altar" | "fwrg_altar" | "fnsg_altar" | "fgtg_altar" | "fttg_altar" | "flvg_altar" | "fdwg_altar" | "frwg_altar" | "fjbh_altar" | "fwbh_altar" | "fndh_altar" | "fgfh_altar" | "ftfh_altar" | "flgh_altar" | "fdhh_altar" | "frhh_altar" | "fjjh_altar" | "fwjh_altar" | "fnkh_altar" | "fglh_altar" | "ftlh_altar" | "flmh_altar" | "fdnh_altar" | "frnh_altar" | "fjph_altar" | "fwph_altar" | "fnrh_altar" | "fwrh_altar" | "frowrh_altar" | "abywrh_monolith" | "rmwrh_shrine" | "vwrh_flame" | "abswrh_sanctum" | "prwrh_throne" | "etwrh_spire" | "aurwrh_altar" | "glwrh_nexus" | "fvrh_altar" | "frovrh_altar" | "abyvrh_monolith" | "rmvrh_shrine" | "vvrh_flame" | "absvrh_sanctum" | "prvrh_throne" | "etvrh_spire" | "aurvrh_altar" | "glvrh_nexus" | "ftrh_altar" | "frotrh_altar" | "abytrh_monolith" | "rmtrh_shrine" | "vtrh_flame" | "abstrh_sanctum" | "prtrh_throne" | "ettrh_spire" | "aurtrh_altar" | "gltrh_nexus" | "frrh_altar" | "frorrh_altar" | "abyrrh_monolith" | "rmrrh_shrine" | "vrrh_flame" | "absrrh_sanctum" | "prrrh_throne" | "etrrh_spire" | "aurrrh_altar" | "glrrh_nexus" | "fprh_altar" | "froprh_altar" | "abyprh_monolith" | "rmprh_shrine" | "vprh_flame" | "absprh_sanctum" | "prprh_throne" | "etprh_spire" | "aurprh_altar" | "glprh_nexus" | "fronrh_altar" | "abynrh_monolith" | "rmnrh_shrine" | "vnrh_flame" | "absnrh_sanctum" | "prnrh_throne" | "etnrh_spire" | "aurnrh_altar" | "glnrh_nexus" | "fmrh_altar" | "fromrh_altar" | "abymrh_monolith" | "rmmrh_shrine" | "vmrh_flame" | "absmrh_sanctum" | "prmrh_throne" | "etmrh_spire" | "aurmrh_altar" | "glmrh_nexus" | "flrh_altar" | "frolrh_altar" | "abylrh_monolith" | "rmlrh_shrine" | "vlrh_flame" | "abslrh_sanctum" | "prlrh_throne" | "etlrh_spire" | "aurlrh_altar" | "gllrh_nexus" | "fkrh_altar" | "frokrh_altar" | "abykrh_monolith" | "rmkrh_shrine" | "vkrh_flame" | "abskrh_sanctum" | "prkrh_throne" | "etkrh_spire" | "aurkrh_altar" | "glkrh_nexus" | "fjrh_altar" | "frojrh_altar" | "abyjrh_monolith" | "rmjrh_shrine" | "vjrh_flame" | "absjrh_sanctum" | "prjrh_throne" | "etjrh_spire" | "aurjrh_altar" | "gljrh_nexus" | "fhrh_altar" | "frohrh_altar" | "abyhrh_monolith" | "rmhrh_shrine" | "vhrh_flame" | "abshrh_sanctum" | "prhrh_throne" | "ethrh_spire" | "aurhrh_altar" | "glhrh_nexus" | "ffrh_altar" | "frofrh_altar" | "abyfrh_monolith" | "rmfrh_shrine" | "vfrh_flame" | "absfrh_sanctum" | "prfrh_throne" | "etfrh_spire" | "aurfrh_altar" | "glfrh_nexus" | "fbrh_altar" | "frobrh_altar" | "abybrh_monolith" | "rmbrh_shrine" | "vbrh_flame" | "absbrh_sanctum" | "prbrh_throne" | "etbrh_spire" | "aurbrh_altar" | "glbrh_nexus" | "frowph_altar" | "abywph_monolith" | "rmwph_shrine" | "vwph_flame" | "abswph_sanctum" | "prwph_throne" | "etwph_spire" | "aurwph_altar" | "glwph_nexus" | "fvph_altar" | "frovph_altar" | "abyvph_monolith" | "rmvph_shrine" | "vvph_flame" | "absvph_sanctum" | "prvph_throne" | "etvph_spire" | "aurvph_altar" | "glvph_nexus" | "ftph_altar" | "frotph_altar" | "abytph_monolith" | "rmtph_shrine" | "vtph_flame" | "abstph_sanctum" | "prtph_throne" | "ettph_spire" | "aurtph_altar" | "gltph_nexus" | "fsph_altar" | "frosph_altar" | "abysph_monolith" | "rmsph_shrine" | "vsph_flame" | "abssph_sanctum" | "prsph_throne" | "etsph_spire" | "aursph_altar" | "glsph_nexus" | "frph_altar" | "frorph_altar" | "abyrph_monolith" | "rmrph_shrine" | "vrph_flame" | "absrph_sanctum" | "prrph_throne" | "etrph_spire" | "aurrph_altar" | "glrph_nexus" | "fpph_altar" | "fropph_altar" | "abypph_monolith" | "rmpph_shrine" | "vpph_flame" | "abspph_sanctum" | "prpph_throne" | "etpph_spire" | "aurpph_altar" | "glpph_nexus" | "fmph_altar" | "fromph_altar" | "abymph_monolith" | "rmmph_shrine" | "vmph_flame" | "absmph_sanctum" | "prmph_throne" | "etmph_spire" | "aurmph_altar" | "glmph_nexus" | "flph_altar" | "frolph_altar" | "abylph_monolith" | "rmlph_shrine" | "vlph_flame" | "abslph_sanctum" | "prlph_throne" | "etlph_spire" | "aurlph_altar" | "gllph_nexus" | "fkph_altar" | "frokph_altar" | "abykph_monolith" | "rmkph_shrine" | "vkph_flame" | "abskph_sanctum" | "prkph_throne" | "etkph_spire" | "aurkph_altar" | "glkph_nexus" | "frojph_altar" | "abyjph_monolith" | "rmjph_shrine" | "vjph_flame" | "absjph_sanctum" | "prjph_throne" | "etjph_spire" | "aurjph_altar" | "gljph_nexus" | "fhph_altar" | "frohph_altar" | "abyhph_monolith" | "rmhph_shrine" | "vhph_flame" | "abshph_sanctum" | "prhph_throne" | "ethph_spire" | "aurhph_altar" | "glhph_nexus" | "fgph_altar" | "frogph_altar" | "abygph_monolith" | "rmgph_shrine" | "vgph_flame" | "absgph_sanctum" | "prgph_throne" | "etgph_spire" | "aurgph_altar" | "glgph_nexus" | "ffph_altar" | "frofph_altar" | "abyfph_monolith" | "rmfph_shrine" | "vfph_flame" | "absfph_sanctum" | "prfph_throne" | "etfph_spire" | "aurfph_altar" | "glfph_nexus" | "fdph_altar" | "frodph_altar" | "abydph_monolith" | "rmdph_shrine" | "vdph_flame" | "absdph_sanctum" | "prdph_throne" | "etdph_spire" | "aurdph_altar" | "gldph_nexus" | "fbph_altar" | "frobph_altar" | "abybph_monolith" | "rmbph_shrine" | "vbph_flame" | "absbph_sanctum" | "prbph_throne" | "etbph_spire" | "aurbph_altar" | "glbph_nexus" | "fwnh_altar" | "frownh_altar" | "abywnh_monolith" | "rmwnh_shrine" | "vwnh_flame" | "abswnh_sanctum" | "prwnh_throne" | "etwnh_spire" | "aurwnh_altar" | "glwnh_nexus" | "fvnh_altar" | "frovnh_altar" | "abyvnh_monolith" | "rmvnh_shrine" | "vvnh_flame" | "absvnh_sanctum" | "prvnh_throne" | "etvnh_spire" | "aurvnh_altar" | "glvnh_nexus" | "ftnh_altar" | "frotnh_altar" | "abytnh_monolith" | "rmtnh_shrine" | "vtnh_flame" | "abstnh_sanctum" | "prtnh_throne" | "ettnh_spire" | "aurtnh_altar" | "gltnh_nexus" | "fsnh_altar" | "frosnh_altar" | "abysnh_monolith" | "rmsnh_shrine" | "vsnh_flame" | "abssnh_sanctum" | "prsnh_throne" | "etsnh_spire" | "aursnh_altar" | "glsnh_nexus" | "frornh_altar" | "abyrnh_monolith" | "rmrnh_shrine" | "vrnh_flame" | "absrnh_sanctum" | "prrnh_throne" | "etrnh_spire" | "aurrnh_altar" | "glrnh_nexus" | "fpnh_altar" | "fropnh_altar" | "abypnh_monolith" | "rmpnh_shrine" | "vpnh_flame" | "abspnh_sanctum" | "prpnh_throne" | "etpnh_spire" | "aurpnh_altar" | "glpnh_nexus" | "fnnh_altar" | "fronnh_altar" | "abynnh_monolith" | "rmnnh_shrine" | "vnnh_flame" | "absnnh_sanctum" | "prnnh_throne" | "etnnh_spire" | "aurnnh_altar" | "glnnh_nexus" | "fmnh_altar" | "fromnh_altar" | "abymnh_monolith" | "rmmnh_shrine" | "vmnh_flame" | "absmnh_sanctum" | "prmnh_throne" | "etmnh_spire" | "aurmnh_altar" | "glmnh_nexus" | "flnh_altar" | "frolnh_altar" | "abylnh_monolith" | "rmlnh_shrine" | "vlnh_flame" | "abslnh_sanctum" | "prlnh_throne" | "etlnh_spire" | "aurlnh_altar" | "gllnh_nexus" | "fknh_altar" | "froknh_altar" | "abyknh_monolith" | "rmknh_shrine" | "vknh_flame" | "absknh_sanctum" | "prknh_throne" | "etknh_spire" | "aurknh_altar" | "glknh_nexus" | "fjnh_altar" | "frojnh_altar" | "abyjnh_monolith" | "rmjnh_shrine" | "vjnh_flame" | "absjnh_sanctum" | "prjnh_throne" | "etjnh_spire" | "aurjnh_altar" | "gljnh_nexus" | "fhnh_altar" | "frohnh_altar" | "abyhnh_monolith" | "rmhnh_shrine" | "vhnh_flame" | "abshnh_sanctum" | "prhnh_throne" | "ethnh_spire" | "aurhnh_altar" | "glhnh_nexus" | "fgnh_altar" | "frognh_altar" | "abygnh_monolith" | "rmgnh_shrine" | "vgnh_flame" | "absgnh_sanctum" | "prgnh_throne" | "etgnh_spire" | "aurgnh_altar" | "glgnh_nexus" | "ffnh_altar" | "frofnh_altar" | "abyfnh_monolith" | "rmfnh_shrine" | "vfnh_flame" | "absfnh_sanctum" | "prfnh_throne" | "etfnh_spire" | "aurfnh_altar" | "glfnh_nexus" | "frodnh_altar" | "abydnh_monolith" | "rmdnh_shrine" | "vdnh_flame" | "absdnh_sanctum" | "prdnh_throne" | "etdnh_spire" | "aurdnh_altar" | "gldnh_nexus" | "fbnh_altar" | "frobnh_altar" | "abybnh_monolith" | "rmbnh_shrine" | "vbnh_flame" | "absbnh_sanctum" | "prbnh_throne" | "etbnh_spire" | "aurbnh_altar" | "glbnh_nexus" | "fwmh_altar" | "frowmh_altar" | "abywmh_monolith" | "rmwmh_shrine" | "vwmh_flame" | "abswmh_sanctum" | "prwmh_throne" | "etwmh_spire" | "aurwmh_altar" | "glwmh_nexus" | "fvmh_altar" | "frovmh_altar" | "abyvmh_monolith" | "rmvmh_shrine" | "vvmh_flame" | "absvmh_sanctum" | "prvmh_throne" | "etvmh_spire" | "aurvmh_altar" | "glvmh_nexus" | "ftmh_altar" | "frotmh_altar" | "abytmh_monolith" | "rmtmh_shrine" | "vtmh_flame" | "abstmh_sanctum" | "prtmh_throne" | "ettmh_spire" | "aurtmh_altar" | "gltmh_nexus" | "fsmh_altar" | "frosmh_altar" | "abysmh_monolith" | "rmsmh_shrine" | "vsmh_flame" | "abssmh_sanctum" | "prsmh_throne" | "etsmh_spire" | "aursmh_altar" | "glsmh_nexus" | "frmh_altar" | "frormh_altar" | "abyrmh_monolith" | "rmrmh_shrine" | "vrmh_flame" | "absrmh_sanctum" | "prrmh_throne" | "etrmh_spire" | "aurrmh_altar" | "glrmh_nexus" | "fpmh_altar" | "fropmh_altar" | "abypmh_monolith" | "rmpmh_shrine" | "vpmh_flame" | "abspmh_sanctum" | "prpmh_throne" | "etpmh_spire" | "aurpmh_altar" | "glpmh_nexus" | "fnmh_altar" | "fronmh_altar" | "abynmh_monolith" | "rmnmh_shrine" | "vnmh_flame" | "absnmh_sanctum" | "prnmh_throne" | "etnmh_spire" | "aurnmh_altar" | "glnmh_nexus" | "fmmh_altar" | "frommh_altar" | "abymmh_monolith" | "rmmmh_shrine" | "vmmh_flame" | "absmmh_sanctum" | "prmmh_throne" | "etmmh_spire" | "aurmmh_altar" | "glmmh_nexus" | "frolmh_altar" | "abylmh_monolith" | "rmlmh_shrine" | "vlmh_flame" | "abslmh_sanctum" | "prlmh_throne" | "etlmh_spire" | "aurlmh_altar" | "gllmh_nexus" | "fkmh_altar" | "frokmh_altar" | "abykmh_monolith" | "rmkmh_shrine" | "vkmh_flame" | "abskmh_sanctum" | "prkmh_throne" | "etkmh_spire" | "aurkmh_altar" | "glkmh_nexus" | "fjmh_altar" | "frojmh_altar" | "abyjmh_monolith" | "rmjmh_shrine" | "vjmh_flame" | "absjmh_sanctum" | "prjmh_throne" | "etjmh_spire" | "aurjmh_altar" | "gljmh_nexus" | "fhmh_altar" | "frohmh_altar" | "abyhmh_monolith" | "rmhmh_shrine" | "vhmh_flame" | "abshmh_sanctum" | "prhmh_throne" | "ethmh_spire" | "aurhmh_altar" | "glhmh_nexus" | "fgmh_altar" | "frogmh_altar" | "abygmh_monolith" | "rmgmh_shrine" | "vgmh_flame" | "absgmh_sanctum" | "prgmh_throne" | "etgmh_spire" | "aurgmh_altar" | "glgmh_nexus" | "ffmh_altar" | "frofmh_altar" | "abyfmh_monolith" | "rmfmh_shrine" | "vfmh_flame" | "absfmh_sanctum" | "prfmh_throne" | "etfmh_spire" | "aurfmh_altar" | "glfmh_nexus" | "fdmh_altar" | "frodmh_altar" | "abydmh_monolith" | "rmdmh_shrine" | "vdmh_flame" | "absdmh_sanctum" | "prdmh_throne" | "etdmh_spire" | "aurdmh_altar" | "gldmh_nexus" | "fbmh_altar" | "frobmh_altar" | "abybmh_monolith" | "rmbmh_shrine" | "vbmh_flame" | "absbmh_sanctum" | "prbmh_throne" | "etbmh_spire" | "aurbmh_altar" | "glbmh_nexus" | "fwlh_altar" | "frowlh_altar" | "abywlh_monolith" | "rmwlh_shrine" | "vwlh_flame" | "abswlh_sanctum" | "prwlh_throne" | "etwlh_spire" | "aurwlh_altar" | "glwlh_nexus" | "fvlh_altar" | "frovlh_altar" | "abyvlh_monolith" | "rmvlh_shrine" | "vvlh_flame" | "absvlh_sanctum" | "prvlh_throne" | "etvlh_spire" | "aurvlh_altar" | "glvlh_nexus" | "frotlh_altar" | "abytlh_monolith" | "rmtlh_shrine" | "vtlh_flame" | "abstlh_sanctum" | "prtlh_throne" | "ettlh_spire" | "aurtlh_altar" | "gltlh_nexus" | "fslh_altar" | "froslh_altar" | "abyslh_monolith" | "rmslh_shrine" | "vslh_flame" | "absslh_sanctum" | "prslh_throne" | "etslh_spire" | "aurslh_altar" | "glslh_nexus" | "frlh_altar" | "frorlh_altar" | "abyrlh_monolith" | "rmrlh_shrine" | "vrlh_flame" | "absrlh_sanctum" | "prrlh_throne" | "etrlh_spire" | "aurrlh_altar" | "glrlh_nexus" | "fplh_altar" | "froplh_altar" | "abyplh_monolith" | "rmplh_shrine" | "vplh_flame" | "absplh_sanctum" | "prplh_throne" | "etplh_spire" | "aurplh_altar" | "glplh_nexus" | "fnlh_altar" | "fronlh_altar" | "abynlh_monolith" | "rmnlh_shrine" | "vnlh_flame" | "absnlh_sanctum" | "prnlh_throne" | "etnlh_spire" | "aurnlh_altar" | "glnlh_nexus" | "fmlh_altar" | "fromlh_altar" | "abymlh_monolith" | "rmmlh_shrine" | "vmlh_flame" | "absmlh_sanctum" | "prmlh_throne" | "etmlh_spire" | "aurmlh_altar" | "glmlh_nexus" | "fllh_altar" | "frollh_altar" | "abyllh_monolith" | "rmllh_shrine" | "vllh_flame" | "absllh_sanctum" | "prllh_throne" | "etllh_spire" | "aurllh_altar" | "glllh_nexus" | "fklh_altar" | "froklh_altar" | "abyklh_monolith" | "rmklh_shrine" | "vklh_flame" | "absklh_sanctum" | "prklh_throne" | "etklh_spire" | "aurklh_altar" | "glklh_nexus" | "fjlh_altar" | "frojlh_altar" | "abyjlh_monolith" | "rmjlh_shrine" | "vjlh_flame" | "absjlh_sanctum" | "prjlh_throne" | "etjlh_spire" | "aurjlh_altar" | "gljlh_nexus" | "fhlh_altar" | "frohlh_altar" | "abyhlh_monolith" | "rmhlh_shrine" | "vhlh_flame" | "abshlh_sanctum" | "prhlh_throne" | "ethlh_spire" | "aurhlh_altar" | "glhlh_nexus" | "froglh_altar" | "abyglh_monolith" | "rmglh_shrine" | "vglh_flame" | "absglh_sanctum" | "prglh_throne" | "etglh_spire" | "aurglh_altar" | "glglh_nexus" | "fflh_altar" | "froflh_altar" | "abyflh_monolith" | "rmflh_shrine" | "vflh_flame" | "absflh_sanctum" | "prflh_throne" | "etflh_spire" | "aurflh_altar" | "glflh_nexus" | "fdlh_altar" | "frodlh_altar" | "abydlh_monolith" | "rmdlh_shrine" | "vdlh_flame" | "absdlh_sanctum" | "prdlh_throne" | "etdlh_spire" | "aurdlh_altar" | "gldlh_nexus" | "fblh_altar" | "froblh_altar" | "abyblh_monolith" | "rmblh_shrine" | "vblh_flame" | "absblh_sanctum" | "prblh_throne" | "etblh_spire" | "aurblh_altar" | "glblh_nexus" | "fwkh_altar" | "frowkh_altar" | "abywkh_monolith" | "rmwkh_shrine" | "vwkh_flame" | "abswkh_sanctum" | "prwkh_throne" | "etwkh_spire" | "aurwkh_altar" | "glwkh_nexus" | "fvkh_altar" | "frovkh_altar" | "abyvkh_monolith" | "rmvkh_shrine" | "vvkh_flame" | "absvkh_sanctum" | "prvkh_throne" | "etvkh_spire" | "aurvkh_altar" | "glvkh_nexus" | "ftkh_altar" | "frotkh_altar" | "abytkh_monolith" | "rmtkh_shrine" | "vtkh_flame" | "abstkh_sanctum" | "prtkh_throne" | "ettkh_spire" | "aurtkh_altar" | "gltkh_nexus" | "fskh_altar" | "froskh_altar" | "abyskh_monolith" | "rmskh_shrine" | "vskh_flame" | "absskh_sanctum" | "prskh_throne" | "etskh_spire" | "aurskh_altar" | "glskh_nexus" | "frkh_altar" | "frorkh_altar" | "abyrkh_monolith" | "rmrkh_shrine" | "vrkh_flame" | "absrkh_sanctum" | "prrkh_throne" | "etrkh_spire" | "aurrkh_altar" | "glrkh_nexus" | "fpkh_altar" | "fropkh_altar" | "abypkh_monolith" | "rmpkh_shrine" | "vpkh_flame" | "abspkh_sanctum" | "prpkh_throne" | "etpkh_spire" | "aurpkh_altar" | "glpkh_nexus" | "fronkh_altar" | "abynkh_monolith" | "rmnkh_shrine" | "vnkh_flame" | "absnkh_sanctum" | "prnkh_throne" | "etnkh_spire" | "aurnkh_altar" | "glnkh_nexus" | "fmkh_altar" | "fromkh_altar" | "abymkh_monolith" | "rmmkh_shrine" | "vmkh_flame" | "absmkh_sanctum" | "prmkh_throne" | "etmkh_spire" | "aurmkh_altar" | "glmkh_nexus" | "flkh_altar" | "frolkh_altar" | "abylkh_monolith" | "rmlkh_shrine" | "vlkh_flame" | "abslkh_sanctum" | "prlkh_throne" | "etlkh_spire" | "aurlkh_altar" | "gllkh_nexus" | "fkkh_altar" | "frokkh_altar" | "abykkh_monolith" | "rmkkh_shrine" | "vkkh_flame" | "abskkh_sanctum" | "prkkh_throne" | "etkkh_spire" | "aurkkh_altar" | "glkkh_nexus" | "fjkh_altar" | "frojkh_altar" | "abyjkh_monolith" | "rmjkh_shrine" | "vjkh_flame" | "absjkh_sanctum" | "prjkh_throne" | "etjkh_spire" | "aurjkh_altar" | "gljkh_nexus" | "fhkh_altar" | "frohkh_altar" | "abyhkh_monolith" | "rmhkh_shrine" | "vhkh_flame" | "abshkh_sanctum" | "prhkh_throne" | "ethkh_spire" | "aurhkh_altar" | "glhkh_nexus" | "fgkh_altar" | "frogkh_altar" | "abygkh_monolith" | "rmgkh_shrine" | "vgkh_flame" | "absgkh_sanctum" | "prgkh_throne" | "etgkh_spire" | "aurgkh_altar" | "glgkh_nexus" | "ffkh_altar" | "frofkh_altar" | "abyfkh_monolith" | "rmfkh_shrine" | "vfkh_flame" | "absfkh_sanctum" | "prfkh_throne" | "etfkh_spire" | "aurfkh_altar" | "glfkh_nexus" | "fdkh_altar" | "frodkh_altar" | "abydkh_monolith" | "rmdkh_shrine" | "vdkh_flame" | "absdkh_sanctum" | "prdkh_throne" | "etdkh_spire" | "aurdkh_altar" | "gldkh_nexus" | "fbkh_altar" | "frobkh_altar" | "abybkh_monolith" | "rmbkh_shrine" | "vbkh_flame" | "absbkh_sanctum" | "prbkh_throne" | "etbkh_spire" | "aurbkh_altar" | "glbkh_nexus" | "frowjh_altar" | "abywjh_monolith" | "rmwjh_shrine" | "vwjh_flame" | "abswjh_sanctum" | "prwjh_throne" | "etwjh_spire" | "aurwjh_altar" | "glwjh_nexus" | "fvjh_altar" | "frovjh_altar" | "abyvjh_monolith" | "rmvjh_shrine" | "vvjh_flame" | "absvjh_sanctum" | "prvjh_throne" | "etvjh_spire" | "aurvjh_altar" | "glvjh_nexus" | "ftjh_altar" | "frotjh_altar" | "abytjh_monolith" | "rmtjh_shrine" | "vtjh_flame" | "abstjh_sanctum" | "prtjh_throne" | "ettjh_spire" | "aurtjh_altar" | "gltjh_nexus" | "fsjh_altar" | "frosjh_altar" | "abysjh_monolith" | "rmsjh_shrine" | "vsjh_flame" | "abssjh_sanctum" | "prsjh_throne" | "etsjh_spire" | "aursjh_altar" | "glsjh_nexus" | "frjh_altar" | "frorjh_altar" | "abyrjh_monolith" | "rmrjh_shrine" | "vrjh_flame" | "absrjh_sanctum" | "prrjh_throne" | "etrjh_spire" | "aurrjh_altar" | "glrjh_nexus" | "fpjh_altar" | "fropjh_altar" | "abypjh_monolith" | "rmpjh_shrine" | "vpjh_flame" | "abspjh_sanctum" | "prpjh_throne" | "etpjh_spire" | "aurpjh_altar" | "glpjh_nexus" | "fnjh_altar" | "fronjh_altar" | "abynjh_monolith" | "rmnjh_shrine" | "vnjh_flame" | "absnjh_sanctum" | "prnjh_throne" | "etnjh_spire" | "aurnjh_altar" | "glnjh_nexus" | "fmjh_altar" | "fromjh_altar" | "abymjh_monolith" | "rmmjh_shrine" | "vmjh_flame" | "absmjh_sanctum" | "prmjh_throne" | "etmjh_spire" | "aurmjh_altar" | "glmjh_nexus" | "fljh_altar" | "froljh_altar" | "abyljh_monolith" | "rmljh_shrine" | "vljh_flame" | "absljh_sanctum" | "prljh_throne" | "etljh_spire" | "aurljh_altar" | "glljh_nexus" | "fkjh_altar" | "frokjh_altar" | "abykjh_monolith" | "rmkjh_shrine" | "vkjh_flame" | "abskjh_sanctum" | "prkjh_throne" | "etkjh_spire" | "aurkjh_altar" | "glkjh_nexus" | "frojjh_altar" | "abyjjh_monolith" | "rmjjh_shrine" | "vjjh_flame" | "absjjh_sanctum" | "prjjh_throne" | "etjjh_spire" | "aurjjh_altar" | "gljjh_nexus" | "fhjh_altar" | "frohjh_altar" | "abyhjh_monolith" | "rmhjh_shrine" | "vhjh_flame" | "abshjh_sanctum" | "prhjh_throne" | "ethjh_spire" | "aurhjh_altar" | "glhjh_nexus" | "fgjh_altar" | "frogjh_altar" | "abygjh_monolith" | "rmgjh_shrine" | "vgjh_flame" | "absgjh_sanctum" | "prgjh_throne" | "etgjh_spire" | "aurgjh_altar" | "glgjh_nexus" | "ffjh_altar" | "frofjh_altar" | "abyfjh_monolith" | "rmfjh_shrine" | "vfjh_flame" | "absfjh_sanctum" | "prfjh_throne" | "etfjh_spire" | "aurfjh_altar" | "glfjh_nexus" | "fdjh_altar" | "frodjh_altar" | "abydjh_monolith" | "rmdjh_shrine" | "vdjh_flame" | "absdjh_sanctum" | "prdjh_throne" | "etdjh_spire" | "aurdjh_altar" | "gldjh_nexus" | "fbjh_altar" | "frobjh_altar" | "abybjh_monolith" | "rmbjh_shrine" | "vbjh_flame" | "absbjh_sanctum" | "prbjh_throne" | "etbjh_spire" | "aurbjh_altar" | "glbjh_nexus" | "fwhh_altar" | "frowhh_altar" | "abywhh_monolith" | "rmwhh_shrine" | "vwhh_flame" | "abswhh_sanctum" | "prwhh_throne" | "etwhh_spire" | "aurwhh_altar" | "glwhh_nexus" | "fvhh_altar" | "frovhh_altar" | "abyvhh_monolith" | "rmvhh_shrine" | "vvhh_flame" | "absvhh_sanctum" | "prvhh_throne" | "etvhh_spire" | "aurvhh_altar" | "glvhh_nexus" | "fthh_altar" | "frothh_altar" | "abythh_monolith" | "rmthh_shrine" | "vthh_flame" | "absthh_sanctum" | "prthh_throne" | "etthh_spire" | "aurthh_altar" | "glthh_nexus" | "fshh_altar" | "froshh_altar" | "abyshh_monolith" | "rmshh_shrine" | "vshh_flame" | "absshh_sanctum" | "prshh_throne" | "etshh_spire" | "aurshh_altar" | "glshh_nexus" | "frorhh_altar" | "abyrhh_monolith" | "rmrhh_shrine" | "vrhh_flame" | "absrhh_sanctum" | "prrhh_throne" | "etrhh_spire" | "aurrhh_altar" | "glrhh_nexus" | "fphh_altar" | "frophh_altar" | "abyphh_monolith" | "rmphh_shrine" | "vphh_flame" | "absphh_sanctum" | "prphh_throne" | "etphh_spire" | "aurphh_altar" | "glphh_nexus" | "fnhh_altar" | "fronhh_altar" | "abynhh_monolith" | "rmnhh_shrine" | "vnhh_flame" | "absnhh_sanctum" | "prnhh_throne" | "etnhh_spire" | "aurnhh_altar" | "glnhh_nexus" | "fmhh_altar" | "fromhh_altar" | "abymhh_monolith" | "rmmhh_shrine" | "vmhh_flame" | "absmhh_sanctum" | "prmhh_throne" | "etmhh_spire" | "aurmhh_altar" | "glmhh_nexus" | "flhh_altar" | "frolhh_altar" | "abylhh_monolith" | "rmlhh_shrine" | "vlhh_flame" | "abslhh_sanctum" | "prlhh_throne" | "etlhh_spire" | "aurlhh_altar" | "gllhh_nexus" | "fkhh_altar" | "frokhh_altar" | "abykhh_monolith" | "rmkhh_shrine" | "vkhh_flame" | "abskhh_sanctum" | "prkhh_throne" | "etkhh_spire" | "aurkhh_altar" | "glkhh_nexus" | "fjhh_altar" | "frojhh_altar" | "abyjhh_monolith" | "rmjhh_shrine" | "vjhh_flame" | "absjhh_sanctum" | "prjhh_throne" | "etjhh_spire" | "aurjhh_altar" | "gljhh_nexus" | "fhhh_altar" | "frohhh_altar" | "abyhhh_monolith" | "rmhhh_shrine" | "vhhh_flame" | "abshhh_sanctum" | "prhhh_throne" | "ethhh_spire" | "aurhhh_altar" | "glhhh_nexus" | "fghh_altar" | "froghh_altar" | "abyghh_monolith" | "rmghh_shrine" | "vghh_flame" | "absghh_sanctum" | "prghh_throne" | "etghh_spire" | "aurghh_altar" | "glghh_nexus" | "ffhh_altar" | "frofhh_altar" | "abyfhh_monolith" | "rmfhh_shrine" | "vfhh_flame" | "absfhh_sanctum" | "prfhh_throne" | "etfhh_spire" | "aurfhh_altar" | "glfhh_nexus" | "frodhh_altar" | "abydhh_monolith" | "rmdhh_shrine" | "vdhh_flame" | "absdhh_sanctum" | "prdhh_throne" | "etdhh_spire" | "aurdhh_altar" | "gldhh_nexus" | "fbhh_altar" | "frobhh_altar" | "abybhh_monolith" | "rmbhh_shrine" | "vbhh_flame" | "absbhh_sanctum" | "prbhh_throne" | "etbhh_spire" | "aurbhh_altar" | "glbhh_nexus" | "fwgh_altar" | "frowgh_altar" | "abywgh_monolith" | "rmwgh_shrine" | "vwgh_flame" | "abswgh_sanctum" | "prwgh_throne" | "etwgh_spire" | "aurwgh_altar" | "glwgh_nexus" | "fvgh_altar" | "frovgh_altar" | "abyvgh_monolith" | "rmvgh_shrine" | "vvgh_flame" | "absvgh_sanctum" | "prvgh_throne" | "etvgh_spire" | "aurvgh_altar" | "glvgh_nexus" | "ftgh_altar" | "frotgh_altar" | "abytgh_monolith" | "rmtgh_shrine" | "vtgh_flame" | "abstgh_sanctum" | "prtgh_throne" | "ettgh_spire" | "aurtgh_altar" | "gltgh_nexus" | "fsgh_altar" | "frosgh_altar" | "abysgh_monolith" | "rmsgh_shrine" | "vsgh_flame" | "abssgh_sanctum" | "prsgh_throne" | "etsgh_spire" | "aursgh_altar" | "glsgh_nexus" | "frgh_altar" | "frorgh_altar" | "abyrgh_monolith" | "rmrgh_shrine" | "vrgh_flame" | "absrgh_sanctum" | "prrgh_throne" | "etrgh_spire" | "aurrgh_altar" | "glrgh_nexus" | "fpgh_altar" | "fropgh_altar" | "abypgh_monolith" | "rmpgh_shrine" | "vpgh_flame" | "abspgh_sanctum" | "prpgh_throne" | "etpgh_spire" | "aurpgh_altar" | "glpgh_nexus" | "fmgh_altar" | "fromgh_altar" | "abymgh_monolith" | "rmmgh_shrine" | "vmgh_flame" | "absmgh_sanctum" | "prmgh_throne" | "etmgh_spire" | "aurmgh_altar" | "glmgh_nexus" | "frolgh_altar" | "abylgh_monolith" | "rmlgh_shrine" | "vlgh_flame" | "abslgh_sanctum" | "prlgh_throne" | "etlgh_spire" | "aurlgh_altar" | "gllgh_nexus" | "fkgh_altar" | "frokgh_altar" | "abykgh_monolith" | "rmkgh_shrine" | "vkgh_flame" | "abskgh_sanctum" | "prkgh_throne" | "etkgh_spire" | "aurkgh_altar" | "glkgh_nexus" | "fjgh_altar" | "frojgh_altar" | "abyjgh_monolith" | "rmjgh_shrine" | "vjgh_flame" | "absjgh_sanctum" | "prjgh_throne" | "etjgh_spire" | "aurjgh_altar" | "gljgh_nexus" | "fhgh_altar" | "frohgh_altar" | "abyhgh_monolith" | "rmhgh_shrine" | "vhgh_flame" | "abshgh_sanctum" | "prhgh_throne" | "ethgh_spire" | "aurhgh_altar" | "glhgh_nexus" | "fggh_altar" | "froggh_altar" | "abyggh_monolith" | "rmggh_shrine" | "vggh_flame" | "absggh_sanctum" | "prggh_throne" | "etggh_spire" | "aurggh_altar" | "glggh_nexus" | "ffgh_altar" | "frofgh_altar" | "abyfgh_monolith" | "rmfgh_shrine" | "vfgh_flame" | "absfgh_sanctum" | "prfgh_throne" | "etfgh_spire" | "aurfgh_altar" | "glfgh_nexus" | "fdgh_altar" | "frodgh_altar" | "abydgh_monolith" | "rmdgh_shrine" | "vdgh_flame" | "absdgh_sanctum" | "prdgh_throne" | "etdgh_spire" | "aurdgh_altar" | "gldgh_nexus" | "fbgh_altar" | "frobgh_altar" | "abybgh_monolith" | "rmbgh_shrine" | "vbgh_flame" | "absbgh_sanctum" | "prbgh_throne" | "etbgh_spire" | "aurbgh_altar" | "glbgh_nexus" | "fwfh_altar" | "frowfh_altar" | "abywfh_monolith" | "rmwfh_shrine" | "vwfh_flame" | "abswfh_sanctum" | "prwfh_throne" | "etwfh_spire" | "aurwfh_altar" | "glwfh_nexus" | "fvfh_altar" | "frovfh_altar" | "abyvfh_monolith" | "rmvfh_shrine" | "vvfh_flame" | "absvfh_sanctum" | "prvfh_throne" | "etvfh_spire" | "aurvfh_altar" | "glvfh_nexus" | "frotfh_altar" | "abytfh_monolith" | "rmtfh_shrine" | "vtfh_flame" | "abstfh_sanctum" | "prtfh_throne" | "ettfh_spire" | "aurtfh_altar" | "gltfh_nexus" | "fsfh_altar" | "frosfh_altar" | "abysfh_monolith" | "rmsfh_shrine" | "vsfh_flame" | "abssfh_sanctum" | "prsfh_throne" | "etsfh_spire" | "aursfh_altar" | "glsfh_nexus" | "frfh_altar" | "frorfh_altar" | "abyrfh_monolith" | "rmrfh_shrine" | "vrfh_flame" | "absrfh_sanctum" | "prrfh_throne" | "etrfh_spire" | "aurrfh_altar" | "glrfh_nexus" | "fpfh_altar" | "fropfh_altar" | "abypfh_monolith" | "rmpfh_shrine" | "vpfh_flame" | "abspfh_sanctum" | "prpfh_throne" | "etpfh_spire" | "aurpfh_altar" | "glpfh_nexus" | "fnfh_altar" | "fronfh_altar" | "abynfh_monolith" | "rmnfh_shrine" | "vnfh_flame" | "absnfh_sanctum" | "prnfh_throne" | "etnfh_spire" | "aurnfh_altar" | "glnfh_nexus" | "fmfh_altar" | "fromfh_altar" | "abymfh_monolith" | "rmmfh_shrine" | "vmfh_flame" | "absmfh_sanctum" | "prmfh_throne" | "etmfh_spire" | "aurmfh_altar" | "glmfh_nexus" | "flfh_altar" | "frolfh_altar" | "abylfh_monolith" | "rmlfh_shrine" | "vlfh_flame" | "abslfh_sanctum" | "prlfh_throne" | "etlfh_spire" | "aurlfh_altar" | "gllfh_nexus" | "fkfh_altar" | "frokfh_altar" | "abykfh_monolith" | "rmkfh_shrine" | "vkfh_flame" | "abskfh_sanctum" | "prkfh_throne" | "etkfh_spire" | "aurkfh_altar" | "glkfh_nexus" | "fjfh_altar" | "frojfh_altar" | "abyjfh_monolith" | "rmjfh_shrine" | "vjfh_flame" | "absjfh_sanctum" | "prjfh_throne" | "etjfh_spire" | "aurjfh_altar" | "gljfh_nexus" | "fhfh_altar" | "frohfh_altar" | "abyhfh_monolith" | "rmhfh_shrine" | "vhfh_flame" | "abshfh_sanctum" | "prhfh_throne" | "ethfh_spire" | "aurhfh_altar" | "glhfh_nexus" | "frogfh_altar" | "abygfh_monolith" | "rmgfh_shrine" | "vgfh_flame" | "absgfh_sanctum" | "prgfh_throne" | "etgfh_spire" | "aurgfh_altar" | "glgfh_nexus" | "fffh_altar" | "froffh_altar" | "abyffh_monolith" | "rmffh_shrine" | "vffh_flame" | "absffh_sanctum" | "prffh_throne" | "etffh_spire" | "aurffh_altar" | "glffh_nexus" | "fdfh_altar" | "frodfh_altar" | "abydfh_monolith" | "rmdfh_shrine" | "vdfh_flame" | "absdfh_sanctum" | "prdfh_throne" | "etdfh_spire" | "aurdfh_altar" | "gldfh_nexus" | "fbfh_altar" | "frobfh_altar" | "abybfh_monolith" | "rmbfh_shrine" | "vbfh_flame" | "absbfh_sanctum" | "prbfh_throne" | "etbfh_spire" | "aurbfh_altar" | "glbfh_nexus" | "fwdh_altar" | "frowdh_altar" | "abywdh_monolith" | "rmwdh_shrine" | "vwdh_flame" | "abswdh_sanctum" | "prwdh_throne" | "etwdh_spire" | "aurwdh_altar" | "glwdh_nexus" | "fvdh_altar" | "frovdh_altar" | "abyvdh_monolith" | "rmvdh_shrine" | "vvdh_flame" | "absvdh_sanctum" | "prvdh_throne" | "etvdh_spire" | "aurvdh_altar" | "glvdh_nexus" | "ftdh_altar" | "frotdh_altar" | "abytdh_monolith" | "rmtdh_shrine" | "vtdh_flame" | "abstdh_sanctum" | "prtdh_throne" | "ettdh_spire" | "aurtdh_altar" | "gltdh_nexus" | "fsdh_altar" | "frosdh_altar" | "abysdh_monolith" | "rmsdh_shrine" | "vsdh_flame" | "abssdh_sanctum" | "prsdh_throne" | "etsdh_spire" | "aursdh_altar" | "glsdh_nexus" | "frdh_altar" | "frordh_altar" | "abyrdh_monolith" | "rmrdh_shrine" | "vrdh_flame" | "absrdh_sanctum" | "prrdh_throne" | "etrdh_spire" | "aurrdh_altar" | "glrdh_nexus" | "fpdh_altar" | "fropdh_altar" | "abypdh_monolith" | "rmpdh_shrine" | "vpdh_flame" | "abspdh_sanctum" | "prpdh_throne" | "etpdh_spire" | "aurpdh_altar" | "glpdh_nexus" | "frondh_altar" | "abyndh_monolith" | "rmndh_shrine" | "vndh_flame" | "absndh_sanctum" | "prndh_throne" | "etndh_spire" | "aurndh_altar" | "glndh_nexus" | "fmdh_altar" | "fromdh_altar" | "abymdh_monolith" | "rmmdh_shrine" | "vmdh_flame" | "absmdh_sanctum" | "prmdh_throne" | "etmdh_spire" | "aurmdh_altar" | "glmdh_nexus" | "fldh_altar" | "froldh_altar" | "abyldh_monolith" | "rmldh_shrine" | "vldh_flame" | "absldh_sanctum" | "prldh_throne" | "etldh_spire" | "aurldh_altar" | "glldh_nexus" | "fkdh_altar" | "frokdh_altar" | "abykdh_monolith" | "rmkdh_shrine" | "vkdh_flame" | "abskdh_sanctum" | "prkdh_throne" | "etkdh_spire" | "aurkdh_altar" | "glkdh_nexus" | "fjdh_altar" | "frojdh_altar" | "abyjdh_monolith" | "rmjdh_shrine" | "vjdh_flame" | "absjdh_sanctum" | "prjdh_throne" | "etjdh_spire" | "aurjdh_altar" | "gljdh_nexus" | "fhdh_altar" | "frohdh_altar" | "abyhdh_monolith" | "rmhdh_shrine" | "vhdh_flame" | "abshdh_sanctum" | "prhdh_throne" | "ethdh_spire" | "aurhdh_altar" | "glhdh_nexus" | "fgdh_altar" | "frogdh_altar" | "abygdh_monolith" | "rmgdh_shrine" | "vgdh_flame" | "absgdh_sanctum" | "prgdh_throne" | "etgdh_spire" | "aurgdh_altar" | "glgdh_nexus" | "ffdh_altar" | "frofdh_altar" | "abyfdh_monolith" | "rmfdh_shrine" | "vfdh_flame" | "absfdh_sanctum" | "prfdh_throne" | "etfdh_spire" | "aurfdh_altar" | "glfdh_nexus" | "fddh_altar" | "froddh_altar" | "abyddh_monolith" | "rmddh_shrine" | "vddh_flame" | "absddh_sanctum" | "prddh_throne" | "etddh_spire" | "aurddh_altar" | "glddh_nexus" | "fbdh_altar" | "frobdh_altar" | "abybdh_monolith" | "rmbdh_shrine" | "vbdh_flame" | "absbdh_sanctum" | "prbdh_throne" | "etbdh_spire" | "aurbdh_altar" | "glbdh_nexus" | "frowbh_altar" | "abywbh_monolith" | "rmwbh_shrine" | "vwbh_flame" | "abswbh_sanctum" | "prwbh_throne" | "etwbh_spire" | "aurwbh_altar" | "glwbh_nexus" | "fvbh_altar" | "frovbh_altar" | "abyvbh_monolith" | "rmvbh_shrine" | "vvbh_flame" | "absvbh_sanctum" | "prvbh_throne" | "etvbh_spire" | "aurvbh_altar" | "glvbh_nexus" | "ftbh_altar" | "frotbh_altar" | "abytbh_monolith" | "rmtbh_shrine" | "vtbh_flame" | "abstbh_sanctum" | "prtbh_throne" | "ettbh_spire" | "aurtbh_altar" | "gltbh_nexus" | "fsbh_altar" | "frosbh_altar" | "abysbh_monolith" | "rmsbh_shrine" | "vsbh_flame" | "abssbh_sanctum" | "prsbh_throne" | "etsbh_spire" | "aursbh_altar" | "glsbh_nexus" | "frbh_altar" | "frorbh_altar" | "abyrbh_monolith" | "rmrbh_shrine" | "vrbh_flame" | "absrbh_sanctum" | "prrbh_throne" | "etrbh_spire" | "aurrbh_altar" | "glrbh_nexus" | "fpbh_altar" | "fropbh_altar" | "abypbh_monolith" | "rmpbh_shrine" | "vpbh_flame" | "abspbh_sanctum" | "prpbh_throne" | "etpbh_spire" | "aurpbh_altar" | "glpbh_nexus" | "fnbh_altar" | "fronbh_altar" | "abynbh_monolith" | "rmnbh_shrine" | "vnbh_flame" | "absnbh_sanctum" | "prnbh_throne" | "etnbh_spire" | "aurnbh_altar" | "glnbh_nexus" | "fmbh_altar" | "frombh_altar" | "abymbh_monolith" | "rmmbh_shrine" | "vmbh_flame" | "absmbh_sanctum" | "prmbh_throne" | "etmbh_spire" | "aurmbh_altar" | "glmbh_nexus" | "flbh_altar" | "frolbh_altar" | "abylbh_monolith" | "rmlbh_shrine" | "vlbh_flame" | "abslbh_sanctum" | "prlbh_throne" | "etlbh_spire" | "aurlbh_altar" | "gllbh_nexus" | "fkbh_altar" | "frokbh_altar" | "abykbh_monolith" | "rmkbh_shrine" | "vkbh_flame" | "abskbh_sanctum" | "prkbh_throne" | "etkbh_spire" | "aurkbh_altar" | "glkbh_nexus" | "frojbh_altar" | "abyjbh_monolith" | "rmjbh_shrine" | "vjbh_flame" | "absjbh_sanctum" | "prjbh_throne" | "etjbh_spire" | "aurjbh_altar" | "gljbh_nexus" | "fhbh_altar" | "frohbh_altar" | "abyhbh_monolith" | "rmhbh_shrine" | "vhbh_flame" | "abshbh_sanctum" | "prhbh_throne" | "ethbh_spire" | "aurhbh_altar" | "glhbh_nexus" | "fgbh_altar" | "frogbh_altar" | "abygbh_monolith" | "rmgbh_shrine" | "vgbh_flame" | "absgbh_sanctum" | "prgbh_throne" | "etgbh_spire" | "aurgbh_altar" | "glgbh_nexus" | "ffbh_altar" | "frofbh_altar" | "abyfbh_monolith" | "rmfbh_shrine" | "vfbh_flame" | "absfbh_sanctum" | "prfbh_throne" | "etfbh_spire" | "aurfbh_altar" | "glfbh_nexus" | "fdbh_altar" | "frodbh_altar" | "abydbh_monolith" | "rmdbh_shrine" | "vdbh_flame" | "absdbh_sanctum" | "prdbh_throne" | "etdbh_spire" | "aurdbh_altar" | "gldbh_nexus" | "fbbh_altar" | "frobbh_altar" | "abybbh_monolith" | "rmbbh_shrine" | "vbbh_flame" | "absbbh_sanctum" | "prbbh_throne" | "etbbh_spire" | "aurbbh_altar" | "glbbh_nexus" | "fwwg_altar" | "frowwg_altar" | "abywwg_monolith" | "rmwwg_shrine" | "vwwg_flame" | "abswwg_sanctum" | "prwwg_throne" | "etwwg_spire" | "aurwwg_altar" | "glwwg_nexus" | "fvwg_altar" | "frovwg_altar" | "abyvwg_monolith" | "rmvwg_shrine" | "vvwg_flame" | "absvwg_sanctum" | "prvwg_throne" | "etvwg_spire" | "aurvwg_altar" | "glvwg_nexus" | "fswg_altar" | "froswg_altar" | "abyswg_monolith" | "rmswg_shrine" | "vswg_flame" | "absswg_sanctum" | "prswg_throne" | "etswg_spire" | "aurswg_altar" | "glswg_nexus" | "frorwg_altar" | "abyrwg_monolith" | "rmrwg_shrine" | "vrwg_flame" | "absrwg_sanctum" | "prrwg_throne" | "etrwg_spire" | "aurrwg_altar" | "glrwg_nexus" | "fpwg_altar" | "fropwg_altar" | "abypwg_monolith" | "rmpwg_shrine" | "vpwg_flame" | "abspwg_sanctum" | "prpwg_throne" | "etpwg_spire" | "aurpwg_altar" | "glpwg_nexus" | "fnwg_altar" | "fronwg_altar" | "abynwg_monolith" | "rmnwg_shrine" | "vnwg_flame" | "absnwg_sanctum" | "prnwg_throne" | "etnwg_spire" | "aurnwg_altar" | "glnwg_nexus" | "fmwg_altar" | "fromwg_altar" | "abymwg_monolith" | "rmmwg_shrine" | "vmwg_flame" | "absmwg_sanctum" | "prmwg_throne" | "etmwg_spire" | "aurmwg_altar" | "glmwg_nexus" | "flwg_altar" | "frolwg_altar" | "abylwg_monolith" | "rmlwg_shrine" | "vlwg_flame" | "abslwg_sanctum" | "prlwg_throne" | "etlwg_spire" | "aurlwg_altar" | "gllwg_nexus" | "fkwg_altar" | "frokwg_altar" | "abykwg_monolith" | "rmkwg_shrine" | "vkwg_flame" | "abskwg_sanctum" | "prkwg_throne" | "etkwg_spire" | "aurkwg_altar" | "glkwg_nexus" | "fjwg_altar" | "frojwg_altar" | "abyjwg_monolith" | "rmjwg_shrine" | "vjwg_flame" | "absjwg_sanctum" | "prjwg_throne" | "etjwg_spire" | "aurjwg_altar" | "gljwg_nexus" | "fhwg_altar" | "frohwg_altar" | "abyhwg_monolith" | "rmhwg_shrine" | "vhwg_flame" | "abshwg_sanctum" | "prhwg_throne" | "ethwg_spire" | "aurhwg_altar" | "glhwg_nexus" | "fgwg_altar" | "frogwg_altar" | "abygwg_monolith" | "rmgwg_shrine" | "vgwg_flame" | "absgwg_sanctum" | "prgwg_throne" | "etgwg_spire" | "aurgwg_altar" | "glgwg_nexus" | "ffwg_altar" | "frofwg_altar" | "abyfwg_monolith" | "rmfwg_shrine" | "vfwg_flame" | "absfwg_sanctum" | "prfwg_throne" | "etfwg_spire" | "aurfwg_altar" | "glfwg_nexus" | "frodwg_altar" | "abydwg_monolith" | "rmdwg_shrine" | "vdwg_flame" | "absdwg_sanctum" | "prdwg_throne" | "etdwg_spire" | "aurdwg_altar" | "gldwg_nexus" | "fbwg_altar" | "frobwg_altar" | "abybwg_monolith" | "rmbwg_shrine" | "vbwg_flame" | "absbwg_sanctum" | "prbwg_throne" | "etbwg_spire" | "aurbwg_altar" | "glbwg_nexus" | "fwvg_altar" | "frowvg_altar" | "abywvg_monolith" | "rmwvg_shrine" | "vwvg_flame" | "abswvg_sanctum" | "prwvg_throne" | "etwvg_spire" | "aurwvg_altar" | "glwvg_nexus" | "fvvg_altar" | "frovvg_altar" | "abyvvg_monolith" | "rmvvg_shrine" | "vvvg_flame" | "absvvg_sanctum" | "prvvg_throne" | "etvvg_spire" | "aurvvg_altar" | "glvvg_nexus" | "ftvg_altar" | "frotvg_altar" | "abytvg_monolith" | "rmtvg_shrine" | "vtvg_flame" | "abstvg_sanctum" | "prtvg_throne" | "ettvg_spire" | "aurtvg_altar" | "gltvg_nexus" | "fsvg_altar" | "frosvg_altar" | "abysvg_monolith" | "rmsvg_shrine" | "vsvg_flame" | "abssvg_sanctum" | "prsvg_throne" | "etsvg_spire" | "aursvg_altar" | "glsvg_nexus" | "frvg_altar" | "frorvg_altar" | "abyrvg_monolith" | "rmrvg_shrine" | "vrvg_flame" | "absrvg_sanctum" | "prrvg_throne" | "etrvg_spire" | "aurrvg_altar" | "glrvg_nexus" | "fpvg_altar" | "fropvg_altar" | "abypvg_monolith" | "rmpvg_shrine" | "vpvg_flame" | "abspvg_sanctum" | "prpvg_throne" | "etpvg_spire" | "aurpvg_altar" | "glpvg_nexus" | "fnvg_altar" | "fronvg_altar" | "abynvg_monolith" | "rmnvg_shrine" | "vnvg_flame" | "absnvg_sanctum" | "prnvg_throne" | "etnvg_spire" | "aurnvg_altar" | "glnvg_nexus" | "fmvg_altar" | "fromvg_altar" | "abymvg_monolith" | "rmmvg_shrine" | "vmvg_flame" | "absmvg_sanctum" | "prmvg_throne" | "etmvg_spire" | "aurmvg_altar" | "glmvg_nexus" | "frolvg_altar" | "abylvg_monolith" | "rmlvg_shrine" | "vlvg_flame" | "abslvg_sanctum" | "prlvg_throne" | "etlvg_spire" | "aurlvg_altar" | "gllvg_nexus" | "fkvg_altar" | "frokvg_altar" | "abykvg_monolith" | "rmkvg_shrine" | "vkvg_flame" | "abskvg_sanctum" | "prkvg_throne" | "etkvg_spire" | "aurkvg_altar" | "glkvg_nexus" | "fjvg_altar" | "frojvg_altar" | "abyjvg_monolith" | "rmjvg_shrine" | "vjvg_flame" | "absjvg_sanctum" | "prjvg_throne" | "etjvg_spire" | "aurjvg_altar" | "gljvg_nexus" | "fhvg_altar" | "frohvg_altar" | "abyhvg_monolith" | "rmhvg_shrine" | "vhvg_flame" | "abshvg_sanctum" | "prhvg_throne" | "ethvg_spire" | "aurhvg_altar" | "glhvg_nexus" | "fgvg_altar" | "frogvg_altar" | "abygvg_monolith" | "rmgvg_shrine" | "vgvg_flame" | "absgvg_sanctum" | "prgvg_throne" | "etgvg_spire" | "aurgvg_altar" | "glgvg_nexus" | "ffvg_altar" | "frofvg_altar" | "abyfvg_monolith" | "rmfvg_shrine" | "vfvg_flame" | "absfvg_sanctum" | "prfvg_throne" | "etfvg_spire" | "aurfvg_altar" | "glfvg_nexus" | "fdvg_altar" | "frodvg_altar" | "abydvg_monolith" | "rmdvg_shrine" | "vdvg_flame" | "absdvg_sanctum" | "prdvg_throne" | "etdvg_spire" | "aurdvg_altar" | "gldvg_nexus" | "fbvg_altar" | "frobvg_altar" | "abybvg_monolith" | "rmbvg_shrine" | "vbvg_flame" | "absbvg_sanctum" | "prbvg_throne" | "etbvg_spire" | "aurbvg_altar" | "glbvg_nexus" | "fwtg_altar" | "frowtg_altar" | "abywtg_monolith" | "rmwtg_shrine" | "vwtg_flame" | "abswtg_sanctum" | "prwtg_throne" | "etwtg_spire" | "aurwtg_altar" | "glwtg_nexus" | "fvtg_altar" | "frovtg_altar" | "abyvtg_monolith" | "rmvtg_shrine" | "vvtg_flame" | "absvtg_sanctum" | "prvtg_throne" | "etvtg_spire" | "aurvtg_altar" | "glvtg_nexus" | "frottg_altar" | "abyttg_monolith" | "rmttg_shrine" | "vttg_flame" | "absttg_sanctum" | "prttg_throne" | "etttg_spire" | "aurttg_altar" | "glttg_nexus" | "frtg_altar" | "frortg_altar" | "abyrtg_monolith" | "rmrtg_shrine" | "vrtg_flame" | "absrtg_sanctum" | "prrtg_throne" | "etrtg_spire" | "aurrtg_altar" | "glrtg_nexus" | "fptg_altar" | "froptg_altar" | "abyptg_monolith" | "rmptg_shrine" | "vptg_flame" | "absptg_sanctum" | "prptg_throne" | "etptg_spire" | "aurptg_altar" | "glptg_nexus" | "fntg_altar" | "frontg_altar" | "abyntg_monolith" | "rmntg_shrine" | "vntg_flame" | "absntg_sanctum" | "prntg_throne" | "etntg_spire" | "aurntg_altar" | "glntg_nexus" | "fmtg_altar" | "fromtg_altar" | "abymtg_monolith" | "rmmtg_shrine" | "vmtg_flame" | "absmtg_sanctum" | "prmtg_throne" | "etmtg_spire" | "aurmtg_altar" | "glmtg_nexus" | "fltg_altar" | "froltg_altar" | "abyltg_monolith" | "rmltg_shrine" | "vltg_flame" | "absltg_sanctum" | "prltg_throne" | "etltg_spire" | "aurltg_altar" | "glltg_nexus" | "fktg_altar" | "froktg_altar" | "abyktg_monolith" | "rmktg_shrine" | "vktg_flame" | "absktg_sanctum" | "prktg_throne" | "etktg_spire" | "aurktg_altar" | "glktg_nexus" | "fjtg_altar" | "frojtg_altar" | "abyjtg_monolith" | "rmjtg_shrine" | "vjtg_flame" | "absjtg_sanctum" | "prjtg_throne" | "etjtg_spire" | "aurjtg_altar" | "gljtg_nexus" | "fhtg_altar" | "frohtg_altar" | "abyhtg_monolith" | "rmhtg_shrine" | "vhtg_flame" | "abshtg_sanctum" | "prhtg_throne" | "ethtg_spire" | "aurhtg_altar" | "glhtg_nexus" | "frogtg_altar" | "abygtg_monolith" | "rmgtg_shrine" | "vgtg_flame" | "absgtg_sanctum" | "prgtg_throne" | "etgtg_spire" | "aurgtg_altar" | "glgtg_nexus" | "fftg_altar" | "froftg_altar" | "abyftg_monolith" | "rmftg_shrine" | "vftg_flame" | "absftg_sanctum" | "prftg_throne" | "etftg_spire" | "aurftg_altar" | "glftg_nexus" | "fdtg_altar" | "frodtg_altar" | "abydtg_monolith" | "rmdtg_shrine" | "vdtg_flame" | "absdtg_sanctum" | "prdtg_throne" | "etdtg_spire" | "aurdtg_altar" | "gldtg_nexus" | "fbtg_altar" | "frobtg_altar" | "abybtg_monolith" | "rmbtg_shrine" | "vbtg_flame" | "absbtg_sanctum" | "prbtg_throne" | "etbtg_spire" | "aurbtg_altar" | "glbtg_nexus" | "fwsg_altar" | "frowsg_altar" | "abywsg_monolith" | "rmwsg_shrine" | "vwsg_flame" | "abswsg_sanctum" | "prwsg_throne" | "etwsg_spire" | "aurwsg_altar" | "glwsg_nexus" | "fvsg_altar" | "frovsg_altar" | "abyvsg_monolith" | "rmvsg_shrine" | "vvsg_flame" | "absvsg_sanctum" | "prvsg_throne" | "etvsg_spire" | "aurvsg_altar" | "glvsg_nexus" | "ftsg_altar" | "frotsg_altar" | "abytsg_monolith" | "rmtsg_shrine" | "vtsg_flame" | "abstsg_sanctum" | "prtsg_throne" | "ettsg_spire" | "aurtsg_altar" | "gltsg_nexus" | "fssg_altar" | "frossg_altar" | "abyssg_monolith" | "rmssg_shrine" | "vssg_flame" | "absssg_sanctum" | "prssg_throne" | "etssg_spire" | "aurssg_altar" | "glssg_nexus" | "frsg_altar" | "frorsg_altar" | "abyrsg_monolith" | "rmrsg_shrine" | "vrsg_flame" | "absrsg_sanctum" | "prrsg_throne" | "etrsg_spire" | "aurrsg_altar" | "glrsg_nexus" | "fpsg_altar" | "fropsg_altar" | "abypsg_monolith" | "rmpsg_shrine" | "vpsg_flame" | "abspsg_sanctum" | "prpsg_throne" | "etpsg_spire" | "aurpsg_altar" | "glpsg_nexus" | "fronsg_altar" | "abynsg_monolith" | "rmnsg_shrine" | "vnsg_flame" | "absnsg_sanctum" | "prnsg_throne" | "etnsg_spire" | "aurnsg_altar" | "glnsg_nexus" | "fmsg_altar" | "fromsg_altar" | "abymsg_monolith" | "rmmsg_shrine" | "vmsg_flame" | "absmsg_sanctum" | "prmsg_throne" | "etmsg_spire" | "aurmsg_altar" | "glmsg_nexus" | "flsg_altar" | "frolsg_altar" | "abylsg_monolith" | "rmlsg_shrine" | "vlsg_flame" | "abslsg_sanctum" | "prlsg_throne" | "etlsg_spire" | "aurlsg_altar" | "gllsg_nexus" | "fksg_altar" | "froksg_altar" | "abyksg_monolith" | "rmksg_shrine" | "vksg_flame" | "absksg_sanctum" | "prksg_throne" | "etksg_spire" | "aurksg_altar" | "glksg_nexus" | "fjsg_altar" | "frojsg_altar" | "abyjsg_monolith" | "rmjsg_shrine" | "vjsg_flame" | "absjsg_sanctum" | "prjsg_throne" | "etjsg_spire" | "aurjsg_altar" | "gljsg_nexus" | "fhsg_altar" | "frohsg_altar" | "abyhsg_monolith" | "rmhsg_shrine" | "vhsg_flame" | "abshsg_sanctum" | "prhsg_throne" | "ethsg_spire" | "aurhsg_altar" | "glhsg_nexus" | "fgsg_altar" | "frogsg_altar" | "abygsg_monolith" | "rmgsg_shrine" | "vgsg_flame" | "absgsg_sanctum" | "prgsg_throne" | "etgsg_spire" | "aurgsg_altar" | "glgsg_nexus" | "ffsg_altar" | "frofsg_altar" | "abyfsg_monolith" | "rmfsg_shrine" | "vfsg_flame" | "absfsg_sanctum" | "prfsg_throne" | "etfsg_spire" | "aurfsg_altar" | "glfsg_nexus" | "fdsg_altar" | "frodsg_altar" | "abydsg_monolith" | "rmdsg_shrine" | "vdsg_flame" | "absdsg_sanctum" | "prdsg_throne" | "etdsg_spire" | "aurdsg_altar" | "gldsg_nexus" | "fbsg_altar" | "frobsg_altar" | "abybsg_monolith" | "rmbsg_shrine" | "vbsg_flame" | "absbsg_sanctum" | "prbsg_throne" | "etbsg_spire" | "aurbsg_altar" | "glbsg_nexus" | "frowrg_altar" | "abywrg_monolith" | "rmwrg_shrine" | "vwrg_flame" | "abswrg_sanctum" | "prwrg_throne" | "etwrg_spire" | "aurwrg_altar" | "glwrg_nexus" | "fvrg_altar" | "frovrg_altar" | "abyvrg_monolith" | "rmvrg_shrine" | "vvrg_flame" | "absvrg_sanctum" | "prvrg_throne" | "etvrg_spire" | "aurvrg_altar" | "glvrg_nexus" | "ftrg_altar" | "frotrg_altar" | "abytrg_monolith" | "rmtrg_shrine" | "vtrg_flame" | "abstrg_sanctum" | "prtrg_throne" | "ettrg_spire" | "aurtrg_altar" | "gltrg_nexus" | "frrg_altar" | "frorrg_altar" | "abyrrg_monolith" | "rmrrg_shrine" | "vrrg_flame" | "absrrg_sanctum" | "prrrg_throne" | "etrrg_spire" | "aurrrg_altar" | "glrrg_nexus" | "fnrg_altar" | "fronrg_altar" | "abynrg_monolith" | "rmnrg_shrine" | "vnrg_flame" | "absnrg_sanctum" | "prnrg_throne" | "etnrg_spire" | "aurnrg_altar" | "glnrg_nexus" | "flrg_altar" | "frolrg_altar" | "abylrg_monolith" | "rmlrg_shrine" | "vlrg_flame" | "abslrg_sanctum" | "prlrg_throne" | "etlrg_spire" | "aurlrg_altar" | "gllrg_nexus" | "fkrg_altar" | "frokrg_altar" | "abykrg_monolith" | "rmkrg_shrine" | "vkrg_flame" | "abskrg_sanctum" | "prkrg_throne" | "etkrg_spire" | "aurkrg_altar" | "glkrg_nexus" | "frojrg_altar" | "abyjrg_monolith" | "rmjrg_shrine" | "vjrg_flame" | "absjrg_sanctum" | "prjrg_throne" | "etjrg_spire" | "aurjrg_altar" | "gljrg_nexus" | "fhrg_altar" | "frohrg_altar" | "abyhrg_monolith" | "rmhrg_shrine" | "vhrg_flame" | "abshrg_sanctum" | "prhrg_throne" | "ethrg_spire" | "aurhrg_altar" | "glhrg_nexus" | "fgrg_altar" | "frogrg_altar" | "abygrg_monolith" | "rmgrg_shrine" | "vgrg_flame" | "absgrg_sanctum" | "prgrg_throne" | "etgrg_spire" | "aurgrg_altar" | "glgrg_nexus" | "ffrg_altar" | "frofrg_altar" | "abyfrg_monolith" | "rmfrg_shrine" | "vfrg_flame" | "absfrg_sanctum" | "prfrg_throne" | "etfrg_spire" | "aurfrg_altar" | "glfrg_nexus" | "fdrg_altar" | "frodrg_altar" | "abydrg_monolith" | "rmdrg_shrine" | "vdrg_flame" | "absdrg_sanctum" | "prdrg_throne" | "etdrg_spire" | "aurdrg_altar" | "gldrg_nexus" | "fbrg_altar" | "frobrg_altar" | "abybrg_monolith" | "rmbrg_shrine" | "vbrg_flame" | "absbrg_sanctum" | "prbrg_throne" | "etbrg_spire" | "aurbrg_altar" | "glbrg_nexus" | "fwpg_altar" | "frowpg_altar" | "abywpg_monolith" | "rmwpg_shrine" | "vwpg_flame" | "abswpg_sanctum" | "prwpg_throne" | "etwpg_spire" | "aurwpg_altar" | "glwpg_nexus" | "fvpg_altar" | "frovpg_altar" | "abyvpg_monolith" | "rmvpg_shrine" | "vvpg_flame" | "absvpg_sanctum" | "prvpg_throne" | "etvpg_spire" | "aurvpg_altar" | "glvpg_nexus" | "ftpg_altar" | "frotpg_altar" | "abytpg_monolith" | "rmtpg_shrine" | "vtpg_flame" | "abstpg_sanctum" | "prtpg_throne" | "ettpg_spire" | "aurtpg_altar" | "gltpg_nexus" | "fspg_altar" | "frospg_altar" | "abyspg_monolith" | "rmspg_shrine" | "vspg_flame" | "absspg_sanctum" | "prspg_throne" | "etspg_spire" | "aurspg_altar" | "glspg_nexus" | "frorpg_altar" | "abyrpg_monolith" | "rmrpg_shrine" | "vrpg_flame" | "absrpg_sanctum" | "prrpg_throne" | "etrpg_spire" | "aurrpg_altar" | "glrpg_nexus" | "fppg_altar" | "froppg_altar" | "abyppg_monolith" | "rmppg_shrine" | "vppg_flame" | "absppg_sanctum" | "prppg_throne" | "etppg_spire" | "aurppg_altar" | "glppg_nexus" | "fnpg_altar" | "fronpg_altar" | "abynpg_monolith" | "rmnpg_shrine" | "vnpg_flame" | "absnpg_sanctum" | "prnpg_throne" | "etnpg_spire" | "aurnpg_altar" | "glnpg_nexus" | "fmpg_altar" | "frompg_altar" | "abympg_monolith" | "rmmpg_shrine" | "vmpg_flame" | "absmpg_sanctum" | "prmpg_throne" | "etmpg_spire" | "aurmpg_altar" | "glmpg_nexus" | "flpg_altar" | "frolpg_altar" | "abylpg_monolith" | "rmlpg_shrine" | "vlpg_flame" | "abslpg_sanctum" | "prlpg_throne" | "etlpg_spire" | "aurlpg_altar" | "gllpg_nexus" | "fkpg_altar" | "frokpg_altar" | "abykpg_monolith" | "rmkpg_shrine" | "vkpg_flame" | "abskpg_sanctum" | "prkpg_throne" | "etkpg_spire" | "aurkpg_altar" | "glkpg_nexus" | "fjpg_altar" | "frojpg_altar" | "abyjpg_monolith" | "rmjpg_shrine" | "vjpg_flame" | "absjpg_sanctum" | "prjpg_throne" | "etjpg_spire" | "aurjpg_altar" | "gljpg_nexus" | "fhpg_altar" | "frohpg_altar" | "abyhpg_monolith" | "rmhpg_shrine" | "vhpg_flame" | "abshpg_sanctum" | "prhpg_throne" | "ethpg_spire" | "aurhpg_altar" | "glhpg_nexus" | "fgpg_altar" | "frogpg_altar" | "abygpg_monolith" | "rmgpg_shrine" | "vgpg_flame" | "absgpg_sanctum" | "prgpg_throne" | "etgpg_spire" | "aurgpg_altar" | "glgpg_nexus" | "ffpg_altar" | "frofpg_altar" | "abyfpg_monolith" | "rmfpg_shrine" | "vfpg_flame" | "absfpg_sanctum" | "prfpg_throne" | "etfpg_spire" | "aurfpg_altar" | "glfpg_nexus" | "frodpg_altar" | "abydpg_monolith" | "rmdpg_shrine" | "vdpg_flame" | "absdpg_sanctum" | "prdpg_throne" | "etdpg_spire" | "aurdpg_altar" | "gldpg_nexus" | "fbpg_altar" | "frobpg_altar" | "abybpg_monolith" | "rmbpg_shrine" | "vbpg_flame" | "absbpg_sanctum" | "prbpg_throne" | "etbpg_spire" | "aurbpg_altar" | "glbpg_nexus" | "fwng_altar" | "frowng_altar" | "abywng_monolith" | "rmwng_shrine" | "vwng_flame" | "abswng_sanctum" | "prwng_throne" | "etwng_spire" | "aurwng_altar" | "glwng_nexus" | "fvng_altar" | "frovng_altar" | "abyvng_monolith" | "rmvng_shrine" | "vvng_flame" | "absvng_sanctum" | "prvng_throne" | "etvng_spire" | "aurvng_altar" | "glvng_nexus" | "ftng_altar" | "frotng_altar" | "abytng_monolith" | "rmtng_shrine" | "vtng_flame" | "abstng_sanctum" | "prtng_throne" | "ettng_spire" | "aurtng_altar" | "gltng_nexus" | "fsng_altar" | "frosng_altar" | "abysng_monolith" | "rmsng_shrine" | "vsng_flame" | "abssng_sanctum" | "prsng_throne" | "etsng_spire" | "aursng_altar" | "glsng_nexus" | "frng_altar" | "frorng_altar" | "abyrng_monolith" | "rmrng_shrine" | "vrng_flame" | "absrng_sanctum" | "prrng_throne" | "etrng_spire" | "aurrng_altar" | "glrng_nexus" | "fpng_altar" | "fropng_altar" | "abypng_monolith" | "rmpng_shrine" | "vpng_flame" | "abspng_sanctum" | "prpng_throne" | "etpng_spire" | "aurpng_altar" | "glpng_nexus" | "fnng_altar" | "fronng_altar" | "abynng_monolith" | "rmnng_shrine" | "vnng_flame" | "absnng_sanctum" | "prnng_throne" | "etnng_spire" | "aurnng_altar" | "glnng_nexus" | "fmng_altar" | "fromng_altar" | "abymng_monolith" | "rmmng_shrine" | "vmng_flame" | "absmng_sanctum" | "prmng_throne" | "etmng_spire" | "aurmng_altar" | "glmng_nexus" | "frolng_altar" | "abylng_monolith" | "rmlng_shrine" | "vlng_flame" | "abslng_sanctum" | "prlng_throne" | "etlng_spire" | "aurlng_altar" | "gllng_nexus" | "fkng_altar" | "frokng_altar" | "abykng_monolith" | "rmkng_shrine" | "vkng_flame" | "abskng_sanctum" | "prkng_throne" | "etkng_spire" | "aurkng_altar" | "glkng_nexus" | "fhng_altar" | "frohng_altar" | "abyhng_monolith" | "rmhng_shrine" | "vhng_flame" | "abshng_sanctum" | "prhng_throne" | "ethng_spire" | "aurhng_altar" | "glhng_nexus" | "fgng_altar" | "frogng_altar" | "abygng_monolith" | "rmgng_shrine" | "vgng_flame" | "absgng_sanctum" | "prgng_throne" | "etgng_spire" | "aurgng_altar" | "glgng_nexus" | "ffng_altar" | "frofng_altar" | "abyfng_monolith" | "rmfng_shrine" | "vfng_flame" | "absfng_sanctum" | "prfng_throne" | "etfng_spire" | "aurfng_altar" | "glfng_nexus" | "fdng_altar" | "frodng_altar" | "abydng_monolith" | "rmdng_shrine" | "vdng_flame" | "absdng_sanctum" | "prdng_throne" | "etdng_spire" | "aurdng_altar" | "gldng_nexus" | "fbng_altar" | "frobng_altar" | "abybng_monolith" | "rmbng_shrine" | "vbng_flame" | "absbng_sanctum" | "prbng_throne" | "etbng_spire" | "aurbng_altar" | "glbng_nexus" | "fwmg_altar" | "frowmg_altar" | "abywmg_monolith" | "rmwmg_shrine" | "vwmg_flame" | "abswmg_sanctum" | "prwmg_throne" | "etwmg_spire" | "aurwmg_altar" | "glwmg_nexus" | "fvmg_altar" | "frovmg_altar" | "abyvmg_monolith" | "rmvmg_shrine" | "vvmg_flame" | "absvmg_sanctum" | "prvmg_throne" | "etvmg_spire" | "aurvmg_altar" | "glvmg_nexus" | "frotmg_altar" | "abytmg_monolith" | "rmtmg_shrine" | "vtmg_flame" | "abstmg_sanctum" | "prtmg_throne" | "ettmg_spire" | "aurtmg_altar" | "gltmg_nexus" | "fsmg_altar" | "frosmg_altar" | "abysmg_monolith" | "rmsmg_shrine" | "vsmg_flame" | "abssmg_sanctum" | "prsmg_throne" | "etsmg_spire" | "aursmg_altar" | "glsmg_nexus" | "frmg_altar" | "frormg_altar" | "abyrmg_monolith" | "rmrmg_shrine" | "vrmg_flame" | "absrmg_sanctum" | "prrmg_throne" | "etrmg_spire" | "aurrmg_altar" | "glrmg_nexus" | "fpmg_altar" | "fropmg_altar" | "abypmg_monolith" | "rmpmg_shrine" | "vpmg_flame" | "abspmg_sanctum" | "prpmg_throne" | "etpmg_spire" | "aurpmg_altar" | "glpmg_nexus" | "fnmg_altar" | "fronmg_altar" | "abynmg_monolith" | "rmnmg_shrine" | "vnmg_flame" | "absnmg_sanctum" | "prnmg_throne" | "etnmg_spire" | "aurnmg_altar" | "glnmg_nexus" | "fmmg_altar" | "frommg_altar" | "abymmg_monolith" | "rmmmg_shrine" | "vmmg_flame" | "absmmg_sanctum" | "prmmg_throne" | "etmmg_spire" | "aurmmg_altar" | "glmmg_nexus" | "flmg_altar" | "frolmg_altar" | "abylmg_monolith" | "rmlmg_shrine" | "vlmg_flame" | "abslmg_sanctum" | "prlmg_throne" | "etlmg_spire" | "aurlmg_altar" | "gllmg_nexus" | "fkmg_altar" | "frokmg_altar" | "abykmg_monolith" | "rmkmg_shrine" | "vkmg_flame" | "abskmg_sanctum" | "prkmg_throne" | "etkmg_spire" | "aurkmg_altar" | "glkmg_nexus" | "fjmg_altar" | "frojmg_altar" | "abyjmg_monolith" | "rmjmg_shrine" | "vjmg_flame" | "absjmg_sanctum" | "prjmg_throne" | "etjmg_spire" | "aurjmg_altar" | "gljmg_nexus" | "fhmg_altar" | "frohmg_altar" | "abyhmg_monolith" | "rmhmg_shrine" | "vhmg_flame" | "abshmg_sanctum" | "prhmg_throne" | "ethmg_spire" | "aurhmg_altar" | "glhmg_nexus" | "frogmg_altar" | "abygmg_monolith" | "rmgmg_shrine" | "vgmg_flame" | "absgmg_sanctum" | "prgmg_throne" | "etgmg_spire" | "aurgmg_altar" | "glgmg_nexus" | "fvgn_altar" | "frovgn_altar" | "abyvgn_monolith" | "rmvgn_shrine" | "vvgn_flame" | "absvgn_sanctum" | "prvgn_throne" | "etvgn_spire" | "aurvgn_altar" | "glvgn_nexus" | "fggn_altar" | "froggn_altar" | "abyggn_monolith" | "rmggn_shrine" | "vggn_flame" | "absggn_sanctum" | "prggn_throne" | "etggn_spire" | "aurggn_altar" | "glggn_nexus" | "frgn_altar" | "frorgn_altar" | "abyrgn_monolith" | "rmrgn_shrine" | "vrgn_flame" | "absrgn_sanctum" | "prrgn_throne" | "etrgn_spire" | "aurrgn_altar" | "glrgn_nexus" | "fatn_altar" | "froatn_altar" | "abyatn_monolith" | "rmatn_shrine" | "vatn_flame" | "absatn_sanctum" | "pratn_throne" | "etatn_spire" | "auratn_altar" | "glatn_nexus" | "fcgn_altar" | "frocgn_altar" | "abycgn_monolith" | "rmcgn_shrine" | "vcgn_flame" | "abscgn_sanctum" | "prcgn_throne" | "etcgn_spire" | "aurcgn_altar" | "glcgn_nexus" | "fsdg_altar" | "frosdg_altar" | "abysdg_monolith" | "rmsdg_shrine" | "vsdg_flame" | "abssdg_sanctum" | "prsdg_throne" | "etsdg_spire" | "aursdg_altar" | "glsdg_nexus" | "fglc_altar" | "froglc_altar" | "abyglc_monolith" | "rmglc_shrine" | "vglc_flame" | "absglc_sanctum" | "prglc_throne" | "etglc_spire" | "aurglc_altar" | "glglc_nexus" | "ftcg_altar" | "frotcg_altar" | "abytcg_monolith" | "rmtcg_shrine" | "vtcg_flame" | "abstcg_sanctum" | "prtcg_throne" | "ettcg_spire" | "aurtcg_altar" | "gltcg_nexus" | "fotn_altar" | "frootn_altar" | "abyotn_monolith" | "rmotn_shrine" | "votn_flame" | "absotn_sanctum" | "protn_throne" | "etotn_spire" | "aurotn_altar" | "glotn_nexus" | "fhfn_altar" | "frohfn_altar" | "abyhfn_monolith" | "rmhfn_shrine" | "vhfn_flame" | "abshfn_sanctum" | "prhfn_throne" | "ethfn_spire" | "aurhfn_altar" | "glhfn_nexus" | "fntn_altar" | "frontn_altar" | "abyntn_monolith" | "rmntn_shrine" | "vntn_flame" | "absntn_sanctum" | "prntn_throne" | "etntn_spire" | "aurntn_altar" | "glntn_nexus" | "froefn_altar" | "abyefn_monolith" | "rmefn_shrine" | "vefn_flame" | "absefn_sanctum" | "prefn_throne" | "etefn_spire" | "aurefn_altar" | "glefn_nexus" | "fblt_altar" | "froblt_altar" | "abyblt_monolith" | "rmblt_shrine" | "vblt_flame" | "absblt_sanctum" | "prblt_throne" | "etblt_spire" | "aurblt_altar" | "glblt_nexus" | "ffms_altar" | "frofms_altar" | "abyfms_monolith" | "rmfms_shrine" | "vfms_flame" | "absfms_sanctum" | "prfms_throne" | "etfms_spire" | "aurfms_altar" | "glfms_nexus" | "fdfn_altar" | "frodfn_altar" | "abydfn_monolith" | "rmdfn_shrine" | "vdfn_flame" | "absdfn_sanctum" | "prdfn_throne" | "etdfn_spire" | "aurdfn_altar" | "gldfn_nexus" | "fstn_altar" | "frostn_altar" | "abystn_monolith" | "rmstn_shrine" | "vstn_flame" | "absstn_sanctum" | "prstn_throne" | "etstn_spire" | "aurstn_altar" | "glstn_nexus" | "fgrt_altar" | "frogrt_altar" | "abygrt_monolith" | "rmgrt_shrine" | "vgrt_flame" | "absgrt_sanctum" | "prgrt_throne" | "etgrt_spire" | "aurgrt_altar" | "glgrt_nexus" | "fvtn_altar" | "frovtn_altar" | "abyvtn_monolith" | "rmvtn_shrine" | "vvtn_flame" | "absvtn_sanctum" | "prvtn_throne" | "etvtn_spire" | "aurvtn_altar" | "glvtn_nexus" | "fgcg_altar" | "frogcg_altar" | "abygcg_monolith" | "rmgcg_shrine" | "vgcg_flame" | "absgcg_sanctum" | "prgcg_throne" | "etgcg_spire" | "aurgcg_altar" | "glgcg_nexus" | "frfn_altar" | "frorfn_altar" | "abyrfn_monolith" | "rmrfn_shrine" | "vrfn_flame" | "absrfn_sanctum" | "prrfn_throne" | "etrfn_spire" | "aurrfn_altar" | "glrfn_nexus" | "facg_altar" | "froacg_altar" | "abyacg_monolith" | "rmacg_shrine" | "vacg_flame" | "absacg_sanctum" | "pracg_throne" | "etacg_spire" | "auracg_altar" | "glacg_nexus" | "fronth_altar" | "abynth_monolith" | "rmnth_shrine" | "vnth_flame" | "absnth_sanctum" | "prnth_throne" | "etnth_spire" | "aurnth_altar" | "glnth_nexus" | "fcth_altar" | "frocth_altar" | "abycth_monolith" | "rmcth_shrine" | "vcth_flame" | "abscth_sanctum" | "prcth_throne" | "etcth_spire" | "aurcth_altar" | "glcth_nexus" | "fsdc_altar" | "frosdc_altar" | "abysdc_monolith" | "rmsdc_shrine" | "vsdc_flame" | "abssdc_sanctum" | "prsdc_throne" | "etsdc_spire" | "aursdc_altar" | "glsdc_nexus" | "frofgl_altar" | "abyfgl_monolith" | "rmfgl_shrine" | "vfgl_flame" | "absfgl_sanctum" | "fttn_altar" | "frottn_altar" | "abyttn_monolith" | "rmttn_shrine" | "vttn_flame" | "absttn_sanctum" | "prttn_throne" | "etttn_spire" | "aurttn_altar" | "glttn_nexus" | "focg_altar" | "froocg_altar" | "abyocg_monolith" | "rmocg_shrine" | "vocg_flame" | "absocg_sanctum" | "procg_throne" | "etocg_spire" | "aurocg_altar" | "glocg_nexus" | "fctn_altar" | "froctn_altar" | "abyctn_monolith" | "rmctn_shrine" | "vctn_flame" | "absctn_sanctum" | "prctn_throne" | "etctn_spire" | "aurctn_altar" | "glctn_nexus" | "fhcg_altar" | "frohcg_altar" | "abyhcg_monolith" | "rmhcg_shrine" | "vhcg_flame" | "abshcg_sanctum" | "prhcg_throne" | "ethcg_spire" | "aurhcg_altar" | "glhcg_nexus" | "fsfn_altar" | "frosfn_altar" | "abysfn_monolith" | "rmsfn_shrine" | "vsfn_flame" | "abssfn_sanctum" | "prsfn_throne" | "etsfn_spire" | "aursfn_altar" | "glsfn_nexus" | "fncr_altar" | "froncr_altar" | "abyncr_monolith" | "rmncr_shrine" | "vncr_flame" | "absncr_sanctum" | "prncr_throne" | "etncr_spire" | "aurncr_altar" | "glncr_nexus" | "froetn_altar" | "abyetn_monolith" | "rmetn_shrine" | "vetn_flame" | "absetn_sanctum" | "pretn_throne" | "etetn_spire" | "auretn_altar" | "gletn_nexus" | "fbcg_altar" | "frobcg_altar" | "abybcg_monolith" | "rmbcg_shrine" | "vbcg_flame" | "absbcg_sanctum" | "prbcg_throne" | "etbcg_spire" | "aurbcg_altar" | "glbcg_nexus" | "fffn_altar" | "froffn_altar" | "abyffn_monolith" | "rmffn_shrine" | "vffn_flame" | "absffn_sanctum" | "prffn_throne" | "etffn_spire" | "aurffn_altar" | "glffn_nexus" | "fdcg_altar" | "frodcg_altar" | "abydcg_monolith" | "rmdcg_shrine" | "vdcg_flame" | "absdcg_sanctum" | "prdcg_throne" | "etdcg_spire" | "aurdcg_altar" | "gldcg_nexus" | "fshc_altar" | "froshc_altar" | "abyshc_monolith" | "rmshc_shrine" | "vshc_flame" | "absshc_sanctum" | "prshc_throne" | "etshc_spire" | "aurshc_altar" | "glshc_nexus" | "fgrc_altar" | "frogrc_altar" | "abygrc_monolith" | "rmgrc_shrine" | "vgrc_flame" | "absgrc_sanctum" | "prgrc_throne" | "etgrc_spire" | "aurgrc_altar" | "glgrc_nexus" | "fvfn_altar" | "frovfn_altar" | "abyvfn_monolith" | "rmvfn_shrine" | "vvfn_flame" | "absvfn_sanctum" | "prvfn_throne" | "etvfn_spire" | "aurvfn_altar" | "glvfn_nexus" | "fgtn_altar" | "frogtn_altar" | "abygtn_monolith" | "rmgtn_shrine" | "vgtn_flame" | "absgtn_sanctum" | "prgtn_throne" | "etgtn_spire" | "aurgtn_altar" | "glgtn_nexus" | "frcg_altar" | "frorcg_altar" | "abyrcg_monolith" | "rmrcg_shrine" | "vrcg_flame" | "absrcg_sanctum" | "prrcg_throne" | "etrcg_spire" | "aurrcg_altar" | "glrcg_nexus" | "fafn_altar" | "froafn_altar" | "abyafn_monolith" | "rmafn_shrine" | "vafn_flame" | "absafn_sanctum" | "prafn_throne" | "etafn_spire" | "aurafn_altar" | "glafn_nexus" | "froncg_altar" | "abyncg_monolith" | "rmncg_shrine" | "vncg_flame" | "absncg_sanctum" | "prncg_throne" | "etncg_spire" | "aurncg_altar" | "glncg_nexus" | "fcrg_altar" | "frocrg_altar" | "abycrg_monolith" | "rmcrg_shrine" | "vcrg_flame" | "abscrg_sanctum" | "prcrg_throne" | "etcrg_spire" | "aurcrg_altar" | "glcrg_nexus" | "fsth_altar" | "frosth_altar" | "abysth_monolith" | "rmsth_shrine" | "vsth_flame" | "abssth_sanctum" | "prsth_throne" | "etsth_spire" | "aursth_altar" | "glsth_nexus" | "fftn_altar" | "froftn_altar" | "abyftn_monolith" | "rmftn_shrine" | "vftn_flame" | "absftn_sanctum" | "prftn_throne" | "etftn_spire" | "aurftn_altar" | "glftn_nexus" | "ftwf_altar" | "frotwf_altar" | "abytwf_monolith" | "rmtwf_shrine" | "vtwf_flame" | "abstwf_sanctum" | "prtwf_throne" | "ettwf_spire" | "aurtwf_altar" | "gltwf_nexus" | "fobf_altar" | "froobf_altar" | "abyobf_monolith" | "rmobf_shrine" | "vobf_flame" | "absobf_sanctum" | "probf_throne" | "etobf_spire" | "aurobf_altar" | "globf_nexus" | "fccg_altar" | "froccg_altar" | "abyccg_monolith" | "rmccg_shrine" | "vccg_flame" | "absccg_sanctum" | "prccg_throne" | "etccg_spire" | "aurccg_altar" | "glccg_nexus" | "fhtn_altar" | "frohtn_altar" | "abyhtn_monolith" | "rmhtn_shrine" | "vhtn_flame" | "abshtn_sanctum" | "prhtn_throne" | "ethtn_spire" | "aurhtn_altar" | "glhtn_nexus" | "fscg_altar" | "froscg_altar" | "abyscg_monolith" | "rmscg_shrine" | "vscg_flame" | "absscg_sanctum" | "prscg_throne" | "etscg_spire" | "aurscg_altar" | "glscg_nexus" | "fnfn_altar" | "fronfn_altar" | "abynfn_monolith" | "rmnfn_shrine" | "vnfn_flame" | "absnfn_sanctum" | "prnfn_throne" | "etnfn_spire" | "aurnfn_altar" | "glnfn_nexus" | "froecr_altar" | "abyecr_monolith" | "rmecr_shrine" | "vecr_flame" | "absecr_sanctum" | "precr_throne" | "etecr_spire" | "aurecr_altar" | "glecr_nexus" | "fbfn_altar" | "frobfn_altar" | "abybfn_monolith" | "rmbfn_shrine" | "vbfn_flame" | "absbfn_sanctum" | "prbfn_throne" | "etbfn_spire" | "aurbfn_altar" | "glbfn_nexus" | "ffcg_altar" | "frofcg_altar" | "abyfcg_monolith" | "rmfcg_shrine" | "vfcg_flame" | "absfcg_sanctum" | "prfcg_throne" | "etfcg_spire" | "aurfcg_altar" | "glfcg_nexus" | "fdtn_altar" | "frodtn_altar" | "abydtn_monolith" | "rmdtn_shrine" | "vdtn_flame" | "absdtn_sanctum" | "prdtn_throne" | "etdtn_spire" | "aurdtn_altar" | "gldtn_nexus" | "fshf_altar" | "froshf_altar" | "abyshf_monolith" | "rmshf_shrine" | "vshf_flame" | "absshf_sanctum" | "prshf_throne" | "etshf_spire" | "aurshf_altar" | "glshf_nexus" | "fgrf_altar" | "frogrf_altar" | "abygrf_monolith" | "rmgrf_shrine" | "vgrf_flame" | "absgrf_sanctum" | "prgrf_throne" | "etgrf_spire" | "aurgrf_altar" | "glgrf_nexus" | "fvcg_altar" | "frovcg_altar" | "abyvcg_monolith" | "rmvcg_shrine" | "vvcg_flame" | "absvcg_sanctum" | "prvcg_throne" | "etvcg_spire" | "aurvcg_altar" | "glvcg_nexus" | "fgfn_altar" | "frogfn_altar" | "abygfn_monolith" | "rmgfn_shrine" | "vgfn_flame" | "absgfn_sanctum" | "prgfn_throne" | "etgfn_spire" | "aurgfn_altar" | "glgfn_nexus" | "frtn_altar" | "frortn_altar" | "abyrtn_monolith" | "rmrtn_shrine" | "vrtn_flame" | "absrtn_sanctum" | "prrtn_throne" | "etrtn_spire" | "aurrtn_altar" | "glrtn_nexus" | "fagl_altar" | "froagl_altar" | "abyagl_monolith" | "rmagl_shrine" | "vagl_flame" | "absagl_sanctum" | "pragl_throne" | "etagl_spire" | "auragl_altar" | "glagl_nexus" | "frontm_altar" | "abyntm_monolith" | "rmntm_shrine" | "vntm_flame" | "absntm_sanctum" | "prntm_throne" | "etntm_spire" | "aurntm_altar" | "glntm_nexus" | "fcdp_altar" | "frocdp_altar" | "abycdp_monolith" | "rmcdp_shrine" | "vcdp_flame" | "abscdp_sanctum" | "prcdp_throne" | "etcdp_spire" | "aurcdp_altar" | "glcdp_nexus" | "fsgn_altar" | "frosgn_altar" | "abysgn_monolith" | "rmsgn_shrine" | "vsgn_flame" | "abssgn_sanctum" | "prsgn_throne" | "etsgn_spire" | "aursgn_altar" | "glsgn_nexus" | "ffwt_altar" | "frofwt_altar" | "abyfwt_monolith" | "rmfwt_shrine" | "vfwt_flame" | "absfwt_sanctum" | "prfwt_throne" | "etfwt_spire" | "aurfwt_altar" | "glfwt_nexus" | "ftwp_altar" | "frotwp_altar" | "abytwp_monolith" | "rmtwp_shrine" | "vtwp_flame" | "abstwp_sanctum" | "prtwp_throne" | "ettwp_spire" | "aurtwp_altar" | "gltwp_nexus" | "fobr_altar" | "froobr_altar" | "abyobr_monolith" | "rmobr_shrine" | "vobr_flame" | "absobr_sanctum" | "probr_throne" | "etobr_spire" | "aurobr_altar" | "globr_nexus" | "fcfl_altar" | "frocfl_altar" | "abycfl_monolith" | "rmcfl_shrine" | "vcfl_flame" | "abscfl_sanctum" | "prcfl_throne" | "etcfl_spire" | "aurcfl_altar" | "glcfl_nexus" | "fhzm_altar" | "frohzm_altar" | "abyhzm_monolith" | "rmhzm_shrine" | "vhzm_flame" | "abshzm_sanctum" | "prhzm_throne" | "ethzm_spire" | "aurhzm_altar" | "glhzm_nexus" | "fsrh_altar" | "frosrh_altar" | "abysrh_monolith" | "rmsrh_shrine" | "vsrh_flame" | "abssrh_sanctum" | "prsrh_throne" | "etsrh_spire" | "aursrh_altar" | "glsrh_nexus" | "fnsp_altar" | "fronsp_altar" | "abynsp_monolith" | "rmnsp_shrine" | "vnsp_flame" | "absnsp_sanctum" | "prnsp_throne" | "etnsp_spire" | "aurnsp_altar" | "glnsp_nexus" | "froemr_altar" | "abyemr_monolith" | "rmemr_shrine" | "vemr_flame" | "absemr_sanctum" | "premr_throne" | "etemr_spire" | "auremr_altar" | "glemr_nexus" | "fbvl_altar" | "frobvl_altar" | "abybvl_monolith" | "rmbvl_shrine" | "vbvl_flame" | "absbvl_sanctum" | "prbvl_throne" | "etbvl_spire" | "aurbvl_altar" | "glbvl_nexus" | "ffpk_altar" | "frofpk_altar" | "abyfpk_monolith" | "rmfpk_shrine" | "vfpk_flame" | "absfpk_sanctum" | "prfpk_throne" | "etfpk_spire" | "aurfpk_altar" | "glfpk_nexus" | "fdfr_altar" | "frodfr_altar" | "abydfr_monolith" | "rmdfr_shrine" | "vdfr_flame" | "absdfr_sanctum" | "prdfr_throne" | "etdfr_spire" | "aurdfr_altar" | "gldfr_nexus" | "fsmr_altar" | "frosmr_altar" | "abysmr_monolith" | "rmsmr_shrine" | "vsmr_flame" | "abssmr_sanctum" | "prsmr_throne" | "etsmr_spire" | "aursmr_altar" | "glsmr_nexus" | "fgsp_altar" | "frogsp_altar" | "abygsp_monolith" | "rmgsp_shrine" | "vgsp_flame" | "absgsp_sanctum" | "prgsp_throne" | "etgsp_spire" | "aurgsp_altar" | "glgsp_nexus" | "fgrh_altar" | "fprd_altar" | "froprd_altar" | "abyprd_monolith" | "rmprd_shrine" | "vprd_flame" | "absprd_sanctum" | "prprd_throne" | "etprd_spire" | "aurprd_altar" | "glprd_nexus" | "folf_altar" | "froolf_altar" | "abyolf_monolith" | "rmolf_shrine" | "volf_flame" | "absolf_sanctum" | "prolf_throne" | "etolf_spire" | "aurolf_altar" | "glolf_nexus" | "fnph_altar" | "fronph_altar" | "abynph_monolith" | "rmnph_shrine" | "vnph_flame" | "absnph_sanctum" | "prnph_throne" | "etnph_spire" | "aurnph_altar" | "glnph_nexus" | "fmgc_altar" | "fromgc_altar" | "abymgc_monolith" | "rmmgc_shrine" | "vmgc_flame" | "absmgc_sanctum" | "prmgc_throne" | "etmgc_spire" | "aurmgc_altar" | "glmgc_nexus" | "flzf_altar" | "frolzf_altar" | "abylzf_monolith" | "rmlzf_shrine" | "vlzf_flame" | "abslzf_sanctum" | "prlzf_throne" | "etlzf_spire" | "aurlzf_altar" | "gllzf_nexus" | "fkrp_altar" | "frokrp_altar" | "abykrp_monolith" | "rmkrp_shrine" | "vkrp_flame" | "abskrp_sanctum" | "prkrp_throne" | "etkrp_spire" | "aurkrp_altar" | "glkrp_nexus" | "fjtw_altar" | "frojtw_altar" | "abyjtw_monolith" | "rmjtw_shrine" | "vjtw_flame" | "absjtw_sanctum" | "prjtw_throne" | "etjtw_spire" | "aurjtw_altar" | "gljtw_nexus" | "fimf_altar" | "froimf_altar" | "abyimf_monolith" | "rmimf_shrine" | "vimf_flame" | "absimf_sanctum" | "primf_throne" | "etimf_spire" | "aurimf_altar" | "glimf_nexus" | "fhmv_altar" | "frohmv_altar" | "abyhmv_monolith" | "rmhmv_shrine" | "vhmv_flame" | "abshmv_sanctum" | "prhmv_throne" | "ethmv_spire" | "aurhmv_altar" | "glhmv_nexus" | "frogrh_altar" | "abygrh_monolith" | "rmgrh_shrine" | "vgrh_flame" | "absgrh_sanctum" | "prgrh_throne" | "etgrh_spire" | "aurgrh_altar" | "glgrh_nexus" | "frvl_altar" | "frorvl_altar" | "abyrvl_monolith" | "rmrvl_shrine" | "vrvl_flame" | "absrvl_sanctum" | "prrvl_throne" | "etrvl_spire" | "aurrvl_altar" | "glrvl_nexus" | "fapk_altar" | "froapk_altar" | "abyapk_monolith" | "rmapk_shrine" | "vapk_flame" | "absapk_sanctum" | "prapk_throne" | "etapk_spire" | "aurapk_altar" | "glapk_nexus" | "fvmr_altar" | "frovmr_altar" | "abyvmr_monolith" | "rmvmr_shrine" | "vvmr_flame" | "absvmr_sanctum" | "prvmr_throne" | "etvmr_spire" | "aurvmr_altar" | "glvmr_nexus" | "frors2_altar" | "abyrs2_monolith" | "rmrs2_shrine" | "vrs2_flame" | "absrs2_sanctum" | "prrs2_throne" | "etrs2_spire" | "aurrs2_altar" | "glrs2_nexus" | "frs1_altar" | "frors1_altar" | "abyrs1_monolith" | "rmrs1_shrine" | "vrs1_flame" | "absrs1_sanctum" | "prrs1_throne" | "etrs1_spire" | "aurrs1_altar" | "glrs1_nexus" | "frih_altar" | "frorih_altar" | "abyrih_monolith" | "rmrih_shrine" | "vrih_flame" | "absrih_sanctum" | "prrih_throne" | "etrih_spire" | "aurrih_altar" | "glrih_nexus" | "frim_altar" | "frorim_altar" | "abyrim_monolith" | "rmrim_shrine" | "vrim_flame" | "absrim_sanctum" | "prrim_throne" | "etrim_spire" | "aurrim_altar" | "glrim_nexus" | "frig_altar" | "frorig_altar" | "abyrig_monolith" | "rmrig_shrine" | "vrig_flame" | "absrig_sanctum" | "prrig_throne" | "etrig_spire" | "aurrig_altar" | "glrig_nexus" | "frir_altar" | "frorir_altar" | "abyrir_monolith" | "rmrir_shrine" | "vrir_flame" | "absrir_sanctum" | "prrir_throne" | "etrir_spire" | "aurrir_altar" | "glrir_nexus" | "frid_altar" | "frorid_altar" | "abyrid_monolith" | "rmrid_shrine" | "vrid_flame" | "absrid_sanctum" | "prrid_throne" | "etrid_spire" | "aurrid_altar" | "glrid_nexus" | "fris_altar" | "froris_altar" | "abyris_monolith" | "rmris_shrine" | "vris_flame" | "absris_sanctum" | "prris_throne" | "etris_spire" | "aurris_altar" | "glris_nexus" | "fric_altar" | "froric_altar" | "abyric_monolith" | "rmric_shrine" | "vric_flame" | "absric_sanctum" | "prric_throne" | "etric_spire" | "aurric_altar" | "glric_nexus" | "friv_altar" | "froriv_altar" | "abyriv_monolith" | "rmriv_shrine" | "vriv_flame" | "absriv_sanctum" | "prriv_throne" | "etriv_spire" | "aurriv_altar" | "glriv_nexus" | "fag2_altar" | "froag2_altar" | "abyag2_monolith" | "rmag2_shrine" | "vag2_flame" | "absag2_sanctum" | "prag2_throne" | "etag2_spire" | "aurag2_altar" | "glag2_nexus" | "far2_altar" | "froar2_altar" | "abyar2_monolith" | "rmar2_shrine" | "var2_flame" | "absar2_sanctum" | "prar2_throne" | "etar2_spire" | "aurar2_altar" | "glar2_nexus" | "fav2_altar" | "froav2_altar" | "abyav2_monolith" | "rmav2_shrine" | "vav2_flame" | "absav2_sanctum" | "prav2_throne" | "etav2_spire" | "aurav2_altar" | "glav2_nexus" | "fad2_altar" | "froad2_altar" | "abyad2_monolith" | "rmad2_shrine" | "vad2_flame" | "absad2_sanctum" | "prad2_throne" | "etad2_spire" | "aurad2_altar" | "glad2_nexus" | "fabl_altar" | "froabl_altar" | "abyabl_monolith" | "rmabl_shrine" | "vabl_flame" | "absabl_sanctum" | "prabl_throne" | "etabl_spire" | "aurabl_altar" | "glabl_nexus" | "fas7_altar" | "froas7_altar" | "abyas7_monolith" | "rmas7_shrine" | "vas7_flame" | "absas7_sanctum" | "pras7_throne" | "etas7_spire" | "auras7_altar" | "glas7_nexus" | "faw2_altar" | "froaw2_altar" | "abyaw2_monolith" | "rmaw2_shrine" | "vaw2_flame" | "absaw2_sanctum" | "praw2_throne" | "etaw2_spire" | "auraw2_altar" | "glaw2_nexus" | "fabi_altar" | "froabi_altar" | "abyabi_monolith" | "rmabi_shrine" | "vabi_flame" | "absabi_sanctum" | "prabi_throne" | "etabi_spire" | "aurabi_altar" | "glabi_nexus" | "fas6_altar" | "froas6_altar" | "abyas6_monolith" | "rmas6_shrine" | "vas6_flame" | "absas6_sanctum" | "pras6_throne" | "etas6_spire" | "auras6_altar" | "glas6_nexus" | "faf2_altar" | "froaf2_altar" | "abyaf2_monolith" | "rmaf2_shrine" | "vaf2_flame" | "absaf2_sanctum" | "praf2_throne" | "etaf2_spire" | "auraf2_altar" | "glaf2_nexus" | "fad1_altar" | "froad1_altar" | "abyad1_monolith" | "rmad1_shrine" | "vad1_flame" | "absad1_sanctum" | "prad1_throne" | "etad1_spire" | "aurad1_altar" | "glad1_nexus" | "faw1_altar" | "froaw1_altar" | "abyaw1_monolith" | "rmaw1_shrine" | "vaw1_flame" | "absaw1_sanctum" | "praw1_throne" | "etaw1_spire" | "auraw1_altar" | "glaw1_nexus" | "fas5_altar" | "froas5_altar" | "abyas5_monolith" | "rmas5_shrine" | "vas5_flame" | "absas5_sanctum" | "pras5_throne" | "etas5_spire" | "auras5_altar" | "glas5_nexus" | "fabb_altar" | "froabb_altar" | "abyabb_monolith" | "rmabb_shrine" | "vabb_flame" | "absabb_sanctum" | "prabb_throne" | "etabb_spire" | "aurabb_altar" | "glabb_nexus" | "fabw_altar" | "froabw_altar" | "abyabw_monolith" | "rmabw_shrine" | "vabw_flame" | "absabw_sanctum" | "prabw_throne" | "etabw_spire" | "aurabw_altar" | "glabw_nexus" | "fabn_altar" | "froabn_altar" | "abyabn_monolith" | "rmabn_shrine" | "vabn_flame" | "absabn_sanctum" | "prabn_throne" | "etabn_spire" | "aurabn_altar" | "glabn_nexus" | "fat1_altar" | "froat1_altar" | "abyat1_monolith" | "rmat1_shrine" | "vat1_flame" | "absat1_sanctum" | "prat1_throne" | "etat1_spire" | "aurat1_altar" | "glat1_nexus" | "fac1_altar" | "froac1_altar" | "abyac1_monolith" | "rmac1_shrine" | "vac1_flame" | "absac1_sanctum" | "prac1_throne" | "etac1_spire" | "aurac1_altar" | "glac1_nexus" | "fas4_altar" | "froas4_altar" | "abyas4_monolith" | "rmas4_shrine" | "vas4_flame" | "absas4_sanctum" | "pras4_throne" | "etas4_spire" | "auras4_altar" | "glas4_nexus" | "fam2_altar" | "froam2_altar" | "abyam2_monolith" | "rmam2_shrine" | "vam2_flame" | "absam2_sanctum" | "pram2_throne" | "etam2_spire" | "auram2_altar" | "glam2_nexus" | "far1_altar" | "froar1_altar" | "abyar1_monolith" | "rmar1_shrine" | "var1_flame" | "absar1_sanctum" | "prar1_throne" | "etar1_spire" | "aurar1_altar" | "glar1_nexus" | "fav1_altar" | "froav1_altar" | "abyav1_monolith" | "rmav1_shrine" | "vav1_flame" | "absav1_sanctum" | "prav1_throne" | "etav1_spire" | "aurav1_altar" | "glav1_nexus" | "fabp_altar" | "froabp_altar" | "abyabp_monolith" | "rmabp_shrine" | "vabp_flame" | "absabp_sanctum" | "prabp_throne" | "etabp_spire" | "aurabp_altar" | "glabp_nexus" | "fag1_altar" | "froag1_altar" | "abyag1_monolith" | "rmag1_shrine" | "vag1_flame" | "absag1_sanctum" | "prag1_throne" | "etag1_spire" | "aurag1_altar" | "glag1_nexus" | "fam1_altar" | "froam1_altar" | "abyam1_monolith" | "rmam1_shrine" | "vam1_flame" | "absam1_sanctum" | "pram1_throne" | "etam1_spire" | "auram1_altar" | "glam1_nexus" | "fas3_altar" | "froas3_altar" | "abyas3_monolith" | "rmas3_shrine" | "vas3_flame" | "absas3_sanctum" | "pras3_throne" | "etas3_spire" | "auras3_altar" | "glas3_nexus" | "fabe_altar" | "froabe_altar" | "abyabe_monolith" | "rmabe_shrine" | "vabe_flame" | "absabe_sanctum" | "prabe_throne" | "etabe_spire" | "aurabe_altar" | "glabe_nexus" | "faf1_altar" | "froaf1_altar" | "abyaf1_monolith" | "rmaf1_shrine" | "vaf1_flame" | "absaf1_sanctum" | "praf1_throne" | "etaf1_spire" | "auraf1_altar" | "glaf1_nexus" | "fabt_altar" | "froabt_altar" | "abyabt_monolith" | "rmabt_shrine" | "vabt_flame" | "absabt_sanctum" | "prabt_throne" | "etabt_spire" | "aurabt_altar" | "glabt_nexus" | "fabf_altar" | "froabf_altar" | "abyabf_monolith" | "rmabf_shrine" | "vabf_flame" | "absabf_sanctum" | "prabf_throne" | "etabf_spire" | "aurabf_altar" | "glabf_nexus" | "fas2_altar" | "froas2_altar" | "abyas2_monolith" | "rmas2_shrine" | "vas2_flame" | "absas2_sanctum" | "pras2_throne" | "etas2_spire" | "auras2_altar" | "glas2_nexus" | "fas1_altar" | "froas1_altar" | "abyas1_monolith" | "rmas1_shrine" | "vas1_flame" | "absas1_sanctum" | "pras1_throne" | "etas1_spire" | "auras1_altar" | "glas1_nexus" | "fabh_altar" | "froabh_altar" | "abyabh_monolith" | "rmabh_shrine" | "vabh_flame" | "absabh_sanctum" | "prabh_throne" | "etabh_spire" | "aurabh_altar" | "glabh_nexus" | "froabm_altar" | "abyabm_monolith" | "rmabm_shrine" | "vabm_flame" | "absabm_sanctum" | "fabg_altar" | "froabg_altar" | "abyabg_monolith" | "rmabg_shrine" | "vabg_flame" | "absabg_sanctum" | "prabg_throne" | "etabg_spire" | "aurabg_altar" | "glabg_nexus" | "fabr_altar" | "froabr_altar" | "abyabr_monolith" | "rmabr_shrine" | "vabr_flame" | "absabr_sanctum" | "prabr_throne" | "etabr_spire" | "aurabr_altar" | "glabr_nexus" | "fabd_altar" | "froabd_altar" | "abyabd_monolith" | "rmabd_shrine" | "vabd_flame" | "absabd_sanctum" | "prabd_throne" | "etabd_spire" | "aurabd_altar" | "glabd_nexus" | "fabs_altar" | "froabs_altar" | "abyabs_monolith" | "rmabs_shrine" | "vabs_flame" | "absabs_sanctum" | "prabs_throne" | "etabs_spire" | "aurabs_altar" | "glabs_nexus" | "fabc_altar" | "froabc_altar" | "abyabc_monolith" | "rmabc_shrine" | "vabc_flame" | "absabc_sanctum" | "prabc_throne" | "etabc_spire" | "aurabc_altar" | "glabc_nexus" | "fabv_altar" | "froabv_altar" | "abyabv_monolith" | "rmabv_shrine" | "vabv_flame" | "absabv_sanctum" | "prabv_throne" | "etabv_spire" | "aurabv_altar" | "glabv_nexus" | "prenw_throne" | "etenw_spire" | "aurenw_altar" | "glenw_nexus" | "fbsd_altar" | "prbsd_throne" | "etbsd_spire" | "aurbsd_altar" | "glbsd_nexus" | "ffgl_altar" | "prfgl_throne" | "etfgl_spire" | "aurfgl_altar" | "glfgl_nexus" | "fdwi_altar" | "prdwi_throne" | "etdwi_spire" | "aurdwi_altar" | "gldwi_nexus" | "fsve_altar" | "prsve_throne" | "etsve_spire" | "aursve_altar" | "glsve_nexus" | "fgdp_altar" | "prgdp_throne" | "etgdp_spire" | "aurgdp_altar" | "glgdp_nexus" | "fvrm_altar" | "prvrm_throne" | "etvrm_spire" | "aurvrm_altar" | "glvrm_nexus" | "fgch_altar" | "prgch_throne" | "etgch_spire" | "aurgch_altar" | "glgch_nexus" | "frsh_altar" | "prrsh_throne" | "etrsh_spire" | "aurrsh_altar" | "glrsh_nexus" | "favl_altar" | "pravl_throne" | "etavl_spire" | "auravl_altar" | "glavl_nexus" | "frovdp_altar" | "abyvdp_monolith" | "rmvdp_shrine" | "vvdp_flame" | "absvdp_sanctum" | "prvdp_throne" | "etvdp_spire" | "aurvdp_altar" | "glvdp_nexus" | "fnvn_altar" | "fronvn_altar" | "abynvn_monolith" | "rmnvn_shrine" | "vnvn_flame" | "absnvn_sanctum" | "prnvn_throne" | "etnvn_spire" | "aurnvn_altar" | "glnvn_nexus" | "fssc_altar" | "frossc_altar" | "abyssc_monolith" | "rmssc_shrine" | "vssc_flame" | "absssc_sanctum" | "prssc_throne" | "etssc_spire" | "aurssc_altar" | "glssc_nexus" | "fmgl_altar" | "fromgl_altar" | "abymgl_monolith" | "rmmgl_shrine" | "vmgl_flame" | "absmgl_sanctum" | "prmgl_throne" | "etmgl_spire" | "aurmgl_altar" | "glmgl_nexus" | "fcfr_altar" | "frocfr_altar" | "abycfr_monolith" | "rmcfr_shrine" | "vcfr_flame" | "abscfr_sanctum" | "prcfr_throne" | "etcfr_spire" | "aurcfr_altar" | "glcfr_nexus" | "fevl_altar" | "froevl_altar" | "abyevl_monolith" | "rmevl_shrine" | "vevl_flame" | "absevl_sanctum" | "prevl_throne" | "etevl_spire" | "aurevl_altar" | "glevl_nexus" | "fbrm_altar" | "frobrm_altar" | "abybrm_monolith" | "rmbrm_shrine" | "vbrm_flame" | "absbrm_sanctum" | "prbrm_throne" | "etbrm_spire" | "aurbrm_altar" | "glbrm_nexus" | "ffwd_altar" | "frofwd_altar" | "abyfwd_monolith" | "rmfwd_shrine" | "vfwd_flame" | "absfwd_sanctum" | "prfwd_throne" | "etfwd_spire" | "aurfwd_altar" | "glfwd_nexus" | "fdgl_altar" | "frodgl_altar" | "abydgl_monolith" | "rmdgl_shrine" | "vdgl_flame" | "absdgl_sanctum" | "prdgl_throne" | "etdgl_spire" | "aurdgl_altar" | "gldgl_nexus" | "fsdp_altar" | "frosdp_altar" | "abysdp_monolith" | "rmsdp_shrine" | "vsdp_flame" | "abssdp_sanctum" | "prsdp_throne" | "etsdp_spire" | "aursdp_altar" | "glsdp_nexus" | "fgsh_altar" | "ftsh_altar" | "flth_altar" | "fdvh_altar" | "frvh_altar" | "fjwh_altar" | "fwwh_altar" | "fnbj_altar" | "fronbj_altar" | "abynbj_monolith" | "rmnbj_shrine" | "vnbj_flame" | "absnbj_sanctum" | "prnbj_throne" | "etnbj_spire" | "aurnbj_altar" | "glnbj_nexus" | "fmbj_altar" | "frombj_altar" | "abymbj_monolith" | "rmmbj_shrine" | "vmbj_flame" | "absmbj_sanctum" | "prmbj_throne" | "etmbj_spire" | "aurmbj_altar" | "glmbj_nexus" | "flbj_altar" | "frolbj_altar" | "abylbj_monolith" | "rmlbj_shrine" | "vlbj_flame" | "abslbj_sanctum" | "prlbj_throne" | "etlbj_spire" | "aurlbj_altar" | "gllbj_nexus" | "fkbj_altar" | "frokbj_altar" | "abykbj_monolith" | "rmkbj_shrine" | "vkbj_flame" | "abskbj_sanctum" | "prkbj_throne" | "etkbj_spire" | "aurkbj_altar" | "glkbj_nexus" | "fjbj_altar" | "frojbj_altar" | "abyjbj_monolith" | "rmjbj_shrine" | "vjbj_flame" | "absjbj_sanctum" | "prjbj_throne" | "etjbj_spire" | "aurjbj_altar" | "gljbj_nexus" | "fhbj_altar" | "frohbj_altar" | "abyhbj_monolith" | "rmhbj_shrine" | "vhbj_flame" | "abshbj_sanctum" | "prhbj_throne" | "ethbj_spire" | "aurhbj_altar" | "glhbj_nexus" | "fgbj_altar" | "frogbj_altar" | "abygbj_monolith" | "rmgbj_shrine" | "vgbj_flame" | "absgbj_sanctum" | "prgbj_throne" | "etgbj_spire" | "aurgbj_altar" | "glgbj_nexus" | "ffbj_altar" | "frofbj_altar" | "abyfbj_monolith" | "rmfbj_shrine" | "vfbj_flame" | "absfbj_sanctum" | "prfbj_throne" | "etfbj_spire" | "aurfbj_altar" | "glfbj_nexus" | "fdbj_altar" | "frodbj_altar" | "abydbj_monolith" | "rmdbj_shrine" | "vdbj_flame" | "absdbj_sanctum" | "prdbj_throne" | "etdbj_spire" | "aurdbj_altar" | "gldbj_nexus" | "fbbj_altar" | "frobbj_altar" | "abybbj_monolith" | "rmbbj_shrine" | "vbbj_flame" | "absbbj_sanctum" | "prbbj_throne" | "etbbj_spire" | "aurbbj_altar" | "glbbj_nexus" | "frowwh_altar" | "abywwh_monolith" | "rmwwh_shrine" | "vwwh_flame" | "abswwh_sanctum" | "prwwh_throne" | "etwwh_spire" | "aurwwh_altar" | "glwwh_nexus" | "fvwh_altar" | "frovwh_altar" | "abyvwh_monolith" | "rmvwh_shrine" | "vvwh_flame" | "absvwh_sanctum" | "prvwh_throne" | "etvwh_spire" | "aurvwh_altar" | "glvwh_nexus" | "ftwh_altar" | "frotwh_altar" | "abytwh_monolith" | "rmtwh_shrine" | "vtwh_flame" | "abstwh_sanctum" | "prtwh_throne" | "ettwh_spire" | "aurtwh_altar" | "gltwh_nexus" | "fswh_altar" | "froswh_altar" | "abyswh_monolith" | "rmswh_shrine" | "vswh_flame" | "absswh_sanctum" | "prswh_throne" | "etswh_spire" | "aurswh_altar" | "glswh_nexus" | "frwh_altar" | "frorwh_altar" | "abyrwh_monolith" | "rmrwh_shrine" | "vrwh_flame" | "absrwh_sanctum" | "prrwh_throne" | "etrwh_spire" | "aurrwh_altar" | "glrwh_nexus" | "fpwh_altar" | "fropwh_altar" | "abypwh_monolith" | "rmpwh_shrine" | "vpwh_flame" | "abspwh_sanctum" | "prpwh_throne" | "etpwh_spire" | "aurpwh_altar" | "glpwh_nexus" | "fnwh_altar" | "fronwh_altar" | "abynwh_monolith" | "rmnwh_shrine" | "vnwh_flame" | "absnwh_sanctum" | "prnwh_throne" | "etnwh_spire" | "aurnwh_altar" | "glnwh_nexus" | "fmwh_altar" | "fromwh_altar" | "abymwh_monolith" | "rmmwh_shrine" | "vmwh_flame" | "absmwh_sanctum" | "prmwh_throne" | "etmwh_spire" | "aurmwh_altar" | "glmwh_nexus" | "flwh_altar" | "frolwh_altar" | "abylwh_monolith" | "rmlwh_shrine" | "vlwh_flame" | "abslwh_sanctum" | "prlwh_throne" | "etlwh_spire" | "aurlwh_altar" | "gllwh_nexus" | "fkwh_altar" | "frokwh_altar" | "abykwh_monolith" | "rmkwh_shrine" | "vkwh_flame" | "abskwh_sanctum" | "prkwh_throne" | "etkwh_spire" | "aurkwh_altar" | "glkwh_nexus" | "frojwh_altar" | "abyjwh_monolith" | "rmjwh_shrine" | "vjwh_flame" | "absjwh_sanctum" | "prjwh_throne" | "etjwh_spire" | "aurjwh_altar" | "gljwh_nexus" | "fhwh_altar" | "frohwh_altar" | "abyhwh_monolith" | "rmhwh_shrine" | "vhwh_flame" | "abshwh_sanctum" | "prhwh_throne" | "ethwh_spire" | "aurhwh_altar" | "glhwh_nexus" | "fgwh_altar" | "frogwh_altar" | "abygwh_monolith" | "rmgwh_shrine" | "vgwh_flame" | "absgwh_sanctum" | "prgwh_throne" | "etgwh_spire" | "aurgwh_altar" | "glgwh_nexus" | "ffwh_altar" | "frofwh_altar" | "abyfwh_monolith" | "rmfwh_shrine" | "vfwh_flame" | "absfwh_sanctum" | "prfwh_throne" | "etfwh_spire" | "aurfwh_altar" | "glfwh_nexus" | "fdwh_altar" | "frodwh_altar" | "abydwh_monolith" | "rmdwh_shrine" | "vdwh_flame" | "absdwh_sanctum" | "prdwh_throne" | "etdwh_spire" | "aurdwh_altar" | "gldwh_nexus" | "fbwh_altar" | "frobwh_altar" | "abybwh_monolith" | "rmbwh_shrine" | "vbwh_flame" | "absbwh_sanctum" | "prbwh_throne" | "etbwh_spire" | "aurbwh_altar" | "glbwh_nexus" | "fwvh_altar" | "frowvh_altar" | "abywvh_monolith" | "rmwvh_shrine" | "vwvh_flame" | "abswvh_sanctum" | "prwvh_throne" | "etwvh_spire" | "aurwvh_altar" | "glwvh_nexus" | "fvvh_altar" | "frovvh_altar" | "abyvvh_monolith" | "rmvvh_shrine" | "vvvh_flame" | "absvvh_sanctum" | "prvvh_throne" | "etvvh_spire" | "aurvvh_altar" | "glvvh_nexus" | "ftvh_altar" | "frotvh_altar" | "abytvh_monolith" | "rmtvh_shrine" | "vtvh_flame" | "abstvh_sanctum" | "prtvh_throne" | "ettvh_spire" | "aurtvh_altar" | "gltvh_nexus" | "fsvh_altar" | "frosvh_altar" | "abysvh_monolith" | "rmsvh_shrine" | "vsvh_flame" | "abssvh_sanctum" | "prsvh_throne" | "etsvh_spire" | "aursvh_altar" | "glsvh_nexus" | "frorvh_altar" | "abyrvh_monolith" | "rmrvh_shrine" | "vrvh_flame" | "absrvh_sanctum" | "prrvh_throne" | "etrvh_spire" | "aurrvh_altar" | "glrvh_nexus" | "fpvh_altar" | "fropvh_altar" | "abypvh_monolith" | "rmpvh_shrine" | "vpvh_flame" | "abspvh_sanctum" | "prpvh_throne" | "etpvh_spire" | "aurpvh_altar" | "glpvh_nexus" | "fnvh_altar" | "fronvh_altar" | "abynvh_monolith" | "rmnvh_shrine" | "vnvh_flame" | "absnvh_sanctum" | "prnvh_throne" | "etnvh_spire" | "aurnvh_altar" | "glnvh_nexus" | "fmvh_altar" | "fromvh_altar" | "abymvh_monolith" | "rmmvh_shrine" | "vmvh_flame" | "absmvh_sanctum" | "prmvh_throne" | "etmvh_spire" | "aurmvh_altar" | "glmvh_nexus" | "flvh_altar" | "frolvh_altar" | "abylvh_monolith" | "rmlvh_shrine" | "vlvh_flame" | "abslvh_sanctum" | "prlvh_throne" | "etlvh_spire" | "aurlvh_altar" | "gllvh_nexus" | "fkvh_altar" | "frokvh_altar" | "abykvh_monolith" | "rmkvh_shrine" | "vkvh_flame" | "abskvh_sanctum" | "prkvh_throne" | "etkvh_spire" | "aurkvh_altar" | "glkvh_nexus" | "fjvh_altar" | "frojvh_altar" | "abyjvh_monolith" | "rmjvh_shrine" | "vjvh_flame" | "absjvh_sanctum" | "prjvh_throne" | "etjvh_spire" | "aurjvh_altar" | "gljvh_nexus" | "fhvh_altar" | "frohvh_altar" | "abyhvh_monolith" | "rmhvh_shrine" | "vhvh_flame" | "abshvh_sanctum" | "prhvh_throne" | "ethvh_spire" | "aurhvh_altar" | "glhvh_nexus" | "fgvh_altar" | "frogvh_altar" | "abygvh_monolith" | "rmgvh_shrine" | "vgvh_flame" | "absgvh_sanctum" | "prgvh_throne" | "etgvh_spire" | "aurgvh_altar" | "glgvh_nexus" | "ffvh_altar" | "frofvh_altar" | "abyfvh_monolith" | "rmfvh_shrine" | "vfvh_flame" | "absfvh_sanctum" | "prfvh_throne" | "etfvh_spire" | "aurfvh_altar" | "glfvh_nexus" | "frodvh_altar" | "abydvh_monolith" | "rmdvh_shrine" | "vdvh_flame" | "absdvh_sanctum" | "prdvh_throne" | "etdvh_spire" | "aurdvh_altar" | "gldvh_nexus" | "fbvh_altar" | "frobvh_altar" | "abybvh_monolith" | "rmbvh_shrine" | "vbvh_flame" | "absbvh_sanctum" | "prbvh_throne" | "etbvh_spire" | "aurbvh_altar" | "glbvh_nexus" | "fwth_altar" | "frowth_altar" | "abywth_monolith" | "rmwth_shrine" | "vwth_flame" | "abswth_sanctum" | "prwth_throne" | "etwth_spire" | "aurwth_altar" | "glwth_nexus" | "fvth_altar" | "frovth_altar" | "abyvth_monolith" | "rmvth_shrine" | "vvth_flame" | "absvth_sanctum" | "prvth_throne" | "etvth_spire" | "aurvth_altar" | "glvth_nexus" | "ftth_altar" | "frotth_altar" | "abytth_monolith" | "rmtth_shrine" | "vtth_flame" | "abstth_sanctum" | "prtth_throne" | "ettth_spire" | "aurtth_altar" | "gltth_nexus" | "frth_altar" | "frorth_altar" | "abyrth_monolith" | "rmrth_shrine" | "vrth_flame" | "absrth_sanctum" | "prrth_throne" | "etrth_spire" | "aurrth_altar" | "glrth_nexus" | "fpth_altar" | "fropth_altar" | "abypth_monolith" | "rmpth_shrine" | "vpth_flame" | "abspth_sanctum" | "prpth_throne" | "etpth_spire" | "aurpth_altar" | "glpth_nexus" | "fmth_altar" | "fromth_altar" | "abymth_monolith" | "rmmth_shrine" | "vmth_flame" | "absmth_sanctum" | "prmth_throne" | "etmth_spire" | "aurmth_altar" | "glmth_nexus" | "frolth_altar" | "abylth_monolith" | "rmlth_shrine" | "vlth_flame" | "abslth_sanctum" | "prlth_throne" | "etlth_spire" | "aurlth_altar" | "gllth_nexus" | "fkth_altar" | "frokth_altar" | "abykth_monolith" | "rmkth_shrine" | "vkth_flame" | "abskth_sanctum" | "prkth_throne" | "etkth_spire" | "aurkth_altar" | "glkth_nexus" | "fjth_altar" | "frojth_altar" | "abyjth_monolith" | "rmjth_shrine" | "vjth_flame" | "absjth_sanctum" | "prjth_throne" | "etjth_spire" | "aurjth_altar" | "gljth_nexus" | "fhth_altar" | "frohth_altar" | "abyhth_monolith" | "rmhth_shrine" | "vhth_flame" | "abshth_sanctum" | "prhth_throne" | "ethth_spire" | "aurhth_altar" | "glhth_nexus" | "fgth_altar" | "frogth_altar" | "abygth_monolith" | "rmgth_shrine" | "vgth_flame" | "absgth_sanctum" | "prgth_throne" | "etgth_spire" | "aurgth_altar" | "glgth_nexus" | "ffth_altar" | "frofth_altar" | "abyfth_monolith" | "rmfth_shrine" | "vfth_flame" | "absfth_sanctum" | "prfth_throne" | "etfth_spire" | "aurfth_altar" | "glfth_nexus" | "fdth_altar" | "frodth_altar" | "abydth_monolith" | "rmdth_shrine" | "vdth_flame" | "absdth_sanctum" | "prdth_throne" | "etdth_spire" | "aurdth_altar" | "gldth_nexus" | "fbth_altar" | "frobth_altar" | "abybth_monolith" | "rmbth_shrine" | "vbth_flame" | "absbth_sanctum" | "prbth_throne" | "etbth_spire" | "aurbth_altar" | "glbth_nexus" | "fwsh_altar" | "frowsh_altar" | "abywsh_monolith" | "rmwsh_shrine" | "vwsh_flame" | "abswsh_sanctum" | "prwsh_throne" | "etwsh_spire" | "aurwsh_altar" | "glwsh_nexus" | "frotsh_altar" | "abytsh_monolith" | "rmtsh_shrine" | "vtsh_flame" | "abstsh_sanctum" | "prtsh_throne" | "ettsh_spire" | "aurtsh_altar" | "gltsh_nexus" | "frorsh_altar" | "abyrsh_monolith" | "rmrsh_shrine" | "vrsh_flame" | "absrsh_sanctum" | "fpsh_altar" | "fropsh_altar" | "abypsh_monolith" | "rmpsh_shrine" | "vpsh_flame" | "abspsh_sanctum" | "prpsh_throne" | "etpsh_spire" | "aurpsh_altar" | "glpsh_nexus" | "fmsh_altar" | "fromsh_altar" | "abymsh_monolith" | "rmmsh_shrine" | "vmsh_flame" | "absmsh_sanctum" | "prmsh_throne" | "etmsh_spire" | "aurmsh_altar" | "glmsh_nexus" | "flsh_altar" | "frolsh_altar" | "abylsh_monolith" | "rmlsh_shrine" | "vlsh_flame" | "abslsh_sanctum" | "prlsh_throne" | "etlsh_spire" | "aurlsh_altar" | "gllsh_nexus" | "fksh_altar" | "froksh_altar" | "abyksh_monolith" | "rmksh_shrine" | "vksh_flame" | "absksh_sanctum" | "prksh_throne" | "etksh_spire" | "aurksh_altar" | "glksh_nexus" | "fjsh_altar" | "frojsh_altar" | "abyjsh_monolith" | "rmjsh_shrine" | "vjsh_flame" | "absjsh_sanctum" | "prjsh_throne" | "etjsh_spire" | "aurjsh_altar" | "gljsh_nexus" | "fhsh_altar" | "frohsh_altar" | "abyhsh_monolith" | "rmhsh_shrine" | "vhsh_flame" | "abshsh_sanctum" | "prhsh_throne" | "ethsh_spire" | "aurhsh_altar" | "glhsh_nexus" | "frogsh_altar" | "abygsh_monolith" | "rmgsh_shrine" | "vgsh_flame" | "absgsh_sanctum" | "prgsh_throne" | "etgsh_spire" | "aurgsh_altar" | "glgsh_nexus" | "fvsp_altar" | "frovsp_altar" | "abyvsp_monolith" | "rmvsp_shrine" | "vvsp_flame" | "absvsp_sanctum" | "prvsp_throne" | "etvsp_spire" | "aurvsp_altar" | "glvsp_nexus" | "fgve_altar" | "frogve_altar" | "abygve_monolith" | "rmgve_shrine" | "vgve_flame" | "absgve_sanctum" | "prgve_throne" | "etgve_spire" | "aurgve_altar" | "glgve_nexus" | "frmn_altar" | "frormn_altar" | "abyrmn_monolith" | "rmrmn_shrine" | "vrmn_flame" | "absrmn_sanctum" | "prrmn_throne" | "etrmn_spire" | "aurrmn_altar" | "glrmn_nexus" | "facl_altar" | "froacl_altar" | "abyacl_monolith" | "rmacl_shrine" | "vacl_flame" | "absacl_sanctum" | "pracl_throne" | "etacl_spire" | "auracl_altar" | "glacl_nexus" | "froegl_altar" | "abyegl_monolith" | "rmegl_shrine" | "vegl_flame" | "absegl_sanctum" | "pregl_throne" | "etegl_spire" | "auregl_altar" | "glegl_nexus" | "fbem_altar" | "frobem_altar" | "abybem_monolith" | "rmbem_shrine" | "vbem_flame" | "absbem_sanctum" | "prbem_throne" | "etbem_spire" | "aurbem_altar" | "glbem_nexus" | "ffvn_altar" | "frofvn_altar" | "abyfvn_monolith" | "rmfvn_shrine" | "vfvn_flame" | "absfvn_sanctum" | "prfvn_throne" | "etfvn_spire" | "aurfvn_altar" | "glfvn_nexus" | "fdrm_altar" | "frodrm_altar" | "abydrm_monolith" | "rmdrm_shrine" | "vdrm_flame" | "absdrm_sanctum" | "prdrm_throne" | "etdrm_spire" | "aurdrm_altar" | "gldrm_nexus" | "fsch_altar" | "frosch_altar" | "abysch_monolith" | "rmsch_shrine" | "vsch_flame" | "abssch_sanctum" | "prsch_throne" | "etsch_spire" | "aursch_altar" | "glsch_nexus" | "fgvl_altar" | "frogvl_altar" | "abygvl_monolith" | "rmgvl_shrine" | "vgvl_flame" | "absgvl_sanctum" | "prgvl_throne" | "etgvl_spire" | "aurgvl_altar" | "glgvl_nexus" | "fvhz_altar" | "frovhz_altar" | "abyvhz_monolith" | "rmvhz_shrine" | "vvhz_flame" | "absvhz_sanctum" | "prvhz_throne" | "etvhz_spire" | "aurvhz_altar" | "glvhz_nexus" | "fmsp_altar" | "fromsp_altar" | "abymsp_monolith" | "rmmsp_shrine" | "vmsp_flame" | "absmsp_sanctum" | "prmsp_throne" | "etmsp_spire" | "aurmsp_altar" | "glmsp_nexus" | "frgl_altar" | "frorgl_altar" | "abyrgl_monolith" | "rmrgl_shrine" | "vrgl_flame" | "absrgl_sanctum" | "prrgl_throne" | "etrgl_spire" | "aurrgl_altar" | "glrgl_nexus" | "fcab_altar" | "frocab_altar" | "abycab_monolith" | "rmcab_shrine" | "vcab_flame" | "abscab_sanctum" | "prcab_throne" | "etcab_spire" | "aurcab_altar" | "glcab_nexus" | "prert_throne" | "etert_spire" | "aurert_altar" | "glert_nexus" | "fbvd_altar" | "prbvd_throne" | "etbvd_spire" | "aurbvd_altar" | "glbvd_nexus" | "fvch_altar" | "prvch_throne" | "etvch_spire" | "aurvch_altar" | "glvch_nexus" | "fsrm_altar" | "prsrm_throne" | "etsrm_spire" | "aursrm_altar" | "glsrm_nexus" | "ffwr_altar" | "prfwr_throne" | "etfwr_spire" | "aurfwr_altar" | "glfwr_nexus" | "fdch_altar" | "prdch_throne" | "etdch_spire" | "aurdch_altar" | "gldch_nexus" | "fvmi_altar" | "prvmi_throne" | "etvmi_spire" | "aurvmi_altar" | "glvmi_nexus" | "fgst_altar" | "prgst_throne" | "etgst_spire" | "aurgst_altar" | "glgst_nexus" | "frtw_altar" | "prrtw_throne" | "etrtw_spire" | "aurrtw_altar" | "glrtw_nexus" | "fabm_altar" | "prabm_throne" | "etabm_spire" | "aurabm_altar" | "glabm_nexus" | "froesh_altar" | "abyesh_monolith" | "rmesh_shrine" | "vesh_flame" | "absesh_sanctum" | "presh_throne" | "etesh_spire" | "auresh_altar" | "glesh_nexus" | "fbmn_altar" | "frobmn_altar" | "abybmn_monolith" | "rmbmn_shrine" | "vbmn_flame" | "absbmn_sanctum" | "prbmn_throne" | "etbmn_spire" | "aurbmn_altar" | "glbmn_nexus" | "fhld_altar" | "frofhl_altar" | "abyfhl_monolith" | "rmfhl_shrine" | "vfhl_flame" | "absfhl_sanctum" | "prfhl_throne" | "etfhl_spire" | "aurfhl_altar" | "glfhl_nexus" | "fcgl_altar" | "frocgl_altar" | "abycgl_monolith" | "rmcgl_shrine" | "vcgl_flame" | "abscgl_sanctum" | "prcgl_throne" | "etcgl_spire" | "aurcgl_altar" | "glcgl_nexus" | "fdfl_altar" | "frodfl_altar" | "abydfl_monolith" | "rmdfl_shrine" | "vdfl_flame" | "absdfl_sanctum" | "prdfl_throne" | "etdfl_spire" | "aurdfl_altar" | "gldfl_nexus" | "fgtd_altar" | "frogtd_altar" | "abygtd_monolith" | "rmgtd_shrine" | "vgtd_flame" | "absgtd_sanctum" | "prgtd_throne" | "etgtd_spire" | "aurgtd_altar" | "glgtd_nexus" | "fsld_altar" | "frosld_altar" | "abysld_monolith" | "rmsld_shrine" | "vsld_flame" | "abssld_sanctum" | "prsld_throne" | "etsld_spire" | "aursld_altar" | "glsld_nexus" | "fsfl_altar" | "frosfl_altar" | "abysfl_monolith" | "rmsfl_shrine" | "vsfl_flame" | "abssfl_sanctum" | "prsfl_throne" | "etsfl_spire" | "aursfl_altar" | "glsfl_nexus" | "fvem_altar" | "frovem_altar" | "abyvem_monolith" | "rmvem_shrine" | "vvem_flame" | "absvem_sanctum" | "prvem_throne" | "etvem_spire" | "aurvem_altar" | "glvem_nexus" | "fngr_altar" | "frongl_altar" | "abyngl_monolith" | "rmngl_shrine" | "vngl_flame" | "absngl_sanctum" | "prngl_throne" | "etngl_spire" | "aurngl_altar" | "glngl_nexus" | "frodsk_altar" | "abydsk_monolith" | "rmdsk_shrine" | "vdsk_flame" | "absdsk_sanctum" | "prdsk_throne" | "etdsk_spire" | "aurdsk_altar" | "gldsk_nexus" | "freclv_altar" | "abyeclv_monolith" | "rmeclv_shrine" | "veclv_flame" | "abseclv_sanctum" | "preclv_throne" | "eteclv_spire" | "aureclv_altar" | "gleclv_nexus" | "frmvl_altar" | "abymvl_monolith" | "rmmvl_shrine" | "vmvl_flame" | "absmvl_sanctum" | "prmvl_throne" | "etmvl_spire" | "aurmvl_altar" | "glmvl_nexus" | "frsvl_altar" | "abysvl_monolith" | "rmsvl_shrine" | "vsvl_flame" | "abssvl_sanctum" | "prsvl_throne" | "etsvl_spire" | "aursvl_altar" | "glsvl_nexus" | "frvdn_altar" | "abyvdn_monolith" | "rmvdn_shrine" | "vvdn_flame" | "absvdn_sanctum" | "prvdn_throne" | "etvdn_spire" | "aurvdn_altar" | "glvdn_nexus" | "prent_throne" | "etent_spire" | "aurent_altar" | "glent_nexus" | "fwin_altar" | "frofwn_altar" | "abyfwn_monolith" | "rmfwn_shrine" | "vfwn_flame" | "absfwn_sanctum" | "prfwn_throne" | "etfwn_spire" | "aurfwn_altar" | "glfwn_nexus" | "fblk_altar" | "frobst_altar" | "abybst_monolith" | "rmbst_shrine" | "vbst_flame" | "absbst_sanctum" | "prbst_throne" | "etbst_spire" | "aurbst_altar" | "glbst_nexus" | "fchl_altar" | "frocbr_altar" | "abycbr_monolith" | "rmcbr_shrine" | "vcbr_flame" | "abscbr_sanctum" | "prcbr_throne" | "etcbr_spire" | "aurcbr_altar" | "glcbr_nexus" | "fspw_altar" | "frosgm_altar" | "abysgm_monolith" | "rmsgm_shrine" | "vsgm_flame" | "abssgm_sanctum" | "prsgm_throne" | "etsgm_spire" | "aursgm_altar" | "glsgm_nexus" | "fwrw_altar" | "frowcd_altar" | "abywcd_monolith" | "rmwcd_shrine" | "vwcd_flame" | "abswcd_sanctum" | "prwcd_throne" | "etwcd_spire" | "aurwcd_altar" | "glwcd_nexus" | "femb_altar" | "frodem_altar" | "abydem_monolith" | "rmdem_shrine" | "vdem_flame" | "absdem_sanctum" | "prdem_throne" | "etdem_spire" | "aurdem_altar" | "gldem_nexus" | "fhlw_altar" | "froghl_altar" | "abyghl_monolith" | "rmghl_shrine" | "vghl_flame" | "absghl_sanctum" | "prghl_throne" | "etghl_spire" | "aurghl_altar" | "glghl_nexus" | "fstr_altar" | "frostr_altar" | "abystr_monolith" | "rmstr_shrine" | "vstr_flame" | "absstr_sanctum" | "prstr_throne" | "etstr_spire" | "aurstr_altar" | "glstr_nexus" | "fglo_altar" | "frovgl_altar" | "abyvgl_monolith" | "rmvgl_shrine" | "vvgl_flame" | "absvgl_sanctum" | "prvgl_throne" | "etvgl_spire" | "aurvgl_altar" | "glvgl_nexus" | "fglm_altar" | "frosgl_altar" | "abysgl_monolith" | "rmsgl_shrine" | "vsgl_flame" | "abssgl_sanctum" | "prsgl_throne" | "etsgl_spire" | "aursgl_altar" | "glsgl_nexus" | "fshw_altar" | "fronsh_altar" | "abynsh_monolith" | "rmnsh_shrine" | "vnsh_flame" | "absnsh_sanctum" | "prnsh_throne" | "etnsh_spire" | "aurnsh_altar" | "glnsh_nexus" | "fdwk_altar" | "frodsw_altar" | "abydsw_monolith" | "rmdsw_shrine" | "vdsw_flame" | "absdsw_sanctum" | "prdsw_throne" | "etdsw_spire" | "aurdsw_altar" | "gldsw_nexus" | "fglw_altar" | "froglv_altar" | "abyglv_monolith" | "rmglv_shrine" | "vglv_flame" | "absglv_sanctum" | "prglv_throne" | "etglv_spire" | "aurglv_altar" | "glglv_nexus" | "frmv_altar" | "abymv_monolith" | "rmmv_shrine" | "vmv_flame" | "absmv_sanctum" | "prmv_throne" | "etmv_spire" | "aurmv_altar" | "glmv_nexus" | "frrs_altar" | "abyrs_monolith" | "rmrs_shrine" | "vrs_flame" | "absrs_sanctum" | "prrs_throne" | "etrs_spire" | "aurrs_altar" | "glrs_nexus" | "frnv_altar" | "abynv_monolith" | "rmnv_shrine" | "vnv_flame" | "absnv_sanctum" | "prnv_throne" | "etnv_spire" | "aurnv_altar" | "glnv_nexus" | "frnlx_altar" | "abynlx_monolith" | "rmnlx_shrine" | "vnlx_flame" | "absnlx_sanctum" | "prnlx_throne" | "etnlx_spire" | "aurnlx_altar" | "glnlx_nexus" | "froves_altar" | "abyves_monolith" | "rmves_shrine" | "vves_flame" | "absves_sanctum" | "prves_throne" | "etves_spire" | "aurves_altar" | "glves_nexus" | "froten_altar" | "abyten_monolith" | "rmten_shrine" | "vten_flame" | "absten_sanctum" | "prten_throne" | "etten_spire" | "aurten_altar" | "glten_nexus" | "frolim_altar" | "abylim_monolith" | "rmlim_shrine" | "vlim_flame" | "abslim_sanctum" | "prlim_throne" | "etlim_spire" | "aurlim_altar" | "gllim_nexus" | "frocre_altar" | "abycre_monolith" | "rmcre_shrine" | "vcre_flame" | "abscre_sanctum" | "prcre_throne" | "etcre_spire" | "aurcre_altar" | "glcre_nexus" | "frumb_altar" | "abyumb_monolith" | "rmumb_shrine" | "vumb_flame" | "absumb_sanctum" | "prumb_throne" | "etumb_spire" | "aurumb_altar" | "glumb_nexus" | "frnoc_altar" | "abynoc_monolith" | "rmnoc_shrine" | "vnoc_flame" | "absnoc_sanctum" | "prnoc_throne" | "etnoc_spire" | "aurnoc_altar" | "glnoc_nexus" | "frozeni_altar" | "abyzen_monolith" | "rmzen_shrine" | "vzen_flame" | "abszen_sanctum" | "przen_throne" | "etzen_spire" | "aurzeni_altar" | "glzen_nexus" | "freq_altar" | "abyeq_monolith" | "rmeq_shrine" | "veq_flame" | "abseq_sanctum" | "preq_throne" | "eteq_spire" | "aureq_altar" | "gleq_nexus" | "frosol_altar" | "abysol_monolith" | "rmsol_shrine" | "vsol_flame" | "abssol_sanctum" | "prsol_throne" | "etsol_spire" | "aursol_altar" | "glsol_nexus" | "prastr_throne" | "etastr_spire" | "aurastr_altar" | "glastr_nexus" | "fvoid_altar" | "fronet_altar" | "abynet_monolith" | "rmnet_shrine" | "vnet_flame" | "absnet_sanctum" | "prnet_throne" | "etnet_spire" | "aurnet_altar" | "glnet_nexus" | "fsky_altar" | "abyemp_monolith" | "fstorm_altar" | "fromae_altar" | "abymae_monolith" | "rmmae_shrine" | "vmae_flame" | "absmae_sanctum" | "prmae_throne" | "etmae_spire" | "aurmae_altar" | "glmae_nexus" | "frocon_altar" | "abycon_monolith" | "rmcon_shrine" | "vcon_flame" | "abscon_sanctum" | "prcon_throne" | "etcon_spire" | "aurcon_altar" | "glcon_nexus" | "froecl_altar" | "abyecl_monolith" | "rmecl_shrine" | "vecl_flame" | "absecl_sanctum" | "precl_throne" | "etecl_spire" | "aurecl_altar" | "glecl_nexus" | "frohyp_altar" | "abyhyp_monolith" | "rmhyp_shrine" | "vhyp_flame" | "abshyp_sanctum" | "prhyp_throne" | "ethyp_spire" | "aurhyp_altar" | "glhyp_nexus" | "froom_altar" | "abyom_monolith" | "rmom_shrine" | "vom_flame" | "absom_sanctum" | "prom_throne" | "etom_spire" | "aurom_altar" | "glom_nexus" | "frotp_altar" | "abytp_monolith" | "rmtp_shrine" | "vtp_flame" | "abstp_sanctum" | "prtp_throne" | "ettp_spire" | "aurtp_altar" | "gltp_nexus" | "frosac_altar" | "abysac_monolith" | "rmsac_shrine" | "vsac_flame" | "abssac_sanctum" | "prsac_throne" | "etsac_spire" | "aursac_altar" | "glsac_nexus" | "frocel_altar" | "abycel_monolith" | "rmcel_shrine" | "vcel_flame" | "abscel_sanctum" | "prcel_throne" | "etcel_spire" | "aurcel_altar" | "glcel_nexus" | "fromy_altar" | "abymy_monolith" | "rmmy_shrine" | "vmy_flame" | "absmy_sanctum" | "prmy_throne" | "etmy_spire" | "aurmy_altar" | "glmy_nexus" | "frodiv_altar" | "abydiv_monolith" | "rmdiv_shrine" | "vdiv_flame" | "absdiv_sanctum" | "prdiv_throne" | "etdiv_spire" | "aurdiv_altar" | "gldiv_nexus" | "frop_altar" | "abyop_monolith" | "rmop_shrine" | "vop_flame" | "absop_sanctum" | "prop_throne" | "etop_spire" | "aurop_altar" | "glop_nexus" | "frodyn_altar" | "abydyn_monolith" | "rmdyn_shrine" | "vdyn_flame" | "absdyn_sanctum" | "prdyn_throne" | "etdyn_spire" | "aurdyn_altar" | "gldyn_nexus" | "frosov_altar" | "abysov_monolith" | "rmsov_shrine" | "vsov_flame" | "abssov_sanctum" | "prsov_throne" | "etsov_spire" | "aursov_altar" | "glsov_nexus" | "froem_altar" | "abyrem_monolith" | "rmem_shrine" | "vem_flame" | "absem_sanctum" | "prem_throne" | "etem_spire" | "aurem_altar" | "glem_nexus" | "fronobl_altar" | "abyrnobl_monolith" | "rmnobl_shrine" | "vnobl_flame" | "absnobl_sanctum" | "prnobl_throne" | "etnobl_spire" | "aurnobl_altar" | "gnobl_nexus" | "froreg_altar" | "abyrreg_monolith" | "rmreg_shrine" | "vreg_flame" | "absreg_sanctum" | "prreg_throne" | "etreg_spire" | "aurreg_altar" | "greg_nexus" | "froill_altar" | "abyrill_monolith" | "rmill_shrine" | "vill_flame" | "absill_sanctum" | "prill_throne" | "etill_spire" | "aurill_altar" | "gill_nexus" | "froelev_altar" | "abyrelev_monolith" | "rmelev_shrine" | "velev_flame" | "abselev_sanctum" | "prelev_throne" | "etelev_spire" | "aurelev_altar" | "glev_nexus" | "frocrwn_altar" | "abyrcrwn_monolith" | "rmcrwn_shrine" | "vcrwn_flame" | "abscrwn_sanctum" | "prcrwn_throne" | "etcrwn_spire" | "aurcrwn_altar" | "glcrwn_nexus" | "froven_altar" | "abyrven_monolith" | "rmven_shrine" | "vven_flame" | "absven_sanctum" | "prven_throne" | "etven_spire" | "aurven_altar" | "gven_nexus" | "froexl_altar" | "abyrexl_monolith" | "rmexl_shrine" | "vexl_flame" | "absexl_sanctum" | "prexl_throne" | "etexl_spire" | "aurexl_altar" | "glexl_nexus" | "fropot_altar" | "abyrpot_monolith" | "rmpot_shrine" | "vpot_flame" | "abspot_sanctum" | "prpot_throne" | "etpot_spire" | "aurpot_altar" | "glpot_nexus" | "fimb_altar" | "froend_altar" | "abyrend_monolith" | "rmend_shrine" | "vend_flame" | "absend_sanctum" | "prend_throne" | "etend_spire" | "aurend_altar" | "glend_nexus" | "faug_altar" | "froemp_altar" | "abyremp_monolith" | "rmemp_shrine" | "vemp_flame" | "absemp_sanctum" | "premp_throne" | "etemp_spire" | "auremp_altar" | "glemp_nexus" | "frovest_altar" | "abyrvest_monolith" | "rmvest_shrine" | "vvest_flame" | "absvest_sanctum" | "prvest_throne" | "etvest_spire" | "aurvest_altar" | "glvest_nexus" | "froano_altar" | "abyrano_monolith" | "rmano_shrine" | "vano_flame" | "absano_sanctum" | "prano_throne" | "etano_spire" | "aurano_altar" | "glano_nexus" | "frohall_altar" | "abyrhall_monolith" | "rmhall_shrine" | "vhall_flame" | "abshall_sanctum" | "prhall_throne" | "ethall_spire" | "aurhall_altar" | "glhall_nexus" | "froglor_altar" | "abyrglor_monolith" | "rmglor_shrine" | "vglor_flame" | "absglor_sanctum" | "prglor_throne" | "etglor_spire" | "aurglor_altar" | "glglor_nexus" | "frosanc_altar" | "abyrsanc_monolith" | "rmsanc_shrine" | "vsanc_flame" | "abssanc_sanctum" | "prsanc_throne" | "etsanc_spire" | "aursanc_altar" | "glsanc_nexus" | "fronum_altar" | "abyrnum_monolith" | "rmnum_shrine" | "vnum_flame" | "absnum_sanctum" | "prnum_throne" | "etnum_spire" | "aurnum_altar" | "glnum_nexus" | "froeth_altar" | "abyreth_monolith" | "rmeth_shrine" | "veth_flame" | "abseth_sanctum" | "preth_throne" | "eteth_spire" | "aureth_altar" | "gleth_nexus" | "frophos_altar" | "abyrphos_monolith" | "rmphos_shrine" | "vphos_flame" | "absphos_sanctum" | "prphos_throne" | "etphos_spire" | "aurphos_altar" | "glphos_nexus" | "frosci_altar" | "abyrsci_monolith" | "rmsci_shrine" | "vsci_flame" | "abssci_sanctum" | "prsci_throne" | "etsci_spire" | "aursci_altar" | "glsci_nexus" | "frocor_altar" | "abyrcor_monolith" | "rmcor_shrine" | "vcor_flame" | "abscor_sanctum" | "prcor_throne" | "etcor_spire" | "aurcor_altar" | "glcor_nexus" | "froeph_altar" | "abyreph_monolith" | "rmeph_shrine" | "veph_flame" | "abseph_sanctum" | "preph_throne" | "eteph_spire" | "aureph_altar" | "gleeph_nexus" | "fropen_altar" | "abyrpen_monolith" | "rimpen_shrine" | "vpen_flame" | "abspen_sanctum" | "prpen_throne" | "etpen_spire" | "aurpen_altar" | "glpen_nexus" | "fronim_altar" | "abyrnim_monolith" | "rimnim_shrine" | "vnim_flame" | "absnim_sanctum" | "prnim_throne" | "etnim_spire" | "aurnim_altar" | "glnim_nexus" | "froveil_altar" | "abyrveil_monolith" | "rimveil_shrine" | "vveil_flame" | "absveil_sanctum" | "prveil_throne" | "etveil_spire" | "aurveil_altar" | "glveil_nexus" | "fropri_altar" | "abyrprism_monolith" | "rimprism_shrine" | "vprism_flame" | "absprism_sanctum" | "prprism_throne" | "etprism_spire" | "aurprism_altar" | "glprism_nexus" | "frospec_altar" | "abyrspec_monolith" | "rimspec_shrine" | "vspec_flame" | "absspec_sanctum" | "prspec_throne" | "etspec_spire" | "aurspec_altar" | "glspec_nexus" | "frorad_altar" | "abyrrad_monolith" | "rimrad_shrine" | "vrad_flame" | "absrad_sanctum" | "prrad_throne" | "etrad_spire" | "aurrad_altar" | "glrad_nexus" | "flolum_altar" | "abyrlum_monolith" | "rimlum_shrine" | "volum_flame" | "abslum_sanctum" | "prlum_throne" | "etlum_spire" | "aurlum_altar" | "gllum_nexus" | "frofrac_altar" | "abyrfrac_monolith" | "rimfrac_shrine" | "vofrac_flame" | "absfrac_sanctum" | "prfrac_throne" | "etfrac_spire" | "aurfrac_altar" | "glfrac_nexus" | "froconv_altar" | "rmvconv_monolith" | "voconv_shrine" | "absconv_flame" | "prconv_sanctum" | "etconv_throne" | "abyconv_spire" | "aurconv_altar" | "glconv_nexus" | "froanom_altar" | "glanom_monolith" | "voanom_shrine" | "absanom_flame" | "pranom_sanctum" | "etanom_throne" | "abyanom_spire" | "auranom_altar" | "rmanom_nexus" | "froora_altar" | "rmvora_monolith" | "voora_shrine" | "absora_flame" | "prora_sanctum" | "etora_throne" | "abyora_spire" | "auora_altar" | "glora_nexus" | "frnem_altar" | "gldev_monolith" | "vonem_shrine" | "absnem_flame" | "prnem_sanctum" | "etnem_throne" | "abynem_spire" | "aurnem_altar" | "rmnem_nexus" | "frocol_altar" | "vocol_shrine" | "rimcol_monolith" | "abscol_flame" | "prcol_sanctum" | "etcdol_throne" | "abycol_spire" | "aurcol_altar" | "glcol_nexus" | "froarch_altar" | "voarch_shrine" | "rimarch_monolith" | "absarch_flame" | "prarch_sanctum" | "etarch_throne" | "abyarch_spire" | "aurarch_altar" | "glarch_nexus" | "froman_altar" | "voman_shrine" | "rimman_monolith" | "absman_flame" | "prman_sanctum" | "etman_throne" | "abyman_spire" | "aurman_altar" | "glman_nexus" | "frodom_altar" | "vodom_shrine" | "rimdom_monolith" | "absdom_flame" | "prdom_sanctum" | "etdom_throne" | "abydom_spire" | "aurdom_altar" | "gldom_nexus" | "froexalt_altar" | "voexalt_shrine" | "rimexalt_monolith" | "absexalt_flame" | "prexalt_sanctum" | "etexalt_throne" | "abyexalt_spire" | "aurexalt_altar" | "glexalt_nexus" | "aurcascade_altar" | "glcascade_shrine" | "fcascade_monolith" | "abstrans_flame" | "prtrans_sanctum" | "etrans_throne" | "abytrans_spire" | "aurtrans_altar" | "gltrans_nexus" | "abynebula_altar" | "aurneb_shrine" | "glnebula_monolith" | "rnebula_flame" | "enebula_sanctum" | "prnebula_throne" | "absparallax_spire" | "abyparallax_altar" | "einf_nexus" | "glparallax_altar" | "aurparallax_shrine" | "vparallax_monolith" | "rparallax_flame" | "prinf_sanctum" | "emag_throne" | "fmag_spire" | "rinf_altar" | "glculm_nexus" | "etculm_altar" | "aurobel_shrine" | "globel_monolith" | "abszen_flame" | "prculm_sanctum" | "ezenith_throne" | "abyculm_spire" | "glzen_altar" | "aurzen_nexus" | "rzenith_altar" | "vzenith_shrine" | "absculm_monolith" | "prmag_flame" | "eobelisk_sanctum" | "abypog_throne" | "gapogee_spire" | "aurculm_altar" | "rculm_nexus" | "vculm_altar" | "absobel_shrine" | "peclipse_monolith" | "ecascade_flame" | "abyinf_sanctum" | "glmag_throne" | "aurapog_spire" | "rapogee_altar" | "vapogee_nexus" | "vmagnitude_altar" | "arequiem_shrine" | "pobelisk_monolith" | "eeclipse_flame" | "abycasc_sanctum" | "grequiem_throne" | "aurinf_spire" | "rmagnitude_altar" | "vobelisk_nexus" | "veclipse_altar" | "absmag_shrine" | "pcascade_monolith" | "erequiem_flame" | "aobelisk_sanctum" | "gsingularity_throne" | "amag_spire" | "reclipse_altar" | "vcascade_nexus" | "vinfinity_altar" | "ainfinity_shrine" | "pfractal_monolith" | "esingularity_flame" | "amagnitude_sanctum" | "geclipse_throne" | "acatalyst_spire" | "rcascade_altar" | "vrequiem_nexus" | "anebula_altar" | "pparallax_shrine" | "equantum_monolith" | "asynth_flame" | "gaxiom_sanctum" | "aoblivion_throne" | "rsupernova_spire" | "vtranscendent_altar" | "fpinnacle_nexus" | "asynthesis_altar" | "pnexus_shrine" | "eparallax_monolith" | "azenith_flame" | "goblivion_sanctum" | "asingularity_throne" | "transcendent_spire" | "nebula_altar" | "quantum_nexus" | "aomega_altar" | "zenith_sanctum" | "synthesis_shrine" | "axiom_monolith" | "divergence_flame" | "pinnacle_throne" | "oblivion_spire" | "supernova_altar" | "parallax_nexus" | "nadir_altar" | "primvoid_shrine" | "apotheosis_monolith" | "fractal_flame" | "infinity_sanctum" | "collapse_throne" | "obelisk_spire" | "singular_altar" | "anomaly_nexus" | "horizon_shrine" | "echo_monolith" | "riftborn_flame" | "matrix_sanctum" | "paradox_oracle" | "nexus_throne" | "convergence_reliquary" | "catalyst_altar" | "singularity_nexus");
          return;
        }
      }
    };

    const interactQuestGiver = () => {
      const room = network.room;
      const me = room?.state.players.get(room.sessionId);
      if (!me || !nearQuestGiver(me.x, me.z)) return;
      network.sendInteractQuestGiver();
    };

    const sellJunkAtNpc = () => {
      const room = network.room;
      const me = room?.state.players.get(room.sessionId);
      if (!me || !nearQuestGiver(me.x, me.z)) return;
      network.sellAllJunk();
    };
    interactQuestGiverRef.current = interactQuestGiver;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Escape") {
        setShowInventory(false);
        setShowShop(false);
        setShowAchievements(false);
        setShowCommands(false);
        return;
      }
      const typing = (e.target as HTMLElement | null)?.tagName === "INPUT"
        || (e.target as HTMLElement | null)?.tagName === "TEXTAREA"
        || (e.target as HTMLElement | null)?.isContentEditable;
      if (!typing && (e.key === "?" || (e.code === "Slash" && e.shiftKey))) {
        e.preventDefault();
        setShowCommands((v) => !v);
        return;
      }
      keysRef.current[e.code] = true;
      if (e.code === "Space") { e.preventDefault(); attackNearest(); }
      if (e.code === "KeyQ") {
        e.preventDefault();
        castAbility();
      }
      if ((e.code === "ShiftLeft" || e.code === "ShiftRight") && !e.repeat) {
        if (Date.now() < shackleUntilRef.current) {
          setAnnounce("Shackled — cannot dodge!");
          setTimeout(() => setAnnounce(""), 1200);
        } else {
          network.sendDodge();
        }
      }
      if (e.code === "KeyF" && !e.repeat) {
        e.preventDefault();
        if (Date.now() < shackleUntilRef.current) {
          setAnnounce("Shackled — cannot block!");
          setTimeout(() => setAnnounce(""), 1200);
        } else {
          network.sendBlock();
        }
      }
      if (e.code === "KeyE") {
        e.preventDefault();
        if (e.shiftKey) sellJunkAtNpc();
        else {
          interactWorld();
          interactQuestGiver();
        }
      }
      if (e.code === "KeyV") {
        e.preventDefault();
        network.sendEmote();
      }
      if (e.code === "KeyI") {
        e.preventDefault();
        setShowInventory((v) => !v);
      }
      if (e.code === "KeyB") {
        e.preventDefault();
        setShowShop((v) => !v);
      }
      if (e.code === "KeyH") {
        e.preventDefault();
        setShowAchievements((v) => !v);
      }
      if (e.code === "Tab") {
        e.preventDefault();
        const room = network.room;
        const me = room?.state.players.get(room.sessionId);
        if (!room || !me) return;
        const ids: string[] = [];
        room.state.mobs.forEach((mob: MobState, id: string) => { if (mob.hp > 0) ids.push(id); });
        if (!ids.length) return;
        const idx = targetMobRef.current ? (ids.indexOf(targetMobRef.current) + 1) % ids.length : 0;
        targetMobRef.current = ids[idx];
        setTargetMob(ids[idx]);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => { keysRef.current[e.code] = false; };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    return () => {
      alive = false;
      stopAmbient();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      footprintsRef.current.dispose();
      targetRingRef.current.dispose();
      bossTelegraphRef.current.dispose();
      remoteMeshesRef.current.forEach((m) => m.dispose());
      mobMeshesRef.current.forEach((m) => m.dispose());
      network.leave();
      game.dispose();
    };
  }, [token, characterId, characterClass, name]);

  const sendChat = (e: React.FormEvent) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text) return;
    if (text.toLowerCase().startsWith("/target")) {
      const tid = targetMobRef.current;
      const room = networkRef.current.room;
      if (tid && room) {
        const mob = room.state.mobs.get(tid);
        if (mob && mob.hp > 0) {
          setChatLog((prev) => [...prev.slice(-50), {
            from: "System",
            text: `${mob.name} · Lv${mob.level} · ${mob.hp}/${mob.maxHp} HP${mob.slowPct > 0 ? " · slowed" : ""}`,
          }]);
        }
      } else {
        setChatLog((prev) => [...prev.slice(-50), { from: "System", text: "No target selected — press Tab." }]);
      }
      setChatInput("");
      return;
    }
    networkRef.current.sendChat(text);
    setChatInput("");
  };

  const handleLeave = () => {
    const s = sessionRef.current;
    networkRef.current.leave();
    onDisconnect({
      xpEarned: s.xp,
      goldEarned: s.gold,
      kills: s.kills,
      questsTurnedIn: s.questsTurnedIn,
      durationMs: Date.now() - s.startAt,
    });
  };

  const hpPct = Math.max(0, (playerStats.hp / playerStats.maxHp) * 100);
  const lowHp = hpPct > 0 && hpPct <= 30;
  const xpInfo = xpProgress(playerStats.xp);
  const xpPct = xpInfo.pct;
  const xpPulse = xpPct > 90 && playerStats.level < MAX_LEVEL;
  const attackRem = Math.max(0, attackCdMs - (cooldownTick - lastAttackAtRef.current));
  const attackReadyPct = Math.min(100, ((attackCdMs - attackRem) / attackCdMs) * 100);
  const abilityRem = Math.max(0, abilityCdMs - (cooldownTick - lastAbilityAtRef.current));
  const abilityReadyPct = Math.min(100, ((abilityCdMs - abilityRem) / abilityCdMs) * 100);

  const handleTouchMove = (clientX: number, clientY: number, rect: DOMRect) => {
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = (clientX - cx) / (rect.width / 2);
    let dz = -(clientY - cy) / (rect.height / 2);
    const len = Math.hypot(dx, dz);
    if (len > 1) { dx /= len; dz /= len; }
    touchMoveRef.current = { dx, dz };
  };

  const questGiverReady =
    starterQuests.some((q) => q.complete && !q.claimed) ||
    quests.some((q) => q.complete && !q.claimed);
  const questWaypoint = nextQuestWaypoint(
    starterQuests.map((q) => ({ id: q.id, complete: q.complete, claimed: q.claimed })),
    quests.map((q) => ({ id: q.id, complete: q.complete, claimed: q.claimed })),
  );
  const waypointDist = questWaypoint
    ? waypointDistance(playerPos.x, playerPos.z, questWaypoint.x, questWaypoint.z)
    : 0;
  const waypointRelDeg = questWaypoint
    ? ((waypointBearing(playerPos.x, playerPos.z, questWaypoint.x, questWaypoint.z) - playerRotation) * 180) / Math.PI
    : 0;

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <style>{`
        @keyframes xpPulse {
          0%, 100% { box-shadow: 0 0 4px ${theme.accent.gold}; opacity: 1; }
          50% { box-shadow: 0 0 12px ${theme.accent.gold}; opacity: 0.85; }
        }
        @keyframes lootGlow {
          0% { transform: translateX(-50%) scale(0.9); opacity: 0; }
          15% { transform: translateX(-50%) scale(1.05); opacity: 1; }
          100% { transform: translateX(-50%) scale(1); opacity: 1; }
        }
        @media (pointer: coarse) {
          .touch-joystick, .touch-attack, .touch-ability, .touch-interact { display: block !important; }
        }
      `}</style>
      {showAchievements && (
        <Suspense fallback={null}>
          <AchievementsPanel unlocked={unlockedAchievements} onClose={() => setShowAchievements(false)} />
        </Suspense>
      )}
      {showShop && (
        <Suspense fallback={null}>
          <ShopPanel
            token={token}
            characterId={characterId}
            onClose={() => setShowShop(false)}
            onEquipped={(skinId) => {
              equippedCosmeticsRef.current = `${skinId}:${equippedWeaponRef.current}`;
              applySkinColorRef.current(skinId);
              networkRef.current.refreshCosmetics();
            }}
            onCosmeticChange={() => networkRef.current.refreshCosmetics()}
          />
        </Suspense>
      )}
      {waking && (
        <div style={{
          position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
          background: "rgba(10,10,15,0.85)", zIndex: 40, textAlign: "center", padding: 24,
        }}>
          <div>
            <p style={{ color: theme.world.rift, fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Waking the realm…</p>
            <p style={{ color: theme.text.secondary, fontSize: 13 }}>Free server hosting — first load can take ~30 seconds</p>
          </div>
        </div>
      )}
      {error && !connected && !waking && (
        <div style={{
          position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
          background: "rgba(10,10,15,0.9)", zIndex: 40, padding: 24, textAlign: "center",
        }}>
          <div>
            <p style={{ color: "#f87171", fontSize: 16, marginBottom: 12 }}>{error}</p>
            <p style={{ color: theme.text.secondary, fontSize: 13 }}>
              {isProductionClient()
                ? "The game server may be sleeping. Refresh in a minute."
                : <>Make sure the server is running:<br />npm run dev:server</>}
            </p>
          </div>
        </div>
      )}
      {bossBar && (
        <div style={{
          position: "absolute", top: 12, left: "50%", transform: "translateX(-50%)",
          width: "min(420px, 90vw)", padding: "8px 14px",
          background: "rgba(18,18,26,0.9)",
          border: `1px solid ${bossBar.hp / bossBar.maxHp <= 0.25 ? "#f97316" : theme.world.rift}`,
          boxShadow: bossBar.hp / bossBar.maxHp <= 0.25 ? "0 0 20px #f9731688" : "none",
          zIndex: 20,
        }}>
          <div style={{ fontSize: 12, color: bossBar.hp / bossBar.maxHp <= 0.25 ? "#f97316" : theme.world.rift, fontWeight: 600, marginBottom: 6, textAlign: "center" }}>
            {bossBar.name}{bossBar.hp / bossBar.maxHp <= 0.25 ? " — ENRAGED" : ""}
          </div>
          <div style={{ height: 8, background: theme.bg.elevated, border: `1px solid ${theme.border.default}` }}>
            <div style={{
              width: `${Math.max(0, (bossBar.hp / bossBar.maxHp) * 100)}%`,
              height: "100%",
              background: bossBar.hp / bossBar.maxHp <= 0.25
                ? "linear-gradient(90deg, #f97316, #ef4444)"
                : `linear-gradient(90deg, ${theme.world.rift}, #ef4444)`,
            }} />
          </div>
          <div style={{ fontSize: 10, color: theme.text.muted, marginTop: 4, textAlign: "center" }}>
            {bossBar.hp} / {bossBar.maxHp} HP
          </div>
        </div>
      )}
      {!bossBar && connected && questWaypoint && waypointDist > 6 && (
        <div style={{
          position: "absolute", top: 44, left: "50%", transform: "translateX(-50%)",
          display: "flex", alignItems: "center", gap: 8, padding: "6px 14px",
          background: HUD_PANEL_BG, border: `1px solid ${questGiverReady ? theme.accent.gold : theme.world.rift}`,
          boxShadow: HUD_SHADOW, zIndex: 15, pointerEvents: "none", maxWidth: 320,
        }}>
          <div style={{
            width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center",
            background: `${theme.world.rift}18`, border: `1px solid ${theme.world.rift}`, borderRadius: 6,
            transform: `rotate(${waypointRelDeg}deg)`, fontSize: 14, color: theme.accent.gold, fontWeight: 700,
          }}>▲</div>
          <div style={{ fontSize: 11, color: theme.text.primary, lineHeight: 1.35 }}>
            <div style={{ fontWeight: 600, color: questGiverReady ? theme.accent.gold : theme.world.rift }}>{questWaypoint.label}</div>
            <div style={{ color: theme.text.secondary, fontSize: 10 }}>{Math.round(waypointDist)}m away</div>
          </div>
        </div>
      )}
      {!bossBar && connected && (
        <div style={{
          position: "absolute", top: 12, left: "50%", transform: "translateX(-50%)",
          padding: "6px 16px", background: "rgba(18,18,26,0.82)",
          border: `1px solid ${
            currentZone === "rift" ? theme.world.rift
              : currentZone === "glacier" || currentZone === "lake" ? "#7eb8d8"
                : theme.border.default
          }`,
          zIndex: 15, pointerEvents: "none",
        }}>
          <div style={{ fontFamily: "Cinzel, serif", fontSize: 13, color: theme.accent.gold, textAlign: "center" }}>
            {ZONE_LABELS[currentZone]}
          </div>
        </div>
      )}
      <canvas ref={canvasRef} style={{ width: "100%", height: "100%", display: "block", outline: "none" }} />
      {hitFlash && (
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          background: "radial-gradient(circle at center, rgba(255,255,255,0.14) 0%, transparent 50%)",
          zIndex: 4,
        }} />
      )}
      {critFlash && (
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          background: `radial-gradient(circle at center, ${theme.accent.gold}28 0%, transparent 55%)`,
          zIndex: 5,
        }} />
      )}
      {abilityFlash && (
        <div
          className="ability-flash"
          style={{
            background: `radial-gradient(circle at 50% 70%, ${abilityFlash}55 0%, transparent 55%)`,
            boxShadow: `inset 0 0 80px ${abilityFlash}33`,
          }}
        />
      )}
      {bossBar && bossBar.hp / bossBar.maxHp <= 0.25 && (
        <div className="enrage-vignette" />
      )}
      {epicFlash && (
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          background: `radial-gradient(circle at center, ${theme.rarity.epic}44 0%, transparent 50%)`,
          zIndex: 6,
        }} />
      )}
      {lowHp && connected && playerStats.hp > 0 && (
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none", zIndex: 4,
          background: "radial-gradient(ellipse at center, transparent 40%, rgba(120,20,20,0.45) 100%)",
          animation: "xpPulse 1.2s ease-in-out infinite",
        }} />
      )}
      {signHint && (
        <div className="signpost-hint">
          <span className="signpost-hint__label">Signpost</span>
          <span className="signpost-hint__text">{signHint}</span>
        </div>
      )}
      {nameplates.map((np) => np.visible && (
        <div
          key={np.id}
          className={`nameplate ${
            currentZone === "glacier" || currentZone === "lake" || currentZone === "rift"
              ? "nameplate--frost-deep"
              : "nameplate--frost"
          }`}
          style={{
            position: "absolute", left: np.x, top: np.y, transform: "translate(-50%, -100%)",
            outline: targetMob === np.id ? `1px solid ${theme.accent.gold}` : "none",
          }}
        >
          <div
            className="nameplate__name"
            style={{ color: np.nameColor || (np.isMob ? "#f87171" : theme.text.primary) }}
          >
            {np.name}
          </div>
          <div className="nameplate__meta" style={{ color: theme.accent.gold }}>
            {np.isMob && np.hp !== undefined ? `HP ${np.hp}/${np.maxHp}` : `Lv ${np.level}`}
          </div>
        </div>
      ))}
      {combatFloats.map((f) => {
        const kind = f.kind
          ?? (f.text.includes("CRIT") ? "crit" : f.text.startsWith("+") ? "heal" : "damage");
        const cls = kind === "crit"
          ? "combat-float combat-float--crit"
          : kind === "heal"
            ? "combat-float combat-float--heal"
            : "combat-float";
        return (
          <div
            key={f.id}
            className={cls}
            style={{
              left: f.x,
              top: f.y,
              color: f.color || "#ff6666",
              fontSize: f.fontSize || 16,
              fontFamily: kind === "crit" ? "Cinzel, ui-monospace, monospace" : "inherit",
            }}
          >
            {f.text}
          </div>
        );
      })}
      {zoneTitle && (
        <div key={zoneTitle.key} className="zone-title-card">
          <div className="zone-title-card__name">{zoneTitle.name}</div>
          <div className="zone-title-card__sub">{zoneTitle.sub}</div>
        </div>
      )}
      {announce && (
        <div style={{
          position: "absolute", top: 60, left: "50%", transform: "translateX(-50%)",
          padding: "10px 20px", background: "rgba(18,18,26,0.92)", border: `1px solid ${theme.world.rift}`,
          color: theme.world.rift, fontSize: 14, fontWeight: 600, pointerEvents: "none",
        }}>
          {announce}
        </div>
      )}
      {riftHazardActive && (
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none", zIndex: 6,
          background: "radial-gradient(ellipse at 50% 100%, rgba(77,208,225,0.22) 0%, transparent 55%)",
          boxShadow: "inset 0 -80px 60px rgba(77,208,225,0.12)",
        }} />
      )}
      {blizzardActive && (
        <div style={{
          position: "absolute", top: 96, left: "50%", transform: "translateX(-50%)",
          padding: "6px 14px", background: "rgba(18,18,26,0.88)", border: "1px solid #93c5fd",
          color: "#bfdbfe", fontSize: 12, fontWeight: 600, pointerEvents: "none", zIndex: 8,
        }}>
          Blizzard surge — mob speed increased in the outskirts
        </div>
      )}
      {nightfallActive && (
        <>
          <div style={{
            position: "absolute", inset: 0, pointerEvents: "none", zIndex: 5,
            background: "radial-gradient(ellipse at 50% 0%, rgba(30,20,60,0.35) 0%, transparent 60%)",
            boxShadow: "inset 0 0 120px rgba(10,10,30,0.45)",
          }} />
          <div style={{
            position: "absolute", top: blizzardActive ? 130 : 96, left: "50%", transform: "translateX(-50%)",
            padding: "6px 14px", background: "rgba(18,18,26,0.88)", border: "1px solid #7c6bb8",
            color: "#c4b5fd", fontSize: 12, fontWeight: 600, pointerEvents: "none", zIndex: 8,
          }}>
            Nightfall — mob aggro range increased
          </div>
        </>
      )}
      {deepRiftActive && (
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none", zIndex: 7,
          background: "radial-gradient(ellipse at 50% 100%, rgba(77,208,225,0.32) 0%, transparent 50%)",
          boxShadow: "inset 0 -100px 80px rgba(30,120,180,0.18)",
        }} />
      )}
      {lakeHazardActive && (
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none", zIndex: 7,
          background: "radial-gradient(ellipse at 50% 50%, rgba(184,232,255,0.18) 0%, transparent 55%)",
          boxShadow: "inset 0 0 60px rgba(136,208,240,0.12)",
        }} />
      )}
      {glacierHazardActive && (
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none", zIndex: 7,
          background: "radial-gradient(ellipse at 50% 20%, rgba(136,208,240,0.22) 0%, transparent 50%)",
          boxShadow: "inset 0 0 80px rgba(106,154,184,0.15)",
        }} />
      )}
      {vortexHazardActive && (
        <div className="rift-vortex-pull" />
      )}
      {frostmereAlleyHazardActive && (
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none", zIndex: 7,
          background: "radial-gradient(ellipse at 50% 40%, rgba(232,216,255,0.24) 0%, transparent 50%)",
          boxShadow: "inset 0 0 70px rgba(200,168,255,0.14)",
        }} />
      )}
      {whirlpoolHazardActive && (
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none", zIndex: 7,
          background: "radial-gradient(ellipse at 55% 55%, rgba(136,208,240,0.26) 0%, transparent 48%)",
          boxShadow: "inset 0 0 80px rgba(106,154,184,0.18)",
        }} />
      )}
      {riftStormHazardActive && (
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none", zIndex: 7,
          background: "radial-gradient(ellipse at 50% 60%, rgba(136,102,204,0.28) 0%, transparent 50%)",
          boxShadow: "inset 0 0 90px rgba(58,40,88,0.22)",
        }} />
      )}
      {glacierRidgeHazardActive && (
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none", zIndex: 7,
          background: "radial-gradient(ellipse at 40% 35%, rgba(200,232,255,0.26) 0%, transparent 52%)",
          boxShadow: "inset 0 0 85px rgba(122,154,184,0.2)",
        }} />
      )}
      {lakeAuroraHazardActive && (
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none", zIndex: 7,
          background: "radial-gradient(ellipse at 60% 45%, rgba(224,240,255,0.28) 0%, transparent 50%)",
          boxShadow: "inset 0 0 80px rgba(184,216,240,0.22)",
        }} />
      )}
      {outskirtsNightfallHazardActive && (
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none", zIndex: 7,
          background: "radial-gradient(ellipse at 50% 30%, rgba(124,107,184,0.26) 0%, transparent 52%)",
          boxShadow: "inset 0 0 85px rgba(30,20,60,0.2)",
        }} />
      )}
      {deepRiftNightfallHazardActive && (
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none", zIndex: 7,
          background: "radial-gradient(ellipse at 50% 70%, rgba(88,72,140,0.28) 0%, transparent 50%)",
          boxShadow: "inset 0 0 90px rgba(20,12,48,0.24)",
        }} />
      )}
      {frostmereWhiteoutHazardActive && (
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none", zIndex: 7,
          background: "radial-gradient(ellipse at 40% 50%, rgba(224,240,255,0.32) 0%, transparent 55%)",
          boxShadow: "inset 0 0 95px rgba(200,220,240,0.26)",
        }} />
      )}
      {outskirtsAuroraHazardActive && (
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none", zIndex: 7,
          background: "radial-gradient(ellipse at 55% 35%, rgba(200,168,255,0.28) 0%, transparent 52%)",
          boxShadow: "inset 0 0 90px rgba(180,140,240,0.22)",
        }} />
      )}
      {oilBuffUntil > Date.now() && (
        <div style={{
          position: "absolute", top: 148, right: 16, padding: "6px 10px",
          background: "rgba(18,18,26,0.88)", border: "1px solid #6ec8ff",
          color: "#6ec8ff", fontSize: 11, fontWeight: 600, pointerEvents: "none",
        }}>
          Frost Oil · {Math.ceil((oilBuffUntil - Date.now()) / 1000)}s
        </div>
      )}
      {crystalBuffUntil > Date.now() && (
        <div style={{
          position: "absolute", top: crystalBuffUntil > Date.now() && oilBuffUntil > Date.now() ? 178 : 148, right: 16, padding: "6px 10px",
          background: "rgba(18,18,26,0.88)", border: "1px solid #88d0f0",
          color: "#88d0f0", fontSize: 11, fontWeight: 600, pointerEvents: "none",
        }}>
          Glacier Crystal · {Math.ceil((crystalBuffUntil - Date.now()) / 1000)}s
        </div>
      )}
      {sanctumBuffUntil > Date.now() && (
        <div style={{
          position: "absolute",
          top: 148 + (oilBuffUntil > Date.now() ? 30 : 0) + (crystalBuffUntil > Date.now() ? 30 : 0),
          right: 16, padding: "6px 10px",
          background: "rgba(18,18,26,0.88)", border: "1px solid #6a9ab8",
          color: "#6a9ab8", fontSize: 11, fontWeight: 600, pointerEvents: "none",
        }}>
          Sanctum Ward · {Math.ceil((sanctumBuffUntil - Date.now()) / 1000)}s
        </div>
      )}
      {beaconBuffUntil > Date.now() && (
        <div style={{
          position: "absolute",
          top: 148 + (oilBuffUntil > Date.now() ? 30 : 0) + (crystalBuffUntil > Date.now() ? 30 : 0) + (sanctumBuffUntil > Date.now() ? 30 : 0),
          right: 16, padding: "6px 10px",
          background: "rgba(18,18,26,0.88)", border: "1px solid #4dd0e1",
          color: "#4dd0e1", fontSize: 11, fontWeight: 600, pointerEvents: "none",
        }}>
          Rift Beacon · {Math.ceil((beaconBuffUntil - Date.now()) / 1000)}s
        </div>
      )}
      {cairnBuffUntil > Date.now() && (
        <div style={{
          position: "absolute",
          top: 148 + (oilBuffUntil > Date.now() ? 30 : 0) + (crystalBuffUntil > Date.now() ? 30 : 0) + (sanctumBuffUntil > Date.now() ? 30 : 0) + (beaconBuffUntil > Date.now() ? 30 : 0),
          right: 16, padding: "6px 10px",
          background: "rgba(18,18,26,0.88)", border: "1px solid #c8a8ff",
          color: "#e8d8ff", fontSize: 11, fontWeight: 600, pointerEvents: "none",
        }}>
          Aurora Cairn · {Math.ceil((cairnBuffUntil - Date.now()) / 1000)}s
        </div>
      )}
      {anvilBuffUntil > Date.now() && (
        <div style={{
          position: "absolute",
          top: 148 + (oilBuffUntil > Date.now() ? 30 : 0) + (crystalBuffUntil > Date.now() ? 30 : 0) + (sanctumBuffUntil > Date.now() ? 30 : 0) + (beaconBuffUntil > Date.now() ? 30 : 0) + (cairnBuffUntil > Date.now() ? 30 : 0),
          right: 16, padding: "6px 10px",
          background: "rgba(18,18,26,0.88)", border: "1px solid #88d0f0",
          color: "#b8e8ff", fontSize: 11, fontWeight: 600, pointerEvents: "none",
        }}>
          Glacier Anvil · {Math.ceil((anvilBuffUntil - Date.now()) / 1000)}s
        </div>
      )}
      {obeliskBuffUntil > Date.now() && (
        <div style={{
          position: "absolute",
          top: 148 + (oilBuffUntil > Date.now() ? 30 : 0) + (crystalBuffUntil > Date.now() ? 30 : 0) + (sanctumBuffUntil > Date.now() ? 30 : 0) + (beaconBuffUntil > Date.now() ? 30 : 0) + (cairnBuffUntil > Date.now() ? 30 : 0) + (anvilBuffUntil > Date.now() ? 30 : 0),
          right: 16, padding: "6px 10px",
          background: "rgba(18,18,26,0.88)", border: "1px solid #8866cc",
          color: "#c8a8ff", fontSize: 11, fontWeight: 600, pointerEvents: "none",
        }}>
          Rift Obelisk · {Math.ceil((obeliskBuffUntil - Date.now()) / 1000)}s
        </div>
      )}
      {monolithBuffUntil > Date.now() && (
        <div style={{
          position: "absolute",
          top: 148 + (oilBuffUntil > Date.now() ? 30 : 0) + (crystalBuffUntil > Date.now() ? 30 : 0) + (sanctumBuffUntil > Date.now() ? 30 : 0) + (beaconBuffUntil > Date.now() ? 30 : 0) + (cairnBuffUntil > Date.now() ? 30 : 0) + (anvilBuffUntil > Date.now() ? 30 : 0) + (obeliskBuffUntil > Date.now() ? 30 : 0),
          right: 16, padding: "6px 10px",
          background: "rgba(18,18,26,0.88)", border: "1px solid #c8e8ff",
          color: "#e8f8ff", fontSize: 11, fontWeight: 600, pointerEvents: "none",
        }}>
          Shatter Monolith · {Math.ceil((monolithBuffUntil - Date.now()) / 1000)}s
        </div>
      )}
      {fontBuffUntil > Date.now() && (
        <div style={{
          position: "absolute",
          top: 148 + (oilBuffUntil > Date.now() ? 30 : 0) + (crystalBuffUntil > Date.now() ? 30 : 0) + (sanctumBuffUntil > Date.now() ? 30 : 0) + (beaconBuffUntil > Date.now() ? 30 : 0) + (cairnBuffUntil > Date.now() ? 30 : 0) + (anvilBuffUntil > Date.now() ? 30 : 0) + (obeliskBuffUntil > Date.now() ? 30 : 0) + (monolithBuffUntil > Date.now() ? 30 : 0),
          right: 16, padding: "6px 10px",
          background: "rgba(18,18,26,0.88)", border: "1px solid #e0f0ff",
          color: "#f0f8ff", fontSize: 11, fontWeight: 600, pointerEvents: "none",
        }}>
          Veil Font · {Math.ceil((fontBuffUntil - Date.now()) / 1000)}s
        </div>
      )}
      {brazierBuffUntil > Date.now() && (
        <div style={{
          position: "absolute",
          top: 148 + (oilBuffUntil > Date.now() ? 30 : 0) + (crystalBuffUntil > Date.now() ? 30 : 0) + (sanctumBuffUntil > Date.now() ? 30 : 0) + (beaconBuffUntil > Date.now() ? 30 : 0) + (cairnBuffUntil > Date.now() ? 30 : 0) + (anvilBuffUntil > Date.now() ? 30 : 0) + (obeliskBuffUntil > Date.now() ? 30 : 0) + (monolithBuffUntil > Date.now() ? 30 : 0) + (fontBuffUntil > Date.now() ? 30 : 0),
          right: 16, padding: "6px 10px",
          background: "rgba(18,18,26,0.88)", border: "1px solid #f0f8ff",
          color: "#f0f8ff", fontSize: 11, fontWeight: 600, pointerEvents: "none",
        }}>
          Tyrant Brazier · {Math.ceil((brazierBuffUntil - Date.now()) / 1000)}s
        </div>
      )}
      {sigilBuffUntil > Date.now() && (
        <div style={{
          position: "absolute",
          top: 148 + (oilBuffUntil > Date.now() ? 30 : 0) + (crystalBuffUntil > Date.now() ? 30 : 0) + (sanctumBuffUntil > Date.now() ? 30 : 0) + (beaconBuffUntil > Date.now() ? 30 : 0) + (cairnBuffUntil > Date.now() ? 30 : 0) + (anvilBuffUntil > Date.now() ? 30 : 0) + (obeliskBuffUntil > Date.now() ? 30 : 0) + (monolithBuffUntil > Date.now() ? 30 : 0) + (fontBuffUntil > Date.now() ? 30 : 0) + (brazierBuffUntil > Date.now() ? 30 : 0),
          right: 16, padding: "6px 10px",
          background: "rgba(18,18,26,0.88)", border: "1px solid #e8f4ff",
          color: "#e8f4ff", fontSize: 11, fontWeight: 600, pointerEvents: "none",
        }}>
          Permafrost Sigil · {Math.ceil((sigilBuffUntil - Date.now()) / 1000)}s
        </div>
      )}
      {crownBuffUntil > Date.now() && (
        <div style={{
          position: "absolute",
          top: 148 + (oilBuffUntil > Date.now() ? 30 : 0) + (crystalBuffUntil > Date.now() ? 30 : 0) + (sanctumBuffUntil > Date.now() ? 30 : 0) + (beaconBuffUntil > Date.now() ? 30 : 0) + (cairnBuffUntil > Date.now() ? 30 : 0) + (anvilBuffUntil > Date.now() ? 30 : 0) + (obeliskBuffUntil > Date.now() ? 30 : 0) + (monolithBuffUntil > Date.now() ? 30 : 0) + (fontBuffUntil > Date.now() ? 30 : 0) + (brazierBuffUntil > Date.now() ? 30 : 0) + (sigilBuffUntil > Date.now() ? 30 : 0),
          right: 16, padding: "6px 10px",
          background: "rgba(18,18,26,0.88)", border: "1px solid #f8fcff",
          color: "#f8fcff", fontSize: 11, fontWeight: 600, pointerEvents: "none",
        }}>
          Rime Crown · {Math.ceil((crownBuffUntil - Date.now()) / 1000)}s
        </div>
      )}
      {prismBuffUntil > Date.now() && (
        <div style={{
          position: "absolute",
          top: 148 + (oilBuffUntil > Date.now() ? 30 : 0) + (crystalBuffUntil > Date.now() ? 30 : 0) + (sanctumBuffUntil > Date.now() ? 30 : 0) + (beaconBuffUntil > Date.now() ? 30 : 0) + (cairnBuffUntil > Date.now() ? 30 : 0) + (anvilBuffUntil > Date.now() ? 30 : 0) + (obeliskBuffUntil > Date.now() ? 30 : 0) + (monolithBuffUntil > Date.now() ? 30 : 0) + (fontBuffUntil > Date.now() ? 30 : 0) + (brazierBuffUntil > Date.now() ? 30 : 0) + (sigilBuffUntil > Date.now() ? 30 : 0) + (crownBuffUntil > Date.now() ? 30 : 0),
          right: 16, padding: "6px 10px",
          background: "rgba(18,18,26,0.88)", border: "1px solid #e8d8ff",
          color: "#f0e8ff", fontSize: 11, fontWeight: 600, pointerEvents: "none",
        }}>
          Aurora Prism · {Math.ceil((prismBuffUntil - Date.now()) / 1000)}s
        </div>
      )}
      {abilityLockUntil > Date.now() && (
        <div style={{
          position: "absolute", top: 118, left: "50%", transform: "translateX(-50%)",
          padding: "6px 14px", background: "rgba(18,18,26,0.88)", border: "1px solid #8866aa",
          color: "#d8c8ff", fontSize: 11, fontWeight: 600, pointerEvents: "none", zIndex: 9,
        }}>
          Abilities silenced · {Math.ceil((abilityLockUntil - Date.now()) / 1000)}s
        </div>
      )}
      {shackleUntil > Date.now() && (
        <div style={{
          position: "absolute", top: abilityLockUntil > Date.now() ? 148 : 118, left: "50%", transform: "translateX(-50%)",
          padding: "6px 14px", background: "rgba(18,18,26,0.88)", border: "1px solid #7c9ab8",
          color: "#d0e8ff", fontSize: 11, fontWeight: 600, pointerEvents: "none", zIndex: 9,
        }}>
          Archon shackle · {Math.ceil((shackleUntil - Date.now()) / 1000)}s
        </div>
      )}
      {sovereignFrostUntil > Date.now() && (
        <div style={{
          position: "absolute",
          top: (abilityLockUntil > Date.now() ? 148 : 118) + (shackleUntil > Date.now() ? 30 : 0),
          left: "50%", transform: "translateX(-50%)",
          padding: "6px 14px", background: "rgba(18,18,26,0.88)", border: "1px solid #c8e8ff",
          color: "#e8f8ff", fontSize: 11, fontWeight: 600, pointerEvents: "none", zIndex: 9,
        }}>
          Sovereign frost · {Math.ceil((sovereignFrostUntil - Date.now()) / 1000)}s
        </div>
      )}
      {regentDazzleUntil > Date.now() && (
        <div style={{
          position: "absolute",
          top: (abilityLockUntil > Date.now() ? 148 : 118) + (shackleUntil > Date.now() ? 30 : 0) + (sovereignFrostUntil > Date.now() ? 30 : 0),
          left: "50%", transform: "translateX(-50%)",
          padding: "6px 14px", background: "rgba(18,18,26,0.88)", border: "1px solid #d8c8ff",
          color: "#f0e8ff", fontSize: 11, fontWeight: 600, pointerEvents: "none", zIndex: 9,
        }}>
          Regent dazzle · {Math.ceil((regentDazzleUntil - Date.now()) / 1000)}s
        </div>
      )}
      {registryDebuffUntil > Date.now() && (
        <div style={{
          position: "absolute",
          top: (abilityLockUntil > Date.now() ? 148 : 118) + (shackleUntil > Date.now() ? 30 : 0) + (sovereignFrostUntil > Date.now() ? 30 : 0) + (regentDazzleUntil > Date.now() ? 30 : 0),
          left: "50%", transform: "translateX(-50%)",
          padding: "6px 14px", background: "rgba(18,18,26,0.88)", border: "1px solid #a8e8ff",
          color: "#d8f4ff", fontSize: 11, fontWeight: 600, pointerEvents: "none", zIndex: 9,
        }}>
          {registryDebuffText || "Elite debuff"} · {Math.ceil((registryDebuffUntil - Date.now()) / 1000)}s
        </div>
      )}
      {Object.entries(registryBuffs).map(([key, until]) => until > Date.now() ? (
        <div key={key} style={{
          position: "absolute",
          top: 148 + (oilBuffUntil > Date.now() ? 30 : 0) + (prismBuffUntil > Date.now() ? 30 : 0),
          right: 16, padding: "6px 10px", marginTop: 4,
          background: "rgba(18,18,26,0.88)", border: "1px solid #a8e8ff",
          color: "#d8f4ff", fontSize: 11, fontWeight: 600, pointerEvents: "none",
        }}>
          {key} · {Math.ceil((until - Date.now()) / 1000)}s
        </div>
      ) : null)}
      {drakeBreathUntil > Date.now() && (
        <div style={{
          position: "absolute", top: 120, left: 16, padding: "6px 10px",
          background: "rgba(18,18,26,0.88)", border: "1px solid #88d0f0",
          color: "#88d0f0", fontSize: 11, fontWeight: 600, pointerEvents: "none",
        }}>
          Frost breath slow
        </div>
      )}
      {bountyMob && connected && (
        <div style={{
          position: "absolute", top: 12, left: "50%", transform: "translateX(-50%)",
          padding: "5px 12px", background: "rgba(18,18,26,0.85)", border: `1px solid ${theme.accent.gold}`,
          color: theme.accent.gold, fontSize: 11, fontWeight: 600, pointerEvents: "none", zIndex: 8,
        }}>
          Bounty: {bountyLabel(bountyMob as MobType)}
        </div>
      )}
      {partyXpHint && (
        <div style={{
          position: "absolute", top: "44%", left: "50%", transform: "translate(-50%, -50%)",
          padding: "8px 16px", background: HUD_PANEL_BG, border: "1px solid #22c55e",
          color: "#22c55e", fontSize: 13, fontWeight: 600, pointerEvents: "none", zIndex: 11,
        }}>
          Party bonus — +5% XP
        </div>
      )}
      {auroraActive && (
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none", zIndex: 4,
          background: "linear-gradient(180deg, rgba(120,80,200,0.2) 0%, transparent 40%)",
        }} />
      )}
      {whiteoutActive && (
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none", zIndex: 4,
          background: "rgba(200,220,240,0.04)",
        }} />
      )}
      {(auroraActive || whiteoutActive) && (
        <div style={{
          position: "absolute", top: nightfallActive ? 158 : blizzardActive ? 130 : 96, left: "50%", transform: "translateX(-50%)",
          padding: "6px 14px", background: "rgba(18,18,26,0.88)", border: "1px solid #c4b5fd",
          color: "#e9d5ff", fontSize: 12, fontWeight: 600, pointerEvents: "none", zIndex: 8,
        }}>
          {auroraActive && "Aurora — +10% XP "}{auroraActive && whiteoutActive && "· "}{whiteoutActive && "Whiteout — bonus crits"}
        </div>
      )}
      {hitCombo >= 3 && (
        <div style={{
          position: "absolute", top: 180, left: 16, padding: "6px 10px",
          background: "rgba(18,18,26,0.88)", border: "1px solid #f97316",
          color: "#f97316", fontSize: 11, fontWeight: 700, pointerEvents: "none",
        }}>
          Combo ×{hitCombo}
        </div>
      )}
      {runeBuffUntil > Date.now() && (
        <div style={{
          position: "absolute", top: 148, right: 16, padding: "6px 10px",
          background: "rgba(18,18,26,0.88)", border: "1px solid #a78bfa",
          color: "#a78bfa", fontSize: 11, fontWeight: 600, pointerEvents: "none",
        }}>
          Frost Rune · {Math.ceil((runeBuffUntil - Date.now()) / 1000)}s
        </div>
      )}
      {worldInteractHint && (
        <div style={{
          position: "absolute", bottom: 140, left: "50%", transform: "translateX(-50%)",
          padding: "6px 14px", background: HUD_PANEL_BG, border: `1px solid ${theme.accent.gold}`,
          color: theme.accent.gold, fontSize: 12, fontWeight: 600, pointerEvents: "none", zIndex: 8,
        }}>
          {worldInteractHint}
        </div>
      )}
      {iceFogBreath > 0.08 && (
        <div
          className="ice-fog-breath"
          style={{
            ["--ice-fog-min" as string]: String(0.08 + iceFogBreath * 0.18),
            ["--ice-fog-max" as string]: String(0.22 + iceFogBreath * 0.45),
          }}
        />
      )}
      {campfireEmberGlow > 0.12 && (
        <div
          className="campfire-ember-glow"
          style={{ opacity: 0.25 + campfireEmberGlow * 0.55 }}
        />
      )}
      {glacierStingFlash > 0.05 && (
        <div
          className="glacier-wind-sting"
          style={{ opacity: glacierStingFlash }}
        />
      )}
      {iceGroanFlash > 0.05 && (
        <div
          className="ice-sheet-groan"
          style={{ opacity: iceGroanFlash }}
        />
      )}
      {forgeHeatShimmer > 0.15 && (
        <div
          className="forge-heat-shimmer"
          style={{ opacity: 0.2 + forgeHeatShimmer * 0.55 }}
        />
      )}
      {packHowlWash > 0.05 && (
        <div
          className="pack-howl-echo"
          style={{ opacity: packHowlWash * 0.7 }}
        />
      )}
      {auroraGlitterWash > 0.2 && (
        <div
          className="aurora-snow-glitter"
          style={{ opacity: 0.15 + auroraGlitterWash * 0.45 }}
        />
      )}
      {kettleSteamWash > 0.15 && (
        <div
          className="tavern-kettle-steam"
          style={{ opacity: 0.18 + kettleSteamWash * 0.5 }}
        />
      )}
      {iceShelfCrackFlash > 0.08 && (
        <div
          className="glacier-ice-shelf"
          style={{ opacity: iceShelfCrackFlash }}
        />
      )}
      {fishHoleMist > 0.15 && (
        <div
          className="lake-fish-hole-mist"
          style={{ opacity: 0.2 + fishHoleMist * 0.5 }}
        />
      )}
      {hornEchoWash > 0.05 && (
        <div
          className="watchtower-horn-echo"
          style={{ opacity: hornEchoWash * 0.75 }}
        />
      )}
      {iceChimeShimmer > 0.12 && (
        <div
          className="rift-ice-chime"
          style={{ opacity: 0.15 + iceChimeShimmer * 0.55 }}
        />
      )}
      {glyphPulseWash > 0.15 && (
        <div
          className="rift-glyph-pulse"
          style={{ opacity: 0.18 + glyphPulseWash * 0.55 }}
        />
      )}
      {voidWhisperWash > 0.15 && (
        <div
          className="rift-void-whisper"
          style={{ opacity: 0.16 + voidWhisperWash * 0.5 }}
        />
      )}
      {crystalCrackFlash > 0.12 && (
        <div
          className="rift-crystal-crack"
          style={{ opacity: 0.2 + crystalCrackFlash * 0.55 }}
        />
      )}
      {mothFlutterWash > 0.15 && (
        <div
          className="rift-moth-swarm"
          style={{ opacity: 0.14 + mothFlutterWash * 0.45 }}
        />
      )}
      {ashHissWash > 0.15 && (
        <div
          className="rift-ash-fall"
          style={{ opacity: 0.14 + ashHissWash * 0.4 }}
        />
      )}
      {feelWashes.map((w, i) => (
        <div
          key={`feel-wash-${i}`}
          className="feel-catalog-wash"
          style={{
            opacity: 0.13 + w.opacity * 0.42,
            ["--feel-r1" as string]: w.h1[0],
            ["--feel-g1" as string]: w.h1[1],
            ["--feel-b1" as string]: w.h1[2],
            ["--feel-r2" as string]: w.h2[0],
            ["--feel-g2" as string]: w.h2[1],
            ["--feel-b2" as string]: w.h2[2],
          }}
        />
      ))}
      {frostbiteStacks > 0 && (
        <>
          <div
            className="frostbite-vignette"
            style={{ opacity: 0.35 + frostbiteStacks * 0.12 }}
            data-stacks={frostbiteStacks}
          />
          <div className="frostbite-badge">
            <span className="frostbite-badge__label">Frostbite</span>
            <span className="frostbite-badge__stacks">×{frostbiteStacks}</span>
          </div>
        </>
      )}
      {streakToast && streakToast.until > Date.now() && (
        <div key={streakToast.id} className="streak-banner">
          {streakToast.text}
        </div>
      )}
      {levelUpBanner !== null && (
        <div style={{
          position: "absolute", top: "30%", left: "50%", transform: "translate(-50%, -50%)",
          padding: "16px 32px", background: "rgba(18,18,26,0.92)", border: `2px solid ${theme.accent.gold}`,
          color: theme.accent.gold, fontFamily: "Cinzel, serif", fontSize: 24, fontWeight: 700,
          pointerEvents: "none", textShadow: `0 0 12px ${theme.accent.gold}55`,
        }}>
          Level Up! Lv {levelUpBanner}
        </div>
      )}
      {achievementToasts.filter((t) => t.until > Date.now()).map((t, i) => (
        <div key={t.id} style={{
          position: "absolute", top: 100 + i * 52, right: 12,
          padding: "10px 16px", background: "rgba(18,18,26,0.94)",
          border: `1px solid ${theme.accent.gold}`,
          color: theme.accent.gold, fontSize: 12, fontWeight: 600,
          boxShadow: `0 0 16px ${theme.accent.gold}44`,
          pointerEvents: "none", zIndex: 30,
        }}>
          <div style={{ fontSize: 9, color: theme.text.muted, marginBottom: 2 }}>Achievement</div>
          {t.title}
        </div>
      ))}
      {lootToasts.filter((t) => t.until > Date.now()).map((t, i) => (
        <div
          key={t.id}
          className="loot-toast"
          style={{
            bottom: 210 + i * 48,
            border: `1px solid ${theme.rarity[t.rarity]}`,
            boxShadow: `0 0 18px ${theme.rarity[t.rarity]}55`,
            color: theme.rarity[t.rarity],
          }}
        >
          <span style={{ fontSize: 9, letterSpacing: 0.1, textTransform: "uppercase", opacity: 0.85, display: "block", marginBottom: 2 }}>Loot</span>
          {t.name}
        </div>
      ))}
      <div style={{ position: "absolute", top: 12, left: 12, padding: "8px 14px", background: "rgba(18,18,26,0.85)", border: `1px solid ${theme.border.gold}`, fontSize: 13, minWidth: 180 }}>
        <div style={{ color: theme.accent.gold, fontFamily: "Cinzel, serif", fontWeight: 600 }}>{name}</div>
        <div style={{ color: theme.text.secondary, fontSize: 11, marginTop: 2 }}>
          {characterClass} · Lv {playerStats.level} · {connected ? `${playerCount} online` : "Connecting..."}
        </div>
        <div style={{
          marginTop: 6, height: 6, background: theme.bg.elevated,
          border: regenActive || allyRegenBoost ? `1px solid ${theme.rarity.uncommon}` : `1px solid ${theme.border.default}`,
          boxShadow: regenActive || allyRegenBoost ? `0 0 8px ${theme.rarity.uncommon}55` : "none",
        }}>
          <div style={{ width: `${hpPct}%`, height: "100%", background: hpPct > 30 ? theme.rarity.uncommon : "#ef4444" }} />
        </div>
        <div style={{ fontSize: 10, color: regenActive || allyRegenBoost ? theme.rarity.uncommon : theme.text.muted, marginTop: 2 }}>
          {playerStats.hp}/{playerStats.maxHp} HP
          {regenActive ? " · regen" : allyRegenBoost ? " · ally regen" : campfireRest ? " · campfire" : ""}
        </div>
        <div style={{ marginTop: 6, height: 4, background: theme.bg.elevated, border: `1px solid ${theme.border.default}` }}>
          <div style={{
            width: `${xpPct}%`, height: "100%", background: theme.accent.goldDim,
            animation: xpPulse ? "xpPulse 1s ease-in-out infinite" : "none",
          }} />
        </div>
        <div style={{ fontSize: 10, color: theme.text.muted, marginTop: 2 }}>
          {playerStats.level >= MAX_LEVEL ? "MAX LEVEL" : `XP ${xpInfo.current}/${xpInfo.needed}`}
        </div>
        <div style={{ fontSize: 11, color: theme.accent.gold, marginTop: 4 }}>{playerStats.gold} gold</div>
        <button
          type="button"
          onClick={() => {
            const next: VisualPresetId = visualPreset === "realism" ? "fantasy" : "realism";
            saveVisualPreset(next);
            setVisualPreset(next);
            engineRef.current?.setVisualPreset(next);
            const url = engineRef.current?.localMesh.metadata?.modelUrl as string | undefined;
            applyCharacterLook(
              engineRef.current!.localMesh,
              characterClass,
              equippedCosmeticsRef.current.split(":")[0] || "",
              equippedWeaponRef.current,
              characterTintStrength(next, url),
            );
          }}
          style={{
            marginTop: 8, width: "100%", fontSize: 10, padding: "6px 8px", cursor: "pointer",
            background: visualPreset === "realism" ? "rgba(90,120,80,0.35)" : "rgba(77,208,225,0.15)",
            border: `1px solid ${visualPreset === "realism" ? "#7a9a6a" : theme.world.rift}`,
            color: theme.text.primary, fontWeight: 600, borderRadius: 4,
          }}
        >
          Visual: {visualPreset === "realism" ? "Realism (earth tones)" : "Fantasy (icy vale)"}
        </button>
        {playerStats.killStreak >= 2 && (
          <div style={{ fontSize: 11, color: "#f97316", marginTop: 2, fontWeight: 600 }}>
            Kill streak: {playerStats.killStreak}x · {streakMultiplier(playerStats.killStreak)}x XP
          </div>
        )}
        {error && <div style={{ color: "#f87171", fontSize: 11, marginTop: 4 }}>{error}</div>}
        {bossHud.active ? (
          <div style={{ fontSize: 10, color: theme.world.rift, marginTop: 6, fontWeight: 600 }}>
            Behemoth active — north rift!
          </div>
        ) : bossHud.ms > 0 ? (
          <div style={{ fontSize: 10, color: theme.text.muted, marginTop: 6 }}>
            Boss in {formatCountdown(bossHud.ms)}
          </div>
        ) : null}
      </div>
      {npcDialog && npcBubble?.visible && (
        <div style={{
          position: "absolute", left: npcBubble.x, top: npcBubble.y - 12,
          transform: "translate(-50%, -100%)", maxWidth: 220, padding: "8px 12px",
          background: "rgba(18,18,26,0.92)", border: `1px solid ${theme.accent.gold}`,
          fontSize: 11, color: theme.text.primary, lineHeight: 1.45, pointerEvents: "none",
          zIndex: 25, textAlign: "center",
        }}>
          <div style={{ fontSize: 9, color: theme.accent.gold, marginBottom: 4, fontWeight: 600 }}>Quest Giver</div>
          {npcDialog}
        </div>
      )}
      {showTutorial && connected && (
        <div style={{
          position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
          background: "rgba(10,10,15,0.88)", zIndex: 45, padding: 24,
        }}>
          <div style={{ maxWidth: 420, padding: 24, background: theme.bg.panel, border: `1px solid ${theme.border.gold}`, textAlign: "center" }}>
            <h2 style={{ fontFamily: "Cinzel, serif", color: theme.accent.gold, marginBottom: 12 }}>Welcome to the Shattered Vale</h2>
            <p style={{ color: theme.text.secondary, fontSize: 13, lineHeight: 1.6, marginBottom: 16 }}>
              WASD move · Space attack · Tab target · <strong style={{ color: CLASS_COLORS[characterClass] }}>Q — {classAbility.name}</strong><br />
              Shift dodge · F block · E — world pickups & registry anchors · Shift+E sell<br />
              Void Ascendant through Glacial Nemesis · 120–125 kill streaks · 115–120 combo tiers · tutorial v30<br />
              Chat: <span style={{ color: theme.world.rift }}>/help /titan /nemesis /frostlord /combo /dailies</span>
            </p>
            <button
              style={{ padding: "10px 24px", background: theme.accent.gold, color: "#0a0a0f", border: "none", fontWeight: 600, cursor: "pointer" }}
              onClick={() => { localStorage.setItem(TUTORIAL_KEY, "1"); setShowTutorial(false); }}
            >
              Enter the Vale
            </button>
          </div>
        </div>
      )}
      {starterQuests.some((q) => !q.claimed) && (
        <div style={{ position: "absolute", top: 12, right: 290, width: 210, padding: 10, background: "rgba(18,18,26,0.85)", border: `1px solid ${theme.world.rift}`, fontSize: 11 }}>
          <div style={{ color: theme.world.rift, fontWeight: 600, marginBottom: 6 }}>Story Quests</div>
          {starterQuests.filter((q) => !q.claimed).map((q) => {
            const pct = Math.min(100, (q.current / q.target) * 100);
            const ready = q.complete && !q.claimed;
            return (
            <div key={q.id} style={{
              marginBottom: 8,
              padding: ready ? 6 : 0,
              border: ready ? `1px solid ${theme.accent.gold}` : "none",
              background: ready ? "rgba(251,191,36,0.08)" : "transparent",
            }}>
              <div style={{ color: theme.text.primary }}>{q.title}</div>
              <div style={{ height: 3, marginTop: 4, background: theme.bg.elevated }}>
                <div style={{ width: `${pct}%`, height: "100%", background: ready ? theme.accent.gold : theme.world.rift }} />
              </div>
              <div style={{ color: theme.text.muted, marginTop: 2 }}>{Math.min(q.current, q.target)}/{q.target}</div>
              {ready && (
                <div style={{ marginTop: 4, fontSize: 10, color: theme.accent.gold, fontWeight: 600 }}>
                  Ready — talk to the Knight (E)
                </div>
              )}
              {q.complete && !q.claimed && (
                <button
                  onClick={() => networkRef.current.sendClaimStarterQuest(q.id)}
                  style={{ marginTop: 2, padding: "2px 8px", fontSize: 10, background: theme.world.rift, color: "#0a0a0f", border: "none", cursor: "pointer" }}
                >
                  Claim +{q.rewardGold}g
                </button>
              )}
            </div>
            );
          })}
        </div>
      )}
      {quests.length > 0 && (
        <div style={{ position: "absolute", top: 12, right: 80, width: 200, padding: 10, background: "rgba(18,18,26,0.85)", border: `1px solid ${theme.border.default}`, fontSize: 11 }}>
          <div style={{ color: theme.accent.gold, fontWeight: 600, marginBottom: 6 }}>Daily Quests</div>
          {quests.map((q) => {
            const pct = Math.min(100, (q.current / q.target) * 100);
            const ready = q.complete && !q.claimed;
            return (
            <div key={q.id} style={{
              marginBottom: 8, opacity: q.claimed ? 0.5 : 1,
              padding: ready ? 6 : 0,
              border: ready ? `1px solid ${theme.accent.gold}` : "none",
              background: ready ? "rgba(251,191,36,0.08)" : "transparent",
            }}>
              <div style={{ color: theme.text.primary }}>{q.title}</div>
              <div style={{ height: 3, marginTop: 4, background: theme.bg.elevated }}>
                <div style={{ width: `${pct}%`, height: "100%", background: ready ? theme.accent.gold : theme.accent.goldDim }} />
              </div>
              <div style={{ color: theme.text.muted, marginTop: 2 }}>{Math.min(q.current, q.target)}/{q.target}</div>
              {ready && (
                <div style={{ marginTop: 4, fontSize: 10, color: theme.accent.gold, fontWeight: 600 }}>
                  Ready — Knight (E)
                </div>
              )}
              {q.complete && !q.claimed && (
                <button
                  onClick={() => networkRef.current.sendClaimQuest(q.id)}
                  style={{ marginTop: 2, padding: "2px 8px", fontSize: 10, background: theme.accent.gold, color: "#0a0a0f", border: "none", cursor: "pointer" }}
                >
                  Claim +{q.rewardGold}g
                </button>
              )}
            </div>
            );
          })}
        </div>
      )}
      {showInventory && (
        <div style={{
          position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
          width: 360, padding: 14, background: HUD_PANEL_BG,
          border: `1px solid ${theme.accent.gold}`, boxShadow: HUD_SHADOW, zIndex: 30,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div style={{ color: theme.accent.gold, fontWeight: 700, fontSize: 11, letterSpacing: 0.8, textTransform: "uppercase" }}>
              Inventory · {MAX_INVENTORY_SLOTS} slots
            </div>
            <button
              onClick={() => setShowInventory(false)}
              style={{ fontSize: 10, padding: "4px 8px", background: "transparent", border: `1px solid ${theme.border.default}`, color: theme.text.secondary, cursor: "pointer" }}
            >
              Esc
            </button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginBottom: 10 }}>
            {inventory.map((slot, i) => (
              <div key={i} style={{
                padding: 8, minHeight: 64, background: "rgba(0,0,0,0.35)", borderRadius: 6,
                border: slot ? `1px solid ${theme.rarity[slot.rarity]}` : `1px solid ${theme.border.default}`,
                boxShadow: slot?.rarity === "epic" ? `inset 0 0 10px ${theme.rarity.epic}22` : undefined,
                fontSize: 10, textAlign: "center",
              }}>
                {slot ? (
                  <>
                    <div style={{ color: theme.rarity[slot.rarity], fontWeight: 700, fontSize: 10, lineHeight: 1.3 }}>{slot.name}</div>
                    <div style={{ color: theme.text.secondary, fontSize: 9, marginTop: 3, textTransform: "capitalize" }}>{slot.rarity}</div>
                    <div style={{ color: theme.text.primary, marginTop: 2 }}>x{slot.qty}</div>
                    <div style={{ color: theme.accent.gold, fontSize: 9, marginTop: 2 }}>{sellValueForRarity(slot.rarity) * slot.qty}g</div>
                    <button
                      onClick={() => networkRef.current.sellInventorySlot(i)}
                      style={{ marginTop: 4, fontSize: 9, padding: "3px 6px", cursor: "pointer", background: `${theme.accent.gold}22`, border: `1px solid ${theme.accent.gold}88`, color: theme.accent.gold, borderRadius: 3 }}
                    >
                      Sell
                    </button>
                  </>
                ) : (
                  <span style={{ color: theme.text.muted, lineHeight: "64px" }}>—</span>
                )}
              </div>
            ))}
          </div>
          <button
            onClick={() => networkRef.current.sellAllJunk()}
            style={{ width: "100%", fontSize: 11, padding: "8px 12px", background: `${theme.accent.gold}18`, border: `1px solid ${theme.accent.gold}`, color: theme.accent.gold, fontWeight: 600, cursor: "pointer", borderRadius: 4 }}
          >
            Sell all common & uncommon junk
          </button>
        </div>
      )}
      {battlePassHud && (
        <div style={{ position: "absolute", bottom: 140, left: 340, padding: "6px 10px", background: "rgba(18,18,26,0.85)", border: `1px solid ${theme.rarity.epic}`, fontSize: 10 }}>
          <span style={{ color: theme.rarity.epic, fontWeight: 600 }}>Battle Pass T{battlePassHud.tier}</span>
          <div style={{ marginTop: 4, height: 4, width: 100, background: theme.bg.elevated }}>
            <div style={{ width: `${battlePassHud.pct}%`, height: "100%", background: theme.rarity.epic }} />
          </div>
        </div>
      )}
      <div style={{
        position: "absolute", bottom: 132, left: 12, width: 178, padding: "10px 11px",
        background: HUD_PANEL_BG, border: `1px solid ${theme.accent.gold}`,
        boxShadow: HUD_SHADOW, zIndex: 8, fontSize: 11,
      }}>
        <div style={{ color: theme.accent.gold, fontWeight: 700, fontSize: 10, letterSpacing: 0.8, textTransform: "uppercase", marginBottom: 8 }}>Combat Status</div>
        {targetInfo && (
          <div style={{
            marginBottom: 8, padding: "7px 8px", borderRadius: 6,
            background: "rgba(239,68,68,0.12)", border: "1px solid #ef444488",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", color: theme.text.primary, fontWeight: 600, fontSize: 10 }}>
              <span><span style={{ color: "#ef4444" }}>Tab</span> {targetInfo.name}</span>
              <span style={{ color: theme.text.secondary }}>Lv {targetInfo.level}</span>
            </div>
            <div style={{ height: 5, marginTop: 4, background: "rgba(0,0,0,0.45)", borderRadius: 2 }}>
              <div style={{
                width: `${Math.max(0, (targetInfo.hp / targetInfo.maxHp) * 100)}%`,
                height: "100%",
                background: targetInfo.hp / targetInfo.maxHp <= 0.25 ? "#ef4444" : "#f87171",
                borderRadius: 2,
              }} />
            </div>
            <div style={{ fontSize: 9, color: theme.text.secondary, marginTop: 3 }}>{targetInfo.hp}/{targetInfo.maxHp} HP</div>
          </div>
        )}
        <div style={{
          marginBottom: 8, padding: "7px 8px", borderRadius: 6,
          background: `${theme.accent.gold}12`, border: `1px solid ${theme.accent.gold}88`,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", color: theme.text.primary, fontWeight: 600 }}>
            <span><span style={{ color: theme.accent.gold }}>Space</span> Attack</span>
            <span style={{ color: attackRem > 0 ? theme.text.secondary : theme.accent.gold }}>{attackRem > 0 ? `${(attackRem / 1000).toFixed(1)}s` : "Ready"}</span>
          </div>
          <div style={{ height: 5, marginTop: 4, background: "rgba(0,0,0,0.45)", borderRadius: 2 }}>
            <div style={{ width: `${attackReadyPct}%`, height: "100%", background: attackRem > 0 ? theme.text.muted : theme.accent.gold, borderRadius: 2 }} />
          </div>
        </div>
        <div style={{
          marginBottom: 8, padding: "7px 8px", borderRadius: 6,
          background: `${CLASS_COLORS[characterClass] || theme.accent.gold}12`,
          border: `1px solid ${CLASS_COLORS[characterClass] || theme.accent.gold}88`,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", color: theme.text.primary, fontWeight: 600 }}>
            <span><span style={{ color: CLASS_COLORS[characterClass] || theme.accent.gold }}>Q</span> {classAbility.name}</span>
            <span style={{ color: abilityRem > 0 ? theme.text.secondary : CLASS_COLORS[characterClass] || theme.accent.gold }}>{abilityRem > 0 ? `${(abilityRem / 1000).toFixed(1)}s` : "Ready"}</span>
          </div>
          <div style={{ height: 5, marginTop: 4, background: "rgba(0,0,0,0.45)", borderRadius: 2 }}>
            <div style={{ width: `${abilityReadyPct}%`, height: "100%", background: abilityRem > 0 ? theme.text.muted : CLASS_COLORS[characterClass] || theme.accent.gold, borderRadius: 2 }} />
          </div>
        </div>
        <div style={{
          padding: "6px 8px", borderRadius: 6, fontSize: 10, lineHeight: 1.45,
          background: "rgba(251,191,36,0.12)", border: "1px solid #fbbf2499", color: theme.text.primary,
        }}>
          <span style={{ color: "#fbbf24", fontWeight: 700 }}>E</span> turn in quests · <span style={{ color: "#fbbf24", fontWeight: 700 }}>Shift+E</span> sell junk
        </div>
      </div>
      <div style={{
        position: "absolute", bottom: 132, left: "50%", transform: "translateX(-50%)",
        maxWidth: showCommands ? 520 : 420, width: "min(92vw, 520px)",
        padding: showCommands ? "10px 12px" : "6px 10px",
        background: HUD_PANEL_BG, border: `1px solid ${theme.world.rift}`,
        boxShadow: HUD_SHADOW, zIndex: 8,
      }}>
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10,
          marginBottom: showCommands ? 8 : 0,
        }}>
          <div style={{
            flex: 1, padding: "4px 8px", borderRadius: 5, fontSize: 10, fontWeight: 600,
            background: bossHud.active ? `${theme.world.rift}22` : "rgba(96,165,250,0.1)",
            border: `1px solid ${bossHud.active ? theme.world.rift : "#60a5fa66"}`,
            color: theme.text.primary,
          }}>
            {bossHud.active ? (
              <span style={{ color: theme.world.rift }}>⚠ Behemoth active — south rift!</span>
            ) : bossHud.ms > 0 ? (
              <span><span style={{ color: "#60a5fa" }}>Boss</span> {formatCountdown(bossHud.ms)}</span>
            ) : (
              <span style={{ color: theme.world.rift }}>Behemoth imminent</span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowCommands((v) => !v)}
            style={{
              flexShrink: 0, padding: "4px 8px", borderRadius: 5, cursor: "pointer",
              background: "rgba(96,165,250,0.12)", border: "1px solid #60a5fa88",
              color: "#93c5fd", fontSize: 10, fontWeight: 700, letterSpacing: 0.4,
            }}
            title="Toggle controls (?)"
          >
            {showCommands ? "Hide ✕" : "? Controls"}
          </button>
        </div>
        {showCommands && (
          <>
            <CommandRow title="Move & Target" color="#60a5fa">
              <KeyChip keys="WASD" label="Move" accent="#60a5fa" />
              <KeyChip keys="Tab" label="Cycle target" accent="#60a5fa" />
            </CommandRow>
            <CommandRow title="Combat" color={theme.accent.gold}>
              <KeyChip keys="Space" label="Attack" accent={theme.accent.gold} />
              <KeyChip keys="Q" label={classAbility.name} accent={CLASS_COLORS[characterClass] || theme.accent.gold} />
              <KeyChip keys="V" label="Emote" accent="#f472b6" />
            </CommandRow>
            <CommandRow title="Menus" color="#a78bfa">
              <KeyChip keys="I" label="Inventory" accent="#a78bfa" />
              <KeyChip keys="B" label="Shop" accent="#34d399" />
              <KeyChip keys="H" label="Achievements" accent="#fbbf24" />
              <KeyChip keys="/help" label="Chat cmds" accent={theme.world.rift} />
              <KeyChip keys="/boss" label="Boss timer" accent={theme.world.rift} />
              <KeyChip keys="/quests" label="Progress" accent="#34d399" />
            </CommandRow>
            <div style={{ fontSize: 10, color: theme.text.primary, marginTop: 2, paddingTop: 6, borderTop: `1px solid ${theme.border.default}` }}>
              <span style={{ color: "#34d399", fontWeight: 600 }}>North</span> → Rift Outskirts · <span style={{ color: "#93c5fd" }}>?</span> toggle this panel
            </div>
          </>
        )}
      </div>
      {showNpcInteract && (
        <button
          type="button"
          onPointerDown={(e) => { e.preventDefault(); interactQuestGiverRef.current(); }}
          style={{
            position: "absolute", bottom: 276, right: 12, width: 64, height: 64, borderRadius: "50%",
            background: "rgba(251,191,36,0.9)", border: "none", color: "#0a0a0f", fontWeight: 700,
            fontSize: 14, cursor: "pointer", display: "none", touchAction: "manipulation",
          }}
          className="touch-interact"
        >
          E
        </button>
      )}
      <div
        style={{ position: "absolute", bottom: 268, left: 12, width: 88, height: 88, borderRadius: "50%", background: "rgba(18,18,26,0.5)", border: `1px solid ${theme.border.default}`, touchAction: "none", display: "none" }}
        className="touch-joystick"
        onPointerDown={(e) => {
          const el = e.currentTarget;
          el.setPointerCapture(e.pointerId);
          handleTouchMove(e.clientX, e.clientY, el.getBoundingClientRect());
        }}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          handleTouchMove(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
        }}
        onPointerUp={(e) => {
          touchMoveRef.current = { dx: 0, dz: 0 };
          e.currentTarget.releasePointerCapture(e.pointerId);
        }}
      />
      <button
        type="button"
        onPointerDown={(e) => { e.preventDefault(); attackNearestRef.current(); }}
        style={{
          position: "absolute", bottom: 268, right: 12, width: 64, height: 64, borderRadius: "50%",
          background: "rgba(201,162,39,0.85)", border: "none", color: "#0a0a0f", fontWeight: 700,
          fontSize: 11, cursor: "pointer", display: "none", touchAction: "manipulation",
        }}
        className="touch-attack"
      >
        ATK
      </button>
      <button
        type="button"
        onPointerDown={(e) => { e.preventDefault(); castAbilityRef.current(); }}
        style={{
          position: "absolute", bottom: 268, right: 84, width: 64, height: 64, borderRadius: "50%",
          background: abilityRem > 0 ? "rgba(60,60,70,0.85)" : `${CLASS_COLORS[characterClass] || theme.accent.gold}d9`,
          border: `2px solid ${CLASS_COLORS[characterClass] || theme.accent.gold}`,
          color: abilityRem > 0 ? theme.text.muted : "#0a0a0f", fontWeight: 700,
          fontSize: 10, cursor: "pointer", display: "none", touchAction: "manipulation",
        }}
        className="touch-ability"
      >
        {classAbility.name.split(" ")[0]}
      </button>
      <div style={{
        position: "absolute", bottom: 12, left: 12, right: 144,
        background: HUD_PANEL_BG, border: `1px solid ${theme.world.rift}`,
        boxShadow: HUD_SHADOW, padding: "10px 12px", zIndex: 8,
      }}>
        <div style={{ color: theme.world.rift, fontWeight: 700, fontSize: 10, letterSpacing: 0.8, textTransform: "uppercase", marginBottom: 6 }}>Chat</div>
        <div style={{ maxHeight: 72, overflowY: "auto", fontSize: 12, marginBottom: 8, lineHeight: 1.45 }}>
          {chatLog.map((m, i) => (
            <div key={i}>
              <span style={{ color: m.from === "System" ? theme.world.rift : theme.accent.gold, fontWeight: 600 }}>{m.from}:</span>{" "}
              <span style={{ color: theme.text.primary }}>{m.text}</span>
            </div>
          ))}
        </div>
        <form onSubmit={sendChat} style={{ display: "flex", gap: 8 }}>
          <input
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Say something or type /help..."
            style={{
              flex: 1, background: "rgba(0,0,0,0.45)", border: `1px solid ${theme.world.rift}66`,
              color: theme.text.primary, padding: "7px 10px", fontSize: 12, borderRadius: 4,
            }}
          />
          <button type="submit" style={{ background: theme.accent.gold, color: "#0a0a0f", border: "none", padding: "7px 14px", fontWeight: 700, fontSize: 12, borderRadius: 4 }}>Send</button>
        </form>
      </div>
      <button onClick={handleLeave} style={{ position: "absolute", top: 12, right: 12, background: theme.bg.elevated, border: `1px solid ${theme.border.default}`, color: theme.text.secondary, padding: "6px 12px", fontSize: 12, cursor: "pointer" }}>Leave</button>
      <Minimap
        playerX={playerPos.x}
        playerZ={playerPos.z}
        playerRotation={playerRotation}
        entities={minimapEntities}
        playerCount={playerCount}
        bossActive={bossHud.active}
        pulseTick={cooldownTick}
        questGiverReady={questGiverReady}
        questObjective={questWaypoint && !questGiverReady && waypointDist > 6
          ? { x: questWaypoint.x, z: questWaypoint.z, label: questWaypoint.label }
          : null}
      />
      {deathOverlay && (
        <div style={{
          position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
          background: "rgba(8,8,14,0.55)", pointerEvents: "none", zIndex: 20,
        }}>
          <div style={{
            padding: "20px 36px", background: "rgba(18,18,26,0.94)", border: "1px solid #ef444488",
            textAlign: "center",
          }}>
            <div style={{ fontFamily: "Cinzel, serif", color: "#ef4444", fontSize: 22, fontWeight: 700, marginBottom: 8 }}>
              You Have Fallen
            </div>
            <div style={{ color: theme.text.secondary, fontSize: 14 }}>
              Respawning at the hub in {Math.max(0, Math.ceil((deathOverlay.respawnAt - deathTick) / 1000))}s
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
