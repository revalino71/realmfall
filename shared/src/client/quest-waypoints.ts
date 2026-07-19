import { QUEST_GIVER } from "./constants.js";
import { STARTER_QUESTS } from "./starter-quests.js";
import { WORLD_BOSS_SPAWN } from "./mobs.js";

export interface QuestWaypoint {
  label: string;
  x: number;
  z: number;
}

export interface QuestHudSnapshot {
  id: string;
  complete: boolean;
  claimed: boolean;
}

/** Next map marker for story objectives or turn-in (dailies resolved server-side). */
export function nextQuestWaypoint(
  starter: QuestHudSnapshot[],
  dailies: QuestHudSnapshot[],
): QuestWaypoint | null {
  const claimable =
    starter.some((q) => q.complete && !q.claimed) ||
    dailies.some((q) => q.complete && !q.claimed);
  if (claimable) {
    return { label: "Knight — turn in quests", x: QUEST_GIVER.x, z: QUEST_GIVER.z };
  }

  for (const def of STARTER_QUESTS) {
    const prog = starter.find((q) => q.id === def.id);
    if (!prog || prog.claimed || prog.complete) continue;
    switch (def.id) {
      case "starter_wolves":
        return { label: def.title, x: 25, z: 20 };
      case "starter_soldiers":
        return { label: def.title, x: 15, z: -15 };
      case "starter_outskirts":
        return { label: def.title, x: 0, z: 58 };
      case "starter_frostmere":
        return { label: def.title, x: 21, z: 62 };
      case "starter_boss":
        return { label: def.title, x: WORLD_BOSS_SPAWN.x, z: WORLD_BOSS_SPAWN.z };
      default:
        return { label: def.title, x: QUEST_GIVER.x, z: QUEST_GIVER.z };
    }
  }

  const openDaily = dailies.find((q) => !q.claimed && !q.complete);
  if (openDaily) {
    return { label: openDaily.id, x: 0, z: 30 };
  }

  return null;
}

export function waypointBearing(fromX: number, fromZ: number, toX: number, toZ: number): number {
  return Math.atan2(toX - fromX, toZ - fromZ);
}

export function waypointDistance(fromX: number, fromZ: number, toX: number, toZ: number): number {
  return Math.hypot(toX - fromX, toZ - fromZ);
}
