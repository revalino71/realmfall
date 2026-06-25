import {
  DAILY_QUESTS,
  STARTER_QUESTS,
  OUTSKIRTS_MIN_Z,
  questComplete,
  starterComplete,
  type QuestProgress,
  type QuestDef,
  type StarterProgress,
} from "@realmfall/shared";

export class QuestSystem {
  trackKill(progress: QuestProgress, mobType: string) {
    for (const q of DAILY_QUESTS) {
      if (q.type !== "kills") continue;
      if (q.id === "kill_wolves" && mobType !== "ice_wolf") continue;
      progress.quests[q.id] = (progress.quests[q.id] || 0) + 1;
    }
  }

  trackStarterKill(starter: StarterProgress, mobType: string, isBoss: boolean, mobZ = 0) {
    for (const q of STARTER_QUESTS) {
      if (starter.claimed.includes(q.id)) continue;
      if (q.id === "starter_wolves" && mobType === "ice_wolf") {
        starter.quests[q.id] = (starter.quests[q.id] || 0) + 1;
      }
      if (q.id === "starter_soldiers" && mobType === "frost_soldier") {
        starter.quests[q.id] = (starter.quests[q.id] || 0) + 1;
      }
      if (q.id === "starter_outskirts" && mobZ >= OUTSKIRTS_MIN_Z) {
        starter.quests[q.id] = (starter.quests[q.id] || 0) + 1;
      }
      if (q.id === "starter_boss" && isBoss) {
        starter.quests[q.id] = (starter.quests[q.id] || 0) + 1;
      }
    }
  }

  trackDamage(progress: QuestProgress, amount: number) {
    const q = DAILY_QUESTS.find((d) => d.id === "deal_damage");
    if (q) progress.quests[q.id] = (progress.quests[q.id] || 0) + amount;
  }

  claim(progress: QuestProgress, questId: string): QuestDef | null {
    const q = DAILY_QUESTS.find((d) => d.id === questId);
    if (!q || !questComplete(progress, q) || progress.claimed.includes(questId)) return null;
    progress.claimed.push(questId);
    return q;
  }

  claimStarter(starter: StarterProgress, questId: string): QuestDef | null {
    const q = STARTER_QUESTS.find((d) => d.id === questId);
    if (!q || !starterComplete(starter, q) || starter.claimed.includes(questId)) return null;
    starter.claimed.push(questId);
    return q;
  }
}

export { type QuestProgress, type StarterProgress };
