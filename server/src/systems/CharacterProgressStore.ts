import {
  addToInventory,
  parseInventory,
  serializeInventory,
  parseAchievements,
  parseMobKills,
  serializeMobKills,
  ACHIEVEMENTS,
  WOLF_SLAYER_KILLS,
  DAILY_QUESTS,
  STARTER_QUESTS,
  parseQuestProgress,
  emptyQuestProgress,
  todayDateStr,
  parseStarterProgress,
  starterComplete,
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
  startAt: number;
}

function parseStoredQuests(raw: string | null | undefined): { daily: QuestProgress; starter: StarterProgress } {
  const today = todayDateStr();
  if (!raw) return { daily: emptyQuestProgress(today), starter: parseStarterProgress(null) };
  try {
    const parsed = JSON.parse(raw) as { daily?: QuestProgress; starter?: StarterProgress; date?: string };
    if (parsed.daily) {
      const daily = parsed.daily.date === today ? parsed.daily : emptyQuestProgress(today);
      return { daily, starter: parseStarterProgress(JSON.stringify(parsed.starter ?? {})) };
    }
    return { daily: parseQuestProgress(raw), starter: parseStarterProgress(null) };
  } catch {
    return { daily: emptyQuestProgress(today), starter: parseStarterProgress(null) };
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
    const { daily, starter } = parseStoredQuests(row.questProgress);
    this.data.set(sessionId, {
      characterId,
      userId,
      inventory: parseInventory(row.inventory),
      questProgress: daily,
      starterProgress: starter,
      achievements: parseAchievements(row.achievements),
      totalKills: row.totalKills,
      mobKills: parseMobKills(row.mobKills),
      session: { xpEarned: 0, goldEarned: 0, kills: 0, startAt: Date.now() },
    });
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

  trackDamage(sessionId: string, amount: number) {
    const d = this.data.get(sessionId);
    if (d) this.questSystem.trackDamage(d.questProgress, amount);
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
    mobZ = 0,
  ) {
    const d = this.data.get(sessionId);
    if (!d) return { newAchievements: [] as string[], inventoryFull: false };

    d.session.kills += 1;
    d.session.xpEarned += xpGain;
    d.session.goldEarned += goldGain;
    d.totalKills += 1;
    d.mobKills[mobType] = (d.mobKills[mobType] || 0) + 1;
    this.questSystem.trackKill(d.questProgress, mobType);
    this.questSystem.trackStarterKill(d.starterProgress, mobType, isBoss, mobZ);

    let inventoryFull = false;
    if (loot) {
      if (!addToInventory(d.inventory, loot)) inventoryFull = true;
    }

    const wolfKills = d.mobKills["ice_wolf"] || 0;
    const newAchievements: string[] = [];
    const checks: { id: string; ok: boolean }[] = [
      { id: "first_blood", ok: d.totalKills >= 1 },
      { id: "wolf_slayer", ok: wolfKills >= WOLF_SLAYER_KILLS },
      { id: "level_5", ok: player.level >= 5 },
      { id: "level_10", ok: player.level >= 10 },
      { id: "level_15", ok: player.level >= 15 },
      { id: "level_20", ok: player.level >= 20 },
      { id: "kill_100", ok: d.totalKills >= 100 },
      { id: "boss_slayer", ok: isBoss },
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

    await this.persist(sessionId, player);

    if (d.userId) {
      const urows = await db.select({ bp: users.battlePassXp }).from(users).where(eq(users.id, d.userId)).limit(1);
      await db.update(users).set({ battlePassXp: (urows[0]?.bp ?? 0) + BP_XP_PER_KILL }).where(eq(users.id, d.userId));
    }

    return { newAchievements, inventoryFull };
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
        questProgress: JSON.stringify({ daily: d.questProgress, starter: d.starterProgress }),
        achievements: JSON.stringify(d.achievements),
        posX: Math.round(player.x),
        posZ: Math.round(player.z),
      })
      .where(eq(characters.id, d.characterId));
  }
}
