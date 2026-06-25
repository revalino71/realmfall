import { useCallback, useEffect, useRef, useState, lazy, Suspense } from "react";
import { StandardMaterial, Color3, Vector3, TransformNode } from "@babylonjs/core";
import { GameEngine } from "../game/GameEngine";
import { GameNetwork, type PlayerState, type MobState } from "../game/network/ColyseusClient";
const ShopPanel = lazy(() => import("./ShopPanel").then((m) => ({ default: m.ShopPanel })));
const AchievementsPanel = lazy(() => import("./AchievementsPanel").then((m) => ({ default: m.AchievementsPanel })));
import { theme, MOB_TYPES, xpProgress, SHOP_BY_ID, ACHIEVEMENTS, streakMultiplier, MAX_LEVEL, attackRangeForClass, attackCooldownForClass, abilityForClass, abilityCooldownForClass, ATTACK_RANGE, OUTSKIRTS_MIN_Z, type CharacterClass, type MobType, type Rarity, type Inventory, MAX_INVENTORY_SLOTS } from "@realmfall/shared";
import { classAppearance, playSfx, resumeAudio, startAmbient, stopAmbient, updateZoneAmbience } from "../game/audio";
import { buildCharacter, buildMobMesh, applyCharacterLook, setMobAlpha, pulseBossEmissive, setMountVisual, applyEmotePose, animateMobIdle, animateCharacterMove } from "../game/meshes";
import { spawnHitSparks, spawnSlashArc, spawnFootstep, spawnHealBurst, spawnLootBeam, spawnDeathBurst, spawnXpMotes, spawnAbilityVfx } from "../game/vfx";
import { preloadModels, upgradeMobWithGlb, upgradeCharacterWithGlb } from "../game/models";
import { playGlbAnimation, hasGlbAnimations } from "../game/animations";
import { waitForServer, isProductionClient } from "../lib/api";
import { Minimap } from "./Minimap";

export interface SessionSummary {
  xpEarned: number;
  goldEarned: number;
  kills: number;
}

interface Props {
  token: string;
  characterId: string;
  name: string;
  characterClass: CharacterClass;
  onDisconnect: (summary?: SessionSummary) => void;
}

const TUTORIAL_KEY = "realmfall.tutorial.v2";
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
  const [error, setError] = useState("");
  const [levelUpBanner, setLevelUpBanner] = useState<number | null>(null);
  const [lootToasts, setLootToasts] = useState<LootToast[]>([]);
  const [inventory, setInventory] = useState<Inventory>(Array(MAX_INVENTORY_SLOTS).fill(null));
  const [showInventory, setShowInventory] = useState(false);
  const [quests, setQuests] = useState<QuestHudItem[]>([]);
  const [starterQuests, setStarterQuests] = useState<QuestHudItem[]>([]);
  const [showTutorial, setShowTutorial] = useState(() => !localStorage.getItem(TUTORIAL_KEY));
  const [battlePassHud, setBattlePassHud] = useState<{ tier: number; pct: number } | null>(null);
  const [announce, setAnnounce] = useState("");
  const [showShop, setShowShop] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>([]);
  const [bossHud, setBossHud] = useState({ ms: 0, active: false });
  const [bossBar, setBossBar] = useState<{ name: string; hp: number; maxHp: number } | null>(null);
  const [waking, setWaking] = useState(false);
  const [minimapEntities, setMinimapEntities] = useState<{ id: string; x: number; z: number; color: string; size?: number }[]>([]);
  const [playerPos, setPlayerPos] = useState({ x: 0, z: 0 });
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
  const deathFxRef = useRef<Set<string>>(new Set());
  const [cooldownTick, setCooldownTick] = useState(0);
  const bossHudRef = useRef({ ms: -1, active: false });
  const bossBarRef = useRef<{ name: string; hp: number; maxHp: number } | null>(null);
  const applySkinColorRef = useRef<(skinId: string) => void>(() => {});
  const sessionRef = useRef({ xp: 0, gold: 0, kills: 0 });
  const floatId = useRef(0);
  const toastId = useRef(0);
  const attackCdMs = attackCooldownForClass(characterClass);
  const classAbility = abilityForClass(characterClass);
  const abilityCdMs = abilityCooldownForClass(characterClass);
  const zoneRef = useRef<"hub" | "outskirts">("hub");

  useEffect(() => {
    const id = window.setInterval(() => setCooldownTick(Date.now()), 100);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let alive = true;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const game = new GameEngine(canvas);
    engineRef.current = game;
    game.localMesh.dispose();
    game.localMesh = buildCharacter(game.scene, "local", characterClass);
    const appearance = classAppearance(characterClass);
    game.applyClassAppearance(CLASS_COLORS[characterClass] || theme.class.warrior, appearance.emissive, appearance.height);

    const applyLocalLook = (skinId: string, weaponId: string) => {
      applyCharacterLook(game.localMesh, characterClass, skinId, weaponId);
    };
    applySkinColorRef.current = (skinId: string) => applyLocalLook(skinId, equippedWeaponRef.current);

    void preloadModels(game.scene);
    void upgradeCharacterWithGlb(game.localMesh, game.scene, "local", characterClass).then((ok) => {
      if (ok) game.registerShadowCasters(game.localMesh);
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
          const yOff = mesh.metadata?.mobType === "frostbound_behemoth" ? 4 : mesh.metadata?.mobType === "ice_wolf" ? 1 : 2;
          const head = mesh.position.add(new Vector3(0, yOff, 0));
          const screen = game.projectToScreen(head);
          const id = ++floatId.current;
          const isCrit = Boolean(msg.crit);
          const isAbility = Boolean(msg.ability);
          setCombatFloats((prev) => [...prev, {
            id,
            text: isCrit ? `-${msg.damage} CRIT` : isAbility ? `-${msg.damage}!` : `-${msg.damage}`,
            x: screen.x,
            y: screen.y,
            until: Date.now() + (isCrit ? 1100 : 800),
            color: isCrit ? theme.accent.gold : isAbility ? (CLASS_COLORS[characterClass] || theme.accent.gold) : undefined,
            fontSize: isCrit ? 18 : 16,
          }]);
          spawnHitSparks(game.scene, mesh.position, isCrit);
          playSfx("hit");
        }
        if (type === "playerHit" && msg.damage) {
          const screen = game.projectToScreen(game.localMesh.position.add(new Vector3(0, 2.5, 0)));
          const id = ++floatId.current;
          setCombatFloats((prev) => [...prev, {
            id, text: `-${msg.damage}`, x: screen.x, y: screen.y,
            until: Date.now() + 700, color: "#ef4444",
          }]);
        }
        if (type === "heal" && msg.amount) {
          lastAbilityAtRef.current = Date.now();
          const me = room.state.players.get(room.sessionId);
          if (!me) return;
          const screen = game.projectToScreen(game.localMesh.position.add(new Vector3(0, 2.5, 0)));
          const id = ++floatId.current;
          setCombatFloats((prev) => [...prev, { id, text: `+${msg.amount}`, x: screen.x, y: screen.y, until: Date.now() + 900, color: "#22c55e" }]);
          spawnHealBurst(game.scene, game.localMesh.position);
          playSfx("heal");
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
        }
        if (type === "kill") {
          sessionRef.current.kills += 1;
          sessionRef.current.xp += (msg.xp as number) || 0;
          sessionRef.current.gold += (msg.gold as number) || 0;
          setPlayerStats((s) => ({ ...s, killStreak: msg.streak as number }));
          const mobId = msg.mobId as string | undefined;
          const mesh = mobId ? mobMeshesRef.current.get(mobId) : null;
          const pos = mesh?.position ?? game.localMesh.position;
          spawnDeathBurst(game.scene, pos, mesh?.metadata?.mobType === "frostbound_behemoth");
          spawnXpMotes(game.scene, pos);
          playSfx("kill");
        }
        if (type === "levelUp" && msg.name === name) {
          setLevelUpBanner(msg.level as number);
          playSfx("levelUp");
          setTimeout(() => setLevelUpBanner(null), 2500);
        }
        if (type === "loot" && msg.item) {
          const item = msg.item as { name: string; rarity: Rarity };
          const mobId = msg.mobId as string | undefined;
          const mesh = mobId ? mobMeshesRef.current.get(mobId) : null;
          const pos = mesh?.position ?? game.localMesh.position;
          spawnLootBeam(game.scene, pos, item.rarity);
          const id = ++toastId.current;
          setLootToasts((prev) => [...prev, { id, name: item.name, rarity: item.rarity, until: Date.now() + 3000 }]);
          playSfx("loot");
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
        setStarterQuests(msg.starter || []);
      });

      room.onMessage("battlePass", (msg: { progress: { tier: number; pct: number } }) => {
        setBattlePassHud({ tier: msg.progress.tier, pct: msg.progress.pct });
      });

      room.onMessage("announce", (msg: { text: string }) => {
        setAnnounce(msg.text);
        if (msg.text.includes("Behemoth")) {
          game.spawnBossEffect(0, -70);
        }
        setTimeout(() => setAnnounce(""), 5000);
      });

      room.onMessage("achievement", (msg: { ids: string[] }) => {
        if (msg.ids?.length) {
          setUnlockedAchievements((prev) => [...new Set([...prev, ...msg.ids])]);
          const titles = msg.ids.map((id) => ACHIEVEMENTS.find((a) => a.id === id)?.title ?? id);
          setAnnounce(`Achievement unlocked: ${titles.join(", ")}`);
          setTimeout(() => setAnnounce(""), 4000);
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
          setPlayerPos({ x: me.x, z: me.z });
          updateZoneAmbience(me.z);
          if (me.z > OUTSKIRTS_MIN_Z && zoneRef.current === "hub") {
            zoneRef.current = "outskirts";
            setAnnounce("Entering Rift Outskirts — tougher enemies ahead");
            setTimeout(() => setAnnounce(""), 4000);
          } else if (me.z <= OUTSKIRTS_MIN_Z && zoneRef.current === "outskirts") {
            zoneRef.current = "hub";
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

          if (sessionId === room.sessionId && player.animation === "run") {
            if (frameTime - lastFootstepRef.current > 280) {
              lastFootstepRef.current = frameTime;
              spawnFootstep(game.scene, root.position);
            }
          }
        });

        room.state.mobs.forEach((mob: MobState, mobId: string) => {
          const mesh = mobMeshesRef.current.get(mobId);
          if (!mesh || mob.hp <= 0) return;
          playGlbAnimation(mesh, mob.animation, mob.mobType);
          if (!hasGlbAnimations(mesh)) animateMobIdle(mesh, frameTime, mob.mobType);
          if (mob.mobType === "frostbound_behemoth") pulseBossEmissive(mesh, frameTime);
        });

        const mmEntities: { id: string; x: number; z: number; color: string; size?: number }[] = [];
        room.state.mobs.forEach((mob: MobState, id: string) => {
          if (mob.hp <= 0) return;
          mmEntities.push({
            id,
            x: mob.x,
            z: mob.z,
            color: mob.mobType === "frostbound_behemoth" ? theme.world.rift : "#f87171",
            size: mob.mobType === "frostbound_behemoth" ? 8 : 4,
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
            const y = mob.mobType === "frostbound_behemoth" ? 0 : mob.mobType === "ice_wolf" ? 0 : 0;
            mesh.position.set(mob.x, y, mob.z);
            mesh.rotation.y = mob.rotation;
            if (mob.hp <= 0) {
              if (!deathFxRef.current.has(id)) {
                deathFxRef.current.add(id);
                playGlbAnimation(mesh, "dead", mob.mobType);
              }
              setMobAlpha(mesh, 0.35);
            } else {
              setMobAlpha(mesh, 1);
            }
            if (mob.mobType === "frostbound_behemoth" && mob.hp > 0) {
              pulseBossEmissive(mesh, frameTime);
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

    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;
      if (e.code === "Space") { e.preventDefault(); attackNearest(); }
      if (e.code === "KeyQ") {
        e.preventDefault();
        castAbility();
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
      remoteMeshesRef.current.forEach((m) => m.dispose());
      mobMeshesRef.current.forEach((m) => m.dispose());
      network.leave();
      game.dispose();
    };
  }, [token, characterId, characterClass, name]);

  const sendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    networkRef.current.sendChat(chatInput);
    setChatInput("");
  };

  const handleLeave = () => {
    const s = sessionRef.current;
    networkRef.current.leave();
    onDisconnect({ xpEarned: s.xp, goldEarned: s.gold, kills: s.kills });
  };

  const hpPct = Math.max(0, (playerStats.hp / playerStats.maxHp) * 100);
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
          .touch-joystick, .touch-attack, .touch-ability { display: block !important; }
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
          background: "rgba(18,18,26,0.9)", border: `1px solid ${theme.world.rift}`, zIndex: 20,
        }}>
          <div style={{ fontSize: 12, color: theme.world.rift, fontWeight: 600, marginBottom: 6, textAlign: "center" }}>
            {bossBar.name}
          </div>
          <div style={{ height: 8, background: theme.bg.elevated, border: `1px solid ${theme.border.default}` }}>
            <div style={{
              width: `${Math.max(0, (bossBar.hp / bossBar.maxHp) * 100)}%`,
              height: "100%",
              background: `linear-gradient(90deg, ${theme.world.rift}, #ef4444)`,
            }} />
          </div>
          <div style={{ fontSize: 10, color: theme.text.muted, marginTop: 4, textAlign: "center" }}>
            {bossBar.hp} / {bossBar.maxHp} HP
          </div>
        </div>
      )}
      <canvas ref={canvasRef} style={{ width: "100%", height: "100%", display: "block", outline: "none" }} />
      {nameplates.map((np) => np.visible && (
        <div key={np.id} style={{
          position: "absolute", left: np.x, top: np.y, transform: "translate(-50%, -100%)",
          pointerEvents: "none", textAlign: "center", whiteSpace: "nowrap",
          outline: targetMob === np.id ? `1px solid ${theme.accent.gold}` : "none", padding: 2,
        }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: np.nameColor || (np.isMob ? "#f87171" : theme.text.primary), textShadow: "0 1px 3px #000" }}>{np.name}</div>
          <div style={{ fontSize: 10, color: theme.accent.gold, textShadow: "0 1px 3px #000" }}>
            {np.isMob && np.hp !== undefined ? `HP ${np.hp}/${np.maxHp}` : `Lv ${np.level}`}
          </div>
        </div>
      ))}
      {combatFloats.map((f) => (
        <div key={f.id} style={{ position: "absolute", left: f.x, top: f.y, color: f.color || "#ff6666", fontWeight: 700, fontSize: f.fontSize || 16, pointerEvents: "none", textShadow: "0 1px 2px #000", fontFamily: f.text.includes("CRIT") ? "monospace" : "inherit" }}>{f.text}</div>
      ))}
      {announce && (
        <div style={{
          position: "absolute", top: 60, left: "50%", transform: "translateX(-50%)",
          padding: "10px 20px", background: "rgba(18,18,26,0.92)", border: `1px solid ${theme.world.rift}`,
          color: theme.world.rift, fontSize: 14, fontWeight: 600, pointerEvents: "none",
        }}>
          {announce}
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
      {lootToasts.map((t) => (
        <div key={t.id} style={{
          position: "absolute", bottom: 80, left: "50%", transform: "translateX(-50%)",
          padding: "8px 16px", background: "rgba(18,18,26,0.9)",
          border: `1px solid ${theme.rarity[t.rarity]}88`,
          color: theme.rarity[t.rarity], fontSize: 13, fontWeight: 600,
          boxShadow: t.rarity === "rare" || t.rarity === "epic" ? `0 0 16px ${theme.rarity[t.rarity]}66` : "none",
          animation: "lootGlow 0.3s ease-out",
          pointerEvents: "none",
        }}>
          {t.name} <span style={{ fontSize: 10, opacity: 0.8 }}>({t.rarity})</span>
        </div>
      ))}
      <div style={{ position: "absolute", top: 12, left: 12, padding: "8px 14px", background: "rgba(18,18,26,0.85)", border: `1px solid ${theme.border.gold}`, fontSize: 13, minWidth: 180 }}>
        <div style={{ color: theme.accent.gold, fontFamily: "Cinzel, serif", fontWeight: 600 }}>{name}</div>
        <div style={{ color: theme.text.secondary, fontSize: 11, marginTop: 2 }}>
          {characterClass} · Lv {playerStats.level} · {connected ? `${playerCount} online` : "Connecting..."}
        </div>
        <div style={{ marginTop: 6, height: 6, background: theme.bg.elevated, border: `1px solid ${theme.border.default}` }}>
          <div style={{ width: `${hpPct}%`, height: "100%", background: hpPct > 30 ? theme.rarity.uncommon : "#ef4444" }} />
        </div>
        <div style={{ fontSize: 10, color: theme.text.muted, marginTop: 2 }}>{playerStats.hp}/{playerStats.maxHp} HP</div>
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
      {playerStats.hp <= 0 && connected && (
        <div style={{
          position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
          background: "rgba(10,10,15,0.75)", zIndex: 40, pointerEvents: "none",
        }}>
          <div style={{ textAlign: "center", padding: 24 }}>
            <div style={{ fontFamily: "Cinzel, serif", color: "#ef4444", fontSize: 22, fontWeight: 700 }}>You have fallen</div>
            <div style={{ color: theme.text.secondary, fontSize: 13, marginTop: 8 }}>Respawning at the hub...</div>
          </div>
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
              WASD to move · Space to attack · Tab to target<br />
              <strong style={{ color: CLASS_COLORS[characterClass] }}>Q — {classAbility.name}</strong> ({classAbility.description})<br />
              Kill Ice Wolves → claim starter quests (right panel)<br />
              Head north past the sign for Rift Outskirts · V for emote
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
          {starterQuests.filter((q) => !q.claimed).map((q) => (
            <div key={q.id} style={{ marginBottom: 6 }}>
              <div style={{ color: theme.text.primary }}>{q.title}</div>
              <div style={{ color: theme.text.muted }}>{Math.min(q.current, q.target)}/{q.target}</div>
              {q.complete && !q.claimed && (
                <button
                  onClick={() => networkRef.current.sendClaimStarterQuest(q.id)}
                  style={{ marginTop: 2, padding: "2px 8px", fontSize: 10, background: theme.world.rift, color: "#0a0a0f", border: "none", cursor: "pointer" }}
                >
                  Claim +{q.rewardGold}g
                </button>
              )}
            </div>
          ))}
        </div>
      )}
      {quests.length > 0 && (
        <div style={{ position: "absolute", top: 12, right: 80, width: 200, padding: 10, background: "rgba(18,18,26,0.85)", border: `1px solid ${theme.border.default}`, fontSize: 11 }}>
          <div style={{ color: theme.accent.gold, fontWeight: 600, marginBottom: 6 }}>Daily Quests</div>
          {quests.map((q) => (
            <div key={q.id} style={{ marginBottom: 6, opacity: q.claimed ? 0.5 : 1 }}>
              <div style={{ color: theme.text.primary }}>{q.title}</div>
              <div style={{ color: theme.text.muted }}>{Math.min(q.current, q.target)}/{q.target}</div>
              {q.complete && !q.claimed && (
                <button
                  onClick={() => networkRef.current.sendClaimQuest(q.id)}
                  style={{ marginTop: 2, padding: "2px 8px", fontSize: 10, background: theme.accent.gold, color: "#0a0a0f", border: "none", cursor: "pointer" }}
                >
                  Claim +{q.rewardGold}g
                </button>
              )}
            </div>
          ))}
        </div>
      )}
      {showInventory && (
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: 340, padding: 14, background: "rgba(18,18,26,0.95)", border: `1px solid ${theme.border.gold}`, zIndex: 30 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div style={{ color: theme.accent.gold, fontWeight: 600 }}>Inventory ({MAX_INVENTORY_SLOTS} slots)</div>
            <button
              onClick={() => networkRef.current.sellAllJunk()}
              style={{ fontSize: 10, padding: "4px 8px", background: theme.bg.elevated, border: `1px solid ${theme.border.default}`, color: theme.text.secondary, cursor: "pointer" }}
            >
              Sell junk
            </button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6 }}>
            {inventory.map((slot, i) => (
              <div key={i} style={{ padding: 8, minHeight: 56, background: theme.bg.elevated, border: `1px solid ${theme.border.default}`, fontSize: 10, textAlign: "center" }}>
                {slot ? (
                  <>
                    <div style={{ color: theme.rarity[slot.rarity], fontWeight: 600 }}>{slot.name}</div>
                    <div style={{ color: theme.text.muted }}>x{slot.qty}</div>
                    <button
                      onClick={() => networkRef.current.sellInventorySlot(i)}
                      style={{ marginTop: 4, fontSize: 9, padding: "2px 4px", cursor: "pointer", background: "transparent", border: `1px solid ${theme.border.default}`, color: theme.text.muted }}
                    >
                      Sell
                    </button>
                  </>
                ) : "—"}
              </div>
            ))}
          </div>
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
      <div style={{ position: "absolute", bottom: 140, left: 12, width: 140, padding: "8px 10px", background: "rgba(18,18,26,0.85)", border: `1px solid ${theme.border.default}`, fontSize: 10 }}>
        <div style={{ color: theme.text.muted, marginBottom: 4 }}>Abilities</div>
        <div style={{ marginBottom: 6 }}>
          <div style={{ display: "flex", justifyContent: "space-between", color: theme.text.secondary }}>
            <span>Attack (Space)</span>
            <span>{attackRem > 0 ? `${(attackRem / 1000).toFixed(1)}s` : "Ready"}</span>
          </div>
          <div style={{ height: 4, marginTop: 2, background: theme.bg.elevated }}>
            <div style={{ width: `${attackReadyPct}%`, height: "100%", background: attackRem > 0 ? theme.text.muted : theme.accent.gold }} />
          </div>
        </div>
        <div style={{ marginBottom: 6 }}>
          <div style={{ display: "flex", justifyContent: "space-between", color: theme.text.secondary }}>
            <span>{classAbility.name} (Q)</span>
            <span>{abilityRem > 0 ? `${(abilityRem / 1000).toFixed(1)}s` : "Ready"}</span>
          </div>
          <div style={{ height: 4, marginTop: 2, background: theme.bg.elevated }}>
            <div style={{ width: `${abilityReadyPct}%`, height: "100%", background: abilityRem > 0 ? theme.text.muted : CLASS_COLORS[characterClass] || theme.accent.gold }} />
          </div>
        </div>
      </div>
      <div
        style={{ position: "absolute", bottom: 200, left: 12, width: 88, height: 88, borderRadius: "50%", background: "rgba(18,18,26,0.5)", border: `1px solid ${theme.border.default}`, touchAction: "none", display: "none" }}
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
          position: "absolute", bottom: 200, right: 12, width: 64, height: 64, borderRadius: "50%",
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
          position: "absolute", bottom: 200, right: 84, width: 64, height: 64, borderRadius: "50%",
          background: abilityRem > 0 ? "rgba(60,60,70,0.85)" : `${CLASS_COLORS[characterClass] || theme.accent.gold}d9`,
          border: `2px solid ${CLASS_COLORS[characterClass] || theme.accent.gold}`,
          color: abilityRem > 0 ? theme.text.muted : "#0a0a0f", fontWeight: 700,
          fontSize: 10, cursor: "pointer", display: "none", touchAction: "manipulation",
        }}
        className="touch-ability"
      >
        {classAbility.name.split(" ")[0]}
      </button>
      <div style={{ position: "absolute", bottom: 12, left: 12, width: 320, background: "rgba(18,18,26,0.85)", border: `1px solid ${theme.border.default}`, padding: 8 }}>
        <div style={{ maxHeight: 80, overflowY: "auto", fontSize: 12, marginBottom: 6 }}>
          {chatLog.map((m, i) => (<div key={i}><span style={{ color: theme.accent.gold }}>{m.from}:</span> {m.text}</div>))}
        </div>
        <form onSubmit={sendChat} style={{ display: "flex", gap: 6 }}>
          <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Chat..." style={{ flex: 1, background: theme.bg.elevated, border: `1px solid ${theme.border.default}`, color: theme.text.primary, padding: "6px 8px", fontSize: 12 }} />
          <button type="submit" style={{ background: theme.accent.gold, color: "#0a0a0f", border: "none", padding: "6px 12px", fontWeight: 600, fontSize: 12 }}>Send</button>
        </form>
      </div>
      <button onClick={handleLeave} style={{ position: "absolute", top: 12, right: 12, background: theme.bg.elevated, border: `1px solid ${theme.border.default}`, color: theme.text.secondary, padding: "6px 12px", fontSize: 12, cursor: "pointer" }}>Leave</button>
      <Minimap playerX={playerPos.x} playerZ={playerPos.z} entities={minimapEntities} playerCount={playerCount} />
      <div style={{ position: "absolute", bottom: 140, right: 12, fontSize: 11, color: theme.text.muted, textAlign: "right", maxWidth: 200 }}>
        WASD move · Space attack · Q {classAbility.name} · V emote<br />
        Tab target · I inventory · B shop · H achievements<br />
        North = Rift Outskirts · drag camera
      </div>
    </div>
  );
}
