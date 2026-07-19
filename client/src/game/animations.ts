import { AnimationGroup, TransformNode } from "@babylonjs/core";

export type GameAnim = "idle" | "run" | "walk" | "attack" | "dead" | "heal" | "emote";

const IDLE_KEYS = ["idle", "survey", "stand", "bind", "breathing", "armature"];
const RUN_KEYS = ["run", "jog", "sprint", "chase", "running"];
const WALK_KEYS = ["walk", "myanimation", "move", "walking"];
const ATTACK_KEYS = ["attack", "punch", "hit", "strike", "slash", "reload", "sword", "kick", "shoot"];
const DEAD_KEYS = ["death", "die", "dead", "dying"];
const HEAL_KEYS = ["heal", "renew", "cast", "spell"];
const EMOTE_KEYS = ["point", "emote", "survey", "wave", "salute", "cheer", "dance"];

function normalizeState(state: string): GameAnim {
  switch (state) {
    case "run":
    case "chase":
      return "run";
    case "walk":
    case "patrol":
    case "return":
      return "walk";
    case "attack":
      return "attack";
    case "dead":
      return "dead";
    case "heal":
      return "heal";
    case "emote":
      return "emote";
    default:
      return "idle";
  }
}

function scoreGroup(name: string, keys: string[]): number {
  const lower = name.toLowerCase();
  for (let i = 0; i < keys.length; i++) {
    if (lower.includes(keys[i])) return keys.length - i + 10;
  }
  return 0;
}

function pickGroup(groups: AnimationGroup[], keys: string[]): AnimationGroup | null {
  let best: AnimationGroup | null = null;
  let bestScore = 0;
  for (const g of groups) {
    const s = scoreGroup(g.name, keys);
    if (s > bestScore) {
      bestScore = s;
      best = g;
    }
  }
  return best;
}

function stopAll(groups: AnimationGroup[]) {
  for (const g of groups) g.stop();
}

function mobOverrides(mobType: string | undefined, anim: GameAnim): string[] | null {
  if (mobType === "ice_wolf" || mobType === "frost_alpha_wolf") {
    if (anim === "idle") return ["survey"];
    if (anim === "run" || anim === "attack") return ["run"];
    if (anim === "walk") return ["walk"];
  }
  return null;
}

function playLoop(groups: AnimationGroup[], anim: GameAnim, speed: number, mobType?: string) {
  const mobKeys = mobType ? mobOverrides(mobType, anim) : null;
  if (mobKeys) {
    const g = pickGroup(groups, mobKeys) ?? groups[0];
    if (g) {
      g.stop();
      g.start(true, speed);
      return;
    }
  }

  const group =
    pickGroup(groups, anim === "idle" ? IDLE_KEYS : anim === "run" ? RUN_KEYS : WALK_KEYS) ??
    groups[0];
  if (!group) return;
  group.stop();
  if (anim === "idle" && scoreGroup(group.name, WALK_KEYS) > 0 && scoreGroup(group.name, IDLE_KEYS) === 0) {
    group.start(false, 0.001, group.from, group.from, false);
    return;
  }
  group.start(true, speed);
}

function playOnce(groups: AnimationGroup[], root: TransformNode, keys: string[], speed = 1.6) {
  const group = pickGroup(groups, keys) ?? groups[0];
  if (!group) return;
  stopAll(groups);
  const token = (root.metadata.animToken as number | undefined) ?? 0;
  root.metadata.animToken = token + 1;
  const myToken = root.metadata.animToken as number;
  group.start(false, speed, group.from, group.to, false);
  const obs = group.onAnimationGroupEndObservable.add(() => {
    group.onAnimationGroupEndObservable.remove(obs);
    if (root.metadata.animToken !== myToken) return;
    root.metadata.currentAnim = "";
  });
}

/** Drive skeletal GLB animations from server animation state. */
export function playGlbAnimation(
  root: TransformNode,
  serverState: string,
  mobType?: string,
) {
  const groups = root.metadata?.animationGroups as AnimationGroup[] | undefined;
  if (!groups?.length) return;

  const anim = normalizeState(serverState);
  const prev = root.metadata.currentAnim as GameAnim | "" | undefined;
  if (anim === "attack") {
    if (prev === "attack") return;
    root.metadata.currentAnim = "attack";
    const attackKeys = mobOverrides(mobType, "attack") ?? ATTACK_KEYS.concat(RUN_KEYS);
    playOnce(groups, root, attackKeys, mobType === "ice_wolf" || mobType === "frost_alpha_wolf" ? 2 : 1.5);
    return;
  }

  if (anim === prev && anim !== "idle") return;
  if (anim === prev && anim === "idle") return;

  stopAll(groups);
  root.metadata.currentAnim = anim;

  if (anim === "dead") {
    const g = pickGroup(groups, DEAD_KEYS) ?? groups[0];
    g?.start(false, 1, g.from, g.to, false);
    return;
  }

  if (anim === "emote") {
    playOnce(groups, root, EMOTE_KEYS, 1);
    return;
  }

  if (anim === "heal") {
    playOnce(groups, root, HEAL_KEYS, 1.2);
    return;
  }

  const mobKeys = mobType ? mobOverrides(mobType, anim) : null;
  if (mobKeys) {
    const g = pickGroup(groups, mobKeys) ?? groups[0];
    if (g) {
      g.start(true, anim === "run" ? 1.4 : 1);
      return;
    }
  }

  const speed = anim === "run" ? 1.35 : anim === "walk" ? 1 : 0.85;
  playLoop(groups, anim, speed, mobType);
}

export function hasGlbAnimations(root: TransformNode): boolean {
  return Boolean(root.metadata?.glbLoaded && root.metadata?.animationGroups?.length);
}
