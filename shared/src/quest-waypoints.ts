import { QUEST_GIVER } from "./constants.js";
import { STARTER_QUESTS } from "./starter-quests.js";
import { DAILY_QUESTS } from "./daily-quests.js";
import { WORLD_BOSS_SPAWN } from "./mobs.js";
import {
  DAILY_QUEST_WAYPOINTS,
  DAILY_QUEST_WAYPOINT_DYNAMIC,
  type DailyQuestWaypointAnchor,
} from "./daily-quest-waypoints.js";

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

/** Next map marker for story/daily objectives or turn-in at the knight. */
export function nextQuestWaypoint(
  starter: QuestHudSnapshot[],
  dailies: QuestHudSnapshot[],
): QuestWaypoint | null {
  const claimable =
    starter.some((q) => q.complete && !q.claimed) ||
    dailies.some((q) => q.complete && !q.claimed);
  if (claimable) {
    return { label: "Knight ? turn in quests", x: QUEST_GIVER.x, z: QUEST_GIVER.z };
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

  for (const def of DAILY_QUESTS) {
    const prog = dailies.find((q) => q.id === def.id);
    if (!prog || prog.claimed || prog.complete) continue;
    const wp = dailyQuestWaypoint(def.id, def.title);
    if (wp) return wp;
  }

  return null;
}

function anchorCoords(anchor: DailyQuestWaypointAnchor): { x: number; z: number } {
  if (anchor === "WORLD_BOSS_SPAWN") {
    return { x: WORLD_BOSS_SPAWN.x, z: WORLD_BOSS_SPAWN.z };
  }
  return { x: QUEST_GIVER.x, z: QUEST_GIVER.z };
}

function dailyQuestWaypoint(questId: string, title: string): QuestWaypoint | null {
  const fixed = DAILY_QUEST_WAYPOINTS[questId];
  if (fixed) return { label: title, x: fixed.x, z: fixed.z };
  const anchor = DAILY_QUEST_WAYPOINT_DYNAMIC[questId];
  if (anchor) {
    const { x, z } = anchorCoords(anchor);
    return { label: title, x, z };
  }
  return { label: title, x: 0, z: 30 };
}

export function waypointBearing(fromX: number, fromZ: number, toX: number, toZ: number): number {
  return Math.atan2(toX - fromX, toZ - fromZ);
}

export function waypointDistance(fromX: number, fromZ: number, toX: number, toZ: number): number {
  return Math.hypot(toX - fromX, toZ - fromZ);
}
