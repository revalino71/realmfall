import type { QuestDef } from "./daily-quests.js";

/** One-time story quests — persisted separately from dailies. */
export const STARTER_QUESTS: QuestDef[] = [
  {
    id: "starter_wolves",
    title: "Thin the Pack",
    description: "Slay 3 Ice Wolves threatening the hub",
    type: "kills",
    target: 3,
    rewardGold: 50,
    rewardXp: 120,
  },
  {
    id: "starter_soldiers",
    title: "Break the Line",
    description: "Defeat 2 Frostbound Soldiers",
    type: "kills",
    target: 2,
    rewardGold: 75,
    rewardXp: 180,
  },
  {
    id: "starter_outskirts",
    title: "Rift Scout",
    description: "Slay 3 enemies in the Rift Outskirts (north of the sign)",
    type: "kills",
    target: 3,
    rewardGold: 100,
    rewardXp: 220,
  },
  {
    id: "starter_frostmere",
    title: "Echoes of Frostmere",
    description: "Slay 2 Frostbound Soldiers among the Frostmere ruins (east path)",
    type: "kills",
    target: 2,
    rewardGold: 125,
    rewardXp: 260,
  },
  {
    id: "starter_boss",
    title: "Behemoth Breaker",
    description: "Help slay the Frostbound Behemoth",
    type: "kills",
    target: 1,
    rewardGold: 200,
    rewardXp: 400,
  },
];

export interface StarterProgress {
  quests: Record<string, number>;
  claimed: string[];
}

export const STORY_FINALE_BONUS = { gold: 150, xp: 250 };

export function emptyStarterProgress(): StarterProgress {
  return { quests: {}, claimed: [] };
}

export function parseStarterProgress(raw: string | null | undefined): StarterProgress {
  if (!raw) return emptyStarterProgress();
  try {
    const p = JSON.parse(raw) as StarterProgress;
    return { quests: p.quests || {}, claimed: p.claimed || [] };
  } catch {
    return emptyStarterProgress();
  }
}

export function starterComplete(progress: StarterProgress, quest: QuestDef): boolean {
  return (progress.quests[quest.id] || 0) >= quest.target;
}
