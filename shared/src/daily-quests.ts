export type QuestType = "kills" | "damage";

export interface QuestDef {
  id: string;
  title: string;
  description: string;
  type: QuestType;
  target: number;
  rewardGold: number;
  rewardXp: number;
}

export const DAILY_QUESTS: QuestDef[] = [
  { id: "kill_wolves", title: "Wolf Hunter", description: "Slay 5 Ice Wolves", type: "kills", target: 5, rewardGold: 25, rewardXp: 80 },
  { id: "kill_any", title: "Clear the Vale", description: "Defeat 10 enemies", type: "kills", target: 10, rewardGold: 40, rewardXp: 120 },
  { id: "deal_damage", title: "Frozen Fury", description: "Deal 200 damage", type: "damage", target: 200, rewardGold: 30, rewardXp: 100 },
];

export interface QuestProgress {
  date: string;
  quests: Record<string, number>;
  claimed: string[];
}

export function emptyQuestProgress(date: string): QuestProgress {
  return { date, quests: {}, claimed: [] };
}

export function todayDateStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export function parseQuestProgress(raw: string | null | undefined): QuestProgress {
  const today = todayDateStr();
  if (!raw) return emptyQuestProgress(today);
  try {
    const parsed = JSON.parse(raw) as QuestProgress;
    if (parsed.date !== today) return emptyQuestProgress(today);
    return { date: today, quests: parsed.quests || {}, claimed: parsed.claimed || [] };
  } catch {
    return emptyQuestProgress(today);
  }
}

export function questComplete(progress: QuestProgress, quest: QuestDef): boolean {
  return (progress.quests[quest.id] || 0) >= quest.target;
}
