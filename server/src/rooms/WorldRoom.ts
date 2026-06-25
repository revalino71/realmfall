import { Room, Client } from "@colyseus/core";
import { and, eq } from "drizzle-orm";
import { MOVE_SPEED, TICK_RATE, CLASSES, WORLD_BOSS_ID, parseAchievements, bpXpProgress, MOUNT_SPEED_MULT, MOUNT_ID, EMOTE_ID, type CharacterClass } from "@realmfall/shared";
import { WorldState, Player } from "../schema/WorldState.js";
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
    this.setState(new WorldState());
    this.mobSystem.init(this.state.mobs);
    this.setSimulationInterval(() => this.update(), 1000 / TICK_RATE);

    this.onMessage("move", (client, msg: MoveMessage) => {
      const player = this.state.players.get(client.sessionId);
      if (!player || player.hp <= 0) return;
      const cls = CLASSES[player.characterClass as CharacterClass] ?? CLASSES.warrior;
      const mountMult = player.equippedMount === MOUNT_ID ? MOUNT_SPEED_MULT : 1;
      const speed = MOVE_SPEED * cls.speed * mountMult * (1 / TICK_RATE);
      player.x += msg.dx * speed;
      player.z += msg.dz * speed;
      player.rotation = msg.rotation;
      player.animation = Math.abs(msg.dx) > 0.01 || Math.abs(msg.dz) > 0.01 ? "run" : "idle";
      const half = 95;
      player.x = Math.max(-half, Math.min(half, player.x));
      player.z = Math.max(-half, Math.min(half, player.z));
    });

    this.onMessage("attack", (client, msg: { mobId?: string }) => {
      const player = this.state.players.get(client.sessionId);
      if (!player || !msg.mobId) return;
      const mob = this.state.mobs.get(msg.mobId);
      if (!mob) return;

      const now = Date.now();
      const auth = client.auth as AuthData;
      const result = this.combat.tryAttack(player, mob, client.sessionId, now);
      if (!result) return;

      this.broadcast("combat", { type: "hit", mobId: msg.mobId, damage: result.damage, attacker: player.name, crit: result.crit });

      if (result.killed) {
        void this.combat.onMobKilled(player, mob, client.sessionId, this, client, now);
      }
    });

    this.onMessage("heal", (client) => {
      const player = this.state.players.get(client.sessionId);
      if (!player) return;
      const now = Date.now();
      const result = this.combat.tryAbility(player, client.sessionId, now, undefined, this.state.mobs);
      if (!result?.healAmount) return;
      client.send("combat", { type: "heal", amount: result.healAmount, abilityId: result.abilityId });
    });

    this.onMessage("ability", (client, msg: { mobId?: string }) => {
      const player = this.state.players.get(client.sessionId);
      if (!player) return;
      const now = Date.now();
      const result = this.combat.tryAbility(player, client.sessionId, now, msg.mobId, this.state.mobs);
      if (!result) return;

      if (result.healAmount) {
        client.send("combat", { type: "heal", amount: result.healAmount, abilityId: result.abilityId });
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

      for (const hit of result.hits ?? []) {
        this.broadcast("combat", {
          type: "hit",
          mobId: hit.mobId,
          damage: hit.damage,
          crit: hit.crit,
          attacker: player.name,
          ability: true,
        });
        const mob = this.state.mobs.get(hit.mobId);
        if (hit.killed && mob) {
          void this.combat.onMobKilled(player, mob, client.sessionId, this, client, now);
        }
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
      const filtered = text.replace(/\b(fuck|shit|asshole|bitch)\b/gi, "***");
      this.broadcast("chat", { from: player.name, text: filtered });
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
    const onPlayerHit = (sessionId: string, damage: number) => {
      const client = this.clients.find((c) => c.sessionId === sessionId);
      client?.send("combat", { type: "playerHit", damage });
    };

    this.mobSystem.update(this.state.mobs, this.state.players, now, this.combat, WORLD_BOSS_ID, onPlayerHit);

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

    this.state.players.forEach((player, sessionId) => {
      this.combat.decayStreak(player, sessionId, now);

      if (player.hp <= 0 && !this.playerRespawnAt.has(sessionId)) {
        this.playerRespawnAt.set(sessionId, now + 3000);
        player.animation = "dead";
        this.combat.resetStreak(player, sessionId);
      }
      const respawnAt = this.playerRespawnAt.get(sessionId);
      if (respawnAt && now >= respawnAt) {
        this.combat.applyPlayerStats(player);
        player.hp = player.maxHp;
        player.x = 0;
        player.z = 0;
        player.animation = "idle";
        this.playerRespawnAt.delete(sessionId);
      }
    });
  }
}
