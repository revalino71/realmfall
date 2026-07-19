export interface QuestDef {
  id: string;
  title: string;
  description: string;
  type: string;
  target: number;
  rewardGold: number;
  rewardXp: number;
}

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
    title: "Face the Behemoth",
    description: "Deal damage to the Realmfall Behemoth",
    type: "boss_damage",
    target: 1,
    rewardGold: 200,
    rewardXp: 400,
  },
];
